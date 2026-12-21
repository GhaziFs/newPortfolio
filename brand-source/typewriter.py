"""Makes the typewriter of the contact section from two licensed photos. From the project root:

    python brand-source/typewriter.py typewriter.jpg keyboard.jpg

The typewriter keeps its own pixels: only the inside of its key opening changes, for the keyboard
photo's keys, and the maker's name goes, under the green metal beside it. The photo ends in the
middle of the keys, so the body goes on below from its own pixels: the sides are pieces of the
photo's sides, joined along their best seams, and the bottom is the frame above the keys turned over.

It is saved in layers, which together are the picture. From the back: the carriage's frame (roller,
knobs), the sheet of paper, the bail over it, and the body in front of them. The first three slide
as one, and the sheet comes out when the message is sent. What a layer hides of the one behind it is
filled from the same rows of the photo.

Writes src/assets/contact/ and src/components/typewriter/picture.ts. Coordinates here are px of
736-wide photos; sharper copies of the same photos work too (they are read at their size and the
result grows with them).
"""
import json
import os
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).parent.parent
OUT = ROOT / 'src/assets/contact'
OUT.mkdir(exist_ok=True)
rng = np.random.default_rng(4)

photo = Image.open(sys.argv[1]).convert('RGB')
keys = Image.open(sys.argv[2]).convert('RGB')
Z = max(1, round(photo.width / 736))  # px of the typewriter photo per unit
K = max(1, round(keys.width / 736))
photo = photo.resize((736 * Z, 1110 * Z), Image.LANCZOS) if photo.width != 736 * Z else photo
keys = keys.resize((736 * K, 414 * K), Image.LANCZOS) if keys.width != 736 * K else keys
P = np.array(photo).astype(np.float32)
T = np.array(keys).astype(np.float32)

PAD = 40  # added on each side: the body gets wider as it goes down
OPEN_TOP = 1028  # the opening's top edge
SEAM = 1106  # the last rows of the photo are used up to here
OPEN_BOTTOM = 1306
RIDGE = 983  # the edge above the frame: turned over, it is the body's bottom edge
W, H = 736 + 2 * PAD, OPEN_BOTTOM + (OPEN_TOP - RIDGE) + 3


def shape(points, size, z, off=(0, 0)):
    """A polygon as an anti-aliased mask, 0 to 1. Points in units."""
    m = Image.new('L', (size[0] * 4, size[1] * 4))
    ImageDraw.Draw(m).polygon([((x + off[0]) * z * 4, (y + off[1]) * z * 4) for x, y in points], fill=255)
    return np.array(m.resize(size, Image.BOX)).astype(np.float32) / 255


def cut_out(a):
    """The photo's alpha: 1 on the machine, the soft shadow beside the paper as see-through black."""
    h, w = a.shape[:2]
    light, chroma = a.min(axis=2), a.max(axis=2) - a.min(axis=2)
    paper = shape([(123, 170), (125, 136), (131, 122), (150, 111), (200, 99), (300, 86), (450, 82), (607, 79), (607, 850), (123, 850)], (w, h), Z) > 0.5
    grey = (chroma < 9) & (light > 120) & ~paper
    m = Image.fromarray(np.where(grey, 255, 0).astype(np.uint8)).convert('RGB')
    for x, y in [(2, 2), (733, 2), (2, 700), (733, 700), (3, 1000), (733, 930)]:
        if grey[y * Z, x * Z]:
            ImageDraw.floodfill(m, (x * Z, y * Z), (255, 0, 255), thresh=10)
    outside = (np.array(m) == (255, 0, 255)).all(axis=2)
    # On the edge itself, how much of the pixel is machine: from white to the darkest neighbor.
    rim = outside.copy()
    for _ in range(2 * Z):
        g = rim.copy()
        g[1:] |= rim[:-1]; g[:-1] |= rim[1:]; g[:, 1:] |= rim[:, :-1]; g[:, :-1] |= rim[:, 1:]
        rim = g
    rim &= ~outside & ~paper
    inner = np.array(Image.fromarray(light.astype(np.uint8)).filter(ImageFilter.MinFilter(4 * Z + 1))).astype(np.float32)
    alpha = np.ones((h, w), np.float32)
    alpha[outside] = np.clip(250 - light[outside], 0, 255) / 255
    alpha[rim] = np.clip((252 - light[rim]) / np.maximum(252 - inner[rim], 30), 0, 1)
    rgb = a.copy()
    rgb[outside] = 0
    e = alpha[rim][:, None]
    rgb[rim] = np.clip((a[rim] - 252 * (1 - e)) / np.maximum(e, 0.15), 0, 255)
    return np.dstack([rgb, alpha * 255])


