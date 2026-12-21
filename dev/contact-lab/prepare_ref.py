"""Cuts the two reference photos out of their backgrounds, for the photo version of the lab.

    python dev/contact-lab/prepare_ref.py typewriter.jpg keyboard.jpg

The photos have no license: everything goes to dev/contact-lab/ref/, which git ignores.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).parent / 'ref'
OUT.mkdir(exist_ok=True)


def flood(img, seeds, tol):
    """The area joined to the seeds by similar colors."""
    im = img.copy()
    for s in seeds:
        ImageDraw.floodfill(im, s, (255, 0, 255), thresh=tol)
    return (np.array(im) == (255, 0, 255)).all(axis=2)


# Typewriter: the white around it goes, and the soft shadow beside the paper becomes a real shadow.
t = Image.open(sys.argv[1]).convert('RGB')
a = np.array(t).astype(np.float32)
light, chroma = a.min(axis=2), a.max(axis=2) - a.min(axis=2)
yy, xx = np.mgrid[:t.height, :t.width]
sheet = Image.new('L', t.size)
ImageDraw.Draw(sheet).polygon([(123, 170), (125, 136), (131, 122), (150, 111), (200, 99), (300, 86), (450, 82), (607, 79), (607, 850), (123, 850)], fill=255)
paper = np.array(sheet) > 0
grey = (chroma < 9) & (light > 120) & ~paper
m = Image.fromarray(np.where(grey, 255, 0).astype(np.uint8)).convert('RGB')
outside = np.zeros(grey.shape, bool)
for s in [(2, 2), (t.width - 3, 2), (2, 700), (t.width - 3, 700), (3, 1000), (t.width - 3, 930)]:
    if grey[s[1], s[0]]:
        outside |= flood(m, [s], 10)
# One more pixel, where it is still light: the white halo around the metal.
halo = np.zeros_like(outside)
for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
    halo |= np.roll(outside, (dy, dx), (0, 1))
outside |= halo & (light > 110) & ~paper
rgba = np.dstack([a, np.full(light.shape, 255.0)])
rgba[outside] = np.column_stack([np.zeros((outside.sum(), 3)), np.clip(250 - light[outside], 0, 255)])
Image.fromarray(rgba.astype(np.uint8), 'RGBA').save(OUT / 'typewriter.png')

# Keyboard: the beige goes, outside and between the levers. The key faces, the same beige, stay.
k = Image.open(sys.argv[2]).convert('RGB')
b = np.array(k).astype(np.float32)
bg = b[5:25, 100:600].reshape(-1, 3).mean(axis=0)
print('keyboard', k.size, 'background', bg.round())
near = np.abs(b - bg).max(axis=2) < 38
label = Image.fromarray(np.where(near, 255, 0).astype(np.uint8)).convert('RGB')
lab = np.array(label)[..., 0] > 0
faces = np.zeros_like(lab)
ROWS = {92: [24, 83, 141, 199, 258, 317, 378, 437, 497, 556, 613, 667, 718],
        160: [3, 58, 117, 176, 235, 293, 352, 411, 470, 528, 583, 637, 690, 733],
        228: [3, 62, 121, 182, 243, 305, 366, 424, 484, 543, 602, 657, 722],
        298: [12, 96, 157, 217, 279, 339, 400, 461, 521, 580, 640, 722]}
for y, xs in ROWS.items():
    for x in xs:
        faces |= (xx[:k.height, :k.width] - x) ** 2 + (yy[:k.height, :k.width] - y) ** 2 < 27 ** 2
faces |= (xx[:k.height, :k.width] > 122) & (xx[:k.height, :k.width] < 616) & (yy[:k.height, :k.width] > 336) & (yy[:k.height, :k.width] < 376)
drop = lab & ~faces
soft = np.clip((np.abs(b - bg).max(axis=2) - 14) / 60, 0, 1) * 255
al = np.where(faces, 255, soft)
Image.fromarray(np.dstack([np.where(faces[..., None], b, b * 0.55), al]).clip(0, 255).astype(np.uint8), 'RGBA').save(OUT / 'keyboard.png')
print('face color', b[150:153, 40:44].mean(axis=(0, 1)).round(), b[355, 200:500].mean(axis=0).round())
