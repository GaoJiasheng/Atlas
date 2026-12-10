# -*- coding: utf-8 -*-
"""Merge only map sources S900-S999 and map ledger sections; preserve content-job prose."""
import json
from pathlib import Path
D=Path('scripts/geo/south-asia-states');T=Path('src/content/topics/south-asia-states/data')
def read(p):return json.loads(Path(p).read_text())
sources=[
('S900','Cliopatria v0.2.2, Seshat Global History Databank. Exact-year POLITY records (FromYear ≤ year ≤ ToYear); CC BY 4.0.','Seshat全球历史数据库Cliopatria v0.2.2。按记录起讫年（含首尾）提取政体范围；CC BY 4.0。','https://github.com/Seshat-Global-History-Databank/cliopatria','Original polygons are one reconstruction with unquantified uncertainty. All pre-1800 boundaries are approximate; political alliances are separate overlays, not one sovereign state.','原始多边形是历史范围的一种复原，误差未量化。1800年以前的边界均标示意；政治同盟另作叠层，不合并为一个主权国家。'),
('S901','Schvitz, Rüegger, Girardin, Cederman, Weidmann and Gleditsch, CShapes 2.0 (2022), ETH Zürich ICR. CC BY-NC-SA 4.0.','Schvitz等，CShapes 2.0（2022），苏黎世联邦理工学院ICR；CC BY-NC-SA 4.0。','https://icr.ethz.ch/data/cshapes/','Modern historical national and colonial outlines, corrected with dated OHM states and Natural Earth actual-control geometry. CShapes does not distinguish princely states, Goa, French settlements or Sikkim; its early Kashmir/Tawang assignments must not be read as actual control.','用于近现代国家与殖民地轮廓，另以带日期的OHM土邦和Natural Earth实际控制范围修正。CShapes不单列土邦、果阿、法属据点或锡金；其早期克什米尔和达旺归属不能直接当作实际控制。'),
('S902','Natural Earth 1:10m, version 5.1.2: default countries, disputed areas, boundary lines, rivers; world-atlas 10m land. Public domain.','Natural Earth 1:10m，5.1.2版：默认国家、争议区、界线与河流；陆地采用world-atlas的10m数据。公有领域。','https://www.naturalearthdata.com/about/terms-of-use/','Default de facto view, not a country-specific claimant view. Modern LAC alignment is approximate and differs locally from 1962. LoC, LAC and ceasefire lines are not international borders. Small atolls and historical river changes are generalised.','采用默认实际控制视角，不采用任何一国的主张版。近似采用今日实际控制线，局部与1962年不同。控制线、实际控制线和停火线不是国界。小环礁及历史河道变化有所概括。'),
('S903','OpenHistoricalMap contributors: dated administrative relations exported 10 December 2026; CC0 1.0 where not otherwise noted.','OpenHistoricalMap贡献者：2026年12月10日导出的带日期行政关系；未另作注明的要素为CC0 1.0。','https://www.openhistoricalmap.org/copyright','Recursive member licence audit: no non-CC0 exception in the selected elements. Exact relation intervals, source tags and limitations are in OVERLAYS.md. Long-period historical envelopes are approximate.','已递归核查关系及其成员的许可，所选要素无非CC0例外。各关系起讫日期、底本和局限见OVERLAYS.md；跨度较长的历史范围标示意。'),
('S904','Charles Joppen, A Historical Atlas of India, Longmans, Green & Co., 1907; Justus Perthes maps. Public-domain scans on Wikimedia Commons.','查尔斯·乔彭《印度历史地图集》，Longmans等，1907年，Justus Perthes制图；维基共享资源所藏公有领域扫描。','https://commons.wikimedia.org/wiki/File:India_in_250_BCE_Joppen.jpg','The same-year1398 scan also supplies traced Malwa/Khandesh fills (MEDIEVAL-TRACE.md). Independent comparison images for 250 BCE, second century, 350, 1022, 1398, 1525, 1605, 1700 and 1751. Date gaps retained; no modern CC BY-SA redraw traced. See ATLAS-CHECKS.md for each plate URL and limits.','1398年同年图还用于描摹马尔瓦和坎德什色块（见MEDIEVAL-TRACE.md）。独立核对图涵盖前250年、2世纪、350、1022、1398、1525、1605、1700和1751年；保留与关键帧的日期差。未描摹现代CC BY-SA重绘图。各图链接与局限见ATLAS-CHECKS.md。'),
('S905','Imperial Gazetteer of India: OUP 1907 comparative 1837/1857 sheet and 1909 Political Divisions plate 20, Bartholomew / Edinburgh Geographical Institute. Public domain.','《印度帝国地名辞典》：牛津大学出版社1907年1837／1857对照图，以及1909年政区图第20幅，Bartholomew／爱丁堡地理研究所。公有领域。','https://commons.wikimedia.org/wiki/File:British_Indian_Empire_1909_Imperial_Gazetteer_of_India.jpg','Native-state colours traced using graticule control points. Maximum fit/leave-one-out error: 1857 12.70/20.12 km; 1909 30.00/33.90 km. 1909 is a disclosed 28-year proxy for 1937; tiny enclaves and later changes are not fully resolved. 1931 scans excluded.','按经纬网配准并提取土邦色块。拟合／留一法最大误差：1857年图12.70／20.12公里；1909年图30.00／33.90公里。1937帧近似使用早28年的1909年图，小飞地和后续变化未完全厘清；排除1931年扫描。'),
('S906','US Central Intelligence Agency: Kashmir region (2004) and Chinese claim lines in Ladakh (image dated December 1962; in 1963 report). US government works, public domain.','美国中央情报局：《克什米尔地区》（2004）与《拉达克的中国主张线》（图面日期1962年12月，载于1963年报告）；美国政府作品，公有领域。','https://commons.wikimedia.org/wiki/File:Kashmir_region_2004.jpg','Comparison only. The Ladakh image distinguishes Chinese 1956 and 1960 claims; neither is an observed ceasefire line and neither is traced as actual control. The 2004 map is not verification of 2025 local changes.','仅供核对。拉达克图标的是中国1956年和1960年的主张线，两者都不是实测停火线，未作为实际控制线描摹。2004年图不能核实2025年的局部变化。')]
sources.append(('S907','Map of the Junagadh State, Kathiawar, Bombay Gazette Steam Press, 1879; public display scan courtesy of Geographicus Rare Antique Maps. Public-domain original; scan page permits reuse.','《朱纳格特邦地图，卡提阿瓦半岛》，Bombay Gazette Steam Press，1879年；公开扫描由Geographicus Rare Antique Maps提供。原图属公有领域，扫描页面允许再利用。','https://www.geographicus.com/P/AntiqueMap/junagadh-bombaygazette-1879','Approximate mainland proxy for1947, 68years later. Printed-grid numerical fit below0.01km does not establish metre accuracy; practical registration uncertainty roughly5km, not measured historical boundary error. Detached enclaves, Mangrol status and later changes unverified; PortugueseDiu subtracted usingOHM.','1947帧近似借用早68年的主体轮廓。印刷网格的数值拟合误差小于0.01公里，不代表米级精度；实际配准不确定性约5公里，并非测得的历史边界误差。离散飞地、芒格罗尔地位与后续变化未核实；以OHM数据扣除葡属第乌。'))

