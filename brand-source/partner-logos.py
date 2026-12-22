"""Makes the one-color logos of the Makkah section (src/assets/makkah/) from the originals, which
stay as they are outside the project.

    python brand-source/partner-logos.py <folder with the originals>

The site paints them in the text's color through their alpha (Makkah.tsx), so only the alpha counts:
- kahatain: its shapes are apart from each other, so its own alpha is enough.
- wadi-makkah: its waves overlap, and in one flat color they would melt together. The darker a color
  is in the original, the more solid it is here, so every overlap still shows.
The small lines of text under both are left out: at this size they are a smudge.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path(sys.argv[1])
OUT = Path(__file__).parent.parent / 'src/assets/makkah'
LIGHTEST = 0.45  # how solid the lightest wave is


def save(name, alpha, width):
    img = Image.new('RGBA', alpha.size, (17, 17, 19, 0))
    img.putalpha(alpha)
    img = img.crop(alpha.getbbox())
    if img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img.save(OUT / f'{name}.webp', lossless=True, method=6)
    print(name, img.size)


def above_text(img):
    """The logo above its first empty row, counted from the bottom half: the mark without the text."""
    rows = np.array(img.getchannel('A')).max(axis=1) > 8
    empty = [y for y in range(img.height // 2, img.height) if not rows[y]]
    return img.crop((0, 0, img.width, empty[0]))


kahatain = above_text(Image.open(SRC / 'كهاتين.png').convert('RGBA'))
save('kahatain', kahatain.getchannel('A'), 360)

wadi = above_text(Image.open(SRC / 'وادي مكة.png').convert('RGBA'))
a = np.array(wadi).astype(float)
light = (a[..., :3] @ [0.2126, 0.7152, 0.0722])
solid = a[..., 3] > 200
lo, hi = np.percentile(light[solid], [2, 98])
tone = 1 - np.clip((light - lo) / (hi - lo), 0, 1) * (1 - LIGHTEST)
save('wadi-makkah', Image.fromarray((a[..., 3] * tone).round().astype('uint8')), 360)