def put(base, layer, x, y, mask=None):
    """Lays an RGBA (or RGB with a mask) array over base at px x, y."""
    h, w = layer.shape[:2]
    a = (layer[..., 3:] / 255 if layer.shape[2] == 4 else np.ones((h, w, 1))) * (1 if mask is None else mask[..., None])
    b = base[y:y + h, x:x + w]
    under = b[..., 3:] / 255
    out = a + under * (1 - a)
    b[..., :3] = np.where(out > 0, (layer[..., :3] * a + b[..., :3] * under * (1 - a)) / np.maximum(out, 1e-6), 0)
    b[..., 3:] = out * 255


def seam(a, b):
    """The best cut between two overlapping pieces, top one first: a mask of the second."""
    e = ((a - b) ** 2).sum(axis=2)
    cost = e.copy()
    for x in range(1, e.shape[1]):
        p = np.pad(cost[:, x - 1], 1, constant_values=1e12)
        cost[:, x] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    path = [int(cost[:, -1].argmin())]
    for x in range(e.shape[1] - 2, -1, -1):
        lo = max(0, path[-1] - 1)
        path.append(lo + int(cost[lo:path[-1] + 2, x].argmin()))
    path = np.array(path[::-1])
    return np.clip(np.arange(e.shape[0])[:, None] - path[None] + 0.5, 0, 1).astype(np.float32)


