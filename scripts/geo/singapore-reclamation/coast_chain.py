"""The island coast by date (docs/83 §3.3): public/geo/land-sg-reclaim.json, 13 eras L0-L12.

L0-L5  decoded from public/geo/land-sg-history.json, plus the detached islands of L6 (17 Oct 1973): every L6 piece
       of at least 0.02 km² that stays clear of the main island and of every L0-L5 coast (the rule of
       ../singapore-land-use/historic-islands.py). `certainty: approximate`.
L6-L11 decoded from public/geo/land-sg-modern.json.
L12    L11 changed only where URA's Master Plan 2025 boundary differs from its 2019 one: areas new in 2025 are added
       only where the 2025 Landsat image shows land, reaching over 60 m (two pixels) past the 2019 shore; areas under
       0.1 km² are dropped; unchanged shore stays the same line. Every rejected area is listed in coast-chain.json.
Both source files are only read; tests/singapore-reclamation-geo.test.ts compares the result with them.
Run: .venv/bin/python coast_chain.py <path of URA's MP2019 planning-area GeoJSON (four-taps raw/)>
"""
import json
import sys
import numpy as np
import rasterio
import shapely
from rasterio.features import shapes
from pyproj import Transformer
from shapely.geometry import shape
from coast_lib import GEO, P, RAW, WORK, decode, load_geojson, lonlat, metric, polygons, to_geometry, union, write_topology

NAME = 'land-sg-reclaim'
SUB = 11  # grid cells per cell of land-sg-modern's grid: its points stay exact, land-sg-history's move under 0.3 m; 11 leaves no ring crossing itself
STARTS = [None, '1823-01-01', '1887-01-01', '1912-01-01', '1937-01-01', '1961-01-01', '1973-10-17', '1979-10-31',
          '1991-04-28', '2002-10-11', '2011-02-14', '2019-11-18', '2025-12-01']


def image_land():
    with rasterio.open(WORK / 'landsat-2025.tif') as src:
        data, trs, crs = src.read(1), src.transform, src.crs
    back = Transformer.from_crs(crs, 4326, always_xy=True)

    def part(value):
        g = shapely.union_all([shape(s) for s, v in shapes(data, mask=data == value, transform=trs)])
        return metric(shapely.transform(g, lambda c: np.column_stack(back.transform(c[:, 0], c[:, 1]))))
    return part(1), part(2)


def describe(p):
    c = lonlat(p.representative_point())
    return {'km2': round(p.area / 1e6, 3), 'at': [round(c.x, 4), round(c.y, 4)]}


grid, modern = decode('land-sg-modern')
_, history = decode('land-sg-history')
transform = {'scale': [v / SUB for v in grid['scale']], 'translate': grid['translate']}
H = {p['id']: g for p, _, g in history if p['kind'] == 'land'}
M = {p['id']: g for p, _, g in modern if p['kind'] == 'land'}
mask = next(g for p, _, g in modern if p['kind'] == 'mask')
old = {k: metric(to_geometry(v)) for k, v in H.items()}
early = union(list(old.values()))
islands = []
for poly in M['L6']:
    g = metric(to_geometry([poly]))
    if g.area >= 20000 and g.distance(old['L5']) > 100 and not g.intersects(early):
        islands.append(poly)
print('islands of 1973 added to L0-L5:', len(islands), round(sum(metric(to_geometry([p])).area for p in islands) / 1e6, 2), 'km²')

mp19, mp25 = metric(load_geojson(sys.argv[1])), metric(load_geojson(RAW / 'ura-mp2025-planning-area.geojson'))
L11 = metric(to_geometry(M['L11']))
seen, unknown = image_land()
opened = lambda g: g.buffer(-15).buffer(15)
report = {'added': [], 'rejected': [], 'removed': []}
new = []
for area in polygons(opened(mp25.difference(mp19).difference(L11))):
    if area.area < 1e5:
        continue
    # Land in the image, more than two pixels (60 m) outside the 2019 shore: a one-pixel fringe along the old shore is no proof.
    fresh = [q for q in polygons(opened(area.intersection(seen).difference(L11.buffer(60)))) if q.area >= 1e5]
    kept = [q for q in polygons(opened(area.intersection(seen))) if q.area >= 1e5 and any(q.intersects(f) for f in fresh)]
    for q in kept:
        report['added'].append({**describe(q), 'cloudKm2': round(q.intersection(unknown).area / 1e6, 3)})
    for q in polygons(opened(area.difference(union(kept)) if kept else area)):
        if q.area >= 1e5:
            report['rejected'].append({**describe(q), 'cloudKm2': round(q.intersection(unknown).area / 1e6, 3)})
    new += kept
