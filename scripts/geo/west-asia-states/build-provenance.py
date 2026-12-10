"""Publish map-only provenance; preserve other source-number ranges and non-map sections."""
import json,pathlib,hashlib
D=pathlib.Path('scripts/geo/west-asia-states');DATA=pathlib.Path('src/content/topics/west-asia-states/data')
read=lambda p:json.loads(pathlib.Path(p).read_text())
audit=read(D/'atlas-crosschecks.json');modern=read(D/'modern-source-audit.json');maps=read(D/'modern-map-crosschecks.json');manifest=read(D/'sources.json');verification=read(D/'verification.json');deviation=read(D/'deviation.json')
by={f['id']:f for f in verification['counts']};dev={f['id']:f for f in deviation['frames']}
sources=[
 ('S900','CShapes 2.0 — Schvitz, Rüegger, Girardin, Cederman, Weidmann and Gleditsch (2022)','CShapes 2.0 历史边界数据库（Schvitz等，2022年）','https://icr.ethz.ch/data/cshapes/','CC BY-NC-SA 4.0. Dated borders of independent states and dependencies, 1886–2019. Occupied-territory and Hatay encodings corrected here.','许可CC BY-NC-SA 4.0。1886—2019年的国家与属地边界；本图另行纠正被占领土、哈塔伊等编码。'),
 ('S901','Cliopatria v0.2.2 — Seshat Global History Databank','Cliopatria v0.2.2（Seshat全球历史数据库）','https://github.com/Seshat-Global-History-Databank/cliopatria','CC BY 4.0. Approximate historical polygons; exact inclusive record-year selection except documented 1640 segment for the 1639 Ottoman–Safavid boundary.','许可CC BY 4.0。历史边界为近似；按记录起止年份选择，1639年奥斯曼—萨法维边界采用相邻的1640年段以纠正巴格达的滞后。'),
 ('S902','OpenHistoricalMap contributors — audited CC0 relation exports','OpenHistoricalMap贡献者：经许可检查的CC0关系导出','https://www.openhistoricalmap.org/copyright','Default CC0. All recursive relation/way/node licence tags inspected; no explicit override in the used exports. Individual source-map provenance remains incomplete.','默认许可CC0。已检查所用关系及其递归成员的许可标签，未发现另行授权；部分要素未说明最初制图来源。'),
 ('S903','Natural Earth — 1:10m land, rivers, countries, disputed areas and provinces','Natural Earth：1:10m陆地、河流、国家、争议区与省界','https://www.naturalearthdata.com/about/terms-of-use/','Public domain. Today’s coastline and river courses are used throughout; no reconstruction of ancient shorelines. SOVEREIGNT is not used to infer Palestinian sovereignty.','公有领域。全时段沿用今天的海岸与河道，不复原古海岸；不以SOVEREIGNT字段判断巴勒斯坦的主权地位。'),
 ('S904','William R. Shepherd, Historical Atlas (1911; Ottoman dismemberment sheet, 1923)','威廉·谢泼德《历史地图集》（1911年；奥斯曼解体图采用1923年版）','https://archive.org/details/historicalatlas00shep_0','Public domain. Downloaded plates visually inspected as independent cross-checks only; not traced or georeferenced. Individual dates and gaps recorded in atlas-crosschecks.json.','公有领域。已查看下载图面，仅作独立核对，不描摹、不配准；各图日期差与覆盖缺口见atlas-crosschecks.json。'),
 ('S905','US government map checks — CIA 1973/1990 and Department of State 1994','美国政府地图核对：中央情报局1973、1990年图及国务院1994年图','https://www.loc.gov/item/94686405/','Public domain government works, checked against imprints and rights pages. The 1994 Caucasus scan shows former autonomous boundaries, not the Artsakh ceasefire control perimeter.','美国政府公有领域作品，已核对署名与许可页。1994年高加索图标的是原自治单位边界，不能验证阿尔察赫停火控制线。')]
