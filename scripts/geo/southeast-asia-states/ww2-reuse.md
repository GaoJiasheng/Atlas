# Southeast Asia occupation and OHM supplement audit

Inspected 2026-12-10. Everything written by this subtask is under this topic's
`scripts/geo/southeast-asia-states/` directory. Raw downloads are ignored. No
geometry was traced from a Commons share-alike map.

## Rebuild

```sh
pnpm tsx scripts/geo/southeast-asia-states/build-occupation.ts --fetch
```

`--fetch` downloads missing OHM and geoBoundaries files only; an ordinary run
uses the existing cache. It never writes to the donor WW2 directory. The input
CShapes and Natural Earth admin-1 files must already exist in this topic's raw
directory, copied/symlinked from the user-specified Europe raw cache. Its OHM
query and dataset URLs are in the script and `raw/ww2-1942-audit.json`; SHA-256
hashes identify the exact cached files. For a new upstream snapshot remove only
the relevant raw cache file before running `--fetch`.

Outputs:

- `raw/ww2-1942.geojson`: 42 feature pieces, four holders (`japan`, `britain`,
  `siam`, `netherlands`). All carry `certainty: approximate`, bilingual labels,
  source keys and a method/limitation note. Source keys are donor references,
  not newly allocated topic `S#` identifiers: the main builder remaps them.
- `raw/ww2-1942-audit.json`: input hashes, licences and reproduction query.
- `raw/ohm-sea-supplements.geojson`: ten polygon relations with original OHM
  IDs and date ranges, including the 1600/1700 colonial supplements.
- `raw/ohm-sea-supplements-audit.json`: full tags and licence exception audit.
- Discovery only: `raw/ohm-admin12-tags.json` (1,229 relations),
  `raw/ohm-ternate-tidore-tags.json`. These are **not** runtime geometry.

The `geojson` selector can filter `ww2-1942.geojson` by `holder` and
`label_en`; preserve labels. Register the preprocessed file as a local dataset,
then compose/simplify normally. The main script owns source IDs and records.

## What WW2 actually contains

The tracked WW2 source manifest is licence compatible. Its G8 and G9 are
**date/location cross-check maps**, not georeferenced occupation fills:

