"""Reuse already licensed local raw data without writing to the donor worktree.
Usage: python scripts/geo/central-asia-states/prepare-raw.py [donor repo root]
All symlinks are created inside this topic's ignored raw/ directory.
"""
import pathlib, sys, urllib.request
D = pathlib.Path(__file__).resolve().parent
raw = D / 'raw'
raw.mkdir(exist_ok=True)
donor = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/Users/gavin/work/atlas')
for name in ['cliopatria', 'cshapes-2.0.geojson', 'ne_10m_admin_0_countries.geojson', 'ne_10m_admin_0_disputed_areas.geojson', 'ne_10m_admin_1_states_provinces.geojson']:
    target = raw / name
    if not target.exists():
        source = donor / 'scripts/geo/europe-states/raw' / name
        if not source.exists():
            raise FileNotFoundError(source)
        target.symlink_to(source)
river = raw / 'ne_10m_rivers_lake_centerlines.geojson'
if not river.exists():
    source = donor / 'scripts/geo/china-1911-1949/raw/ne/ne_10m_rivers_lake_centerlines.geojson'
    river.symlink_to(source)
line = raw / 'ne_10m_admin_0_boundary_lines_land.geojson'
if not line.exists():
    request = urllib.request.Request('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_boundary_lines_land.geojson', headers={'User-Agent': 'AtlasEducationMapBuild/1.0'})
    line.write_bytes(urllib.request.urlopen(request, timeout=60).read())
print('Inputs linked/downloaded inside', raw)
