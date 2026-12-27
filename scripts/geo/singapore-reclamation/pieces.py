"""New land by period (docs/83 §3.4): the difference of neighbouring coasts, kept only where matches.json ties a piece to a
recorded project of projects.json. Writes public/geo/sg-rc-added-*.json (TopoJSON, one object each, `f`, `a`, `certainty`),
pieces.json and pieces-report.md, and side-by-side pictures in docs/screenshots/singapore-reclamation/.

Finding a piece: L(n) minus L(n-1) grown by a tolerance (old maps 40 m; L6, whose neighbours come from a chart and from a 60 m
satellite pixel, 120 m; later eras 0 m, because their unchanged shore is the same line), slivers under 20 m wide dropped, pieces
under 0.1 km² dropped (0.01 km² inside the old town). Drawing a piece: the same patch grown back over the tolerance strip, so
the colour reaches the old shore. Land planned on the 2019 map but still sea in 2025 is left out. A match with `clip` keeps only the part inside the URA planning area named; `open` cuts necks;
`shown` holds the colour back to a later coast.
Run after coast_chain.py: .venv/bin/python pieces.py
"""
import json
import shapely
from coast_lib import GEO, P, RAW, SHOTS, WORK, decode, lonlat, metric, polygons, to_geometry, union, write_topology
from shapely.geometry import shape

transform, rows = decode('land-sg-reclaim')
eras = [(p, metric(to_geometry(g))) for p, _, g in rows if p['kind'] == 'land']
projects = {p['id']: p for p in json.loads((P / 'projects.json').read_text())}
matches = json.loads((P / 'matches.json').read_text())
planning = {f['properties']['PLN_AREA_N']: metric(shapely.make_valid(shape(f['geometry']))) for f in json.loads((RAW / 'ura-mp2025-planning-area.geojson').read_text())['features']}
# The 2019 boundary is a plan: open sea of 1 km² or more that was still water in the 2025 image is not coloured as new land.
sea = union([q for q in polygons(metric(shape(json.loads((WORK / 'still-water.geojson').read_text())))) if q.area >= 1e6 and q.intersects(metric(shapely.box(103.59, 1.19, 103.66, 1.29)).union(metric(shapely.box(104.01, 1.33, 104.11, 1.45))))])
print('planned in 2019, still sea in 2025, not coloured:', [round(q.area / 1e6, 2) for q in polygons(sea)], 'km²')
town = metric(shapely.box(103.83, 1.27, 103.88, 1.31))
LAYERS = {'added-1822-1964': range(1, 6), 'added-1965-1989': range(6, 9), 'added-1990-2009': range(9, 11), 'added-2010-2025': range(11, 13)}
tolerance = lambda n: 40 if n < 6 else 120 if n == 6 else 0


def year(iso):
    y, m, d = (int(v) for v in iso.split('-'))
    from datetime import date
    # Rounded down, so that a patch is there on the very day its coast begins.
    return int((y + (date(y, m, d) - date(y, 1, 1)).days / (date(y + 1, 1, 1) - date(y, 1, 1)).days) * 1e4) / 1e4


# Land that a later coast shows as sea again (a wall round water, a sandbank) is coloured only from the coast on which it stays.
stays, rest = {}, None
for n in range(len(eras) - 1, 0, -1):
    stays[n] = rest
    rest = eras[n][1] if rest is None else shapely.make_valid(rest.intersection(eras[n][1].buffer(1)))
