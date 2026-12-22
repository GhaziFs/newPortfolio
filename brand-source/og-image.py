"""Builds the share image (public/og-image.png, 1200x630): the light keycap, both layers, centred on paper.

Run from the project root: python brand-source/og-image.py
"""
from PIL import Image

PAPER = '#f1efea'  # --gs-paper, light mode, in src/index.css
SIZE = (1200, 630)
KEY_HEIGHT = 430  # leaves 100px above and below; the source is 580px high, so it is never enlarged

key = Image.open('src/assets/brand/keycap-light-base.webp').convert('RGBA')
key.alpha_composite(Image.open('src/assets/brand/keycap-light-face.webp').convert('RGBA'))
# Crop to the visible key: near-transparent specks outside it would push it off centre.
key = key.crop(key.getchannel('A').point(lambda a: 255 if a > 128 else 0).getbbox())
key = key.resize((round(key.width * KEY_HEIGHT / key.height), KEY_HEIGHT), Image.LANCZOS)

image = Image.new('RGBA', SIZE, PAPER)
image.alpha_composite(key, ((SIZE[0] - key.width) // 2, (SIZE[1] - key.height) // 2))
image.convert('RGB').save('public/og-image.png', optimize=True)
