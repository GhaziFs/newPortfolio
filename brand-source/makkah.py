"""Builds the sticker of the "from Makkah" section. Run from the project root:

    python brand-source/makkah.py path/to/makkah-sticker-orange-sky.png

Writes src/assets/sticker/makkah-sticker-*.webp, to match Ghazi's sticker in the hero:
- the same canvas (960 x 1048), with the sticker as wide as his and cut at the top and right edges;
- the outer white edge in the accent color. Only the band that touches the outside: the white
  around the sky and inside the photo stays white.
"""
import sys
import numpy as np
from PIL import Image

ACCENT = np.array([0xFF, 0x4F, 0x1F], np.float32)
BAND = 17  # px, the thickness of the white edge in the original
W, H = 960, 1048
LEFT = 115  # where Ghazi's sticker starts on that canvas

a = np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32)
rgb, al = a[..., :3], a[..., 3]
light = rgb.max(axis=2)

# Walk in from the outside, one pixel at a time, over light pixels only. Every other step also goes
# diagonally, so the walk is about as deep in every direction.
near = al == 0
band = np.zeros_like(near)
for step in range(BAND):
    grown = near.copy()
    grown[1:] |= near[:-1]; grown[:-1] |= near[1:]
    grown[:, 1:] |= near[:, :-1]; grown[:, :-1] |= near[:, 1:]
    if step % 2:
        grown[1:, 1:] |= near[:-1, :-1]; grown[1:, :-1] |= near[:-1, 1:]
        grown[:-1, 1:] |= near[1:, :-1]; grown[:-1, :-1] |= near[1:, 1:]
    new = grown & ~near & ((light > 90) | (al < 255))
    band |= new
    near |= new
rgb[band] = ACCENT * (light[band] / 255)[:, None]
edge = (al > 0) & (al < 255)  # half-transparent pixels carry a cyan cast
rgb[edge] = ACCENT

# Scaled premultiplied, so what the transparent pixels hide does not bleed into the edge.
pre = np.dstack([rgb * al[..., None] / 255, al])
x0 = int(np.where(al > 128)[1].min())
for w in (480, 720, W):
    k = w / W
    size = round(1024 * k * (W - LEFT) / (1024 - x0))
    h = round(H * k)
    canvas = np.zeros((h, w, 4), np.float32)
    for i in range(4):
        ch = np.array(Image.fromarray(pre[..., i]).resize((size, size), Image.LANCZOS))
        part = ch[:h, -w:]
        canvas[:part.shape[0], w - part.shape[1]:, i] = part
    A = np.clip(canvas[..., 3:], 0, 255)
    C = np.where(A > 0.5, canvas[..., :3] * 255 / np.maximum(A, 1), 0)
    img = np.dstack([np.clip(C, 0, 255), A]).round().astype(np.uint8)
    Image.fromarray(img, 'RGBA').save(f'src/assets/sticker/makkah-sticker-{w}.webp', quality=82, method=6)
    ys, xs = np.where(img[..., 3] > 128)
    print(w, img.shape, 'sticker', xs.min(), xs.max(), ys.min(), ys.max())