def blur(q, radius):
    """A soft blur of one channel of numbers (PIL blurs bytes only)."""
    t = np.arange(-int(3 * radius), int(3 * radius) + 1)
    k = np.exp(-t ** 2 / (2 * radius ** 2))
    k /= k.sum()
    for axis in (0, 1):
        pad = [(len(t) // 2,) * 2 if i == axis else (0, 0) for i in (0, 1)]
        q = np.apply_along_axis(np.convolve, axis, np.pad(q, pad, mode='edge'), k, 'valid')
    return q


def without_name(a):
    """The metal over the maker's name: a piece from beside it, brought to the light it lands in."""
    x0, y0, x1, y1 = [v * Z for v in (307, 940, 427, 969)]
    top, end = y0 - 14 * Z, y1 + 14 * Z  # the rows of plain metal around it are enough
    whole, a = a, a[top:end]
    y0, y1 = y0 - top, y1 - top
    w, h = x1 - x0, y1 - y0
    # The light under the name: its surroundings, joined across it.
    known = np.ones(a.shape[:2], np.float32)
    known[y0 + 3 * Z:y1 - 3 * Z, x0 + 4 * Z:x1 - 4 * Z] = 0
    near = lambda q: blur(q, 9 * Z)
    weight = np.maximum(near(known), 1e-4)
    light = np.dstack([near(a[..., i] * known) / weight for i in range(3)])
    grain = a - np.dstack([blur(a[..., i], 6 * Z) for i in range(3)])
    ring = np.ones((h, w), bool)
    ring[4 * Z:-4 * Z, 5 * Z:-5 * Z] = False
    best = None
    for sx in [*range(150 * Z, x0 - w, 2), *range(x1 + 4 * Z, 560 * Z - w, 2)]:
        for sy in range(y0 - 5 * Z, y0 + 6 * Z, 1):
            piece = grain[sy:sy + h, sx:sx + w]
            for flip in (1, -1):
                q = piece[:, ::flip]
                d = ((q - grain[y0:y1, x0:x1])[ring] ** 2).mean() + abs(q.std() - grain[y0:y1, 200 * Z:300 * Z].std()) * 4
                if best is None or d < best[0]:
                    best = (d, q)
    m = Image.new('L', (w, h))
    ImageDraw.Draw(m).rounded_rectangle([3 * Z, 3 * Z, w - 4 * Z, h - 4 * Z], 6 * Z, fill=255)
    m = np.array(m.filter(ImageFilter.GaussianBlur(1.4 * Z))).astype(np.float32)[..., None] / 255
    out = a.copy()
    out[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - m) + (light[y0:y1, x0:x1] + best[1]).clip(0, 255) * m
    done = whole.copy()
    done[top:end] = out
    return done


P = without_name(P)
cut = cut_out(P)
canvas = np.zeros((H * Z, W * Z, 4), np.float32)
put(canvas, cut[:SEAM * Z], PAD * Z, 0)

# ---- Sides. Each is straightened into a strip along its outer edge, then goes on downward.
outer = {'l': lambda y: 11.0 - (y - 1100) * 0.121, 'r': lambda y: 724.0 + (y - 1100) * 0.139}
STRIP = 62


def strip(side, y0, y1):
    """Rows y0 to y1 of a side, from 3 units outside its outer edge inward."""
    rows = []
    for j in range(y0 * Z, y1 * Z):
        o = outer[side](j / Z)
        xs = (np.arange(STRIP * Z) / Z - 3) * (1 if side == 'l' else -1) + o
        i = np.clip(xs * Z, 0, 736 * Z - 1.001)
        f = (i % 1)[:, None]
        i = i.astype(int)
        rows.append(cut[j, i] * (1 - f) + cut[j, i + 1] * f)
    return np.array(rows)


SRC0 = 1052
need = OPEN_BOTTOM - 22 - SEAM + 24
strips = {}
MARK = (1074, 1104)  # a small mark, like a signature, on the right side: it stays, but once
for side in 'lr':
    own = strip(side, SRC0, SEAM)
    other = strip('r' if side == 'l' else 'l', SRC0, SEAM)
    # The other side's light differs: bring it to this one's, column by column.
    other[..., :3] += own[..., :3].mean(axis=0) - other[..., :3].mean(axis=0)
    clean = {'l': own, 'r': other} if side == 'l' else {'r': own, 'l': other}
    marked = clean['r'].copy()
    a, b = [(v - SRC0) * Z for v in MARK]
    marked[a:b] = clean['l'][a:b]
    clean['r'] = marked
    first, second = clean[side], clean['r' if side == 'l' else 'l']
    pool = [first, first[::-1], second[::-1], second]
    grown = own.copy()
    turn, lap = 1, 12 * Z
    while grown.shape[0] < own.shape[0] + need * Z:
        src = pool[turn % 4]
        best = None
        for start in range(0, src.shape[0] - 40 * Z, 2):
            d = ((grown[-lap:, :, :3] - src[start:start + lap, :, :3]) ** 2).mean() * rng.uniform(0.9, 1.1)
            if best is None or d < best[0]:
                best = (d, start)
        piece = src[best[1]:best[1] + rng.integers(38, 48) * Z]
        m = seam(grown[-lap:, :, :3], piece[:lap, :, :3])[..., None]
        grown = np.vstack([grown[:-lap], grown[-lap:] * (1 - m) + piece[:lap] * m, piece[lap:]])
        turn += 1
    strips[side] = grown[own.shape[0]:]


def widen(y):
    """How much wider the side's face gets by the bottom, where the turned frame meets it."""
    return 1 + 0.10 * np.clip((y - SEAM) / (OPEN_BOTTOM - 26 - SEAM), 0, 1)


for side, s in strips.items():
    for n in range(s.shape[0]):
        j = SEAM * Z + n
        if j >= canvas.shape[0]:
            break
        o = outer[side](j / Z) + PAD
        lo = int((o - 5 if side == 'l' else o - STRIP - 6) * Z)
        xs = np.arange(lo, lo + (STRIP + 12) * Z)
        d = ((xs / Z - o) if side == 'l' else (o - xs / Z)) / widen(j / Z) + 3
        i = d * Z
        ok = (i >= 0) & (i < STRIP * Z - 1.001)
        i, f = i[ok].astype(int), (i[ok] % 1)[:, None]
        canvas[j, xs[ok]] = s[n, i] * (1 - f) + s[n, i + 1] * f

# ---- Bottom: the frame over the opening, turned over. Its halves move apart to the wider body, and
# meet in the middle along their best seam.
FROM = 1056
band = cut[RIDGE * Z:FROM * Z][::-1].copy()
left = [(13, 1062), (17, 1040), (21, 1026), (27, 1012), (35, 1000), (48, 990), (64, 984.6), (100, 984), (368, 984)]
right = [(620, 984), (669, 984.6), (686, 990), (699, 1000), (707, 1012), (713, 1026), (716, 1040), (721, 1062)]
outline = shape([(x, FROM - y) for x, y in left + right], (736 * Z, band.shape[0]), Z)
band[..., 3] *= outline
top = OPEN_BOTTOM - (FROM - OPEN_TOP)  # where the band starts on the canvas
dl = outer['l'](top) + PAD - 15
dr = outer['r'](top) + PAD - 717.6
wide = np.zeros((band.shape[0], W * Z, 4), np.float32)
half = np.zeros_like(wide)
a0, b0 = round(dl * Z), round(dr * Z)
wide[:, a0:a0 + 480 * Z] = band[:, :480 * Z]
half[:, 256 * Z + b0:736 * Z + b0] = band[:, 256 * Z:]
x0, x1 = 256 * Z + b0 + 8 * Z, a0 + 472 * Z
m = np.zeros((band.shape[0], W * Z, 1), np.float32)
m[:, x1:] = 1
m[:, x0:x1, 0] = seam(wide[:, x0:x1, :3].transpose(1, 0, 2), half[:, x0:x1, :3].transpose(1, 0, 2)).T
wide = wide * (1 - m) + half * m
fade = np.clip(np.arange(wide.shape[0]) / (16 * Z), 0, 1)[:, None]
region = canvas[top * Z:top * Z + wide.shape[0]]
region *= 0 if region.shape[0] == 0 else 1
under = region.copy()
under[int(18 * Z):] = 0
edge = np.clip(np.arange(wide.shape[0]) / (4 * Z), 0, 1)[:, None]
alpha = under[..., 3] * (1 - edge) + wide[..., 3] * edge
seen = wide[..., 3:] > 0
region[..., :3] = np.where(seen, under[..., :3] * (1 - fade[..., None]) + wide[..., :3] * fade[..., None], under[..., :3])
region[..., 3] = alpha
canvas[(top * Z + wide.shape[0]):] = 0

# ---- The opening: empty, in its own dark. The photo's rim and the shadow under it stay.
lx, rx, low = dl - PAD, dr - PAD, OPEN_BOTTOM
inner = [(80, 1035.5), (85, 1031), (93, 1029.6), (644, 1029.6), (653, 1031), (659.5, 1036), (663.5, 1046), (672, 1106),
         (outer['r'](top) - 52.5 * widen(top), top), (663.5 + rx, low - 18), (659.5 + rx, low - 8), (653 + rx, low - 3), (644 + rx, low - 1.6),
         (93 + lx, low - 1.6), (85 + lx, low - 3), (80 + lx, low - 7.5), (76.5 + lx, low - 18),
         (outer['l'](top) + 58 * widen(top), top), (69, 1106), (76.5, 1046)]
hole = shape(inner, (W * Z, H * Z), Z, (PAD, 0))
hole = np.array(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8 * Z))).astype(np.float32) / 255
plate = P[1040 * Z:1070 * Z, 80 * Z:97 * Z]  # a piece of the opening without keys
deep = P[1086 * Z:1100 * Z, 72 * Z:77 * Z]
yy = np.arange(H * Z)[:, None, None] / Z
t = np.clip((yy - 1034) / 60, 0, 1)
fill = plate.mean(axis=(0, 1)) * (1 - t) + np.minimum(deep.mean(axis=(0, 1)), plate.mean(axis=(0, 1)) * 0.75) * t
grain = (plate - plate.mean(axis=(0, 1))).reshape(-1, 3)
fill = np.broadcast_to(fill, (H * Z, W * Z, 3)) + grain[rng.integers(0, len(grain), (H * Z, W * Z))] * 0.25
canvas[..., :3] = canvas[..., :3] * (1 - hole[..., None]) + fill * hole[..., None]
canvas[..., 3] = np.maximum(canvas[..., 3], hole * 255)