zh={
'unsc-478':('联合国安理会第478号决议（1980年）','不承认以色列改变耶路撒冷地位的基本法与相关措施；该文本不提供市界几何。'),
'unsc-497':('联合国安理会第497号决议（1981年）','宣布以色列在被占戈兰实施法律、管辖与行政的决定无法律效力。'),
'us-golan-2019':('美国关于承认戈兰高地的公告（2019年）','仅证明美国的承认立场；不代替安理会第497号决议。'),
'karabakh-2023':('联合国所载国际法院2023年11月17日命令摘要','记述2023年9月军事行动后阿塞拜疆完全控制纳戈尔诺—卡拉巴赫；不是边界测量。'),
'karabakh-un-visit':('联合国团队完成卡拉巴赫实地访问（2023年）','报告阿塞拜疆政府在当地恢复公共服务的准备与居民离散；不提供控制区矢量。'),
'syria-2025':('联合国关于叙利亚过渡局势的安理会通报（2025年）','说明过渡当局、东北部力量与南部局势，支持单列国家底色并注明内部控制分割。'),
'undof-dec-2024':('联合国脱离接触观察员部队声明（2024年12月13日）','确认以军进入隔离区多个地点，违反1974年协议；本图不臆画逐日进军范围。'),
'yemen-dec-2025':('联合国秘书长就也门向媒体发表的讲话（2025年12月）','说明南方过渡委员会推进与冲突升级；支持注明各方分治而不画缺乏许可来源的内部战线。'),
'gaza-oct-2025':('联合国人道协调厅加沙人道局势更新331（2025年10月）','记述停火后的黄线与军事控制；不将报道示意图描摹为几何。'),
'gaza-dec-2025':('联合国人道协调厅加沙人道局势更新351（2025年12月）','截至2025年底，加沙仍有以军控制区与受限通行地区；标签不用未经验证的精确比例。'),
'west-bank-oslo':('联合国人道协调厅《定居点及其他基础设施对西岸的人道影响》（2007年），印刷页122','A、B区合计约四成由巴勒斯坦权力机构民事管辖，C区约六成由以色列控制；B区安全权仍由以色列掌握，不等于主权控制。'),
 'tiran-sanafir-2017':('美国国务院地理学家办公室指导公报34（2018年）','确认蒂朗、塞纳菲尔移交沙特的条约于2017年7月生效，因此2025年不沿用Natural Earth过时的埃及管辖属性。'),
'qatar-protection':('卡塔尔外交部历史概览','英国保护条约签于1916年，因此1914年不标为英国保护国。'),
'kuwait-protection':('科威特政府在线：科威特历史','官方搜索摘录：1899年保护条约与1961年独立。全文请求返回403，仅据可读摘录；几何及日期另见OHM记录。')}
for i,s in enumerate(modern['sources']):
 zht,zhn=zh[s['id']];sources.append((f'S{910+i}',s['title'],zht,s['url'],' '.join(s['facts'])+' '+s['limitation'],zhn))
