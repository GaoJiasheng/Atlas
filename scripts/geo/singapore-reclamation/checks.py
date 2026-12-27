"""Independent checks, nothing published (docs/83 §3.3). Writes checks.json. Run after pieces.py: .venv/bin/python checks.py

MP    URA's 1998, 2008 and 2014 Master Plan boundaries against the coasts L8 (1991), L9 (2002) and L10 (2011): area, and every
      patch over 0.5 km² found in only one of the two. A plan boundary can include sea that is planned but not yet filled.
Zhang global 30 m map of reclaimed land by five-year class (Zhang 2024, CC BY 4.0): for each coloured patch from L8 on, the
      class that covers most of it should fall inside the years between the two coasts (one class of slack).
"""
import json
import shapefile
import shapely
import numpy as np
from pyproj import Transformer
from shapely.geometry import box, shape
from coast_lib import P, RAW, decode, load_geojson, lonlat, metric, polygons, to_geometry

_, rows = decode('land-sg-reclaim')
eras = {p['id']: (p, metric(to_geometry(g))) for p, _, g in rows if p['kind'] == 'land'}
out = {'mp': [], 'zhang': []}
at = lambda q: [round(v, 3) for v in lonlat(q.representative_point()).coords[0]]
for year, era in ((1998, 'L8'), (2008, 'L9'), (2014, 'L10')):
    plan, coast = metric(load_geojson(RAW / f'ura-mp{year}-planning-area.geojson')), eras[era][1]
    big = lambda g: [{'km2': round(q.area / 1e6, 2), 'at': at(q)} for q in sorted(polygons(g.buffer(-30).buffer(30)), key=lambda q: -q.area) if q.area >= 5e5]
    out['mp'].append({'plan': year, 'coast': era, 'planKm2': round(plan.area / 1e6, 1), 'coastKm2': round(coast.area / 1e6, 1),
                      'planLandAlsoCoastPct': round(100 * plan.intersection(coast).area / plan.area, 1),
                      'onlyInPlan': big(plan.difference(coast)), 'onlyInCoast': big(coast.difference(plan))})

to = Transformer.from_crs('ESRI:54004', 4326, always_xy=True)
frm = Transformer.from_crs(4326, 'ESRI:54004', always_xy=True)
x0, y0 = frm.transform(103.55, 1.1)
x1, y1 = frm.transform(104.15, 1.5)
classes = {}
for sr in shapefile.Reader(str(RAW / 'zhang/changeyear/changeyear.shp')).iterShapeRecords():
    pts, parts = np.array(sr.shape.points), list(sr.shape.parts) + [len(sr.shape.points)]
    rings = []
    for a, b in zip(parts, parts[1:]):
        r = pts[a:b]
        if len(r) >= 4 and r[:, 0].max() > x0 and r[:, 0].min() < x1 and r[:, 1].max() > y0 and r[:, 1].min() < y1:
            rings.append(shapely.Polygon(r))
    # Even-odd: later rings that lie inside earlier ones are holes.
    g = shapely.Polygon()
    for r in sorted((shapely.make_valid(r) for r in rings), key=lambda r: -r.area):
        g = g.symmetric_difference(r)
    lon = shapely.transform(g, lambda c: np.column_stack(to.transform(c[:, 0], c[:, 1])))
    classes[sr.record[0]] = metric(shapely.make_valid(lon))
    print(sr.record[0], round(classes[sr.record[0]].area / 1e6, 2), 'km² in the window')
WINDOW = {'L8': (1979, 1991), 'L9': (1991, 2002), 'L10': (2002, 2011), 'L11': (2011, 2019), 'L12': (2019, 2025)}
for r in json.loads((P / 'pieces.json').read_text())['pieces']:
    if r['project'] and r['era'] in WINDOW:
        n = int(r['era'][1:])
        raw = eras[r['era']][1].difference(eras[f'L{n - 1}'][1]).buffer(-10).buffer(10)
        patch = min(polygons(raw), key=lambda q: q.distance(metric(shapely.Point(r['at']))))
        cover = {k: patch.intersection(g).area / patch.area for k, g in classes.items()}
        top = max(cover, key=cover.get)
        lo, hi = WINDOW[r['era']]
        ok = None if sum(cover.values()) < .15 else bool(top - 5 <= hi + 2 and top >= lo - 2)
        out['zhang'].append({'era': r['era'], 'at': r['at'], 'km2': r['km2'], 'covered': round(sum(cover.values()), 2), 'mainClass': f'{top - 5}-{top}', 'agrees': ok})
z = out['zhang']
out['zhangSummary'] = {'patches': len(z), 'agree': sum(1 for v in z if v['agrees']), 'disagree': sum(1 for v in z if v['agrees'] is False), 'notCovered': sum(1 for v in z if v['agrees'] is None)}
(P / 'checks.json').write_text(json.dumps(out, indent=1) + '\n')
for m in out['mp']:
    print(json.dumps(m))
print(out['zhangSummary'])
for v in z:
    if v['agrees'] is not True:
        print(v)
