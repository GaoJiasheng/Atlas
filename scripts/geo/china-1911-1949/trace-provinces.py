"""Province units from the State Department map 10743 (August 1947), [G5].

    python3 -E scripts/geo/china-1911-1949/trace-provinces.py

Reads raw/P-10743.jpg (public domain, NARA via Commons) and the control
points of `raster.provinces` in sources.json; writes
raw/P-10743-provinces.png, a flat-colour image the size of the scan in
which every pixel carries the colour of the province (or class) it belongs
to, and prints the palette for `raster.provinces` in sources.json.
georef-raster.ts then registers and vectorises that image exactly like any
coloured map (same control points, same residual report).

Nothing is drawn by hand. The map's own lines are the boundaries:
1. Masks (half resolution): red dash-dot provincial boundaries, dark
   dash-dot international boundaries (and dark lettering, harmless), and the
   blue sea (blue pixels after a morphological opening, so the thin blue
   rivers do not cut provinces; only water bodies of SEA_MIN_PX or more, so
   lakes stay inside their province).
2. Distance of every land pixel to the nearest red or dark line pixel. The
   provinces are the basins of that surface: a seeded watershed
   (scikit-image) floods each province from its seed points and the floods
   meet on the ridge, which is the centre line of the map's dash-dot line.
   The gaps of a dash-dot pattern are only saddles in the surface, so they do
   not let one province run into the next (a flood-fill would).
3. Each province has one or more interior seed points (lng, lat; SEEDS
   below), turned into pixels by a quadratic polynomial fitted on the control
   points, moved to the pixel furthest from any line within SEARCH_PX (the
   bottom of the basin, away from lettering) and widened to a disk of SEED_PX.
4. Lettering and city symbols inside a province are small dark islands: local
   ridges that the flood goes round.
5. Neighbouring countries are seeded too, so that no province floods round
   the whole map; then every neighbour pixel within REACH_PX of a province is
   handed to the nearest province. compose.ts clips every province to the
   CShapes outline of China (and lays the OHM outline of Outer Mongolia over
   it), so the outer border always comes from those datasets, never from this
   map, and REACH_PX only has to cover the gap between the two outlines.
   Sea pixels within SEA_REACH_PX of a province are handed over the same way,
   so the coast is the CShapes / Natural Earth coast, not this map's.
"""
import json
import sys

import numpy as np
from PIL import Image
from scipy import ndimage
from skimage.segmentation import watershed

Image.MAX_IMAGE_PIXELS = None
DIR = 'scripts/geo/china-1911-1949'
SEED_PX = 6  # at half resolution (about 1.8 km per pixel)
SEARCH_PX = 30
REACH_PX = 40
SEA_REACH_PX = 20
SEA_MIN_PX = 100_000

# Province (1947 units of the map) -> an interior point [lng, lat], well inside it.
SEEDS = {
    'hopeh': [[115.5, 38.6]], 'shantung': [[118.0, 36.3]], 'honan': [[113.5, 33.8]], 'shansi': [[112.3, 37.5]],
    'shensi': [[108.9, 34.5], [109.5, 37.0]], 'kansu': [[105.3, 35.0], [99.0, 39.5]], 'ningsia': [[104.0, 40.0]],
    'tsinghai': [[97.0, 35.5]], 'sinkiang': [[85.0, 41.0]], 'suiyuan': [[110.0, 41.2]], 'chahar': [[115.3, 42.3]],
    'jehol': [[118.5, 41.5]], 'kiangsu': [[119.5, 33.2]], 'anhwei': [[117.2, 31.8]], 'chekiang': [[120.0, 29.3]],
    'fukien': [[118.0, 26.5]], 'kiangsi': [[115.8, 27.5]], 'hupeh': [[112.5, 31.0]], 'hunan': [[112.0, 27.5]],
    'kwangtung': [[113.5, 23.6], [109.7, 19.2]], 'kwangsi': [[108.5, 23.8]], 'yunnan': [[101.5, 24.5]],
    'kweichow': [[106.7, 26.8]], 'szechwan': [[105.0, 30.5]], 'sikang': [[99.5, 30.5]], 'tibet': [[88.0, 31.5]],
    'taiwan': [[121.0, 23.7]],
    'liaoning': [[122.8, 41.3]], 'antung': [[124.9, 40.9]], 'liaopeh': [[122.3, 43.8]], 'kirin': [[126.6, 43.4]],
    'sungkiang': [[129.0, 45.0]], 'hokiang': [[131.0, 46.8]], 'heilungkiang': [[127.5, 48.6]], 'nunkiang': [[124.3, 47.2]],
    'hsingan': [[120.3, 49.5]],
    # Neighbours, so that no province floods round the whole map.
    '_mongolia': [[103.0, 46.5]], '_tuva': [[94.0, 51.5]], '_korea': [[127.0, 38.5]], '_ussr': [[90.0, 52.5], [130.0, 50.5], [80.0, 46.0]],
    '_india': [[80.0, 25.0]], '_burma': [[96.0, 22.0]], '_indochina': [[104.0, 19.5]],
}

