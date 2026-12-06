"""Find graticule intersections on a scanned map, as control points.

    python3 -E scripts/geo/china-1911-1949/graticule-points.py <image> <seeds.json> <lons> <lats> [window]

`seeds.json`: [{"name", "lnglat": [lng, lat], "svg": [x, y]}, ...], a few
points read roughly off the map (city symbols). A Lambert conformal conic
(standard parallels 25 / 47 N) + affine model fitted on the seeds predicts
where each meridian / parallel crossing of the `lons` x `lats` grid (comma
lists of degrees) falls; around each prediction the thin dark graticule lines
are found (Hough transform on a dark-pixel mask inside `window` px) and
intersected. Crossings where two lines are not found cleanly are skipped.
The model is refitted on the found crossings after each pass, so seeds only
need to be within a few tens of pixels. Prints the control points as JSON
(`name`, `lnglat`, `svg` = pixel x, y) for sources.json.
"""
import json
import math
import sys

import cv2
import numpy as np

img_path, seeds_path, lons_s, lats_s = sys.argv[1:5]
window = int(sys.argv[5]) if len(sys.argv) > 5 else 40
img = cv2.imread(img_path, cv2.IMREAD_COLOR)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.int32)
seeds = json.load(open(seeds_path))
lons = [float(v) for v in lons_s.split(',')]
lats = [float(v) for v in lats_s.split(',')]

R = 6371.0
p1, p2, lat0, lon0 = map(math.radians, (25, 47, 35, 105))
n = math.log(math.cos(p1) / math.cos(p2)) / math.log(math.tan(math.pi / 4 + p2 / 2) / math.tan(math.pi / 4 + p1 / 2))
F = math.cos(p1) * math.tan(math.pi / 4 + p1 / 2) ** n / n
rho0 = R * F / math.tan(math.pi / 4 + lat0 / 2) ** n


def lcc(lng, lat):
    rho = R * F / math.tan(math.pi / 4 + math.radians(lat) / 2) ** n
    t = n * (math.radians(lng) - lon0)
    return rho * math.sin(t), rho0 - rho * math.cos(t)


def fit(points):
    A = np.array([[*lcc(*p['lnglat']), 1.0] for p in points])
    B = np.array([p['svg'] for p in points], dtype=float)
    coef, *_ = np.linalg.lstsq(A, B, rcond=None)
    return lambda lng, lat: np.array([*lcc(lng, lat), 1.0]) @ coef


def crossing(x, y):
    h, w = gray.shape
    x0, y0 = int(x) - window, int(y) - window
    if x0 < 0 or y0 < 0 or x0 + 2 * window >= w or y0 + 2 * window >= h:
        return None
    win = gray[y0:y0 + 2 * window, x0:x0 + 2 * window]
    # Dark relative to the local background: thin lines are 30+ levels darker.
    bg = cv2.medianBlur(win.astype(np.uint8), 9).astype(np.int32)
    mask = ((bg - win) > 25).astype(np.uint8) * 255
    lines = cv2.HoughLines(mask, 1, np.pi / 360, int(window * 1.1))
    if lines is None:
        return None
    picked = []
    for rho, theta in lines[:, 0]:
        if all(abs(math.sin(theta - t)) > 0.5 for _, t in picked) and len(picked) < 2:
            picked.append((rho, theta))
        if len(picked) == 2:
            break
    if len(picked) < 2:
        return None
    (r1, t1), (r2, t2) = picked
    M = np.array([[math.cos(t1), math.sin(t1)], [math.cos(t2), math.sin(t2)]])
    sx, sy = np.linalg.solve(M, [r1, r2])
    return x0 + sx, y0 + sy


points = seeds
for _ in range(3):
    model = fit(points)
    found = []
    for lat in lats:
        for lng in lons:
            px, py = model(lng, lat)
            hit = crossing(px, py)
            if hit and math.hypot(hit[0] - px, hit[1] - py) < window * 0.8:
                found.append({'name': f'{lng:g}E {lat:g}N', 'lnglat': [lng, lat], 'svg': [round(hit[0], 1), round(hit[1], 1)], 'off': round(math.hypot(hit[0] - px, hit[1] - py), 1)})
    if len(found) >= 6:
        points = found
for p in points:
    p.pop('off', None)
print(json.dumps(points, indent=1))
