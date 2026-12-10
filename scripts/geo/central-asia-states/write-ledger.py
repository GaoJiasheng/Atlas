"""Regenerate the geometry ledger; keep the reader ledger to datasets, routes and sources."""
import json,pathlib,hashlib
D=pathlib.Path(__file__).resolve().parent
root=D.parents[2]
manifest=json.loads((D/'sources.json').read_text()); plan=json.loads((D/'keyframes.json').read_text());audit=json.loads((D/'AUDIT.json').read_text());images=json.loads((D/'check-images.json').read_text());by={x['id']:x for x in audit['frames']};notes={x['id']:x.get('note','') for x in plan['frames']}
control=root/'src/content/topics/central-asia-states/data/control.json';size=control.stat().st_size
sources='''- **[G1]** Seshat Global History Databank, **Cliopatria v0.2.2**, [repository and inclusive-year query method](https://github.com/Seshat-Global-History-Databank/cliopatria), [licence](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/main/LICENSE.md): **CC BY 4.0**. Data paper: doi:10.1038/s41597-025-04516-9. Selected exact-year polity records, grouped, clipped and simplified; no nearest-year borrowing. Pre-1800 areas and the 1945 Three Districts polygon are approximate. Data itself is one historical reconstruction, not surveyed borders.
- **[G2]** Guy Schvitz, Seraina Rüegger, Luc Girardin, Lars-Erik Cederman, Nils Weidmann and Kristian Skrede Gleditsch (2022), “Mapping the International System, 1886–2017: The CShapes 2.0 Dataset”, *Journal of Conflict Resolution* 66(1), 144–161; [ETH ICR CShapes 2.0](https://icr.ethz.ch/data/cshapes/): **CC BY-NC-SA 4.0**. Exact-date national and dependent-territory envelopes for K15–K21; comparison of K22 with the 2019 envelope. These envelopes do not map Afghan internal factional control.
- **[G3]** [Natural Earth 1:10m Admin 0 countries, default de facto view](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/), cached 5.1.x release: **public domain**. K22 base; modern administration of disputed-area masks in K19/K21/K22; independent country-envelope comparison. No national POV variant is used. Source predates 2023/2025 Kyrgyz boundary settlements.
- **[G4]** Natural Earth [disputed areas and land boundary lines](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/): **public domain**. Default-view Kashmir/Aksai Chin/Arunachal/Shaksgam/Siachen polygons; 4 LoC segments, 6 China–India disputed segments in the downloaded GitHub snapshot, and 1 Afghanistan–Pakistan segment. LAC is an explicitly labelled approximation, not a dataset uniquely identifying the LAC. No maritime layer is loaded. Raw SHA-256 and fetch date are in `PROVENANCE.json`.
- **[G5]** [OpenHistoricalMap](https://www.openhistoricalmap.org/), [copyright policy](https://www.openhistoricalmap.org/copyright), Overpass exports on 2026-12-10: **CC0 by default**. Selected relations have no contrary `license=*` tags. SSRs: r2697958 Kazakh, r2697962 Uzbek, r2697963 Kirghiz, r2697965 Tajik, r2697968 Turkmen (all tagged 1936-12-05–1991-12-26); early units: r2697967 Turkmen SSR (1924-10-27–1936-12-05), r2851591 Kazakh ASSR (1925-06-19–1936-12-05; source omits southern additions, so only its northern portion is labelled); people’s republics: r2851359 Bukharan (1920-09-02–1924-10-27), r2851346 Khorezm (1920-02-02–1924-10-27; partial outline omits Khiva city); protectorates: r2961275 Bukhara (1873–1920-09-02), r2851348 Khiva (1873-08-12–1920-02-02). **No selected relation has a source tag**: use these as approximate outlines corroborated at broad scale by G12/G15/G16, not independently verified detailed historical boundaries. Attribution: Map data courtesy of OpenHistoricalMap contributors.
- **[G6]** Natural Earth 1:10m land as redistributed by `world-atlas@2.0.2`, [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/): **public domain**. Region plate `[44,24,100,56]` plus 0.25° padding, mapshaper DP 1 km, islands ≥4 km², quantisation 50,000. No Aral lake layer; no reconstructed shoreline chronology.
- **[G7]** Natural Earth 1:10m `rivers_lake_centerlines`, [dataset](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/): **public domain**. Seven modern context rivers (Amu Darya, Syr Darya, Irtysh, Tarim, Indus, Ural, Volga), cropped to plate and DP 500 m. Ili is absent from this source and is not invented. No reconstructed ancient channels.
'''
for key,x in images.items():sources+=f"- **[{x['ref']}]** {x['author']}; [{x['title']}]({x['page']}): **{x['license']}**. Independent comparison scan only; never traced. Downloaded thumbnail and original licence/edition metadata retained in ignored raw/.\n"
rows=['| K | date | holders | primary method / sources | source-map residual | comparison and remaining uncertainty |','|---|---|---:|---|---|---|']
for k in manifest['keyframes']:
 a=by[k['id']];refs=', '.join(sorted({r for s in k['steps'] for r in s['src']}));check=k['checks'][0]['source'];ds=manifest['datasets'][check];res='N/A: vector query; historical boundaries schematic' if k['id'] in ['K0','K2','K3','K4','K5','K7','K8','K9','K10','K11','K12','K13','K14'] else 'N/A: vector query; no raster georeferencing'
 ck=f"[{ds['ref']}] {ds['title']}; interior simplification p95/max {a['deviation']['p95']}/{a['deviation']['max']} km. "
 if check.startswith('raw-'):ck+='Same-source input/output comparison only; no independent matching public-domain atlas identified. '
 rows.append(f"| {k['id']} | {k['t']} | {a['holders']} | {refs}; {'approximate' if next(x for x in plan['frames'] if x['id']==k['id']).get('approximate') or k['id']=='K14' else 'dated vectors (SSR/ETR approximate)'} | {res} | {ck}{notes[k['id']]} CPU plate: `geo-{k['id']}.png`. |")