gone = [q for q in polygons(opened(mp19.difference(mp25).intersection(L11))) if q.area >= 1e5]
report['removed'] = [describe(q) for q in gone]
# Planned but still water in 2019's own boundary (land-sg-modern L11 is the plan, not an image): listed, not changed in the
# coast, but pieces.py does not colour it (work/still-water.geojson).
still = [q for q in polygons(opened(L11.difference(seen.buffer(60)).difference(unknown.buffer(60)))) if q.area >= 1e5]
report['planned2019StillWater'] = [describe(q) for q in still]
(WORK / 'still-water.geojson').write_text(json.dumps(shapely.geometry.mapping(lonlat(union(still)))))
if new or gone:
    # Close the seam: the new area reaches the old shore, then join in the metric plane and drop slivers.
    grown = union([q.buffer(40, join_style='mitre') for q in new]).intersection(union([mp25, *new])) if new else union(new)
    L12 = union([L11, grown])
    if gone:
        L12 = L12.difference(union(gone))
    L12 = union([shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > 20000]) for p in polygons(L12) if p.area >= 20000])
else:
    L12 = L11
changed = L12.symmetric_difference(L11)


def rings(poly):
    return [list(r.coords) for r in (poly.exterior, *poly.interiors)]


def l12_polygons():
    """L11's own vertices wherever the shore did not change; only the changed stretch is simplified (10 m)."""
    out = []
    near = changed.buffer(1)
    for p in polygons(L12):
        parts = []
        for r in (p.exterior, *p.interiors):
            pts, keep = list(r.coords), []
            # Vertices of the unchanged shore stay; runs inside the changed area are simplified between their ends.
            flags = [bool(near.contains(shapely.Point(c))) for c in pts]
            i = 0
            while i < len(pts):
                if not flags[i]:
                    keep.append(pts[i])
                    i += 1
                    continue
                j = i
                while j < len(pts) and flags[j]:
                    j += 1
                run = pts[max(0, i - 1):min(len(pts), j + 1)]
                line = list(shapely.simplify(shapely.LineString(run), 10).coords) if len(run) > 2 else run
                keep.extend(line[(1 if i else 0):(-1 if j < len(pts) else None)])
                i = j
            if keep[0] != keep[-1]:
                keep.append(keep[0])
            parts.append([list(c) for c in shapely.get_coordinates(lonlat(shapely.LineString(keep)))])
        out.append(parts)
    return out


L12_polys = l12_polygons() if new or gone else M['L11']
features = [({'kind': 'mask'}, 'MultiPolygon', mask)]
SRC = {**{f'L{i}': ['G1', 'G2'] for i in range(6)}, **{f'L{i}': ['G2'] for i in range(6, 12)}, 'L12': ['G2', 'D1', 'D2']}
for i in range(13):
    k = f'L{i}'
    props = {'kind': 'land', 'id': k}
    if STARTS[i]:
        props['from'] = STARTS[i]
    if i < 12:
        props['to'] = STARTS[i + 1]
    props['src'] = SRC[k]
    if i < 6:
        props['certainty'] = 'approximate'
    features.append((props, 'MultiPolygon', H[k] + islands if i < 6 else M[k] if i < 12 else L12_polys))
features.append(({'kind': 'coast-today'}, 'MultiLineString', [p[0] for p in L12_polys]))
size, arcs = write_topology(GEO / f'{NAME}.json', NAME, transform, features)
_, written = decode(NAME)
areas = {p['id']: round(metric(to_geometry(g)).area / 1e6, 2) for p, _, g in written if p['kind'] == 'land'}
report = {'bytes': size, 'arcs': arcs, 'gridMetres': [round(transform['scale'][0] * 111195, 2), round(transform['scale'][1] * 110574, 2)], 'islandsAdded': len(islands), 'areasKm2': areas, 'L12': report}
(P / 'coast-chain.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=1))
