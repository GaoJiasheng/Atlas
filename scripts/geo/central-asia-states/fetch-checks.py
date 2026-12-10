"""Fetch exact verified public-domain plates. All downloads and metadata stay in ignored raw/."""
import json, pathlib, urllib.request, urllib.parse, time
D = pathlib.Path(__file__).resolve().parent
images = json.loads((D / 'check-images.json').read_text())
for key, source in images.items():
    title = 'File:' + source['title']
    args = dict(action='query', format='json', titles=title, prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=960)
    request = urllib.request.Request('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(args), headers={'User-Agent': 'AtlasEducationMapBuild/1.0'})
    cache = D / 'raw' / ('commons-verified-' + key + '.json')
    if not cache.exists():
        cache.write_bytes(urllib.request.urlopen(request, timeout=60).read())
    page = next(iter(json.loads(cache.read_text())['query']['pages'].values()))
    info = page['imageinfo'][0]
    assert info['extmetadata']['LicenseShortName']['value'] == 'Public domain', title
    # Reject the 1931 revised IGI atlas: the selected NWFP plate is the 1907–1909 volume 19 image.
    assert '1931' not in title, title
    target = D / 'raw' / source['file']
    if not target.exists():
        url = info.get('thumburl', info['url']).split('?')[0]
        request = urllib.request.Request(url, headers={'User-Agent': 'AtlasEducationMapBuild/1.0'})
        target.write_bytes(urllib.request.urlopen(request, timeout=60).read())
        time.sleep(1)
    print(key, target.stat().st_size, 'bytes; public domain')
