"""Builds the grain sources of the particles experiment. Run from the project root:

    python brand-source/particles.py path/to/daralrahmah.png

Writes src/assets/particles/*.webp. The originals are only read. The argument is
src/assets/daralrahmah.svg drawn 760px wide on a transparent background (Pillow does not read SVG).
Ghazi's sticker and the clock tower need no copy: the page reads the WebP files the project has.
"""
import sys
from pathlib import Path
from PIL import Image

OUT = Path('src/assets/particles')
OUT.mkdir(exist_ok=True)


def fit(image, size):
    """Trimmed to its content, longest side = size. Premultiplied, so transparent pixels do not tint edges."""
    image = image.crop(image.getchannel('A').getbbox())
    k = size / max(image.size)
    size = (round(image.width * k), round(image.height * k))
    return image.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')


def save(name, image, size, quality=86):
    fit(image, size).save(OUT / f'{name}.webp', quality=quality, method=6)


logos = {
    'knowledgex': 'src/assets/kx.png',
    'kerneltics': 'src/assets/ker.png',
    'discover-makkah': 'src/assets/discoverMakkah.png',
    'jathwah': 'src/assets/Jathwah.2a2058d77e1d329762a6.png',
    'quote': 'src/assets/qoute.png',
    'dar-alrahmah': sys.argv[1],
}
for name, path in logos.items():
    save(name, Image.open(path).convert('RGBA'), 760)

key = Image.open('src/assets/brand/keycap-light-base.webp').convert('RGBA')
key.alpha_composite(Image.open('src/assets/brand/keycap-light-face.webp').convert('RGBA'))
save('keycap', key, 597, 92)

# The typewriter's four layers put together, with a shorter sheet: the page cuts its top into grains.
size = (1224, 2031)
machine = Image.new('RGBA', size)
for layer in ('frame', 'sheet', 'bail', 'body'):
    machine.alpha_composite(Image.open(f'src/assets/contact/{layer}-1224.webp').convert('RGBA'))
save('typewriter', machine.crop((0, 560, 1224, 2031)), 1200)