table, layers, used = [], {k: [] for k in LAYERS}, set()
for n in range(1, len(eras)):
    props, now = eras[n]
    before, tol = eras[n - 1][1], tolerance(n)
    raw = shapely.make_valid(now.difference(before))
    if props['id'] == 'L11':
        raw = raw.difference(sea)
    found = polygons(raw.difference(before.buffer(tol)).buffer(-10).buffer(10)) if tol else polygons(raw.buffer(-10).buffer(10))
    found = sorted([q for q in found if q.area >= (1e4 if n < 6 and q.intersects(town) else 1e5)], key=lambda q: -q.area)
    start, previous = year(props['from']), year(eras[n - 1][0].get('from', '1819-02-06'))
    mine = [(i, m) for i, m in enumerate(matches) if m['era'] == props['id']]
    for q in found:
        hits = [(i, m) for i, m in mine if q.distance(metric(shapely.Point(m['at']))) <= 60]
        kept = []
        for i, m in hits:
            project = projects[m['project']]
            shown = next(e for e, _ in eras if e['id'] == m.get('shown', props['id']))
            if not (project['years'][0] <= year(shown['from']) and project['years'][1] >= previous - 5):
                raise SystemExit(f"{m}: project years {project['years']} do not fit {previous}-{start}")
            part = q
            if 'clip' in m:
                part = q.intersection(planning[m['clip']])
            if 'open' in m:
                part = min(polygons(part.buffer(-m['open']).buffer(m['open'])), key=lambda c: c.distance(metric(shapely.Point(m['at']))))
            drawn = polygons(part.buffer(tol * 1.5 + 12, join_style='mitre').intersection(raw).buffer(-6).buffer(6).intersection(raw)) if tol else polygons(part.buffer(12).intersection(raw))
            if stays[n] is not None:
                drawn = polygons(shapely.make_valid(union(drawn).intersection(stays[n])).buffer(-3).buffer(3)) if drawn else []
            drawn = [d for d in drawn if d.area >= 5000 and d.distance(part) < 1]
            drawn = [d for d in drawn if not any(d.intersection(k).area > d.area / 2 for k in kept)]  # two matches, one patch
            kept += drawn
            layer = next(k for k, v in LAYERS.items() if int(shown['id'][1:]) in v)
            layers[layer] += [(year(shown['from']), k) for k in drawn]
            used.add(i)
        c = lonlat(q.representative_point())
        area = sum(k.area for k in kept) / 1e6
        row = {'era': props['id'], 'from': props['from'], 'km2': round(q.area / 1e6, 3), 'at': [round(c.x, 4), round(c.y, 4)],
               'project': ', '.join(sorted({m['project'] for _, m in hits})) or None, 'drawnKm2': round(area, 3)}
        table.append(row)
missing = [m for i, m in enumerate(matches) if i not in used]
if missing:
    raise SystemExit(f'matches that hit no piece: {missing}')

sizes = {}
for name, items in layers.items():
    items.sort(key=lambda v: (v[0], -v[1].area))
    features = []
    for start, g in items:
        g = shapely.simplify(g, 8)
        rings = lambda p: [list(r.coords) for r in (p.exterior, *[h for h in p.interiors if shapely.Polygon(h).area > 5000])]
        features.append(({'f': start, 'certainty': 'approximate', 'a': round(g.area / 1e6, 3)}, 'MultiPolygon', [rings(p) for p in polygons(lonlat(g))]))
    sizes[name] = write_topology(GEO / f'sg-rc-{name}.json', f'sg-rc-{name}', {'scale': [2e-5, 2e-5], 'translate': [103.6, 1.15]}, features)[0]

# Report
eraRows = []
for n in range(1, len(eras)):
    k = eras[n][0]['id']
    t = [r for r in table if r['era'] == k]
    eraRows.append({'era': k, 'from': eras[n][0]['from'], 'pieces': len(t), 'km2': round(sum(r['km2'] for r in t), 2),
                    'matchedPieces': sum(1 for r in t if r['project']), 'matchedKm2': round(sum(r['km2'] for r in t if r['project']), 2)})
