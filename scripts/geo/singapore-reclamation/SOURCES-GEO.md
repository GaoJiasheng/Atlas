# Singapore reclamation: geographic data

Built 27–28 December 2026 for docs/83 §3. Raw files are in `raw/` (not in git); `fetch.py` fetches them again and writes `fetch-receipts.json`.

## Downloads (items D1–D8 of docs/83 §3.2)

15 files, 67.2 MB kept. Accessed 27 December 2026. No account, no terms to accept. The Landsat files hold only the image blocks that cover Singapore, read by HTTP range from the public archive; the hash is of the assembled local file.

| Item | Bytes | SHA-256 | Licence | Source |
|---|---:|---|---|---|
| D1-LC08_L2SP_125059_20251205_02_T1-green | 4,095,301 | `705825b33512fc6768318011af66a6a3655aefaee1c4ac9dd1165002c5e6bfa9` | Public domain (USGS Landsat Collection 2) | https://landsateuwest.blob.core.windows.net/landsat-c2/level-2/standard/oli-tirs/2025/125/059/LC08_L2SP_125059_20251205_20251209_02_T1/LC08_L2SP_125059_20251205_20251209_02_T1_SR_B3.TIF |
| D1-LC08_L2SP_125059_20251205_02_T1-qa_pixel | 115,495 | `f12c285cc3f904b7a6c06c9cf77e08f794b48fa04443d0f33da8e9012a69a0a7` | Public domain (USGS Landsat Collection 2) | https://landsateuwest.blob.core.windows.net/landsat-c2/level-2/standard/oli-tirs/2025/125/059/LC08_L2SP_125059_20251205_20251209_02_T1/LC08_L2SP_125059_20251205_20251209_02_T1_QA_PIXEL.TIF |
| D1-LC08_L2SP_125059_20251205_02_T1-swir16 | 3,932,142 | `8f5e2aa9c830990e2b445b0a2b32718f2bfd2938bf0399337a6c0902600b9b65` | Public domain (USGS Landsat Collection 2) | https://landsateuwest.blob.core.windows.net/landsat-c2/level-2/standard/oli-tirs/2025/125/059/LC08_L2SP_125059_20251205_20251209_02_T1/LC08_L2SP_125059_20251205_20251209_02_T1_SR_B6.TIF |
| D1-LC09_L2SP_125059_20250706_02_T1-green | 4,058,201 | `56b35a5406179aa4bd80185960171d7d4b87fd3cf7ac17291c67a660bc0e786c` | Public domain (USGS Landsat Collection 2) | https://landsateuwest.blob.core.windows.net/landsat-c2/level-2/standard/oli-tirs/2025/125/059/LC09_L2SP_125059_20250706_20250707_02_T1/LC09_L2SP_125059_20250706_20250707_02_T1_SR_B3.TIF |
| D1-LC09_L2SP_125059_20250706_02_T1-qa_pixel | 124,474 | `7b1c71e8c1004b28c1ab1e5403c72caf2ff89c04be8465185d4764165d7c5e10` | Public domain (USGS Landsat Collection 2) | https://landsateuwest.blob.core.windows.net/landsat-c2/level-2/standard/oli-tirs/2025/125/059/LC09_L2SP_125059_20250706_20250707_02_T1/LC09_L2SP_125059_20250706_20250707_02_T1_QA_PIXEL.TIF |
| D1-LC09_L2SP_125059_20250706_02_T1-swir16 | 4,056,093 | `c69dd5a0ccb227e1514dc8c62343c51dfaff41c0def82600976bc13739dff67e` | Public domain (USGS Landsat Collection 2) | https://landsateuwest.blob.core.windows.net/landsat-c2/level-2/standard/oli-tirs/2025/125/059/LC09_L2SP_125059_20250706_20250707_02_T1/LC09_L2SP_125059_20250706_20250707_02_T1_SR_B6.TIF |
| D2-mp2025 | 2,191,270 | `e6ecc1743de5c39ec154a30b3b8037896fbc6c5f863e10c7dbfd77de12706c9c` | Singapore Open Data Licence v1.0 (https://data.gov.sg/open-data-licence) | https://data.gov.sg/datasets/d_2cc750190544007400b2cfd5d7f53209/view |
| D3-mp1998 | 1,693,774 | `fa78ed78aa163cfa8175b04895aaa59cb44fe723fcfaf6da71a5f23adce5d6f3` | Singapore Open Data Licence v1.0 (https://data.gov.sg/open-data-licence) | https://data.gov.sg/datasets/d_448eb9464bde22a85d6e9efff8489906/view |
| D3-mp2008 | 2,019,722 | `21fa1552b73833107bd407dc2a7554b00e2313e9f55150232d9abcb88277f7ee` | Singapore Open Data Licence v1.0 (https://data.gov.sg/open-data-licence) | https://data.gov.sg/datasets/d_773f010a4eaae0ce6d81cbe78d251642/view |
| D3-mp2014 | 2,023,864 | `68ecb780ecbbb60a2917bb74a7a0d94863c8b6e036cad5ba9ee9ec56794a7e81` | Singapore Open Data Licence v1.0 (https://data.gov.sg/open-data-licence) | https://data.gov.sg/datasets/d_28feff20a3500b31589c8adb057b7199/view |
| D4-land-area | 745 | `646ca97f7d5798677b54b874b4b426236778eb3ddac62ea26ab1b03cbb2f7a42` | Singapore Open Data Licence v1.0 (https://data.gov.sg/open-data-licence) | https://data.gov.sg/datasets/d_0b2c034da121ef8efc71949af1694b4d/view |
| D5-zhang | 42,421,118 | `072c08f1129340b2e43a82990bb764368df8da3bbadf968daba77ab376175779` | not recorded; used for a check only, nothing published | https://doi.org/10.6084/m9.figshare.25556901.v4 |
| D6-gmw-GMW_N02E103_2020_v3 | 262,154 | `e0d172aa99b36c80eb80080da44c94b3c7adc46f44f4faed476db8be25e5a73a` | cc-by-4.0 | https://doi.org/10.5281/zenodo.6894273 |
| D6-gmw-GMW_N02E104_2020_v3 | 237,950 | `95757498c9e0f724a23ed2f627f0bc2c71c39d790c1a15b57e03eaa80bd80631` | cc-by-4.0 | https://doi.org/10.5281/zenodo.6894273 |
| D8-wikidata | 8,377 | `8ab2a24ae6c00a9f274460d7dfefaeb2a03b9d054f603020c1d2920c5992f976` | CC0 1.0 | https://query.wikidata.org/ |

- **D7** (Admiralty chart 1358 on Wikimedia Commons, to look at only) was not obtained: the server answered “429 Too Many Requests” on each try. Nothing on the map depends on it.
- **D9** was not on the approved list and was not fetched.

## Inherited, read only

| File | SHA-256 | Used for |
|---|---|---|
| `public/geo/land-sg-history.json` (singapore-1819-1965) | `fee37dc2b137495d5b3612a1784892e755977f1750ea1330f94d69a293dd0b1b` | L0–L5 |
| `public/geo/land-sg-modern.json` (singapore-land-use) | `7dc927f06fce35a0251a6ba0b80d3407618648dac9cf72ea291a830143020caf` | L6–L11, mask, today's dashed coast |
| URA Master Plan 2019 Planning Area Boundary (No Sea), four-taps `raw/` | in that topic's receipts | difference 2019–2025 |

Their own sources and errors are recorded in `scripts/geo/singapore-1819-1965/` and `scripts/geo/singapore-land-use/SOURCES-GEO.md`.

## Coast chain (`coast_chain.py` → `public/geo/land-sg-reclaim.json`, 510 KB)

- L0–L5 and L6–L11 are decoded and written again on one grid (0.49 × 0.31 m). L6–L11 are the same points; L0–L5 move by less than 0.3 m. `tests/singapore-reclamation-geo.test.ts` compares every vertex and both files' hashes.
- 26 islands of the image of 17 October 1973 are added to L0–L5, which lack them (`certainty: approximate`).
- L12 (2025) is L11 changed only where URA's 2025 boundary differs from its 2019 one **and** the Landsat images show land. Kept: 1.435 km² at 104.037, 1.3314. Planned but still water, not drawn: 8.108 km² at 104.0373, 1.3414; 1.87 km² at 104.0142, 1.3711; 0.162 km² at 103.9388, 1.3983; 0.305 km² at 103.7354, 1.2055. Removed: none.
- `landsat_2025.py`: Landsat 8, 5 December 2025; clouds filled from Landsat 9, 6 July 2025. Water index MNDWI (green, SWIR 1) with an Otsu threshold; 0.58 % of the coastal belt stays unknown.
- **Known limit, inherited:** the 2019 boundary is a plan. Its largest areas that were still sea in the 2025 images are 5.89 km² at 104.0662, 1.3633; 1.439 km² at 103.6497, 1.2165 (south-eastern Pulau Tekong; Tuas). They stay in the coast, which is kept as the earlier topic published it, but are not coloured as new land; the reading note says so.
- **Known limit, inherited:** 22.55 % of the 2011 image was cloud, filled with today's land, so some new land dated 2011 (north-western Pulau Tekong) may be later.

Land measured on the map (km²): L0 549.51, L1 549.89, L2 550.14, L3 550.76, L4 604.61, L5 584.49, L6 594.47, L7 624.66, L8 644.06, L9 704.51, L10 726.58, L11 756.59, L12 758.49.

## New land (`projects.py`, `pieces.py` → `sg-rc-added-*.json`)

A patch is the difference between two neighbouring coasts. It is coloured only if `matches.json` ties it to a project in `projects.json` whose years and place fit. The four periods follow the coast on which land first appears: 1822–1964 (maps of 1823–1961), 1965–1989 (images of 1973, 1979, 1991), 1990–2009 (2002, 2011), 2010–2025 (2019, 2025).

- Coloured: 1822-1964 1.8 km², 1965-1989 50.85 km², 1990-2009 72.54 km², 2010-2025 21.88 km².
- Matched: 67.7 % of all difference, 82.8 % from 1973 on; the spec aimed at 85 %. The rule was not loosened. Most of the rest is the 1941 map, which draws another tide line. Every patch, matched or not, is in `pieces-report.md`.
- A patch that a later coast shows as sea again (a wall round water, a sandbank) is coloured only from the coast on which it stays.
- The polder patch (north-western Pulau Tekong) first shows on the 2011 coast, where cloud was filled with today's land. The sources date the work to 2016–2025, so it is coloured from the 2019 coast.
- Deviation from the spec: from 1979 on no tolerance strip is taken off, because unchanged shore is the same line in both coasts.

## Shore of 1819 and mangroves (`shore_mangroves.py`)

- `sg-rc-shore-1819.json`: outer line of the main island in L0, 151.1 km. Small islands are left out, because theirs is the line of 1973.
- `sg-rc-mangroves-2020.json`: Global Mangrove Watch v3.0, 2020, 25 m pixels, patches of at least 0.5 ha within 250 m of the 2025 coast: 98 patches, 6.7 km².

## Checks that are not published (`checks.py`, `checks.json`)

- URA boundaries of 1998, 2008 and 2014 against the coasts of 1991, 2002 and 2011: 86.4 % of the 1998 land is also land on our earlier coast, 90.3 % of the 2008 land is also land on our earlier coast, 92.6 % of the 2014 land is also land on our earlier coast. The rest is mostly land planned or filled between the two dates, and reservoirs.
- Zhang's global reclamation map (five-year classes, 1990–2020): of 55 patches, 33 agree in time, 10 do not, 12 are not covered. It often dates land by when it was built on, so it was used to look for mistakes, not to date anything.