p=T/'sources.json';d=read(p);d['sources']=[s for s in d['sources'] if not 900<=int(s['id'][1:])<=999]+[dict(id=id,text=dict(en=en,zh=zh),url=url,note=dict(en=n,zh=z)) for id,en,zh,url,n,z in sources];p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
plan=read(D/'keyframes.json');control=read(T/'control.json');objs=control['topology']['objects']
notes={'K1': 'Cliopatria −250 records; Tamil states merged, Kalinga already within Maurya. Same-year Joppen comparison; the northwest and Kashmir extents differ.', 'K2': 'Cliopatria 150 records. Joppen dates its plate to the second century; Kushan, Andhra and Satrap extents are approximate.', 'K3': 'Cliopatria 400 records: Gupta and Vakataka remain separate rulers; alliance shown as a separate overlay. Joppen 350 is 50 years earlier.', 'K4': 'Cliopatria 640 records. Kashmir records merged by holder. No suitable independent public-domain 640 atlas located; single-source schematic.', 'K5': 'Cliopatria 1030 records. Joppen 1022 is eight years earlier. Delhi/Tomara remains a source gap; Maldives control not verified.', 'K6': 'Cliopatria 1330 Delhi/Tughlaq and neighbours. No suitable independent public-domain atlas located; Gazetteer has no medieval sheet.', 'K7': 'Cliopatria 1398 plus OHM Gujarat. Same-year Joppen colour traces supply Malwa and Khandesh; Malwa labelled autonomous governors before 1401. All approximate.', 'K8': 'Cliopatria 1525 plus OHM Gujarat, Malwa and Portuguese enclaves; same-year Joppen check. Rajputana, northern plains and Kotte remain source gaps.', 'K9': 'Cliopatria 1605 plus OHM Portuguese India. Kandy is island land minus the dated Portuguese coastal outline, approximate and not independently verified. Same-year Joppen comparison.', 'K10': 'Cliopatria 1707 plus the broad OHM Maratha 1674–1739 envelope. Joppen 1700 is seven years earlier and shows a narrower Maratha strip. Chronological precision is weak.', 'K11': 'Cliopatria 1761 plus OHM Sikh misls and enclaves. French 1761 possession footprint excluded under British occupation. Joppen 1751 and Gazetteer 1765 bracket the date.', 'K13': '11 May 1857: disclosed 1856 Company baseline replaces the defective 1857 record; separate 1857 Delhi/Mughal court and same-year atlas state masks. Local rebellion control is not fully reconstructed. Named OHM states override the merged mask.', 'K15': 'CShapes 1 April 1937, 1909 atlas mask (28-year proxy), OHM named states and enclaves. Mysore uses a disclosed 1947 outline, ten years later. Tiny states and later boundary adjustments remain uncertain.', 'K16': 'CShapes 17 August 1947 plus whole OHM Kashmir, Hyderabad and Kalat, not acceded. Aksai Chin and Siachen left uncoloured. Sourced Tibet envelope restores Tawang. Junagadh uses an approximate 1879 mainland proxy (68-year gap); Portuguese Diu is subtracted. Tawang patch is restricted to the Arunachal intersection, avoiding the broad cultural Tibet envelope.', 'K17': '1 January 1949 uses CShapes 5 January (four-day offset), with a dashed shared-border ceasefire line. Aksai Chin omitted; Tawang under Tibet. No public-domain Karachi agreement map found.', 'K18': 'CShapes 21 November 1962 plus present NE dispute outlines. Shaksgam remains Pakistan before the 1963 agreement. Modern LAC alignment differs locally from 1962; CIA claim lines are comparison only.', 'K19': 'CShapes 17 December 1971 includes Bangladesh; OHM separates Sikkim. The LoC overlay begins 3 July 1972; the earlier ceasefire reference applies until then. Siachen is not assigned to Pakistan.', 'K20': 'CShapes 16 May 1975: Sikkim no longer cut out of India. NE dispute corrections; Siachen uncoloured before 1984. LAC is an approximate modern reference.', 'K21': 'Default NE de facto outlines and claim labels. Siachen assigned India since 1984 using the separate NE outline, approximate. CIA 2004 comparison is 21 years earlier; Myanmar internal control is not mapped.'}
rows=[]
for f in plan['frames']:
 o=objs[f['id']];holders=len({g['properties']['holder'] for g in o['geometries']});src=sorted({x for g in o['geometries'] for x in g['properties'].get('src',[])})
 residual='not fitted (dataset query; uncertainty unquantified)'
 if f['id']=='K7':residual='PD1398: fit max12.74km; LOO14.68km'
 if f['id']=='K13':residual='PD1857: fit max12.70km; LOO20.12km'
 if f['id']=='K16':residual='Junagadh: grid fit <0.01km; practical registration uncertainty ~5km, estimated; 68-year proxy'
 if f['id']=='K15':residual='PD1909: fit max30.00km; LOO33.90km'
 rows.append(f"| {f['id']} | {f['t']} | {holders} | {notes[f['id']]} | {', '.join(src)} | {residual} | geo-{f['id']}.png (static fallback) |")