# ---- Keys. Twice the photo's size from here on, so the keyboard photo keeps its detail.
G = Z * 2 if Z == 1 else Z
base = Image.fromarray(canvas.clip(0, 255).astype(np.uint8), 'RGBA').resize((W * G, H * G), Image.LANCZOS)
SCALE = 0.766  # keyboard photo to typewriter photo
KX, KY = 368 + PAD - 371 * SCALE, 1059 - 91 * SCALE
ROWS = [(91, [24, 83, 141, 199, 258, 317, 378, 437, 497, 556, 613, 667, 718]), (160, [58, 117, 176, 235, 293, 352, 411, 470, 528, 583, 637, 690]),
        (228, [62, 121, 182, 243, 305, 366, 424, 484, 543, 602, 657]), (297, [96, 157, 217, 279, 339, 400, 461, 521, 580, 640])]
IDS = [[*[f'd{d}' for d in '1234567890'], 'minus', 'dot', 'at'], [*[f'k{c}' for c in 'qwertyuiop'], 'open', 'close'],
       [*[f'k{c}' for c in 'asdfghjkl'], 'semi', 'quote'], [*[f'k{c}' for c in 'zxcvbnm'], 'comma', 'period', 'slash']]
EXTRA = {'shift': (36, 297), 'shift2': (700, 297), 'enter': (717, 228), 'lang': (42, 366), 'back': (700, 366)}

