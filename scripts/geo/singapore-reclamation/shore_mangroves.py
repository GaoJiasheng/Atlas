"""Two more layers (docs/83 §3.4). Run after coast_chain.py: .venv/bin/python shore_mangroves.py

sg-rc-shore-1819     the open-sea shore of the main island in L0 (land-sg-history), river mouths and creeks up to 300 m wide
                     bridged so that river banks are not drawn as coast. Line, `f` 1819.1.
sg-rc-mangroves-2020 Global Mangrove Watch v3.0, year 2020 (CC BY 4.0): pixels of value 1 as polygons, kept within 250 m of the
                     2025 coast (mangroves stand in the tidal strip; Johor's side of the strait is farther), patches under
                     0.5 ha dropped. Kept in its own file because of its licence.
"""
import json
import rasterio
import shapely
from rasterio.features import shapes
from rasterio.windows import from_bounds
from shapely.geometry import shape
from coast_lib import GEO, P, RAW, decode, lonlat, metric, polygons, to_geometry, write_topology

GRID = {'scale': [2e-5, 2e-5], 'translate': [103.55, 1.1]}
out = {}
_, rows = decode('land-sg-history')
main = max(polygons(metric(to_geometry(next(g for p, _, g in rows if p.get('id') == 'L0')))), key=lambda q: q.area)
sea = max(polygons(main.buffer(150).buffer(-150)), key=lambda q: q.area)
line = shapely.simplify(lonlat(shapely.simplify(sea, 12)).exterior, 0)
name = 'sg-rc-shore-1819'
out[name] = write_topology(GEO / f'{name}.json', name, GRID, [({'f': 1819.1, 'certainty': 'approximate'}, 'MultiLineString', [list(line.coords)])])[0]

_, rows = decode('land-sg-reclaim')
today = metric(to_geometry(next(g for p, _, g in rows if p.get('id') == 'L12'))).buffer(250)
patches = []
for tile in ('GMW_N02E103_2020_v3', 'GMW_N02E104_2020_v3'):
    with rasterio.open(RAW / f'{tile}.tif') as src:
        win = from_bounds(max(103.58, src.bounds.left), 1.13, min(104.12, src.bounds.right), 1.5, src.transform).round_offsets().round_lengths()
        data, trs = src.read(1, window=win), src.window_transform(win)
    patches += [metric(shape(s)) for s, v in shapes(data, mask=data == 1, transform=trs)]
mangrove = shapely.make_valid(shapely.union_all(patches).intersection(today))
keep = [shapely.simplify(q, 12) for q in polygons(mangrove) if q.area >= 5000]
keep = [q for q in keep if q.area >= 5000]
name = 'sg-rc-mangroves-2020'
rings = lambda q: [list(r.coords) for r in (q.exterior, *[h for h in q.interiors if shapely.Polygon(h).area > 5000])]
out[name] = write_topology(GEO / f'{name}.json', name, GRID, [({'f': 2020, 'certainty': 'approximate'}, 'MultiPolygon', [rings(p)]) for q in keep for p in polygons(lonlat(q))])[0]
report = {'bytes': out, 'mangrovePatches': len(keep), 'mangroveKm2': round(sum(q.area for q in keep) / 1e6, 2), 'shoreKm': round(sea.exterior.length / 1000, 1)}
(P / 'shore-mangroves.json').write_text(json.dumps(report, indent=2) + '\n')
print(report)
