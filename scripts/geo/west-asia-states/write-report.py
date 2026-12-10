"""Final map-job report, including literal ID registries for content reconciliation."""
import json,pathlib,re
D=pathlib.Path('scripts/geo/west-asia-states');DATA=pathlib.Path('src/content/topics/west-asia-states/data')
read=lambda p:json.loads(pathlib.Path(p).read_text())
logs={n:(D/'raw'/f'gate-{n}.log').read_text() for n in ['check','validate','build','tests','shoot-en','shoot-zh']}
assert '0 errors' in logs['check'] and 'error TS' not in logs['check']
assert '0 error(s), 0 warning(s)' in logs['validate']
assert '[build] Complete!' in logs['build']
assert '14 passed' in logs['tests']
assert all('Permission denied (1100)' in logs[n] for n in ['shoot-en','shoot-zh'])
registry=read(D/'registry.json');v=read(D/'verification.json');manifest=read(D/'sources.json');control=read(DATA/'control.json');deviation=read(D/'deviation.json')
size=(DATA/'control.json').stat().st_size
counts={f['id']:f for f in v['counts']}
text=f'''# West Asia map job report

Built all **21 core survey frames**, first/last first, with **159 entities** (all `bloc: neutral`), **13 geographic presets**, and nine optional dated layers. No frame has more than30 holders. Work was confined to `/Users/gavin/work/atlas-wa-m`; no git write command, engine/schema edit, dependency change or content-chapter edit was made. The readiness marker was written after the initial zero-error validation and removed before handoff.

## Gates and sizes

- `pnpm check`: passed, zero errors/warnings; repository hints remain.
- `pnpm validate`: `validate-content: 113 topic(s), 0 error(s), 0 warning(s)`.
- `pnpm build`: passed,231 static pages.
- `pnpm vitest run tests/geo-rings.test.ts tests/content`:14 tests passed; this checkout has no matching `tests/content` tests. Slug added to the existing ring suite.
- Control: **{size:,} bytes**, **{size/1e6:.3f} MB** ({size/1048576:.3f} MiB), below2.5MB; no3MB exception needed. Ring check: **rings1692, zero-area0, self-crossing0**.
- Regional land:92,278 bytes;138 valid rings; DP0.5km, islands≥1km²,200KB budget. Rivers:54,730 bytes,11 systems, NE public domain plus CC0 OHM Orontes/Karun. Optional layers total{sum(p.stat().st_size for p in pathlib.Path('public/geo').glob('west-asia-states-*.json') if p.name not in ['west-asia-states-region.json','west-asia-states-rivers.json']):,} bytes.
- Geographic spot checks: **35/35 passed**; see `verification.json`. Simplification diagnostics in `deviation.json`:2025 p99≈0.44km, max≈0.50km; maximum across all frames≈{max(f['maxKm'] for f in deviation['frames']):.2f}km. This is not upstream source accuracy or an atlas-registration RMS.
- `colour-holders.ts --write`: passed; token colours assigned to all125 rendered holders. The other34 entities are narrative/movement actors without control polygons in this frame set.
- EN and ZH `pnpm shoot west-asia-states --keys --layout --beats --gpu [--locale zh]`: **blocked at Chromium launch**, `bootstrap_check_in ... Permission denied (1100)`. No key/layout/beat/highlight summary was produced. `check.ts` failed for the same sandbox reason. All21 `docs/screenshots/west-asia-states/geo-K*.png` CPU Mercator comparisons were generated and visually inspected; they are not browser acceptance screenshots. The screenshot directory is git-ignored in this repo, but all files exist in the worktree.

## Frame dates and holder counts

| frame | date | holders |
|---|---|---:|
'''
for f in manifest['keyframes']:text+=f'| {f["id"]} | {f["t"]} | {counts[f["id"]]["holders"]} |\n'
text+='''
Per-frame source, licence, method, date offsets, atlas cross-check, residual status and screenshot paths: `SOURCES-GEO.md` and topic `data/SOURCES.md`. Raw records, downloads and member-licence audits are retained in ignored `raw/`; original large downloads are read-only symlinks.

## Changes and dispute handling

- OptionalK19b(2021) dropped because NE's post-2020 Artsakh polygon contains Azerbaijani-held Shusha. All21 core frames remain; no core date dropped.
- K12(1639) uses adjacent1640 Ottoman/Safavid records to correct the stale Safavid assignment of Baghdad after1638. K15's Turkish outline is explicitly the October1923 CShapes post-Lausanne segment. NE Istanbul province fills an omitted Ottoman coastal patch in1520/1639/1800; no invented inland boundary.
- K8 omits the stale post1186 Ghaznavid fringe, following Bosworth's Iranica article(S924). K6's Vaspurakan and pre-imperial Seljuk labels, K3 Lazica and K13 Durrani labels identify the dated polities rather than applying a later entity name.
- WestBank/Gaza are separate Palestinian territory from1967;1949 WestBank is Jordanian and Gaza Egyptian. EastJerusalem and Golan are Israeli colour with annexation/recognition labels; Sinai1967 is Israeli occupation of Egyptian territory and is Egyptian again in1990. GreenLine uses shared CShapes armistice edges only. A/B/C are not split; the40/60 civil-jurisdiction/control distinction is labelled only for the later frame, while1994 names the Gaza–Jericho agreement.
- NorthernCyprus, Abkhazia and SouthOssetia are separate holders; current labels match europe-states.1994 uses explicitly approximate contemporary NE lines and period-specific recognition text.1994 Artsakh uses audited OHM, not NE's2020 mask;2025 Karabakh is Azerbaijani.1994 Kurdistan is approximate three-province control;2025 it is Iraqi with an optional autonomy outline.
- Claims include EastJerusalem, Golan, UNDOF, Shebaa, AbuMusa and NorthernCyprus; historical Saudi neutral zones have their own dated area layer. British Cyprus bases remain British; UN buffer stays with Cyprus. Tiran/Sanafir are assigned to SaudiArabia in2025, correcting stale NE attributes.
- Syria/Yemen/IS/Gaza YellowLine control polygons and unlicensed Oslo polygons are excluded. Labels describe divided control using official contemporary text, without inventing internal front lines. Greater/LesserTunb polygons are unavailable and not invented.

## Licences and weak points

CShapes derivative `control.json`: **CC BY-NC-SA4.0**. Cliopatria: **CC BY4.0**; OHM: audited **CC0**; NaturalEarth and the inspected Shepherd/USgovernment scans: **public domain**. No CC BY-SA map was traced, and no OSM/ODbL or incompatible source entered geometry. Numbered map/status sources are S900–S905 and S910–S924.

Historical frontiers through1800 and specified nomadic/administrative substitutions are marked approximate. Atlas checks are qualitative; no fitted RMS is invented. Arabian interiors, easternIran, client states and some Caucasus areas lie outside the available atlas checks; blank does not mean uninhabited. K0 Urartu has no source polygon. Portuguese outposts are coarse envelopes.1994 OHM Artsakh has year precision and no cartographic source tag; NE districts and the1994 State map cannot verify the full ceasefire perimeter.1994 Abkhazia/SouthOssetia and IraqiKurdistan outlines differ from actual historical control. Modern city views retain kilometre-scale source uncertainty. No LSIB was downloaded. Kuwait history is an official search extract only(fullpage403); no Wikipedia-only numbered source was added. Some OHM upstream source tags point to Wikipedia and have unspecified original cartographic provenance. Browser/engine visual acceptance remains unverified. Chapters still belong to the content jobs; their scaffold text/cameras were not changed.

## Final preset IDs

'''
text+='`'+'`, `'.join(registry['presetIds'])+'`.\n\nBuilt in: `world`, `theatre`; `west-asia` supplies the whole-region view. Renames: `straits-wa` and `mesopotamia-wa` avoid existing IDs; `cyprus-wa` avoids the engine entity/preset collision.\n\n## Final entity IDs\n\n```text\n'
text+='\n'.join(', '.join(registry['entityIds'][i:i+8]) for i in range(0,len(registry['entityIds']),8))+'\n```\n\n## Files\n\n- `scripts/geo/west-asia-states/**`: recipes, inventory, build/finalise/verification scripts, provenance audits, full source report and registry.\n- `src/content/topics/west-asia-states/data/{control,entities,presets,sources}.json`, map/source sections of `data/SOURCES.md`, map fields in `topic.yaml`.\n- `public/geo/west-asia-states-*.json`: plate, rivers and nine dated overlays.\n- `docs/screenshots/west-asia-states/geo-K0.png` through `geo-K20.png`.\n- `tests/geo-rings.test.ts`: topic slug only.\n'
replacements={'all21':'all 21','all125':'all 125','other34':'other 34','than30':'than 30','zero-area0':'zero-area 0','self-crossing0':'self-crossing 0','rings1692':'rings 1692','passed;231':'passed; 231','OptionalK19b':'Optional K19b','NorthernCyprus':'Northern Cyprus','SouthOssetia':'South Ossetia','SaudiArabia':'Saudi Arabia','WestBank':'West Bank','EastJerusalem':'East Jerusalem','GreenLine':'Green Line','NaturalEarth':'Natural Earth','USgovernment':'US government','easternIran':'eastern Iran','IraqiKurdistan':'Iraqi Kurdistan','Greater/LesserTunb':'Greater/Lesser Tunb','after1186':'after 1186','post1186':'after 1186','no3MB':'no 3 MB','below2.5MB':'below 2.5 MB','since1994':'since 1994','fullpage403':'full page 403'}
for a,b in replacements.items():text=text.replace(a,b)
text=re.sub(r'(\d)(km|MB|MiB|KB)(?=[^a-zA-Z]|$)',r'\1 \2',text)
text=re.sub(r'([:;])(?=\S)',r'\1 ',text)
text=re.sub(r'(?<=[a-z])(?=\d)',' ',text)
text=text.replace('All21','All 21').replace('passed,231','passed, 231').replace('DP0.5','DP 0.5').replace('total26','total 26').replace('bytes,11','bytes, 11').replace('²,200','², 200')
(D/'REPORT.md').write_text(text)
print('Wrote REPORT.md')