sources.append(('S924','C. E. Bosworth, Ghaznavids, Encyclopaedia Iranica (2001)','C. E. 博斯沃思：伽色尼王朝，《伊朗百科全书》（2001年）','https://www.iranicaonline.org/articles/ghaznavids/','The final Ghaznavid ruler surrendered Lahore in1186. The stale Ghaznavid fringe in the1190 Cliopatria record is omitted; no replacement boundary is invented.','最后的伽色尼统治者于1186年在拉合尔投降，因此不采用Cliopatria在1190年仍标出的过时边缘地块；不臆画替代边界。'))
p=DATA/'sources.json';old=read(p);old['sources']=[s for s in old['sources'] if not (s['id'].startswith('S') and s['id'][1:].isdigit() and 900<=int(s['id'][1:])<=999)]
old['sources'] += [dict(id=i,text=dict(en=en,zh=zh_),url=url,note=dict(en=note,zh=zhnote)) for i,en,zh_,url,note,zhnote in sources];p.write_text(json.dumps(old,ensure_ascii=False,indent=2)+'\n')
maptext='''## Map data

- **[G1] / [S900] CShapes 2.0**, Schvitz et al. (2022), https://icr.ethz.ch/data/cshapes/ — **CC BY-NC-SA 4.0**. Modern dated states, colonial units and 1949 armistice edges. Corrected for Hatay, occupied Palestinian territory, post-1974 Golan and breakaway states.
- **[G2] / [S901] Cliopatria v0.2.2**, Seshat Global History Databank, https://github.com/Seshat-Global-History-Databank/cliopatria — **CC BY 4.0**. Pre-1886 frames plus 1914 Arabia gaps. Date inclusivity and record selections in `inventory.json`; 1639 Baghdad uses adjacent 1640 records. No temporal interpolation of geometry.
- **[G3] / [S902] © OpenHistoricalMap contributors**, https://www.openhistoricalmap.org/copyright — **CC0**, checked recursively for feature licence overrides. Historical gulf states, colonial units, occupied zones, Hatay, neutral zones, 1994 Artsakh; Orontes and Karun river sections. Raw tags and audit in `ohm-inventory.json`.
- **[G4] / [S903] Natural Earth**, https://www.naturalearthdata.com/about/terms-of-use/ — **public domain**. 1:10m land (world-atlas redistribution), rivers, countries, disputed areas and admin-1. No national point-of-view geometry; Palestine's `SOVEREIGNT` ignored. Modern river courses; source coast/small-island accuracy is kilometre-scale.
- **[G5] / [S904] William R. Shepherd, Historical Atlas**, Holt (1911; Ottoman dismemberment plate 1923), https://archive.org/details/historicalatlas00shep_0 — **public domain**. Inspected second-source plates; cross-check only. K6 uses circa-1000 and K8 the matching 1190 plate. The complete postwar Ottoman sheet is 1923, correcting the survey's 1926 attribution.
- **[G6] / [S905] US government published maps**, CIA historical Israel sheet (1973), CIA Israel and Neighboring States (January 1990), State Department Caucasus (June 1994), https://www.loc.gov/item/94686405/ — **public domain**. Published-map checks for K16–K19; none claims 2025 control. Authors, download URLs and limitations in `modern-map-crosschecks.json`.

Derived `control.json` and mixed-source overlays are released in the **CC BY-NC-SA 4.0 family**, with the attribution above. Natural Earth-only plate/claim assets retain their public-domain source status; OHM-only assets retain CC0. No CC BY-SA Commons map, OSM/ODbL, ISW, Liveuamap, UN map, or uncertain-licence Oslo dataset was traced or merged into geometry.

## Control keyframes

Residual terminology: no atlas was georeferenced or traced, so no fitted RMS is claimed. Pre-1800 and 1800 frontiers are **approximate**, not survey boundaries. The numeric column is the measured **simplification deviation** (non-coastal focus vertices to written boundaries), not upstream geographical accuracy. Narrow source gaps can close during the coast pass; maxima must not be read as positional confidence. Every frame has a CPU static `geo-K*.png`; Chromium rendering was denied by the sandbox.

| K | date | holders | source and method | second source / limits | simplification p99 / max km |
|---|---|---:|---|---|---|
'''
for f in manifest['keyframes']:
 id=f['id'];a=next((r for r in audit['frames'] if r['id']==id),None);m=next((r for r in maps['frames'] if r['frame']==id),None)
 refs=', '.join(sorted({r for s in f['steps'] for r in s['src']}));method=f['method']
 check='Shepherd: '+', '.join(audit['plates'][p]['title'] for p in a['plates'])+'. '+a['limitations'] if a else (m['checkScope']+' '+m['residual'] if m else 'Natural Earth / CShapes comparison; source-dependent detail.')
 d=dev[id]
 maptext+=f'| {id} | {f["t"]} | {by[id]["holders"]} | {refs}. {method} | {check} | {d["p99Km"]:.2f} / {d["maxKm"]:.2f} |\n'
