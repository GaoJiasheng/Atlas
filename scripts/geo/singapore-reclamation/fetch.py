"""Downloads D1-D8 of docs/83 §3.2 into raw/ (gitignored) and records a receipt for each in
fetch-receipts.json: URL, bytes, SHA-256, licence, access date. Anonymous sources only.
Run: .venv/bin/python fetch.py [datagov|landsat|zhang|gmw|chart|wikidata]
"""
import hashlib, json, os, sys, time
from pathlib import Path
import requests

P = Path(__file__).resolve().parent
RAW = P / 'raw'
RAW.mkdir(exist_ok=True)
RECEIPTS = P / 'fetch-receipts.json'
UA = {'User-Agent': 'static-map-build/1.0 (educational map pipeline)'}
SODL = 'Singapore Open Data Licence v1.0 (https://data.gov.sg/open-data-licence)'
BOX = [103.585, 1.135, 104.11, 1.49]
BLOCK = 1 << 16


def receipt(key, file, **fields):
    log = json.loads(RECEIPTS.read_text()) if RECEIPTS.exists() else {}
    data = file.read_bytes()
    log[key] = {'file': str(file.relative_to(P)), 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
                'accessed': time.strftime('%Y-%m-%d'), **fields}
    RECEIPTS.write_text(json.dumps(dict(sorted(log.items())), indent=2, ensure_ascii=False) + '\n')
    print(key, len(data), flush=True)


def stream(url, out):
    if out.exists():
        return
    with requests.get(url, headers=UA, stream=True, timeout=600) as r:
        r.raise_for_status()
        tmp = out.with_suffix(out.suffix + '.part')
        with tmp.open('wb') as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)
        tmp.rename(out)


DATAGOV = {
    'D2-mp2025': ('d_2cc750190544007400b2cfd5d7f53209', 'ura-mp2025-planning-area.geojson'),
    'D3-mp1998': ('d_448eb9464bde22a85d6e9efff8489906', 'ura-mp1998-planning-area.geojson'),
    'D3-mp2008': ('d_773f010a4eaae0ce6d81cbe78d251642', 'ura-mp2008-planning-area.geojson'),
    'D3-mp2014': ('d_28feff20a3500b31589c8adb057b7199', 'ura-mp2014-planning-area.geojson'),
    'D4-land-area': ('d_0b2c034da121ef8efc71949af1694b4d', 'land-area.csv'),
}


def datagov():
    for key, (ds, name) in DATAGOV.items():
        out = RAW / name
        if not out.exists():
            for attempt in range(8):
                r = requests.get(f'https://api-open.data.gov.sg/v1/public/api/datasets/{ds}/poll-download', headers=UA, timeout=60)
                if r.status_code == 429:
                    time.sleep(15)
                    continue
                r.raise_for_status()
                stream(r.json()['data']['url'], out)
                break
            else:
                raise RuntimeError(f'{key}: rate limited')
            time.sleep(6)
        receipt(key, out, url=f'https://data.gov.sg/datasets/{ds}/view', licence=SODL)