total, matched = sum(r['km2'] for r in eraRows), sum(r['matchedKm2'] for r in eraRows)
late = [r for r in eraRows if int(r['era'][1:]) >= 6]
share = lambda rs: 100 * sum(r['matchedKm2'] for r in rs) / max(1e-9, sum(r['km2'] for r in rs))
layerKm2 = {k: round(sum(g.area for _, g in v) / 1e6, 2) for k, v in layers.items()}
(P / 'pieces.json').write_text(json.dumps({'eras': eraRows, 'layersKm2': layerKm2, 'layerBytes': sizes, 'matchedShare': round(share(eraRows), 1), 'matchedShareFrom1973': round(share(late), 1), 'pieces': table}, indent=1) + '\n')
lines = ['# New land: pieces and the projects they belong to', '', 'Written by `pieces.py`. Areas are measured on the map (approximate), not project figures.', '',
         f'- Matched area: **{share(eraRows):.1f} %** of all difference between neighbouring coasts, **{share(late):.1f} %** from 1973 on. The spec aimed at 85 %; the rule was not loosened to reach it.',
         '- Drawn, by layer: ' + ', '.join(f'`{k}` {v} km² ({sizes[k] / 1024:.0f} KB)' for k, v in layerKm2.items()) + '.',
         f"- For comparison, S10 gives about 3 km² for all colonial reclamation and 138 km² for 1965–2015.", '',
         '| Coast | From | Pieces | km² | Matched pieces | Matched km² |', '|---|---|---:|---:|---:|---:|']
lines += [f"| {r['era']} | {r['from']} | {r['pieces']} | {r['km2']} | {r['matchedPieces']} | {r['matchedKm2']} |" for r in eraRows]
lines += ['', '## Matched', '', '| Coast | At | km² | Drawn km² | Project |', '|---|---|---:|---:|---|']
lines += [f"| {r['era']} | {r['at'][0]}, {r['at'][1]} | {r['km2']} | {r['drawnKm2']} | {projects[r['project']]['name']['en'] if r['project'] in projects else r['project']} |" for r in table if r['project']]
REASON = {'L1': 'the 1822 and 1839 town plans do not agree here', 'L2': 'the town maps do not agree here', 'L3': 'the town maps do not agree here',
          'L4': 'the 1941 sheet draws the low-water edge of mangrove and mud, the 1911–16 one the high-water line', 'L5': 'chart and 1941 sheet use different tide lines',
          'L6': 'chart of 1954–61 against a satellite image at another tide; or an undated harbour work'}
lines += ['', '## Not matched, so not coloured', '', '| Coast | At | km² | Likely reason |', '|---|---|---:|---|']
lines += [f"| {r['era']} | {r['at'][0]}, {r['at'][1]} | {r['km2']} | {REASON.get(r['era'], 'tide, cloud or haze in one image, or a small work with no dated source')} |" for r in table if not r['project']]
(P / 'pieces-report.md').write_text('\n'.join(lines) + '\n')

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
SHOTS.mkdir(parents=True, exist_ok=True)
fig, axes = plt.subplots(4, 3, figsize=(27, 26), layout='constrained')
for ax, n in zip(axes.flat, range(1, len(eras))):
    for g, c, w in ((eras[n - 1][1], '#6d8fb3', .7), (eras[n][1], '#222222', .7)):
        for q in polygons(lonlat(g)):
            ax.plot(*q.exterior.xy, color=c, linewidth=w)
    for r in table:
        if r['era'] == eras[n][0]['id']:
            ax.plot(*r['at'], '.', color='#c03020' if not r['project'] else '#2a7a4a', markersize=5)
    for v in layers.values():
        for s, g in v:
            if s == year(eras[n][0]['from']):
                ax.fill(*lonlat(g).exterior.xy, color='#2a7a4a', alpha=.45)
    ax.set_title(f"{eras[n][0]['id']} from {eras[n][0]['from']}: green matched and coloured, red dot not matched")
    ax.set_aspect('equal')
fig.savefig(SHOTS / 'pieces-by-era.png', dpi=55)
print(json.dumps({'eras': eraRows, 'layersKm2': layerKm2, 'bytes': sizes, 'matched': share(eraRows), 'from1973': share(late)}, indent=1))
