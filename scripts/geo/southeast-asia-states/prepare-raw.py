"""Seed only this worktree's ignored raw directory. Never modifies donor inputs.
Inputs are copied locally before any derived cache is written.
"""
import pathlib,urllib.request,shutil
D=pathlib.Path('scripts/geo/southeast-asia-states');R=D/'raw';R.mkdir(parents=True,exist_ok=True)
donor=pathlib.Path('/Users/gavin/work/atlas/scripts/geo/europe-states/raw')
for n in ['cliopatria','cshapes-2.0.geojson','ne_10m_admin_0_countries.geojson','ne_10m_admin_0_disputed_areas.geojson','ne_10m_admin_1_states_provinces.geojson']:
 p=R/n
 if not p.exists():
  if not (donor/n).exists():raise SystemExit(f'Missing authorized donor input: {donor/n}')
  if (donor/n).is_dir():shutil.copytree(donor/n,p)
  else:shutil.copy2(donor/n,p)
def download(n,url):
 p=R/n
 if p.exists():return
 p.parent.mkdir(parents=True,exist_ok=True)
 req=urllib.request.Request(url,headers={'User-Agent':'Atlas-educational-map-build/1.0'})
 with urllib.request.urlopen(req,timeout=120) as response:p.write_bytes(response.read())
 print('Downloaded',p)
for n in ['rivers_lake_centerlines','admin_0_boundary_lines_land']:
 download(f'ne_10m_{n}.geojson',f'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_{n}.geojson')
for n,file in [('mongol-1300-1405','092'),('portuguese-1498-1580','112'),('dutch-1602-1641','128'),('asia-since-1801','170-171')]:
 download(f'atlas/shepherd-{n}.jpg',f'https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-{file}.jpg')
for n,suffix in [('north',''),('central','c'),('south','b')]:
 download(f'atlas/igi-burma-{n}.jpg',f'https://dsal.uchicago.edu/maps/gazetteer/images/gazetteer_V9_pg240{suffix}.jpg')
for n in ['burma-1942-cmh.jpg','dei-1941-42-usma.jpg']:
 # Prefer the inspected donor originals; upstream filenames are in the WW2 manifest.
 p=R/n; original=pathlib.Path('/Users/gavin/work/atlas/scripts/geo/ww2/raw')/n
 if not p.exists() and original.exists():shutil.copy2(original,p)
 if not p.exists():raise SystemExit(f'Seed {n} using the exact URL in scripts/geo/ww2/sources.json; donor missing')
print('Raw inputs ready; OHM/geoBoundaries/PD China are prepared by their topic build scripts.')
