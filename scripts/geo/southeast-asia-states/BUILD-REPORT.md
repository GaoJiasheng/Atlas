# Southeast Asia map job — delivery report

The map build contains all 18 recommended frames and remains within the 2.5 MB control budget. Only map-owned files were changed. No git write commands were used. `ENTITIES-READY` was written after the initial zero-error/zero-warning validation and removed at the end of the job.

## Frames

| Frame | Date | Holders |
|---|---|---:|
| K0 | 0150-01-01 | 3 |
| K2 | 0800-01-01 | 8 |
| K3 | 1000-01-01 | 9 |
| K4 | 1200-01-01 | 8 |
| K5 | 1300-01-01 | 10 |
| K6 | 1400-01-01 | 14 |
| K7 | 1500-01-01 | 17 |
| K8 | 1600-01-01 | 21 |
| K9 | 1700-01-01 | 18 |
| K11 | 1870-01-01 | 16 |
| K12 | 1888-12-31 | 9 |
| K13 | 1910-01-01 | 9 |
| K14 | 1942-05-20 | 5 |
| K16 | 1954-07-21 | 13 |
| K17 | 1965-08-09 | 13 |
| K18 | 1976-07-17 | 11 |
| K19 | 2002-05-20 | 12 |
| K20 | 2025-12-31 | 12 |

Holder counts include Chinese context where visible; K20 has eleven Southeast Asian countries plus China. No frame exceeds 30. Beat count: not applicable; chapters/beats/events/movements/glossary were not edited.

## Sizes and licences

- Final compact `control.json`: **1,177,460 bytes (1.123 MiB)**; CC BY-NC-SA 4.0; 142 approximate features; **rings 3399, zero-area 0, self-crossing 0**.
- Land: 190,041 bytes, 570 clean rings, DP 1 km, 10 km² island floor, within the 300 KB plate allowance.
- Rivers: 45,397 bytes, eight modern systems.
- ASEAN: 130,962 bytes; SEATO: 20,599 bytes; approximate LAC: 1,739 bytes. NE geometry is public domain; SEATO geometry CShapes NC-SA.
- Geometry inputs: CShapes CC BY-NC-SA 4.0; Cliopatria and geoBoundaries CC BY 4.0; audited OHM CC0; NE and original USMA raster public domain. No CC BY-SA geometry. No budget increase.

## Changes to the proposed plan

- Omitted K1 550, K10 1820 and K15 1946 per survey’s 18-frame recommendation. No optional 1951 frame: the CIA map showed challenged authority/attacks, not exclusive control.
- K12 moved to 1888-12-31 so CShapes includes all three northern Borneo units.
- Srivijaya restricted to a south Sumatra core proxy; Majapahit to the Java component containing Trowulan; broad maritime dependencies not filled.
- K8 Portuguese geometry restricted to Melaka’s sourced component. K9 broad Portuguese Timor/Flores envelopes omitted. Unsafe Tidore 1800/BY-SA-derived OHM polygon rejected.
- Added `sarawak` because decision 7 requires Brooke Sarawak its own colour under British protection.
- Preset `philippines` renamed `philippines-sea` because the existing schema forbids duplication with the entity id. Canonical `siam` covers Thailand. Other explicit spec IDs retained despite cross-topic overlaps.

## Disputed places / content integration

- East Timor 1976 uses Indonesian colour with UN non-recognition label; 2002 independence is shown. West Irian uses Indonesian colour from 1963; Sabah uses Malaysia without a map claim label.
- Myanmar 2025 label explicitly says internal control after 2021 is not mapped.
- NE default de facto eastern Himalayan geometry; labelled approximate dashed LAC selectable from the 1962 ceasefire era, explicitly a modern NE proxy. Kashmir/Aksai Chin/LoC lie outside this regional plate and are absent.
- No South China Sea areas or claim lines. Three bilingual site points and sourced label coordinates are prepared in [sites-handoff.json](sites-handoff.json); the content job must merge these into its owned events.json. No runtime events file was touched here.
- Dated layer ids: `asean`, `seato`, `lac-approx-sea`. ASEAN uses dated memberships on explicitly labelled modern outlines. SEATO regional members are Thailand/Philippines only. Chapters select these optional layers; no chapter files were changed.

## Verification

- `pnpm validate`: 109 topics, 0 errors, 0 warnings.
- `pnpm check`: Astro 1818 files, 0 errors, 0 warnings, 58 pre-existing hints; TypeScript gate result recorded below.
- `pnpm vitest run tests/geo-rings.test.ts tests/content`: 1 file, 13 tests passed. `tests/content` does not exist in this checkout, so no tests were selected from that path.
- 18 scripted location probes passed; original 1200 Angkor/Champa polygons overlap by 0 km². Additional spot checks: Batavia/Melaka 1700 Netherlands, Woody Island/Scarborough no control fill, Tawang outside China fill.
- Standard `check.ts` could not launch Chromium (macOS Mach-port permission denied). All 18 local static comparison PNGs were rendered and visually inspected; endpoint images were inspected before middle-frame production. Static fallback does not verify GPU triangulation or interactive layout.
- Production build and EN/ZH shoot status are recorded below after completion.

## Unverified / weak