manifest = json.load(open(f'{DIR}/sources.json'))
cps = manifest['raster']['provinces']['controlPoints']
img = Image.open(f'{DIR}/raw/P-10743.jpg').convert('RGB')
W, H = img.size
half = np.asarray(img.resize((W // 2, H // 2), Image.BILINEAR)).astype(np.int16)
r, g, b = half[..., 0], half[..., 1], half[..., 2]

red = ((r - g) > 45) & ((r - b) > 30)
dark = (r + g + b) < 330
water = ndimage.binary_opening((b - r) > 35, structure=np.ones((7, 7), bool))
# Sea = the large water bodies; lakes (Qinghai Lake, Dongting, Poyang...) stay in their province.
water_parts, _ = ndimage.label(water)
sizes = np.bincount(water_parts.ravel())
sea = np.isin(water_parts, np.nonzero(sizes >= SEA_MIN_PX)[0][1:])
lines = red | dark
dist = ndimage.distance_transform_edt(~lines)
land = ~sea

# lng, lat -> pixel: quadratic polynomial on the control points (seed placement only).
ll = np.array([c['lnglat'] for c in cps], float)
px = np.array([c['svg'] for c in cps], float)
terms = lambda lng, lat: np.stack([np.ones_like(lng), lng, lat, lng * lng, lng * lat, lat * lat], -1)
coef, *_ = np.linalg.lstsq(terms(ll[:, 0], ll[:, 1]), px, rcond=None)

names = list(SEEDS)
markers = np.zeros(dist.shape, np.int32)
hh, ww = dist.shape
yy, xx = np.mgrid[-SEED_PX:SEED_PX + 1, -SEED_PX:SEED_PX + 1]
disk = np.hypot(yy, xx) <= SEED_PX
for k, name in enumerate(names, start=1):
    for lng, lat in SEEDS[name]:
        x, y = terms(np.array(lng), np.array(lat)) @ coef
        hx, hy = int(round(x / 2)), int(round(y / 2))
        # Move the seed to the pixel furthest from any line within SEARCH_PX: the bottom of its basin, clear of lettering.
        box = dist[hy - SEARCH_PX:hy + SEARCH_PX + 1, hx - SEARCH_PX:hx + SEARCH_PX + 1] * (np.hypot(*np.mgrid[-SEARCH_PX:SEARCH_PX + 1, -SEARCH_PX:SEARCH_PX + 1]) <= SEARCH_PX)
        dy, dx = np.unravel_index(np.argmax(box), box.shape)
        hx, hy = hx - SEARCH_PX + dx, hy - SEARCH_PX + dy
        if not (SEED_PX <= hx < ww - SEED_PX and SEED_PX <= hy < hh - SEED_PX) or not land[hy, hx]:
            sys.exit(f'seed {name} {lng},{lat} is off the map or at sea (pixel {hx},{hy})')
        win = markers[hy - SEED_PX:hy + SEED_PX + 1, hx - SEED_PX:hx + SEED_PX + 1]
        win[disk & land[hy - SEED_PX:hy + SEED_PX + 1, hx - SEED_PX:hx + SEED_PX + 1] & ~lines[hy - SEED_PX:hy + SEED_PX + 1, hx - SEED_PX:hx + SEED_PX + 1]] = k
filled = watershed(-dist, markers, mask=land).astype(np.int16)
filled[sea] = 0
foreign = np.isin(filled, [k for k, name in enumerate(names, start=1) if name.startswith('_')])
chinese = land & ~foreign & (filled > 0)
near, (iy, ix) = ndimage.distance_transform_edt(~chinese, return_indices=True)
reach = (foreign & (near <= REACH_PX)) | (sea & (near <= SEA_REACH_PX))
filled[reach] = filled[iy[reach], ix[reach]]

# Flat colours: class k -> a distinct colour; 0 (sea) -> blue.
def colour(k):
    if k == 0:
        return (90, 140, 200)
    return ((k * 53) % 200 + 30, (k * 97) % 200 + 30, (k * 151) % 200 + 30)

lut = np.array([colour(k) for k in range(len(names) + 1)], np.uint8)
rgb = lut[filled]
out = Image.fromarray(rgb).resize((W, H), Image.NEAREST)
out.save(f'{DIR}/raw/P-10743-provinces.png')
palette = {'#%02x%02x%02x' % colour(k): (names[k - 1] if k else '_sea') for k in range(len(names) + 1)}
areas = {names[k - 1]: int((filled == k).sum()) for k in range(1, len(names) + 1)}
print(json.dumps({'palette': palette, 'pixels': areas, 'seeds': int(sum(len(v) for v in SEEDS.values()))}, indent=1))