| Donor key | Exact source | Licence | What was inspected |
| --- | --- | --- | --- |
| G1 | CShapes 2.0, Schvitz et al., [dataset and licence](https://icr.ethz.ch/data/cshapes/) | CC BY-NC-SA 4.0 | Local date-coded polygons; record valid on 1942-05-20 |
| G2 / S920 | [OpenHistoricalMap copyright](https://www.openhistoricalmap.org/copyright), [Overpass endpoint](https://overpass-api.openhistoricalmap.org/api/interpreter) | CC0, subject to element exceptions and underlying-source audit | Full tags and `out geom` for ten relations; no `license=*` exceptions; no `source=*` on these ten |
| G4 | Natural Earth admin-1, [terms](https://www.naturalearthdata.com/about/terms-of-use/) | Public domain | Local `Papua Barat` polygon, selected and intersected with dated CShapes Dutch New Guinea |
| G8 | Romanus and Sunderland, *Stilwell's Mission to China*, Map 3, [Japanese advance in Burma, 20 January–19 March 1942](https://commons.wikimedia.org/wiki/File:Japanese_advance_in_Burma,_20_January-19_March_1942.jpg) | Public domain, US Army government work | Actual cached image viewed. Explicit 19 March front; **cannot** directly supply a May front. No geometry traced |
| G9 | USMA Department of History, Map 10, [Netherlands East Indies 1941: Japanese centrifugal offensive, December 1941–April 1942](https://commons.wikimedia.org/wiki/File:Pacific_War_-_Dutch_East_Indies_1941-42_-_Map.jpg) | Public domain, US government work | Actual cached image viewed: Sumatra occupation 8–28 March, Java surrender 8 March, Philippines surrender 6 May; Dutch New Guinea northern coastal landings through 20 April. No geometry traced |

WW2 K6 is 1942-03-09: lower Burma is NE admin-1; Sumatra partly occupied;
Philippines excludes Bataan and unoccupied island groups. K7 is 1942-11-08:
country envelopes give Burma/Philippines/DEI to Japan, with an exception for
Dutch New Guinea interior/south and a NE `Papua Barat` approximation for the
Bird's Head. Neither can simply be relabelled 20 May.

**Local donor cache warning:** `/Users/gavin/work/atlas/scripts/geo/ww2/work/`
K6/K7 currently retain G3 on their China features. That cache predates the
tracked clean manifest. The builder deliberately never reads those work files;
it regenerates only the clean SEA vector selections.

## Additional verified source records for the main bibliography

| Reserved ID | Title, exact URL | Licence / use |
| --- | --- | --- |
| S921 | geoBoundaries gbOpen Myanmar ADM2, boundary ID `MMR-ADM2-60261553`, 2019 districts, build 2023-12-12, source Myanmar Analytics Project / USAID Burma. [Metadata](https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/MMR/ADM2/geoBoundaries-MMR-ADM2-metaData.json); [simplified GeoJSON](https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/MMR/ADM2/geoBoundaries-MMR-ADM2_simplified.geojson) | Metadata explicitly CC BY 4.0. The single `Puta-O` district supplies an openly acknowledged modern administrative proxy around Fort Hertz, **not** its historical military perimeter |
| S922 | Mary H. Williams, compiler, *Chronology 1941–1945*, US Army in World War II, Washington, 1960; [complete official government PDF](https://www.govinfo.gov/content/pkg/GOVPUB-D114-PURL-gpo90095/pdf/GOVPUB-D114-PURL-gpo90095.pdf) | Public domain, US government work; factual date evidence. Actual text read: printed p.37, 6–12 May; p.47, 26–31 July |
| S923 | Air Ministry, Air Historical Branch (I), *The Campaigns in the Far East*, volume V, *Air Supply Operations in Burma 1942–1945*, May 1949 draft. [Official RAF PDF](https://www.raf.mod.uk/what-we-do/our-history/air-historical-branch/second-world-war-campaign-narratives/campaigns-in-the-far-east-vol-v-air-supply-operations-in-burma-1942-1945/) | Factual cross-check only; **no geometry/text expression copied**. Printed pp.1–2, paragraphs 4–5, actually read: Myitkyina fell 8 May; Fort Hertz remained an Allied garrison supplied by RAF beginning 9 May |

CMH p.37 confirms the Philippines surrender order on 6 May and Sharp's order
to the Visayan-Mindanao Force on 10 May. Implementation continued through
9 June. It also records Myitkyina's occupation on 8 May and a Japanese force
crossing the Salween toward Kengtung on 12 May. CMH p.47 records **30 July:
Japanese invasion of Aru, Kei and Tanimbar**. These facts prevent importing the
November countrywide fills uncritically.

The PDF is 673 pages including front matter: printed p.37 is PDF page index
49; printed p.47 is PDF page index 59. Page references above are printed page
numbers, read from the document, not inferred atlas page numbers.

## May 1942 selection and residuals

- Burma: dated CShapes country minus geoBoundaries `Puta-O`; the latter is
  British. This fixes the known false whole-country Japan colouring at Fort
  Hertz, but the modern district boundary is **not** a 1942 front. Eastern Shan,
  retreating Chinese troops and local resistance remain unresolved. The script
  explicitly labels the occupation extent approximate; this is a weak point.
- Thailand and Indochina: same dated OHM relation pair as WW2 K6/K7, r2874870
  and r2745895. This shows the 1941 Franco-Thai settlement and leaves out the
  later 1943 Malay/Shan transfers. Indochina's label distinguishes Japanese
  military presence from continued French administration. These two source-
  tagless OHM relations need the main manifest's explicit secondary status.
- Malaya/Singapore, British Borneo, Timor: dated CShapes administrative
  envelopes after Japanese landings/surrenders, not claims of complete local
  occupation. Portuguese Timor resistance continued; the label says so.
- Philippines: countrywide administrative envelope after the May surrender
  orders. Local surrenders and resistance continued; the label says so.
- DEI: dated island components, except Dutch New Guinea and thirteen complete
  southeastern-Moluccan components retained Dutch pending the July invasions.
  The component bbox tests **select complete sourced polygons**; they never
  cut polygons or become visible straight borders.
- Dutch New Guinea: WW2 K7's NE `Papua Barat` proxy reused; interior/south
  retained Netherlands. The April USMA map also marks Japanese coastal
  footholds farther east (including Sarmi), which this province proxy cannot
  resolve. It understates those eastern coastal footholds; do not describe it
  as a traced, complete occupation boundary.
- Andaman/Nicobar: dated CShapes India's complete island components,
  cross-checked against OHM r2961652 (start 1942-03-23). Mainland India is not
  selected.

The SEA selections have **no fitted registration residual**: they use vector
selection. The subsequently added China raster has the registration report
below. The administrative-versus-military-control error is unquantified.
G8/G9 are visual/date cross-checks only; no ≤60 km historical front accuracy
is claimed.

## China and Hainan correction (same 1942 frame)

`build-pd-china.ts` independently regenerates the **original public-domain
USMA JPG**, using the exact 29-point G23 registration recipe from the current
tracked WW2 manifest. It imports the shared pipeline's `fit.ts`, `raster.ts`
and mapshaper helpers; it never reads donor work geometry or any BY-SA SVG.
`pd-china-1940-fragment.json` provides the complete source/registration recipe
for integration without concurrent edits to the main manifest.

```sh
pnpm tsx scripts/geo/southeast-asia-states/build-pd-china.ts
pnpm tsx scripts/geo/southeast-asia-states/build-occupation.ts
```

The original JPG was freshly downloaded and viewed. Its Commons description
and public-domain US Army licence were read directly. Source **S926**:
[Japanese Occupation, 1940 — China 1900–1949, map 4](https://commons.wikimedia.org/wiki/File:Japanese_Occupation_-_Map.jpg),
US Military Academy Department of History; cartographers Edward J.
Krasnoborski / Frank Martini. [Original 1119×857 JPG](https://upload.wikimedia.org/wikipedia/commons/f/fe/Japanese_Occupation_-_Map.jpg).
The derivative SVG suggested on Commons is deliberately **not** used.

Registration: 29 control points, `lcc(109.0,25.3,38.5)+poly2`; fitted RMS
**20.1 km**, fitted maximum **53.7 km**, satisfying the 60 km Asia fitted
residual budget. Leave-one-out RMS **25.9 km**, maximum **70.8 km**: the latter
is explicitly retained as a weakness, not substituted with the fitted value.
Report: `work/raster-pd-china-1940-fit.json`; original input SHA-256 and full
report also in `raw/pd-china-1940-audit.json`.

Output `raw/pd-china-1940.geojson` contains the independently traced
`occupied` class and the source map's `_sea` class. Occupation pieces are
extended by 40 km **only into source-map sea**, following the shared compose
selector, then clipped to dated CShapes China. The inland front is not
buffered. The 1940 extent is retained for 1942 only with an explicit bilingual
label saying so; intervening campaigns and local resistance are unresolved.
Hainan is a separate real complete CShapes island, because it lies outside
this source raster's southern edge.

Additional factual sources, without traced geometry:

| ID | Source | Verified point / limitation |
| --- | --- | --- |
| S929 | [US Ambassador Grew to Secretary of State, Tokyo, 10 February 1939, telegram 83, FRUS 1939 volume III, document 95](https://history.state.gov/historicaldocuments/frus1939v03/d95) | Primary diplomatic record reports Japanese Army/Navy landing and announced occupation that morning |
| S930 | Office of Strategic Services, Research and Analysis Branch, R&A No.742, *Survey of Hainan*, 1 June 1942, second edition 30 June 1943. [Full US government PDF, NDL/USSBS archival copy](https://upload.wikimedia.org/wikipedia/commons/c/cd/NDL4010605_No._742%2C_30_June_1943%2C_survey_of_Hainan._Report_No._22-c%288%29%2C_USSBS_Index_Section_6.pdf) | Actual title page viewed. Printed p.27, paragraph27 (PDF page40), says Japanese controlled a coastal strip while guerrillas controlled the central core, and references continued April1942 fighting |

Hainan therefore carries the bilingual label **island envelope; interior
resistance**. Whole-island colouring is an administrative approximation,
not uniform Japanese actual ground control. No exact internal military front
is supplied or invented. The complete source is cached as
`raw/hainan-oni-1943.pdf` (the filename predates identifying the OSS title page;
the source is **OSS**, not ONI).

## 1600/1700 supplements: audit and deliberate omissions

| Relation | Dates | Point/component inspection | Decision |
| --- | --- | --- | --- |
| [r2860737](https://www.openhistoricalmap.org/relation/2860737), Spanish Philippines | 1570–1705 | 47 pieces; contains Manila and Cebu; excludes Zamboanga; bbox 118.37,6.94,126.65,21.16 | Secondary administrative envelope only. No source or licence exception tags; no identified BY-SA parent |
| [r2864424](https://www.openhistoricalmap.org/relation/2864424), Portuguese East Indies | 1556–1605 | 19 pieces; contains Melaka, Dili, Larantuka, Solor, Ambon, Ternate and Tidore; extensive whole Flores/Timor-scale envelopes | **K8 only the real component containing Melaka [102.25,2.2].** Label Portuguese Melaka with approximate administrative envelope. Eastern forts remain content sites. The unmodified broad relation includes Ternate after the 1575 Portuguese expulsion and is not actual 1600 control |
| [r2864417](https://www.openhistoricalmap.org/relation/2864417), Portuguese East Indies | 1653–1702 | Four pieces in Flores/Timor; contains Dili and Larantuka; excludes Melaka, Solor, Ambon, Ternate and Tidore | **K9 omit broad Portuguese fills**, including Cliopatria's PortugueseColonies Timor/Flores envelope. Settlements/forts remain content sites; broad influence is not uniform control |

The Portuguese relations' exported tags contain no `source`, `source:*`,
`license` or `license:*` and no evidence of a BY-SA geometry parent. This is
absence of evidence, **not** independent proof of their port extent. Shepherd
1498–1580 (topic S911) is the main session's independent port-location check.
The Melaka component spans about 101.931–102.594 E and 2.053–2.499 N, broader
than the fort/town itself, so its visible label must remain approximate.

### Rejected Ternate/Tidore envelope

OHM r2948785, *Sultanate of Tidore*, nominal dates 1250–1700, explicitly tags
`source:date=1800` and `source:geometry` pointing at
[Sultanate of Tidore in 1800.png](https://commons.wikimedia.org/wiki/File:Sultanate_of_Tidore_in_1800.png).
The actual Commons page was read: Atlas Mapper / KanoeRemy, 25 November 2019,
**CC BY-SA 3.0**. Its historical date is also wrong for a 1500 frame. The
relation is **rejected for geometry**, irrespective of its missing licence
exception tag. It was not added to `ohm-sea-supplements.geojson`. Ternate and
Tidore stay uncoloured where no acceptable dated source exists; entity IDs
remain available for content sites. No hand-drawn replacement is supplied.

## Validation and unverified labels

The standalone rebuild ran successfully: `May 1942: 42 features; 4 holders;
13 Dutch southeastern-Moluccan components; OHM 10 secondary relations.`
The parent session integrates the source records, composes the frame, runs
ring checks and topic gates. No app/content/schema files were changed here.

Unverified or weak: the exact 20 May Burma front and eastern Shan control;
the size of the British Fort Hertz zone (2019 district proxy); the precise
Bird's Head/eastern New Guinea occupation footprint; the individual dates of
all small DEI island garrisons; the 1600 Melaka town perimeter. Labels state
the limitation rather than presenting these administrative outlines as
surveyed military boundaries.