maptext+='''
Optional **K19b (2021)** is dropped: Natural Earth's post-2020 Artsakh mask includes Azerbaijani-controlled Shusha. No clean source was found for a correction, so retaining it would contradict actual-control colouring. All 21 core survey frames remain.

'''
p=DATA/'SOURCES.md';text=p.read_text();start=text.index('## Map data');end=text.index('## Movement routes');p.write_text(text[:start]+maptext+text[end:])
geo='''# West Asia map geometry and provenance

All work and outputs are in the `wa-map` worktree. Every territory edge is a dataset edge, union, intersection, difference, or plate clip; no hand-drawn polygon or bbox territory is used. Data licence: **CC BY-NC-SA 4.0** for the CShapes-containing derivative. Source references G1–G6 and numbered sources S900–S924 are detailed below.

## Rebuild

```sh
# Raw is ignored. Place the four supplied NE/CShapes files and cliopatria/ under raw/.
# Read-only symlinks to the original downloads are sufficient; do not modify them.
pnpm tsx scripts/geo/west-asia-states/fetch-ohm.ts
python3 scripts/geo/west-asia-states/inventory.py
pnpm tsx scripts/geo/west-asia-states/build-keyframes.ts --ends
pnpm tsx scripts/geo/lib/region-land.ts --topic west-asia-states
pnpm tsx scripts/geo/west-asia-states/build-rivers.ts
pnpm tsx scripts/geo/lib/fetch.ts --topic west-asia-states
pnpm tsx scripts/geo/lib/compose.ts --topic west-asia-states K0 K20
pnpm tsx scripts/geo/lib/simplify.ts --topic west-asia-states --fine 0.5
# Inspect endpoint comparisons, then build all frames.
pnpm tsx scripts/geo/west-asia-states/build-keyframes.ts
pnpm tsx scripts/geo/lib/compose.ts --topic west-asia-states
pnpm tsx scripts/geo/lib/simplify.ts --topic west-asia-states
pnpm tsx scripts/geo/west-asia-states/finalize-control.ts
pnpm tsx scripts/geo/west-asia-states/build-layers.ts
pnpm tsx scripts/geo/west-asia-states/sync-entities.ts
pnpm tsx scripts/geo/lib/colour-holders.ts --topic west-asia-states --write
pnpm tsx scripts/geo/west-asia-states/verify-control.ts
pnpm tsx scripts/geo/west-asia-states/measure-deviation.ts
pnpm tsx scripts/geo/lib/check.ts --topic west-asia-states
# If Chromium cannot launch in this sandbox, CPU Mercator comparisons:
python3 scripts/geo/west-asia-states/render-checks.py
python3 scripts/geo/west-asia-states/build-provenance.py
pnpm tsx scripts/sources-md.ts west-asia-states
```

`check.ts` was attempted after endpoints, but macOS `bootstrap_check_in ... Permission denied (1100)` prevented headless Chromium from launching. `render-checks.py` renders the actual decoded final TopoJSON, plate, distinct holders and labels with Pillow in Mercator beside unchanged published source scans. These are **static geographic comparisons, not browser/engine acceptance screenshots**. Source scans remain ignored raw inputs; source URLs and hashes are retained in audit JSON.

## Licence text actually read

'''
for s in audit['primaryLicenseAudit']:geo+=f'- {s["id"]}: {s["url"]}. **{s["license"]}**. Licence excerpt: “{s["quote"]}”. {s["facts"]}\n'
geo+='''
OHM's default is CC0 with per-feature exceptions. This build recursively inspected relation/way/node `license` and `licence` tags, not just relation headers; none of the 43 used relation exports had an override. This does not establish the provenance of every source map used by individual OHM contributors. Historical Artsakh has no source tag and remains approximate. No Commons map was traced.

## Raw fingerprints

| file | bytes | SHA-256 |
|---|---:|---|
'''
for n in ['cliopatria/cliopatria.geojson','cshapes-2.0.geojson','ne_10m_admin_0_countries.geojson','ne_10m_admin_0_disputed_areas.geojson','ne_10m_admin_1_states_provinces.geojson','ne-rivers.geojson','ohm-supplements.geojson','ohm-rivers.geojson']:
 p=D/'raw'/n;raw=p.read_bytes();geo+=f'| `{n}` | {len(raw)} | `{hashlib.sha256(raw).hexdigest()}` |\n'
