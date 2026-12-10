# West Asia map job report

Built all **21 core survey frames**, first/last first, with **159 entities** (all `bloc: neutral`), **13 geographic presets**, and nine optional dated layers. No frame has more than 30 holders. Work was confined to `/Users/gavin/work/atlas-wa-m`; no git write command, engine/schema edit, dependency change or content-chapter edit was made. The readiness marker was written after the initial zero-error validation and removed before handoff.

## Gates and sizes

- `pnpm check`: passed, zero errors/warnings; repository hints remain.
- `pnpm validate`: `validate-content: 113 topic(s), 0 error(s), 0 warning(s)`.
- `pnpm build`: passed, 231 static pages.
- `pnpm vitest run tests/geo-rings.test.ts tests/content`: 14 tests passed; this checkout has no matching `tests/content` tests. Slug added to the existing ring suite.
- Control: **2,201,931 bytes**, **2.202 MB** (2.100 MiB), below 2.5 MB; no 3 MB exception needed. Ring check: **rings 1692, zero-area 0, self-crossing 0**.
- Regional land: 92,278 bytes; 138 valid rings; DP 0.5 km, islands≥1 km², 200 KB budget. Rivers: 54,730 bytes, 11 systems, NE public domain plus CC0 OHM Orontes/Karun. Optional layers total 26,366 bytes.
- Geographic spot checks: **35/35 passed**; see `verification.json`. Simplification diagnostics in `deviation.json`: 2025 p 99≈0.44 km, max≈0.50 km; maximum across all frames≈3.50 km. This is not upstream source accuracy or an atlas-registration RMS.
- `colour-holders.ts --write`: passed; token colours assigned to all 125 rendered holders. The other 34 entities are narrative/movement actors without control polygons in this frame set.
- EN and ZH `pnpm shoot west-asia-states --keys --layout --beats --gpu [--locale zh]`: **blocked at Chromium launch**, `bootstrap_check_in ... Permission denied (1100)`. No key/layout/beat/highlight summary was produced. `check.ts` failed for the same sandbox reason. All 21 `docs/screenshots/west-asia-states/geo-K*.png` CPU Mercator comparisons were generated and visually inspected; they are not browser acceptance screenshots. The screenshot directory is git-ignored in this repo, but all files exist in the worktree.

## Frame dates and holder counts

| frame | date | holders |
|---|---|---: |
| K0 | -0671 | 5 |
| K1 | -0500 | 3 |
| K2 | -0200 | 15 |
| K3 | 0117 | 8 |
| K4 | 0600 | 5 |
| K5 | 0800 | 6 |
| K6 | 1000 | 12 |
| K7 | 1100 | 16 |
| K8 | 1190 | 14 |
| K9 | 1300 | 12 |
| K10 | 1405 | 15 |
| K11 | 1520 | 8 |
| K12 | 1639 | 7 |
| K13 | 1800 | 9 |
| K14 | 1914-06-28 | 18 |
| K15 | 1923-07-24 | 23 |
| K16 | 1949-07-20 | 24 |
| K17 | 1967-06-11 | 25 |
| K18 | 1990-05-22 | 25 |
| K19 | 1994-05-12 | 30 |
| K20 | 2025-12-31 | 28 |

Per-frame source, licence, method, date offsets, atlas cross-check, residual status and screenshot paths: `SOURCES-GEO.md` and topic `data/SOURCES.md`. Raw records, downloads and member-licence audits are retained in ignored `raw/`; original large downloads are read-only symlinks.

## Changes and dispute handling

- Optional K19b(2021) dropped because NE's post-2020 Artsakh polygon contains Azerbaijani-held Shusha. All 21 core frames remain; no core date dropped.
- K12(1639) uses adjacent 1640 Ottoman/Safavid records to correct the stale Safavid assignment of Baghdad after 1638. K15's Turkish outline is explicitly the October 1923 CShapes post-Lausanne segment. NE Istanbul province fills an omitted Ottoman coastal patch in 1520/1639/1800; no invented inland boundary.
- K8 omits the stale after 1186 Ghaznavid fringe, following Bosworth's Iranica article(S924). K6's Vaspurakan and pre-imperial Seljuk labels, K3 Lazica and K13 Durrani labels identify the dated polities rather than applying a later entity name.
- West Bank/Gaza are separate Palestinian territory from 1967; 1949 West Bank is Jordanian and Gaza Egyptian. East Jerusalem and Golan are Israeli colour with annexation/recognition labels; Sinai 1967 is Israeli occupation of Egyptian territory and is Egyptian again in 1990. Green Line uses shared CShapes armistice edges only. A/B/C are not split; the 40/60 civil-jurisdiction/control distinction is labelled only for the later frame, while 1994 names the Gaza–Jericho agreement.
- Northern Cyprus, Abkhazia and South Ossetia are separate holders; current labels match europe-states.1994 uses explicitly approximate contemporary NE lines and period-specific recognition text.1994 Artsakh uses audited OHM, not NE's 2020 mask; 2025 Karabakh is Azerbaijani.1994 Kurdistan is approximate three-province control; 2025 it is Iraqi with an optional autonomy outline.
- Claims include East Jerusalem, Golan, UNDOF, Shebaa, AbuMusa and Northern Cyprus; historical Saudi neutral zones have their own dated area layer. British Cyprus bases remain British; UN buffer stays with Cyprus. Tiran/Sanafir are assigned to Saudi Arabia in 2025, correcting stale NE attributes.
- Syria/Yemen/IS/Gaza YellowLine control polygons and unlicensed Oslo polygons are excluded. Labels describe divided control using official contemporary text, without inventing internal front lines. Greater/Lesser Tunb polygons are unavailable and not invented.