table='\n'.join(rows)+'\n'
intro=f'''# Central Asia map geometry — provenance and acceptance

Audited 2026-12-11 in the isolated `atlas-ca-audit` worktree. {len(plan["frames"])} frames, including the dated 1917/1921/1922/1924/1926 and 1978/1979/1989 additions; maximum {max(x['holders'] for x in audit['frames'])} holders in a frame. Final `control.json`: **{size:,} bytes ({size/1024:.1f} KiB, {size/1024**2:.3f} MiB)**, within `budgetMB: 2.5`; no budget increase. Exact input hashes and sizes: [PROVENANCE.json](PROVENANCE.json). Exact records: [INVENTORY.md](INVENTORY.md). Point probes, ring counts and per-frame numerical deviation: [AUDIT.json](AUDIT.json).

The first and last frames were composed/simplified and their CPU comparison PNGs inspected before extending to the interior frames. Standard `check.ts` was attempted first: sandbox policy prevents Chromium launch (`MachPortRendezvous … Permission denied`). The supplied `work/checks/geo-K*.png` use a CPU Web Mercator renderer and are **geographic comparisons, not runtime GPU/layout acceptance**. The main session must rerun the normal `check.ts` and bilingual `shoot` after content merges.

## Sources actually read

Licence pages were opened on 2026-12-10, and the local data, Commons licence/edition metadata and comparison images inspected. No CC BY-SA Commons map contributed geometry. The 1931 revised IGI NWFP atlas search result was rejected; G14 is the verified 1907–1909 volume 19 image. The cached survey provides context but does not replace this data inventory.

'''
lic='''
## Licence record and changes

- Cliopatria’s `LICENSE.md` calls its terms “Creative Commons Attribution 4.0 International License”. Changes: exact-year selection, polity grouping, plate clipping, topology, simplification, uncertainty marking. Credit Seshat and link the licence.
- ETH’s CShapes page specifies “Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License”. The **combined control dataset is CC BY-NC-SA 4.0**: attribution, noncommercial use and share-alike apply. [Licence text](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- OHM’s copyright page uses “dedicated to the public domain under a Creative Commons CC0 dedication”. Selected relation tags were checked; no BY-SA/other licence tag was found. The exporter’s old ODbL comment is not the licence authority. Credit OHM contributors.
- Natural Earth’s terms say “All versions of Natural Earth raster + vector map data found on this website are in the public domain”. Region land, rivers and disputed layers remain public-domain derivatives.
- Original Shepherd 1911/1923, Joppen 1907 and Bartholomew 1907–1909 plates are out-of-copyright scans. CIA / US government maps are public domain. The runtime data do not contain scanned artwork or traced pixels. Modern Commons CC maps, restricted atlases and copyrighted tracings were not used.

## Frame changes

K1 omitted (optional); K6 omitted (1085–1211 western Karakhanid source gap); K20 omitted (no independently sourced, redistributable 1996–2001 faction-control map). K10 **1594**, not 1600 or survey 1595: direct point tests show Cliopatria’s erroneous Kazakh assignment of Samarkand starts in 1595; the 1588–1594 Bukhara record passes. K14 **1873-08-12**, not 1871: dated Khiva protectorate relation. K16 **1937-01-01** remains the first five-SSR frame. K15a **1917-12-06** removes the imperial label during the civil war; this CShapes national envelope does not map rival armies. K15d **1921-01-01** and K15e **1922-12-30** remove Bukhara/Khiva monarchy labels before delimitation, using dated OHM people’s republics (Khorezm only partly drawn; Khiva itself is omitted by that source). K15b **1924-10-27** and K15c **1926-03-01** show the Soviet Union after national delimitation, with the sourced Turkmen SSR and (in 1926) the northern portion of the Kazakh ASSR. The OHM Kazakh relation omits Almaty and Kyzylorda despite their incorporation by 1926; the map explicitly labels its northern portion, leaving omitted areas in the undivided Soviet envelope. Uzbek (including Tajik ASSR) and Kirghiz outlines remain unavailable; neither a remainder polygon nor later borders is relabelled as those units. K18a/b/c **1978-01-01 / 1979-12-31 / 1989-02-15** correct the post-1950 Tibet and Afghan government labels and retain the USSR on the withdrawal date. K19 **1992-06-01** and K21 **2002-07-01** select the respective Afghan governments after their transitions. No unsupported intermediate map was created.

## Disputed places and unverified detail

Colour follows the selected actual-control envelope, with separate labels for claims/recognition. K22 Afghanistan uses `taliban`, not a recognised-government assumption; UN S/2025/796 supports the limited-recognition label (S904). Southern dispute geometry comes from the **same default Natural Earth country/disputed layers and selectors** specified for South Asia, never national POV files. The other worktrees are read-only during this audit.

K19/K21/K22 overlay NE default administration masks for Indian- and Pakistani-administered Kashmir, Aksai Chin, Shaksgam, Arunachal and Siachen; the full bilingual labels state administration and competing claims. Siachen uses the original NE polygon and notes Indian military control since 1984 and both claims. In K18 (1950), the Aksai Chin polygon is removed from CShapes’ premature Chinese assignment; no effective-administration inference is made. **Tawang before Indian administration in 1951 remains unresolved** in the 1950 source and is flagged in India’s label. The 1914 British India outline likewise includes historical claims, explicitly labelled. These are unresolved source limitations, not exact actual-control reconstructions.

LoC is approximate (4 NE segments, displayed from 1972); LAC is a **modern approximation** (6 segments in the downloaded snapshot, displayed from late 1962; not a surveyed historical line); Durand is a modern NE approximation displayed from late 1893, with Afghan objections in its bilingual key label (S905). Claim hatching is dated from 1992. These are optional engine layers: chapter `state.layers` activate them. No South China Sea areas, claim lines or points are present: outside this topic.

No source polygon is invented for Saka/Karluk city-state spheres, Yaqub Beg, or 1996–2001 Afghan factions. The K14 Tarim blank is intentional. The K17 Three Districts shape is single-source Cliopatria and approximate; G17 is an ethnolinguistic map and **does not verify control**. The ETR polygon is painted last because subsequent mapshaper overlays with the Kazakh layer otherwise dropped the nested area; a named-place probe at Ili guards against recurrence.

The five OHM SSR relations contain no source tags and cover 1936–1991 without tracing every internal adjustment. G15 (1949) and G16 (1946) corroborate broad placement; their dates do not verify the 1937 boundary details. SSR boundaries therefore carry `certainty: approximate`, as do the 1840 Kazakh sphere and all K14 outlines. In particular, later Soviet internal transfers such as Bostanlyk are **not fully reconstructed**. No numeric historical positional error is claimed. Label sources: Shah Shuja S908 and Qara Khitai/Naimans S909 (Iranica entries opened during the audit; historical labels only), Afghan Transitional Administration S910 (UN catalogue and indexed report), Tawang administration date S911 (administering district government), Siachen military deployment S912 (Indian defence ministry; claims separately labelled). No dates or figures are quoted from blocked full texts. Modern NE geometry predates 2023/2025 Kyrgyz settlements. Afghan 1992/2002 national envelopes do not show internal factions. No Aral lake layer is drawn and no drying chronology is inferred; rivers show modern courses.

The Iranica entries supporting Shah Shuja and the Naiman label were opened in the audit, as recorded in S908/S909. The full text of resolution 1419 was unavailable; S910 identifies the UN catalogue record. These must not be described as full-text verification. There are no Wikipedia-only map citations added. Cliopatria and OHM themselves carry upstream Wikipedia/Wikidata links; those are identifiers, not independent validation. Source labels lacking corroboration beyond a dataset retain that limitation, especially K2–K7, K10–K12 and ETR.

## Numerical accuracy and ring results

`region-land.ts`: approximately 20 KiB, DP 1 km, 39 polygons, 40 rings, zero-area 0, self-crossing 0; 4 km² island floor, grid 50,000. Control uses shared topology, DP 1.5 km in the plate, 10 km outside, 400,000 quantisation, coast clip with 0.1 km gap reach, and the standard post-quantisation clean. Islands below 4 km² are removed. Standard simplify run prints aggregate p50 0.01 / p95 0.81 / p99 1.32 / max 13.65 km; this is deviation from input geometry, **not historical accuracy**. The per-frame audit excludes coast-adjacent/tiny-island vertices and records its sampling explicitly; K22 max is below 2 km. No raster is traced, so a georeferencing RMS of zero would be misleading: residual is **N/A** on every vector query. Pre-1500 historical uncertainty is schematic and not a measured residual.

## Rebuild

Only this worktree is written. No git write commands, new package dependencies, engine/schema changes or other-topic content changes.

```sh
python scripts/geo/central-asia-states/prepare-raw.py /Users/gavin/work/atlas
python scripts/geo/central-asia-states/fetch-checks.py
pnpm tsx scripts/geo/lib/region-land.ts --topic central-asia-states
pnpm tsx scripts/geo/central-asia-states/build-rivers.ts
pnpm tsx scripts/geo/central-asia-states/build-disputes.ts
pnpm tsx scripts/geo/lib/ohm-export.ts --topic central-asia-states
pnpm tsx scripts/geo/central-asia-states/build-keyframes.ts
pnpm tsx scripts/geo/lib/compose.ts --topic central-asia-states
pnpm tsx scripts/geo/lib/simplify.ts --topic central-asia-states
pnpm tsx scripts/geo/central-asia-states/finalize-control.ts
pnpm tsx scripts/geo/lib/colour-holders.ts --topic central-asia-states --write
pnpm tsx scripts/geo/central-asia-states/audit.ts
pnpm tsx scripts/geo/central-asia-states/render-checks.ts
python scripts/geo/central-asia-states/write-ledger.py
# On a host that permits Chromium:
pnpm tsx scripts/geo/lib/check.ts --topic central-asia-states
```

`build-keyframes.ts --endpoints` supports the required first/last iteration. `registry-starts.json` records narrative availability of required spec entities that have no polygon; their `joined` field is not evidence of an invented territorial outline. Visible holders get their actual first/last frame dates.
'''
(D/'SOURCES-GEO.md').write_text(intro+sources+'\n## Every frame\n\n'+table+lic)
p=root/'src/content/topics/central-asia-states/data/SOURCES.md'
text=p.read_text();routes=text[text.index('## Movement routes'):text.index('## Numbered sources')];numbered=text[text.index('## Numbered sources'):]
p.write_text('# Central Asia: How the Map Changed — sources\n\n## Datasets\n\n'+sources+'\n'+routes+numbered)
provenance=json.loads((D/'PROVENANCE.json').read_text())
for filename in ['ohm-early-ssr.json','ohm-peoples-republics.json']:
    data=(D/'raw'/filename).read_bytes()
    provenance['inputs']=[x for x in provenance['inputs'] if x['file']!=filename]+[{'file':filename,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}]
(D/'PROVENANCE.json').write_text(json.dumps(provenance,indent=2)+'\n')
print('Wrote geometry ledger, dataset list and input provenance; kept route and generated source sections')