geo+='\n'+maptext
geo+='''## Plate and optional layers

Plate bounds `[22,11,64,45]`; maxBounds `[20,9,66,47]`; padded land clip `[21.75,10.75,64.25,45.25]`. Natural Earth land via `region-land.ts`: DP 0.5 km, minimum island 1 km², quantisation 100000, 200 KB budget. This retains Abu Musa and Cyprus/Gulf islands without raising the land budget. Today’s coast is used in ancient frames; no reconstruction of Mesopotamian alluvium, Dead Sea levels or historic river mouths.

Eleven river systems: Tigris/Dicle, Euphrates/Firat/Al Furat, Shatt al-Arab, Jordan, Kızılırmak, Sakarya, Kura, Aras and Nile from Natural Earth; Orontes and Karun from recursively audited CC0 OHM river sections. DP 500 m; all courses modern. No invented connection joins separate source river sections.

- `green-line-1949`: only TopoJSON arcs shared by CShapes 666 and 6631/6511 on the 1949 frame, excluding sea coasts and external Jordan/Egypt borders; visible from 20 July 1949.
- East Jerusalem, Golan, UNDOF, Shebaa, Abu Musa and Northern Cyprus claims: NE disputed polygons, dated independently of control. East Jerusalem is Israeli colour with UNSC478 status; Golan Israeli colour with UNSC497 and US2019 recognition. UNDOF label notes Israeli entry since December2024, without inventing an incursion polygon.
- West Bank/Gaza1967 onward: separate `palestinian-territory`; East Jerusalem removed from old West Bank geometry. A/B/C not separately drawn. About40% A/B is Palestinian civil jurisdiction, not sovereignty or full security control; about60% C is Israeli control (OCHA, S920). Gaza is separately labelled for occupation, Hamas government and late2025 mixed control.
- 1949 West Bank: Jordanian administration with limited recognition of1950 annexation. Gaza: Egyptian administration and nominal All-Palestine Government. Sinai1967: Israeli colour, Egyptian territory; Egypt again in1990 onward. Golan's Syrian/UNDOF side restored after1974 rather than copying CShapes' Israeli envelope.
- Northern Cyprus uses the same NE/CShapes intersection and contemporary recognition label as europe-states. UN buffer zone is left with Cyprus. British sovereign base areas remain British.
- 1994 Abkhazia/South Ossetia: current NE outlines used approximately; labels explicitly state no recognition in1994 and the size mismatch. In2025 labels match europe-states. Artsakh1994: OHM1994–2020 relation, year precision and unspecified cartographic provenance; NE district positions and State1994 former autonomous boundaries checked, but neither independently verifies the ceasefire perimeter. 2025 Karabakh assigned to Azerbaijan (ICJ/UN2023 evidence).
- 1994 Kurdistan: NE Dihok+Arbil+As-Sulaymaniyah; approximate control, not a claim to independence. 2005 onward it is Iraqi colour with optional `kurdistan-region-outline`; province boundaries differ from historical control. Halabja remains within the NE Sulaymaniyah outline.
- Saudi–Kuwait and Saudi–Iraq neutral zones: OHM source polygons, dating to1922–1970 /1982, removed from national fills and provided in the optional `neutral-zones` area layer.
- 1923 Hatay: OHM1939 province polygon overlaid as French mandate Syria, correcting CShapes' Turkey encoding. The Turkish outline is explicitly the October1923 CShapes post-Lausanne segment, not a purported exact24July line.
- Abu Musa remains Iranian control/UAE claim. Greater/Lesser Tunb islands are too small/absent inNE; no invented polygons. Tiran/Sanafir are Saudi in2025 per State Department bulletin34, despite stale NE attributes.
- No Syria/Yemen/IS/Gaza YellowLine faction polygons or Oslo A/B/C polygons were imported. Compatible dated geometry is unavailable; labels and official textual sources describe divided control. No2026 development is folded into the cutoff.

## Corrections, residuals and weak points

K12 uses Ottoman1640–1644 and Safavid1640–1647 records at1639, because upstream1636–1639 falsely retains Safavid Baghdad after its1638 Ottoman capture. No new frontier was drawn. NE Istanbul province fills an omitted Ottoman shore patch in1520/1639/1800; the entire province was Ottoman, and the union contributes a coastline rather than a new invented inland frontier.

No numeric atlas-registration residual exists: scans are second-source checks only. `deviation.json` measures simplification separately and lists worst coordinates/holders. Coast handover uses a reduced0.25km reach to preserve narrow source gaps. The topic-specific diagnostic corrects an early-stop issue in the copied nearest-cell search: it uses the actual distance to the searched grid rectangle as a lower bound. A previously reported11.83km Turkey–Georgia outlier was a search artefact, not a geometry shift. K20 now measures p99 0.44km and maximum0.50km; these are simplification deviations, not a claim of upstream geographic accuracy. The present frame is intended at regional precision; Jerusalem/EastJerusalem/Gaza/Golan at zoom8–9 retain kilometre-scale NE/CShapes uncertainty, not parcel or street precision.

Blank does not mean uninhabited: ancient Arabian interiors, desert areas and some Caucasus segments are not bounded by the source. Peripheral African/European/Central Asian polities outside the narrative are deliberately not all added as holders; land remains visible. K0 Urartu has no dated source polygon; its entity exists but no invented territory is coloured. Arabian/client-state and easternIran boundaries often lie outside Shepherd's plate coverage. K11 Portugal is a coarse coastal envelope, explicitly labelled approximate outposts. K8 omits the stale Ghaznavid fringe after scholarly Iranica evidence dates the dynasty’s end to1186 (S924); no replacement territory is invented. No LSIB download was used. Uncertain-licence Oslo geometry was excluded. Kuwait official history was readable only in an official search extract; its limitation is retained in S923.

All source inspections and date mismatches are recorded in `atlas-crosschecks.json`, `modern-map-crosschecks.json`, `modern-source-audit.json`, `ohm-inventory.json`, `inventory.json`, and `entity-dates.json`. `registry.json` is the final machine-readable entity/preset ID list. Narrative actors without control geometry use dated upstream existence records; rendered holders use first/last map appearances. Reserved built-in presets `world`/`theatre` are not redefined; whole-region `west-asia` is provided. `straits-wa` and `mesopotamia-wa` avoid existing topic IDs; `cyprus-wa` avoids the entity/preset collision.
'''
geo+='\n## Final entity and preset IDs\n\nEntity IDs (159; all bloc neutral):\n\n```text\n'+'\n'.join(', '.join(read(D/'registry.json')['entityIds'][i:i+8]) for i in range(0,len(read(D/'registry.json')['entityIds']),8))+'\n```\n\nPreset IDs: `'+ '`, `'.join(read(D/'registry.json')['presetIds'])+'`. Built in: `world`, `theatre`.\n'
(D/'SOURCES-GEO.md').write_text(geo)
print('Wrote map provenance and',len(sources),'numbered sources')