# The places above are by eye. Each is corrected by a circle through its dark rim: the first dark
# pixel outward, in every direction, past the print.
gray = np.pad(T.mean(axis=2), 40 * K, mode='edge')


def centered(x, y):
    """The key's middle and the radius of its face."""
    if x < 32 or x > 704:
        return x, y, 28.0
    pts = []
    for a in np.linspace(0, 2 * np.pi, 72, endpoint=False):
        for r in np.arange(25.5, 34, 0.25):
            if gray[round((y + np.sin(a) * r + 40) * K), round((x + np.cos(a) * r + 40) * K)] < 75:
                pts.append((x + np.cos(a) * r, y + np.sin(a) * r))
                break
    pts = np.array(pts)
    for _ in range(4):
        cx, cy, c = np.linalg.lstsq(np.column_stack([2 * pts, np.ones(len(pts))]), (pts ** 2).sum(axis=1), rcond=None)[0]
        radius = np.sqrt(c + cx * cx + cy * cy)
        off = np.abs(np.hypot(*(pts - (cx, cy)).T) - radius)
        pts = pts[off <= max(0.6, np.percentile(off, 85))]
    return (cx, cy, radius) if np.hypot(cx - x, cy - y) < 5 and 26 < radius < 31 else (x, y, 28.0)


FITS = [[centered(x, y) for x in xs] for y, xs in ROWS]
CENTERS = [[(x, y) for x, y, _ in row] for row in FITS]
print('radius', [round(float(r), 1) for row in FITS for *_, r in row])
print('moved', [(round(float(x - a), 1), round(float(y - b), 1)) for (b, xs), row in zip(ROWS, CENTERS) for a, (x, y) in zip(xs, row)])

# A wider sheet than the photo, for the whole keys at its edges.
M = 30
sheet = np.zeros((414 * K, (736 + 2 * M) * K, 4), np.float32)
bg = T[5 * K:25 * K, 100 * K:600 * K].reshape(-1, 3).mean(axis=0)
ky, kx = np.mgrid[:414 * K, :736 * K] / K
faces = np.zeros(kx.shape, np.float32)
for row in FITS:
    for x, y, r in row:
        faces = np.maximum(faces, np.clip((r + 0.3 - np.hypot(kx - x, ky - y)) * K, 0, 1))
bar = shape([(114, 346), (117, 340), (124, 336), (616, 336), (623, 340), (626, 346), (626, 368), (622, 375), (616, 378), (124, 378), (117, 375), (114, 368)], (736 * K, 414 * K), K)
metal = np.clip((np.abs(T - bg).max(axis=2) - 30) / 70, 0, 1)
solid = np.maximum(np.maximum(faces, bar), metal)
# What the photo cuts at its edges goes: Tab, Caps, Backspace, Return, both Shifts.
keep = np.ones(kx.shape, bool)
keep &= ~((kx < 28) & (ky > 124) & (ky < 194)) & ~((kx < 32) & (ky >= 194) & (ky < 262)) & ~((kx < 54) & (ky >= 262) & (ky < 336))
keep &= ~((kx > 716) & (ky > 122) & (ky < 194)) & ~((kx > 687) & (ky >= 194) & (ky < 262)) & ~((kx > 680) & (ky >= 262) & (ky < 336))
keep &= ~((kx < 8) & (ky > 62)) & ~((kx > 728) & (ky > 60))
sheet[:, M * K:(M + 736) * K] = np.dstack([np.where((np.maximum(faces, bar) > 0)[..., None], T, np.minimum(T, 70)), solid * keep * 255])

# A blank face: over all the keys lined up, the light part of each pixel. The print drops out.
R = 32
def around(x, y):
    return T[round((y - R) * K):round((y + R) * K), round((x - R) * K):round((x + R) * K)]
whole = [(x, y) for row in CENTERS for x, y in row if R <= x <= 736 - R]
blank_face = np.percentile(np.array([around(x, y) for x, y in whole]), 78, axis=0)
blank_face = np.array(Image.fromarray(blank_face.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2 * K))).astype(np.float32)
sy, sx = np.mgrid[:2 * R * K, :2 * R * K] / K - R + 0.5 / K
dist = np.hypot(sx, sy)
inside = np.clip((21.5 - dist) / 2.5, 0, 1)[..., None]
donor = around(*CENTERS[2][6])  # J: its ring is clean all around
key_alpha = np.maximum(np.clip((27.6 - dist) * K, 0, 1), np.clip((28.6 - np.hypot(sx, sy - 3)) * K, 0, 1))
plain = donor * (1 - inside) + blank_face * inside
ring_dark = dist > 27.2
plain[ring_dark] = np.minimum(plain[ring_dark], 40)
plain = np.dstack([plain, key_alpha * 255])