## Licences and weak points

CShapes derivative `control.json`: **CC BY-NC-SA4.0**. Cliopatria: **CC BY4.0**; OHM: audited **CC0**; Natural Earth and the inspected Shepherd/US government scans: **public domain**. No CC BY-SA map was traced, and no OSM/ODbL or incompatible source entered geometry. Numbered map/status sources are S900–S905 and S910–S924.

Historical frontiers through 1800 and specified nomadic/administrative substitutions are marked approximate. Atlas checks are qualitative; no fitted RMS is invented. Arabian interiors, eastern Iran, client states and some Caucasus areas lie outside the available atlas checks; blank does not mean uninhabited. K0 Urartu has no source polygon. Portuguese outposts are coarse envelopes.1994 OHM Artsakh has year precision and no cartographic source tag; NE districts and the 1994 State map cannot verify the full ceasefire perimeter.1994 Abkhazia/South Ossetia and Iraqi Kurdistan outlines differ from actual historical control. Modern city views retain kilometre-scale source uncertainty. No LSIB was downloaded. Kuwait history is an official search extract only(full page 403); no Wikipedia-only numbered source was added. Some OHM upstream source tags point to Wikipedia and have unspecified original cartographic provenance. Browser/engine visual acceptance remains unverified. Chapters still belong to the content jobs; their scaffold text/cameras were not changed.

## Final preset IDs

`west-asia`, `anatolia`, `straits-wa`, `levant`, `jerusalem-region`, `mesopotamia-wa`, `iranian-plateau`, `caucasus`, `arabia`, `persian-gulf`, `yemen-aden`, `sinai-suez`, `cyprus-wa`.

Built in: `world`, `theatre`; `west-asia` supplies the whole-region view. Renames: `straits-wa` and `mesopotamia-wa` avoid existing IDs; `cyprus-wa` avoids the engine entity/preset collision.

## Final entity IDs

```text
neo-assyria, babylonia, neo-babylonia, media, urartu, elam, israel-kingdom, judah
phoenician-cities, neo-hittite-states, lydia, phrygia, sabaeans, hadhramaut, egypt, achaemenid
macedon-alexander, seleucid, ptolemaic, parthia, armenia-kingdom, atropatene, pontus, cappadocia
galatia, pergamon, bithynia, nabataeans, judea, osroene, caucasian-iberia, caucasian-albania
colchis-lazica, himyar, roman-empire, sasanian, eastern-roman-empire, palmyra, ghassanids, lakhmids
aksum, rashidun, umayyad, abbasid, samanids, tulunids, hamdanids, buyids
fatimids, qarmatians, ziyadids, bagratid-armenia, kingdom-of-georgia, georgian-states, shirvan, khazars
great-seljuk, sultanate-of-rum, danishmendids, crusader-states, kingdom-of-jerusalem, antioch, tripoli-county, edessa-county
zengids, ayyubids, cilician-armenia, trebizond, khwarazm, nicaea, latin-empire, rasulids
nabhanis, mamluks, mongol-empire, ilkhanate, jalayirids, kara-koyunlu, ak-koyunlu, anatolian-beyliks
ottoman-empire, karaman, cyprus-lusignan, timurids, golden-horde, jarwanids, safavid, afsharid
zand, qajar, portuguese-empire, oman, qasimids, jabrids, bani-khalid, diriyah
kuwait, hotaki, caucasian-khanates, kalmyk-khanate, russian-empire, egypt-muhammad-ali, nejd, jabal-shammar
hejaz, asir, yemen-imamate, aden, trucial-states, qatar, bahrain, muscat-oman
imamate-of-oman, british-empire, georgia, armenia, azerbaijan, transcaucasian-sfsr, greece, turkey
persia, saudi-arabia, yemen-kingdom, north-yemen, south-yemen, aden-protectorate, uae, iraq
syria, lebanon, transjordan, jordan, mandatory-palestine, french-mandate, israel, palestinian-territory
uar, cyprus, northern-cyprus, soviet-union, kurdistan-region, yemen, abkhazia, south-ossetia
artsakh, russia, turkmenistan, afghanistan, minaeans-wa, qataban-wa, paphlagonia-wa, sophene-wa
ghaznavids-wa, uyunids-wa, zurayids-wa, najahids-wa, usfurids-wa, genoa-wa, venice-wa
```

## Files

- `scripts/geo/west-asia-states/**`: recipes, inventory, build/finalise/verification scripts, provenance audits, full source report and registry.
- `src/content/topics/west-asia-states/data/{control,entities,presets,sources}.json`, map/source sections of `data/SOURCES.md`, map fields in `topic.yaml`.
- `public/geo/west-asia-states-*.json`: plate, rivers and nine dated overlays.
- `docs/screenshots/west-asia-states/geo-K0.png` through `geo-K20.png`.
- `tests/geo-rings.test.ts`: topic slug only.
