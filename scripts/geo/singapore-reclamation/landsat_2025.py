"""Land on the 2025 Landsat image (docs/83 §3.3, L12 step 2). Copied from ../singapore-land-use/landsat-coast.py
(`extract`), algorithm unchanged: MNDWI of green and short-wave infrared 1, one Otsu threshold fitted in a 2 km
belt around the URA coast, clouds and cloud shadow from QA_PIXEL unknown, one-pixel closing, specks under 0.1 km²
dropped. Difference: pixels that are cloudy in the first scene are read from the second scene of
landsat-scene.txt; pixels cloudy in both stay unknown and are reported, never read as land or as water.
Writes work/landsat-2025.tif (0 water, 1 land, 2 unknown). Run: .venv/bin/python landsat_2025.py
"""
import json
import numpy as np
import rasterio
import shapely
from pyproj import Transformer
from rasterio.features import rasterize
from scipy.ndimage import binary_closing, label
from skimage.filters import threshold_otsu
from coast_lib import P, RAW, WORK, load_geojson, polygons

coast = load_geojson(RAW / 'ura-mp2025-planning-area.geojson')
scenes = (P / 'landsat-scene.txt').read_text().split()
result, stats = None, []
for sid in scenes:
    if not (RAW / f'{sid}-swir16.tif').exists():
        print('not downloaded, skipped:', sid)
        continue
    bands = {}
    for band in ['green', 'swir16', 'qa_pixel']:
        with rasterio.open(RAW / f'{sid}-{band}.tif') as src:
            bands[band], trs, crs, res, prof = src.read(1), src.transform, src.crs, src.res[0], src.profile
    a, b = (bands[k].astype('float32') for k in ('green', 'swir16'))
    valid = (a > 0) & (b > 0)
    cloud = (bands['qa_pixel'] & (2 | 8 | 16)) != 0
    a, b = a * 0.0000275 - 0.2, b * 0.0000275 - 0.2
    index = np.clip((a - b) / np.maximum(a + b, 0.0001), -1, 1)
    to = Transformer.from_crs(4326, crs, always_xy=True)
    ref = shapely.transform(coast, lambda c: np.column_stack(to.transform(c[:, 0], c[:, 1])))
    belt = shapely.union_all([p.exterior for p in polygons(ref)]).buffer(2000)
    band = rasterize([(belt, 1)], out_shape=a.shape, transform=trs).astype(bool)
    known = valid & ~cloud
    threshold = float(threshold_otsu(index[band & known]))
    state = np.where(known, (index < threshold).astype('uint8'), 2).astype('uint8')
    stats.append({'scene': sid, 'threshold': round(threshold, 4), 'cloud_in_belt_pct': round(float(np.mean(~known[band])) * 100, 2)})
    if result is None:
        result, grid = state, trs
    elif (trs.a, trs.e, state.shape) == (grid.a, grid.e, result.shape) and abs(trs.c - grid.c) < 1 and abs(trs.f - grid.f) < 1:
        result = np.where(result == 2, state, result)
    else:
        raise SystemExit('the two scenes are on different grids')
unknown = result == 2
dry = binary_closing(result == 1, structure=np.ones((3, 3)))
lab, n = label(dry, structure=np.ones((3, 3)))
sizes = np.bincount(lab.ravel(), minlength=n + 1)
drop = sizes * res * res < 100000
dry &= ~drop[lab]
out = np.where(dry, 1, np.where(unknown, 2, 0)).astype('uint8')
prof.update(dtype='uint8', nodata=None, count=1, compress='deflate')
with rasterio.open(WORK / 'landsat-2025.tif', 'w', **prof) as dst:
    dst.write(out, 1)
print(json.dumps({'scenes': stats, 'unknown_in_belt_pct_after_fill': round(float(np.mean(unknown[band])) * 100, 2)}, indent=1))
(P / 'landsat-2025.json').write_text(json.dumps({'scenes': stats, 'unknown_in_belt_pct_after_fill': round(float(np.mean(unknown[band])) * 100, 2)}, indent=2) + '\n')
