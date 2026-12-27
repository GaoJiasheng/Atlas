# Singapore land reclamation: fact audit

Checked on 27 and 28 December 2026 against the sources in `data/sources.json`.

## Corrected against the spec (docs/83)

| Spec | Now | Source |
|---|---|---|
| Fill from “hills” at Siglap | The plain at Siglap, and hills at Bedok and Tampines | S10 |
| “About a third” of the land under 5 m | About 30 per cent | S70 |
| Telok Ayer fill from Mount Wallich | Mount Wallich and Mount Palmer | S10 |
| Polder finished at the end of 2024 | Main works announced as complete on 8 September 2025 | S30, S31 |
| UN report: Singapore recorded less than its neighbours, from a 2019 report | Same finding, cited to the 2014 report: 517 against 637 million tonnes | S20 |
| Event `tekong-polder-begins`, 2016 | `tekong-polder-announced`, 2016 | S32 |
| Marker of the Straits of Johor case at Tuas | At Pulau Tekong, the larger subject of the order | S40 |
| Colours `holder-5` (2010–2025) and `holder-6` (mangroves) | `holder-1` and `holder-8`: the first was too close to `holder-2`, the second reads as water | screenshots |
| Land first seen in 1991 in the layer 1990–2009 | In 1965–1989, when most of it was made | S10 |

## Cut, because no source could be read

- Malaysia's stop of 1997 and Vietnam's limits on sand.
- The area of Semakau Landfill (two pages differ or are dated).
- The site of Mount Wallich: no coordinate in an open source, so no marker.
- What the Bedok and Tampines hills are today; the distance the East Coast shore moved.
- The year the first container terminal opened (two sources differ).
- A comparison of project sizes with a new town.
- “Sand is one of the most used materials”: the UN report of 2019 could not be opened.
- Any link between the polder and the rise of the official area in 2025.
- Guesses about nuclear power, and the share of reef at stake in the southern islands.

## Figures given side by side

- Changi Airport: 707 of 1,663 ha reclaimed (S13) in the text; 745 ha (S10) in the project table.
- Mangroves: 6.5 per cent of 1953 (S50) and under 5 per cent of the 1800s (S51), with the different starting years explained.
- Size of the island: official (S1) and measured on the map.

## Illustrations

All four figures and the cover (Codex, `illustration-manifest.jsonl`) were compared with the facts above; none contradicts them. The polder drawing does not show the wall inside the dike and makes the dike steep; the caption says that the real one is wider and flatter.

## Copied without change

Seven events and their sources from singapore-1819-1965 and singapore-land-use, and the definition of land reclamation; `tests/singapore-reclamation-geo.test.ts` compares them.