def ranges(url, spans, out, size):
    """Fill `spans` (offset, length) of a sparse local copy of a remote file, a few small requests at a time, resuming after a stall."""
    from concurrent.futures import ThreadPoolExecutor
    done = out.with_suffix('.done')
    have = set(done.read_text().split()) if done.exists() else set()
    if not out.exists():
        with out.open('wb') as f:
            f.truncate(size)
    blocks = sorted({k for a, n in spans for k in range(a // BLOCK, (a + n - 1) // BLOCK + 1)} - {int(h) for h in have})

    def get(k):
        lo, hi = k * BLOCK, min(size, (k + 1) * BLOCK) - 1
        for attempt in range(60):
            try:
                r = requests.get(url, headers={**UA, 'Range': f'bytes={lo}-{hi}'}, timeout=(20, 60))
                if r.status_code == 206 and len(r.content) == hi - lo + 1:
                    return k, r.content
            except requests.RequestException:
                pass
            time.sleep(1 + min(attempt, 20))
        raise RuntimeError(f'block {k} failed')

    with ThreadPoolExecutor(8) as pool, out.open('r+b') as f, done.open('a') as log:
        for i, (k, data) in enumerate(pool.map(get, blocks)):
            f.seek(k * BLOCK)
            f.write(data)
            f.flush()
            log.write(f'{k}\n')
            log.flush()
            if i % 20 == 0:
                print(f'  {out.name} {i + 1}/{len(blocks)}', flush=True)


def landsat():
    """The two lowest-cloud 2025 Landsat 8/9 scenes of path 125 row 59 (landsat-scene.txt), cropped window of three bands.
    Only the image tiles inside the window are requested: header first, then the tiles' own byte ranges."""
    import rasterio
    from rasterio.warp import transform_bounds
    from rasterio.windows import from_bounds
    os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR')
    listing = RAW / 'pc-2025.json'
    if not listing.exists():
        r = requests.post('https://planetarycomputer.microsoft.com/api/stac/v1/search', headers=UA, timeout=120, json={
            'collections': ['landsat-c2-l2'], 'bbox': [103.55, 1.15, 104.1, 1.48], 'limit': 200,
            'datetime': '2025-01-01T00:00:00Z/2026-06-30T23:59:59Z',
            'query': {'landsat:wrs_path': {'eq': '125'}, 'landsat:wrs_row': {'eq': '059'}}})
        r.raise_for_status()
        listing.write_text(r.text)
    scenes = json.loads(listing.read_text())['features']
    token = requests.get('https://planetarycomputer.microsoft.com/api/sas/v1/token/landsat-c2-l2', headers=UA, timeout=60).json()['token']
    (P / 'work').mkdir(exist_ok=True)
    for sid in (P / 'landsat-scene.txt').read_text().split():
        f = next(x for x in scenes if x['id'] == sid)
        for band in ['qa_pixel', 'green', 'swir16']:
            out = RAW / f'{sid}-{band}.tif'
            href = f['assets'][band]['href']
            if not out.exists():
                url = href + '?' + token
                size = int(requests.get(url, headers={**UA, 'Range': 'bytes=0-0'}, timeout=120).headers['Content-Range'].split('/')[1])
                part = P / 'work' / f'{sid}-{band}.sparse.tif'
                ranges(url, [(0, 2 * BLOCK)], part, size)
                with rasterio.open(part) as src:
                    win = from_bounds(*transform_bounds('EPSG:4326', src.crs, *BOX), transform=src.transform).round_offsets().round_lengths()
                    bh, bw = src.block_shapes[0]
                    tag = lambda name, x, y: int(src.get_tag_item(f'{name}_{x}_{y}', 'TIFF', bidx=1) or 0)
                    tiles = [(tag('BLOCK_OFFSET', x, y), tag('BLOCK_SIZE', x, y))
                             for y in range(win.row_off // bh, (win.row_off + win.height - 1) // bh + 1)
                             for x in range(win.col_off // bw, (win.col_off + win.width - 1) // bw + 1)]
                ranges(url, [t for t in tiles if t[1]], part, size)
                with rasterio.open(part) as src:
                    data = src.read(1, window=win)
                    prof = src.profile.copy()
                    prof.update(width=data.shape[1], height=data.shape[0], transform=src.window_transform(win), driver='GTiff', compress='deflate')
                    with rasterio.open(out, 'w', **prof) as dst:
                        dst.write(data, 1)
            receipt(f'D1-{sid}-{band}', out, url=href, scene=sid, acquired=f['properties']['datetime'],
                    scene_cloud_percent=f['properties']['eo:cloud_cover'], licence='Public domain (USGS Landsat Collection 2)',
                    method='anonymous Planetary Computer token; cropped window at native resolution')


def zhang():
    meta = requests.get('https://api.figshare.com/v2/articles/25556901', headers=UA, timeout=60).json()
    f = next(x for x in meta['files'] if x['name'] == 'changeyear.rar')
    out = RAW / 'zhang-changeyear.rar'
    stream(f['download_url'], out)
    receipt('D5-zhang', out, url='https://doi.org/10.6084/m9.figshare.25556901.v4', version=meta['version'], licence=meta['license']['name'], role='check only, not published')


class RangeFile:
    """Read-only seekable view of a remote file through HTTP ranges, so one tile of a global archive is enough."""

    def __init__(self, url):
        self.url, self.pos = url, 0
        self.size = int(self._get(0, 0)[1].split('/')[1])

    def _get(self, a, b):
        for attempt in range(40):
            try:
                r = requests.get(self.url, headers={**UA, 'Range': f'bytes={a}-{b}'}, timeout=120)
                if r.status_code == 206:
                    return r.content, r.headers['Content-Range']
            except requests.RequestException:
                pass
            time.sleep(3 + attempt)
        raise RuntimeError('range request failed')

    def seekable(self):
        return True

    def tell(self):
        return self.pos

    def seek(self, offset, whence=0):
        self.pos = offset if whence == 0 else (self.pos if whence == 1 else self.size) + offset
        return self.pos

    def read(self, n=-1):
        end = self.size if n is None or n < 0 else min(self.size, self.pos + n)
        out = b''
        while self.pos < end:
            chunk, _ = self._get(self.pos, min(end, self.pos + 65536) - 1)
            out += chunk
            self.pos += len(chunk)
        return out


def gmw():
    """Global Mangrove Watch v3.0, 2020: only the 1-degree tile that holds Singapore (N02E103, N02E104)."""
    import zipfile
    meta = requests.get('https://zenodo.org/api/records/6894273', headers=UA, timeout=300).json()
    f = next(x for x in meta['files'] if x['key'] == 'gmw_v3_2020_gtiff.zip')
    archive = zipfile.ZipFile(RangeFile(f['links']['self']))
    for name in archive.namelist():
        if 'N02E103' in name or 'N02E104' in name:
            out = RAW / Path(name).name
            if not out.exists():
                out.write_bytes(archive.read(name))
            receipt(f'D6-gmw-{out.stem}', out, url='https://doi.org/10.5281/zenodo.6894273', archive=f['key'],
                    archive_md5=f['checksum'], licence=meta['metadata']['license']['id'])


def chart():
    out = RAW / 'admiralty-1358-1969.jpg'
    title = 'File:Admiralty Chart No 1358 Pandang and One Fathom Bank to Singapore, Published 1969.jpg'
    q = requests.get('https://commons.wikimedia.org/w/api.php', headers=UA, timeout=60, params={
        'action': 'query', 'titles': title, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'format': 'json'}).json()
    info = next(iter(q['query']['pages'].values()))['imageinfo'][0]
    stream(info['url'], out)
    receipt('D7-chart-1358', out, url=info['descriptionurl'], licence=info['extmetadata']['LicenseShortName']['value'], role='looked at only, not traced')


def wikidata():
    names = ['Mount Wallich', 'Siglap', 'Bedok', 'Tampines', 'Toa Payoh', 'Sungei Buloh Wetland Reserve', 'Chek Jawa', "Sisters' Islands", 'Pulau Semakau', 'Pulau Tekong', 'Pulau Bukom', 'Pulau Sudong', 'Marina Barrage', 'Tuas Mega Port']
    values = ' '.join(f'"{n}"@en' for n in names)
    query = f'SELECT ?item ?label ?coord ?desc WHERE {{ VALUES ?label {{ {values} }} ?item rdfs:label ?label; wdt:P625 ?coord. OPTIONAL {{ ?item schema:description ?desc. FILTER(LANG(?desc)="en") }} ?item wdt:P17 wd:Q334. }}'
    r = requests.get('https://query.wikidata.org/sparql', headers=UA, params={'query': query, 'format': 'json'}, timeout=90)
    r.raise_for_status()
    out = RAW / 'wikidata-sites.json'
    out.write_text(r.text)
    receipt('D8-wikidata', out, url='https://query.wikidata.org/', licence='CC0 1.0', query=query)
    for b in r.json()['results']['bindings']:
        print(b['item']['value'].rsplit('/', 1)[1], b['label']['value'], b['coord']['value'], b.get('desc', {}).get('value'))


STEPS = {'datagov': datagov, 'landsat': landsat, 'zhang': zhang, 'gmw': gmw, 'chart': chart, 'wikidata': wikidata}
for name in sys.argv[1:] or STEPS:
    STEPS[name]()
