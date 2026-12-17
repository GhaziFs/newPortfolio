"""Builds the hero portrait files from src/assets/ghaziDev.jpg. The original is never changed.

    python brand-source/portrait.py

Writes to src/assets/portrait/:
- ghazi-{original,lifted}-{560,900,1400}.webp: the photo as is, and with a very slight brightness lift
  (gamma 0.75), so Ghazi can pick one. Same framing as the original.
- portrait-fade.webp: the photo's mask. Opaque core, fading out near the edges.
- portrait-dots.webp: the ink dots' mask. Halftone dots in the edge band: none in the core, largest
  where the photo fades, shrinking to nothing at the outer edge.
Both masks have the photo's aspect ratio and are stretched over it with mask-size: 100% 100%.
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src/assets/ghaziDev.jpg'
OUT = ROOT / 'src/assets/portrait'
OUT.mkdir(exist_ok=True)

photo = Image.open(SRC).convert('RGB')
W0, H0 = photo.size

# Photos.
lifted = Image.fromarray(((np.asarray(photo, dtype=float) / 255) ** 0.75 * 255).round().astype('uint8'))
for name, img in (('original', photo), ('lifted', lifted)):
    for w in (560, 900, 1400):
        h = round(H0 * w / W0)
        img.resize((w, h), Image.LANCZOS).save(OUT / f'ghazi-{name}-{w}.webp', quality=80, method=6)

# Masks. Distances are shares of the width, measured from the edge of a rectangle with rounded
# corners, so the dissolve follows the frame and turns softly at the corners.
MW = 1000
MH = round(H0 * MW / W0)
BAND = 0.15 * MW         # the edge band where the photo turns into dots
FADE_IN, FADE_OUT = 0.115 * MW, 0.02 * MW   # photo: opaque inside FADE_IN, gone at FADE_OUT
CELL = MW / 80           # dot grid: about 6px apart at 500px wide, like the halftone texture


def depth(x, y):
    """How far (x, y) is inside the frame, in mask pixels, with rounded corners."""
    hw, hh = MW / 2 - BAND, MH / 2 - BAND
    dx = np.maximum(np.abs(x - MW / 2) - hw, 0)
    dy = np.maximum(np.abs(y - MH / 2) - hh, 0)
    return BAND - np.hypot(dx, dy)


def smooth(e0, e1, v):
    t = np.clip((v - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


ys, xs = np.mgrid[0:MH, 0:MW] + 0.5
fade = smooth(FADE_OUT, FADE_IN, depth(xs, ys))
Image.merge('RGBA', [Image.new('L', (MW, MH), 0)] * 3 + [Image.fromarray((fade * 255).round().astype('uint8'))]) \
    .resize((MW // 2, MH // 2), Image.LANCZOS).save(OUT / 'portrait-fade.webp', lossless=True)

# Dots, drawn 4x and scaled down for clean edges. Offset rows, like printed halftone.
S = 4
dots = Image.new('L', (MW * S, MH * S), 0)
draw = ImageDraw.Draw(dots)
rmax = CELL * 0.4
PEAK = 0.55
for j, cy in enumerate(np.arange(CELL / 2, MH, CELL * 0.866)):
    for cx in np.arange(CELL / 2 + (CELL / 2 if j % 2 else 0), MW, CELL):
        u = float(depth(np.array(cx), np.array(cy)))
        if u <= 0 or u >= BAND:
            continue
        f = u / BAND  # 0 at the outer edge, 1 where the core starts
        # Nothing where the core starts, largest where the photo is half gone, shrinking to nothing
        # at the edge.
        size = f / PEAK if f < PEAK else (1 - f) / (1 - PEAK)
        size = size ** 0.9
        r = rmax * size
        if r < 0.35:
            continue
        draw.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=255)
alpha = dots.resize((MW, MH), Image.LANCZOS)
Image.merge('RGBA', [Image.new('L', (MW, MH), 0)] * 3 + [alpha]).save(OUT / 'portrait-dots.webp', lossless=True)

for p in sorted(OUT.iterdir()):
    print(f'{p.stat().st_size // 1024:5d} KB  {p.name}')
