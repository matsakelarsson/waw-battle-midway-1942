# Land of Midway in June 1942 from Heinl's map "Midway Islands, June, 1942"
# (Marines at Midway, 1948, face p. 18; Internet Archive MarinesAtMidway,
# leaf n25, downloads/topo-heinl-map1-ia.jpg). Land is tinted blue on that map
# and the sea left white. Writes downloads/map1942-mask.pgm: one byte a pixel at
# a third of the scan's size, 0 sea, 1 Sand Island, 2 Eastern Island, 3 and 4
# the two islets off Brooks Channel. research/map1942.mjs reads it.
#   python3 -I research/map1942_mask.py
# Reads pixels only; needs Pillow.
import os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'downloads', 'topo-heinl-map1-ia.jpg')
OUT = os.path.join(HERE, 'downloads', 'map1942-mask.pgm')
Image.MAX_IMAGE_PIXELS = None
im = Image.open(SRC).convert('RGB')
W0, DOWN = im.width, 3
im = im.resize((im.width // DOWN, im.height // DOWN), Image.BOX)
OV = W0 / 1263 / DOWN   # cells per "overview" pixel (the scan scaled to 1263 wide)
r, g, b = im.split()
tint = ImageChops.multiply(ImageChops.subtract(b, r).point(lambda v: 255 if v > 12 else 0), r.point(lambda v: 255 if v < 225 else 0))
ink = im.convert('L').point(lambda v: 255 if v < 110 else 0)
land = ImageChops.lighter(tint, ink)
# An opening drops the leader lines, the piers and the mole off Sand Island's
# north-east corner and thin ink (about 35 m for the islands, 6 m for the thin
# islets); a closing of about 28 m then fills the notches that symbols drawn
# on the shore leave.
def opening(im, n): return im.filter(ImageFilter.MinFilter(n)).filter(ImageFilter.MaxFilter(n))
def closing(im, n): return im.filter(ImageFilter.MaxFilter(n)).filter(ImageFilter.MinFilter(n))
opened = {11: closing(opening(land, 11), 9), 3: opening(land, 3)}
seeds = {1: (200, 760), 2: (1150, 620), 3: (655, 610), 4: (787, 625)}
out = Image.new('L', land.size, 0)
for k, (sx, sy) in seeds.items():
    comp = opened[11 if k <= 2 else 3].copy()
    near = [(abs(dx) + abs(dy), (int(sx * OV) + dx, int(sy * OV) + dy)) for dx in range(-30, 31) for dy in range(-30, 31)]
    xy = next((q for _, q in sorted(near) if comp.getpixel(q) == 255), None)   # the nearest land within ~5 overview px
    if xy is None:
        sys.exit(f'seed {k} at {sx},{sy} is not on land')
    ImageDraw.floodfill(comp, xy, 128)
    comp = comp.point(lambda v: 255 if v == 128 else 0)
    sea = comp.copy()
    ImageDraw.floodfill(sea, (0, 0), 64)          # the sea round it, from the corner
    whole = sea.point(lambda v: 0 if v == 64 else 255)   # the island with its holes filled
    out.paste(k, mask=whole)
with open(OUT, 'wb') as f:
    f.write(b'P5\n%d %d\n255\n' % (out.width, out.height))
    f.write(out.tobytes())
print(f'{OUT}: {out.width} x {out.height}, {OV:.4f} cells per overview px')
