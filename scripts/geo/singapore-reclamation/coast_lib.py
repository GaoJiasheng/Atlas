"""Shared helpers of the coast chain: TopoJSON decode, a shared-arc TopoJSON writer on a fixed integer grid,
and metric (SVY21) geometry. Used by coast_chain.py, pieces.py, shore.py, mangroves.py and the checks.
"""
import json
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import MultiPolygon, Polygon, shape
from shapely.ops import unary_union
from pyproj import Transformer

P = Path(__file__).resolve().parent
ROOT = P.parents[2]
GEO = ROOT / 'public/geo'
RAW, WORK = P / 'raw', P / 'work'
SHOTS = ROOT / 'docs/screenshots/singapore-reclamation'
_to = Transformer.from_crs(4326, 3414, always_xy=True)
_back = Transformer.from_crs(3414, 4326, always_xy=True)
GRID = {'translate': [103.60570154061381, 1.1586987006322145]}


def metric(g):
    return shapely.transform(g, lambda a: np.column_stack(_to.transform(a[:, 0], a[:, 1])))


def lonlat(g):
    return shapely.transform(g, lambda a: np.column_stack(_back.transform(a[:, 0], a[:, 1])))


def polygons(g):
    if g is None or g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [p for c in getattr(g, 'geoms', []) for p in polygons(c)]


def union(parts):
    return shapely.make_valid(unary_union([shapely.make_valid(p) for p in parts]))


def load_geojson(path):
    return union([shape(f['geometry']) for f in json.loads(Path(path).read_text())['features'] if f['geometry']])


def decode(name):
    """[(properties, geometry type, polygons as rings of [lon, lat])] of a published single-object TopoJSON."""
    t = json.loads((GEO / f'{name}.json').read_text())
    (sx, sy), (tx, ty) = t['transform']['scale'], t['transform']['translate']
    arcs = []
    for arc in t['arcs']:
        x = y = 0
        out = []
        for dx, dy in arc:
            x += dx
            y += dy
            out.append((x * sx + tx, y * sy + ty))
        arcs.append(out)

    def ring(ids):
        out = []
        for i in ids:
            a = arcs[i] if i >= 0 else arcs[~i][::-1]
            out.extend(a[1:] if out else a)
        return out
    rows = []
    for g in t['objects'][name]['geometries']:
        if 'LineString' in g['type']:
            lines = [g['arcs']] if g['type'] == 'LineString' else g['arcs']
            rows.append((g['properties'], g['type'], [ring(l) for l in lines]))
        else:
            polys = [g['arcs']] if g['type'] == 'Polygon' else g['arcs']
            rows.append((g['properties'], g['type'], [[ring(r) for r in p] for p in polys]))
    return t['transform'], rows


def to_geometry(polys):
    return union([Polygon(p[0], p[1:]) for p in polys])


def snap(points, transform):
    (sx, sy), (tx, ty) = transform['scale'], transform['translate']
    out = []
    for x, y in points:
        q = (round((x - tx) / sx), round((y - ty) / sy))
        if not out or out[-1] != q:
            out.append(q)
    return out


def write_topology(path, name, transform, features):
    """features: [(properties, 'MultiPolygon' | 'MultiLineString', polygons of rings | lines)] in lon/lat.
    Rings are snapped to the grid and cut where their neighbours differ, so a coast that several eras share is one arc."""
    snapped = []
    for props, kind, parts in features:
        if kind == 'MultiPolygon':
            polys = []
            for p in parts:
                rings = [snap(r, transform) for r in p]
                rings = [r for r in rings if len(r) >= 4 and r[0] == r[-1]]
                if rings:
                    polys.append(rings)
            snapped.append((props, kind, polys))
        else:
            snapped.append((props, kind, [l for l in (snap(l, transform) for l in parts) if len(l) >= 2]))
    neighbours, junction = {}, set()

    def visit(pt, a, b):
        pair = (min(a, b), max(a, b))
        if neighbours.setdefault(pt, pair) != pair:
            junction.add(pt)
    for _, kind, parts in snapped:
        for line in ([r for p in parts for r in p] if kind == 'MultiPolygon' else parts):
            closed = line[0] == line[-1]
            pts = line[:-1] if closed else line
            n = len(pts)
            for i, pt in enumerate(pts):
                if closed:
                    visit(pt, pts[i - 1], pts[(i + 1) % n])
                elif 0 < i < n - 1:
                    visit(pt, pts[i - 1], pts[i + 1])
                else:
                    junction.add(pt)
    arcs, index = [], {}

    def arc_id(pts):
        key = tuple(pts)
        if key in index:
            return index[key]
        rev = key[::-1]
        if rev in index:
            return ~index[rev]
        index[key] = len(arcs)
        arcs.append(key)
        return index[key]

    def cut(line):
        if line[0] == line[-1]:
            pts = line[:-1]
            starts = [i for i, p in enumerate(pts) if p in junction]
            k = starts[0] if starts else pts.index(min(pts))
            line = pts[k:] + pts[:k] + [pts[k]]
        out, cur = [], [line[0]]
        for i, p in enumerate(line[1:], 1):
            cur.append(p)
            if p in junction or i == len(line) - 1:
                out.append(arc_id(cur))
                cur = [p]
        return out
    geometries = []
    for props, kind, parts in snapped:
        if kind == 'MultiPolygon':
            a = [[cut(r) for r in p] for p in parts]
            geometries.append({'type': 'Polygon', 'arcs': a[0], 'properties': props} if len(a) == 1 else {'type': kind, 'arcs': a, 'properties': props})
        else:
            geometries.append({'type': kind, 'arcs': [cut(l) for l in parts], 'properties': props})

    def delta(a):
        out, px, py = [], 0, 0
        for x, y in a:
            out.append([x - px, y - py])
            px, py = x, y
        return out
    topo = {'type': 'Topology', 'transform': transform, 'objects': {name: {'type': 'GeometryCollection', 'geometries': geometries}}, 'arcs': [delta(a) for a in arcs]}
    text = json.dumps(topo, separators=(',', ':'))
    Path(path).write_text(text)
    return len(text.encode()), len(arcs)