def printed(at):
    """A whole key carrying the print of one that the photo cuts."""
    x, y = at
    key = plain.copy()
    x0, x1 = round((x - 17) * K), round((x + 17) * K)
    x0, x1 = max(0, x0), min(736 * K, x1)
    ink = T[round((y - 20) * K):round((y + 20) * K), x0:x1]
    oy, ox = (R - 20) * K, round(x0 - (x - R) * K)
    spot = key[oy:oy + ink.shape[0], ox:ox + ink.shape[1]]
    reach = np.hypot(np.arange(x0, x1)[None] / K - x, np.arange(ink.shape[0])[:, None] / K - 20) < 19.5
    dark = (np.clip((170 - ink.max(axis=2)) / 90, 0, 1) * reach)[..., None]
    spot[..., :3] = spot[..., :3] * (1 - dark) + np.minimum(ink, 60) * dark
    return key


def signed(sign):
    """A whole key with a sign of our own, in the photo's ink."""
    s = 8
    m = Image.new('L', (2 * R * s, 2 * R * s))
    d = ImageDraw.Draw(m)
    p = lambda pts: [((x + R) * s, (y + R) * s) for x, y in pts]
    if sign == 'shift':
        d.polygon(p([(0, -13), (12, 0), (5.5, 0), (5.5, 11), (-5.5, 11), (-5.5, 0), (-12, 0)]), fill=255)
        d.polygon(p([(0, -8.2), (6, -2.6), (2.6, -2.6), (2.6, 8.2), (-2.6, 8.2), (-2.6, -2.6), (-6, -2.6)]), fill=0)
    if sign == 'back':
        d.polygon(p([(-14, 0), (-3.5, -9), (-3.5, -2), (13, -2), (13, 2), (-3.5, 2), (-3.5, 9)]), fill=255)
    if sign == 'enter':
        d.polygon(p([(-13, 4), (-3.5, -4.5), (-3.5, 2), (8, 2), (8, -10), (12, -10), (12, 6), (-3.5, 6), (-3.5, 12.5)]), fill=255)
    m = np.array(m.resize((2 * R * K, 2 * R * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.35 * K))).astype(np.float32)[..., None] / 255
    key = plain.copy()
    key[..., :3] = key[..., :3] * (1 - m) + np.array([22, 18, 15]) * m
    return key


def lay(target, key, x, y):
    put(target, key, round((x + M - R) * K), round((y - R) * K))


lay(sheet, printed((24, 91)), 24, 91)
lay(sheet, printed((718, 91)), 718, 91)
for name, (x, y) in EXTRA.items():
    lay(sheet, plain if name == 'lang' else signed(name.rstrip('2')), x, y)
# The same without print, for the Arabic letters.
bare = sheet.copy()
for row in CENTERS:
    for x, y in row:
        px, py = round((x + M - R) * K), round((y - R) * K)
        spot = bare[py:py + 2 * R * K, px:px + 2 * R * K, :3]
        spot[:] = spot * (1 - inside) + blank_face * inside


def with_keys(s):
    im = Image.fromarray(s.clip(0, 255).astype(np.uint8), 'RGBA')
    f = SCALE * G / K
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    at = (round((KX - M * SCALE) * G), round(KY * G))
    # Kept inside the opening, and in its light: a little shadow under the rim.
    layer = Image.new('RGBA', base.size)
    layer.paste(im, at)
    al = np.array(layer).astype(np.float32)
    clip = np.array(Image.fromarray((hole * 255).astype(np.uint8)).resize(base.size, Image.LANCZOS)).astype(np.float32) / 255
    al[..., 3] *= clip
    return Image.alpha_composite(base, Image.fromarray(al.astype(np.uint8), 'RGBA'))


full, empty = with_keys(sheet), with_keys(bare)