- Early borders are approximate administrative reconstructions, not measured ancient boundaries. Several frames have only same-source original-record QA; PD atlas checks support named places/broad arrangements, not each kingdom’s perimeter.
- Srivijaya’s southern Sumatra mask is today’s administrative proxy; it is explicitly labelled. Small/local polities omitted rather than invented. Ten spec entities are available without a sampled/acceptable control polygon.
- K11 and colonial interiors have incomplete effective-control evidence. K12 conservatively omits Dutch Borneo/Papua landmass parts, including unresolved coastal holdings. IGI Burma is later than K12 and separately depicts Karenni, which CShapes aggregates.
- 1942 Burma, Fort Hertz (modern Putao district), New Guinea, Philippines, Timor and Hainan use disclosed administrative approximations with continuing resistance. Exact fronts are not resolved. China uses an independently traced 1940 original as a 1942 proxy: fitted RMS 20.1 km, max 53.7 km; LOO max 70.8 km is a stability warning, recorded without hiding it.
- K16 Vietnam is labelled provisional Geneva regrouping zones, not exact control on 1954-07-21; the agreement provided staged transfers. No unsupported exclusive insurgent-control polygons were created.
- NE 5.1.2 predates the 2025 cutoff. Modern deltas/reclamation and rivers are not reconstructed through time. Post-2021 Myanmar factions and 2025 Thai–Cambodian front changes are unrepresented, per signed decision.
- Live ASEAN / UNMISET pages were blocked; official indexed text was read and labelled as such. The 1946 Indochina scan was not accessible and is not counted as inspected. No Wikipedia-only numerical citation is used. Source-tagless OHM geometries remain explicitly secondary.
- No heavy-content chapter passages were written; Chinese review belongs to the content jobs.

## Final entity ids (71)

`funan`, `champa`, `pyu`, `dvaravati`, `chenla`, `tarumanagara`, `china`, `nanzhao`, `dali`, `srivijaya`, `sailendra-medang`, `kediri`, `singhasari`, `majapahit`, `pasai`, `melaka`, `johor`, `aceh`, `demak`, `banten`, `mataram-sultanate`, `yogyakarta-surakarta`, `gowa-makassar`, `ternate`, `tidore`, `brunei`, `sulu`, `maguindanao`, `khmer`, `pagan`, `ava`, `hanthawaddy`, `mrauk-u`, `shan-states`, `toungoo`, `restored-toungoo`, `konbaung`, `sukhothai`, `lan-na`, `ayutthaya`, `siam`, `lan-xang`, `vientiane`, `luang-prabang`, `champasak`, `dai-viet`, `mac`, `trinh`, `nguyen-lords`, `tay-son`, `portugal`, `spain`, `netherlands`, `britain`, `france`, `usa`, `japan`, `indonesia`, `north-vietnam`, `south-vietnam`, `vietnam`, `laos`, `cambodia`, `burma-myanmar`, `philippines`, `malaya`, `malaysia`, `singapore`, `timor-leste`, `untea`, `sarawak`

## Final preset ids (10)

`southeast-asia`, `mainland`, `straits`, `java-sea`, `philippines-sea`, `mekong`, `irrawaddy`, `south-china-sea`, `timor-papua`, `singapore-strait`

## Source ids added

`S900`, `S901`, `S902`, `S903`, `S904`, `S905`, `S906`, `S907`, `S910`, `S911`, `S912`, `S913`, `S914`, `S915`, `S916`, `S917`, `S918`, `S919`, `S920`, `S921`, `S922`, `S923`, `S924`, `S925`, `S926`, `S927`, `S928`, `S929`, `S930`

## Files changed

- `scripts/geo/southeast-asia-states/`: reproducible builders, frame recipes, raw preparation, source and licence audits, fallback renderer, probes, map ledger and this report. Raw datasets/work intermediates stay ignored.
- `src/content/topics/southeast-asia-states/data/{control,entities,presets,sources}.json` and map sections of `data/SOURCES.md`.
- Map-only fields of `topic.yaml`; five `public/geo/southeast-asia-states-*.json` artifacts.
- Added the slug to `tests/geo-rings.test.ts`.
- Local ignored `docs/screenshots/southeast-asia-states/geo-K*.png`.

Full per-frame source/method/residual ledger: [SOURCES-GEO.md](SOURCES-GEO.md).

## Final gate output

```text
pnpm check: PASS (0 errors, 0 warnings; tsc --noEmit exit 0)
pnpm validate: 109 topic(s), 0 error(s), 0 warning(s)
pnpm build: 223 page(s) built in 275.51s; Complete!
pnpm vitest run tests/geo-rings.test.ts tests/content:
  Test Files 1 passed (1)
  Tests 13 passed (13)
Final rings: 3399, zero-area 0, self-crossing 0
EN shoot: browserType.launch: Target page, context or browser has been closed
ZH shoot: browserType.launch: Target page, context or browser has been closed
Both: MachPortRendezvousServer Permission denied (1100)
```

No key-failure/layout/beat/unlabelled-highlight summary was emitted in either locale because Chromium failed before opening a page. Those checks are **blocked**, not zero failures. As common.md permits, browser QA was skipped after recording the sandbox failure. All 18 static source comparison PNGs were inspected; the main session must run GPU/key/layout/beat QA after merging content in an environment that can launch Chromium.

`git diff --check` passed. The marker has been removed. No chapters, events, movements, glossary, package files, lockfiles, engine or schema files were changed.
