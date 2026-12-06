"""Convert the Henriot / ENP-China "Provinces in Republican China" layers [G7]
(Virtual Shanghai map collection 2210, CC0 1.0) to GeoJSON in EPSG:3857.

    python3 -I scripts/geo/china-1911-1949/henriot-provinces.py

Reads raw/henriot/x/<period>.gpkg (SQLite; standard library only) and writes
work/henriot-<period>-3857.geojson (then reprojected by mapshaper to raw/henriot-<period>.geojson); the 1912-1921 GeoPackage of the archive is
empty, so that period is read from its shapefile by mapshaper instead (see
SOURCES-GEO.md "Rebuild"). Properties kept: the province name (pinyin and
Chinese) and country of each period. The raw files are data only; nothing in
them is executed.
"""
import json
import sqlite3
import struct
from pathlib import Path

HERE = Path(__file__).resolve().parent
RAW = HERE / 'raw' / 'henriot' / 'x'
WORK = HERE / 'work'
PERIODS = ['1922_1928', '1928_1945', '1945_1946', '1947_1949']
KEEP = ['s_id', 'p_12_21_na', 'p_12_21_nz', 'p_12_21_co', 'p_22_28_na', 'p_22_28_nz', 'p_22_28_co',
        'p_28_45_na', 'p_28_45_nz', 'p_28_45_co', 'p_45_46_na', 'p_45_46_nz', 'p_45_46_co',
        'p_47_49_na', 'p_47_49_nz', 'p_47_49_co']


def read_wkb(buf, off):
    order = '<' if buf[off] == 1 else '>'
    (kind,) = struct.unpack_from(order + 'I', buf, off + 1)
    off += 5
    base = kind % 1000
    dims = 3 if kind // 1000 in (1, 2) else 4 if kind // 1000 == 3 else 2
    if base == 3:
        (nr,) = struct.unpack_from(order + 'I', buf, off)
        off += 4
        rings = []
        for _ in range(nr):
            (n,) = struct.unpack_from(order + 'I', buf, off)
            off += 4
            pts = []
            for _ in range(n):
                xy = struct.unpack_from(order + 'd' * dims, buf, off)
                off += 8 * dims
                pts.append([xy[0], xy[1]])
            rings.append(pts)
        return {'type': 'Polygon', 'coordinates': rings}, off
    if base == 6:
        (n,) = struct.unpack_from(order + 'I', buf, off)
        off += 4
        polys = []
        for _ in range(n):
            g, off = read_wkb(buf, off)
            polys.append(g['coordinates'])
        return {'type': 'MultiPolygon', 'coordinates': polys}, off
    raise ValueError(f'unsupported WKB type {kind}')


def gpkg_geometry(blob):
    if blob[:2] != b'GP':
        raise ValueError('not a GeoPackage geometry')
    flags = blob[3]
    env = {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}[(flags >> 1) & 7]
    geom, _ = read_wkb(blob, 8 + env)
    return geom


for period in PERIODS:
    con = sqlite3.connect(f'file:{RAW / (period + ".gpkg")}?mode=ro', uri=True)
    cols = [r[1] for r in con.execute(f'pragma table_info("{period}")')]
    feats = []
    for row in con.execute(f'select * from "{period}"'):
        rec = dict(zip(cols, row))
        if rec['geom'] is None:
            continue
        props = {k: rec.get(k) for k in KEEP}
        feats.append({'type': 'Feature', 'properties': props, 'geometry': gpkg_geometry(rec['geom'])})
    out = WORK / f'henriot-{period}-3857.geojson'
    out.write_text(json.dumps({'type': 'FeatureCollection', 'features': feats}))
    print(f'{out.relative_to(HERE)}: {len(feats)} features')