# ---- Two layers. The body's upper outline, from left to right: its shoulder, the left spool, the
# type basket, the right spool, the other shoulder.
OUTLINE = [(30, 940), (39, 922), (43, 914.5), (47, 910), (48.5, 908.7), (72.5, 908.7), (74, 903), (79, 896), (87, 889), (96, 883.5), (103.5, 881),
           (106, 877), (111, 872), (119, 868), (129, 865.8), (139, 865.2), (151, 866), (163, 869), (170, 873), (180, 875.5), (190, 880), (198, 886), (202.5, 892), (204, 898),
           (225, 893.5), (250, 887), (275, 881.5), (300, 877), (320, 875.3), (337.5, 875.3), (338, 869.5), (354, 869.2), (355, 875), (371, 875.5), (372, 870), (375, 868.8),
           (391, 868.8), (393, 873), (400, 874.5), (420, 876), (450, 880), (480, 886), (505, 891.5), (527, 896.5), (528, 891), (531.5, 885.5), (538, 880.5), (548, 876), (560, 872.5),
           (565, 869.5), (575, 866.2), (587, 865.2), (598, 865.2), (610, 867), (621, 871), (628.5, 877.5), (630.5, 883.5), (639, 885), (649, 892), (655, 900), (657, 908.7),
           (684, 908.7), (686, 910), (692, 912.5), (697, 919), (706, 940)]
# Raised a little, but not on the spools' round caps, so the bright rims stay with the body and the carriage takes no trace of them.
LIFT = 1.8
front = shape([(x, y - (0.3 if 104 < x < 172 or 562 < x < 630 else LIFT)) for x, y in OUTLINE] + [(W, 940), (W, H), (-PAD, H), (-PAD, 940)], (W * Z, H * Z), Z, (PAD, 0))
front = np.array(Image.fromarray((front * 255).astype(np.uint8)).resize(full.size, Image.BICUBIC)).astype(np.float32) / 255
front = (front > 0.5).astype(np.float32)  # each pixel in one layer only: together they are the picture

pic = np.array(full).astype(np.float32)
body = pic.copy()
body[..., 3] *= front
carriage = pic.copy()
hidden = front > 0
# Row by row, the hidden part goes on from what shows beside it, between the same edges: the frame,
# the roller and the paper, whose sides are at 122 and 608.
CUTS = [(71, 122.5), (122.5, 608), (608, 660.5)]
for y in range(858 * G, 907 * G):
    for a, b in CUTS:
        x0, x1 = round((a + PAD) * G), round((b + PAD) * G)
        h = hidden[y, x0:x1]
        if not h.any():
            continue
        row = carriage[y, x0:x1]
        shown = np.flatnonzero(~h)
        if len(shown) < 6 * G:  # nothing left to go on from: the row above, a little darker
            row[h] = carriage[y - 1, x0:x1][h] * (0.985, 0.985, 0.985, 1)
            continue
        runs = np.split(shown, np.flatnonzero(np.diff(shown) > 1) + 1)
        runs = [q for q in runs if len(q) >= 5 * G] or [max(runs, key=len)]
        for x in np.flatnonzero(h):
            options = []
            for q in runs:
                d = q[0] - x if x < q[0] else x - q[-1]
                n = min(len(q), 40 * G)
                t = d % (2 * n)
                t = t if t < n else 2 * n - 1 - t
                options.append((d, q[0] + t if x < q[0] else q[-1] - t))
            options.sort()
            v = row[options[0][1]].copy()
            if len(options) > 1:  # between two parts that show, from one to the other
                k = options[0][0] / (options[0][0] + options[1][0])
                v = v * (1 - k) + row[options[1][1]] * k
            row[x] = v
carriage[hidden & (np.arange(H * G)[:, None] >= 907 * G)] = 0
# Row by row leaves streaks: soften the filled part, which is all soft shadow in the photo too.
part = slice(840 * G, 907 * G)
smooth = np.dstack([blur(carriage[part][..., i], 1.6 * G) for i in range(4)])
carriage[part] = np.where(hidden[part][..., None], smooth, carriage[part])
outside = np.ones(hidden.shape, bool)
outside[:, round((71 + PAD) * G):round((660.5 + PAD) * G)] = False
carriage[hidden & outside] = 0