ledger='''## Map data

The composed `control.json` is **CC BY-NC-SA 4.0**. CShapes contributes the NC-SA condition; Cliopatria is CC BY4.0, OHM selected elements CC0, Natural Earth and the printed atlas scans public domain. No CC BY-SA Commons redraw, Schwartzberg, Bregel, Cribb or 1931 Gazetteer sheet contributes geometry. Raw downloads are ignored under this topic's `raw/`.

'''+ '\n'.join(f'- **[{id}]** {en} {url} — {n}' for id,en,zh,url,n,z in sources)+'''

## Control keyframes

Registration residual applies only to traced atlas masks; dataset queries have no fitted residual. This is not a claim of zero historical error. Detailed known gaps: `ATLAS-CHECKS.md`, `OVERLAYS.md`, `PRINCELY-TRACE.md`, `MEDIEVAL-TRACE.md`, `JUNAGADH-TRACE.md` and `INVENTORY.md` alongside the build scripts. Every pre-1800 feature is approximate; traced or borrowed historical areas are also flagged approximate.

| K | Date | Holders | Source / method / residual limitation | Sources | Registration residual | Comparison |
|---|---|---|---|---|---|---|
'''+ '\n'.join(rows)+'\n\n'
p=T/'SOURCES.md';old=p.read_text();start=old.index('## Map data');end=old.index('## Movement routes');p.write_text(old[:start]+ledger+old[end:])
report='''# South Asia control geography: provenance and rebuild

Built in the `sa-map` worktree only. The map uses the 19-frame survey recommendation: K1–K11, K13, K15–K21. K0 (weak 500 BCE data), K12 (redundant 1818) and optional K14 (1886) are omitted; no LTTE control frame is fabricated. Background before 250 BCE uses sites/events with no territorial reconstruction. Maximum displayed holders is below 30.

'''+ledger+'''## Basemap and disputed lines

Plate bounds `[60,-1,100,39]`, camera maxBounds `[58,-3,102,41]`: signed decision5 southward extent includes all Maldives rather than survey's northern-only `[58,4,100,38]`. Region land is NE 10m / world-atlas, DP 0.5 km, minimum island 0.05 km², quantisation 50000; 60 KB / 200 KB, 180 polygons, 6751 vertices; rings: 180, zero-area 0, self-crossing 0. Rivers are NE present courses, DP 500 m, 16 named rivers / 30 reaches; historical river/delta migrations not reconstructed. Maldives gets an island-location point because atolls remain too small at whole-plate scale.

Colour follows administration, labels carry claims. Default NE view only, no country-specific POV. Kashmir / Aksai Chin / Arunachal labels state administrators and claimants; Kalapani likewise. Doklam/Chumbi control is unresolved at this dataset scale: relevant surface is removed from country fill, with no fabricated occupied polygon. Siachen uses NE's separate outline; India assigned since 1984 in K21 with Pakistan's claim and no delimited boundary stated. Before 1984, no false Pakistani fill retained. No AGPL is manufactured from NE's straight indeterminate frontiers.

LoC: four NE India / Pakistan segments, dated 1972-07-03 onward. LAC: six NE India / China disputed segments, dated 1962-11-21 onward; these are today's geographic alignment and differ locally from 1962. McMahon approximate eastern reference alignment dated from 1914 onward; China does not recognise the 1914 agreement. The 1949 ceasefire line is extracted from shared India / Pakistan CShapes geometry dated 5 January 1949, within the old OHM Kashmir footprint; displayed from 1 January 1949 to 3 July 1972. The four-day offset is explicit. Durand: one NE Afghanistan / Pakistan segment, present alignment as an approximate reference from 1893. Radcliffe: two CShapes 1947 shared India / Pakistan line groups selected in Punjab / Bengal, dated 1947-08-17 onward; not a district-scale award survey. Doklam gets a dated dispute-location point derived from the NE area, with no fabricated control polygon. All lines are approximate dashed references, not international borders. CIA 1962 claim lines and NE indeterminate frontiers are never traced as actual-control lines. No South China Sea areas, claim lines or sites are included: they are outside this South Asia plate and not requested by this spec.

## Validation and static image QA

Browser `check.ts` launch fails in this sandbox: Chromium MachPortRendezvous `bootstrap_check_in … Permission denied (1100)`. `render-checks.ts` is an explicitly labelled static fallback: runtime TopoJSON and source images, no browser, no GPU, no leader-placement/layout claim. Main session must rerun browser checks / shoot on a permitted machine. Published primary outlines are sanity checks, not independent sources. PD Joppen / Gazetteer / CIA comparison rows retain dates and limitations. See ATLAS-CHECKS.md for actual observations.

## Rebuild

Run from this worktree; place or symlink full Cliopatria / CShapes / Natural Earth under `raw/`. Pipeline tools are read from the existing ignored `.tools` directory. Atlas originals and fetched OHM responses remain ignored. No external runtime requests.

```sh
python3 scripts/geo/south-asia-states/init-data.py
pnpm tsx scripts/geo/lib/region-land.ts --topic south-asia-states
pnpm tsx scripts/geo/south-asia-states/build-rivers.ts
pnpm tsx scripts/geo/south-asia-states/build-overlays.ts
pnpm tsx scripts/geo/south-asia-states/trace-princely.ts
pnpm tsx scripts/geo/south-asia-states/trace-medieval.ts
pnpm tsx scripts/geo/south-asia-states/trace-junagadh.ts
python3 scripts/geo/south-asia-states/build-keyframes.py
pnpm tsx scripts/geo/lib/compose.ts --topic south-asia-states
pnpm tsx scripts/geo/south-asia-states/build-dated.ts
pnpm tsx scripts/geo/lib/simplify.ts --topic south-asia-states
pnpm tsx scripts/geo/south-asia-states/finalize-control.ts
pnpm tsx scripts/geo/lib/colour-holders.ts --topic south-asia-states --write
pnpm tsx scripts/geo/lib/check.ts --topic south-asia-states
# Sandbox-only fallback, not a replacement for browser release checks:
pnpm tsx scripts/geo/south-asia-states/render-checks.ts
python3 scripts/geo/south-asia-states/write-ledger.py
```

## Quality measurements

See `work/simplify.log` for the measured build result and `MAP-CONTRACT.md` for final frame / holder counts, entity ids and preset ids. Georeferencing statistics are not boundary-accuracy estimates. Aggregate simplification max can include removed boundaries between adjacent parts deliberately merged into one holder (notably Chera/Chola/Pandya), not a lost exterior border. `audit-simplification.ts` locates such outliers. Tiny enclaves and thinborder fingers are generalised; do not present these maps as surveyed/cadastral lines. This educational product stays within its NC-SA family.
'''
(D/'SOURCES-GEO.md').write_text(report)
print('map ledger merged; numbered map sources S900–S907')