# ---- The carriage in three: the frame, the sheet in it, and the bail over the sheet.
gy, gx = np.mgrid[:H * G, :W * G] / G
gx = gx - PAD
column = carriage[:, round((60 + PAD) * G), 3]
FRAME_TOP = (np.flatnonzero(column > 250).min() / G) - 1.5  # above it there is only paper and its shadow
bail = (gx > 121.6) & (gx < 608.6) & (((gy > 831) & (gy < 843.2)) | ((gy > 827) & (gy < 847) & (((gx > 193.5) & (gx < 236)) | ((gx > 495) & (gx < 535.5)))))
sheet_at = ((gy < FRAME_TOP) | ((gx > 121.6) & (gx < 608.6))) & (gy < 907)
rod = carriage.copy()
rod[~bail] = 0
paper = carriage.copy()
paper[~sheet_at] = 0
# The paper under the bail: from just above it to just below it.
a, b = round(825 * G), round(849 * G)
t = (np.arange(a, b) - a)[:, None, None] / (b - a)
across = carriage[a - 3 * G:a].mean(axis=0) * (1 - t) + carriage[b:b + 3 * G].mean(axis=0) * t
paper[a:b] = np.where((bail & sheet_at)[a:b, :, None], across, paper[a:b])
frame = carriage.copy()
frame[gy < FRAME_TOP] = 0
# The frame behind the paper goes on across it, from what shows at both sides.
across = np.flatnonzero(sheet_at[round(800 * G)])
x0, x1 = across[0], across[-1] + 1
n = 15 * G  # short of the catches at both ends
away = 4 * G  # past the paper's own shadow
for y in range(round(FRAME_TOP * G), 907 * G):
    d = np.arange(x1 - x0)
    fold = lambda k: np.where(k % (2 * n) < n, k % (2 * n), 2 * n - 1 - k % (2 * n))
    l, q = frame[y, x0 - 1 - fold(d) - away], frame[y, x1 + fold(d[::-1]) + away]
    k = (d / (x1 - x0))[:, None]
    k = k * k * (3 - 2 * k)
    frame[y, x0:x1] = l * (1 - k) + q * k

for f in OUT.glob('*.webp'):
    f.unlink()


def save(a, name, w):
    """An RGBA layer at a width, scaled premultiplied so its edges keep their color."""
    h = round(H * w / W)
    pre = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]])
    ch = np.dstack([np.array(Image.fromarray(pre[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]) if w != a.shape[1] else pre
    al = ch[..., 3:].clip(0, 255)
    rgb = np.where(al > 0.5, ch[..., :3] * 255 / np.maximum(al, 1), 0)
    Image.fromarray(np.dstack([rgb, al]).clip(0, 255).round().astype(np.uint8), 'RGBA').save(OUT / f'{name}-{w}.webp', quality=84, method=6)


for w in (480, 816, 1224, W * G):
    save(frame, 'frame', w)
    save(paper, 'sheet', w)
    save(rod, 'bail', w)
    save(body, 'body', w)
well = (60, 1026, W - 60, OPEN_BOTTOM)
for name, im in (('keys', full), ('keys-blank', empty)):
    im = im.crop([v * G for v in well]).convert('RGB')
    im.save(OUT / f'{name}.webp', quality=80, method=6)
if os.environ.get('PROOF'):  # full-size PNGs, to compare with the photo
    full.save(Path(os.environ['PROOF']) / 'full.png')
    for name, a in (('frame', frame), ('sheet', paper), ('bail', rod), ('body', body)):
        Image.fromarray(a.clip(0, 255).round().astype(np.uint8), 'RGBA').save(Path(os.environ['PROOF']) / f'{name}.png')

place = lambda x, y: [round(KX + x * SCALE, 1), round(KY + y * SCALE, 1)]
spots = {i: place(float(x), float(y)) for row, ids in zip(CENTERS, IDS) for (x, y), i in zip(row, ids)}
spots |= {n: place(x, y) for n, (x, y) in EXTRA.items()}
(ROOT / 'src/components/typewriter/picture.ts').write_text(
    '// Generated by brand-source/typewriter.py. Units are px of the typewriter photo.\n'
    f'export const SIZE = {{ width: {W}, height: {H} }};\n'
    f'export const WELL = {{ x: {well[0]}, y: {well[1]}, width: {well[2] - well[0]}, height: {well[3] - well[1]} }};\n'
    f'export const KEY = {round(60 * SCALE, 1)};\n'
    f'export const SPACE = {{ x: {place(370, 357)[0]}, y: {place(370, 357)[1]}, width: {round(516 * SCALE, 1)}, height: {round(44 * SCALE, 1)} }};\n'
    'export const SPOTS: Record<string, [number, number]> = ' + json.dumps(spots, indent=2).replace('[\n    ', '[').replace(',\n    ', ', ').replace('\n  ]', ']') + ';\n', encoding='utf-8', newline='\n')
print('done', full.size, 'units', W, H)
