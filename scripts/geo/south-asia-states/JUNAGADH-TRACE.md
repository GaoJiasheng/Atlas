# Junagadh mainland: 1879 printed-map proxy for 1947

**S907.** *Map of the Junagadh State, Kathiawar*, Bombay Gazette Steam Press, dated 1879. [Geographicus source page](https://www.geographicus.com/P/AntiqueMap/junagadh-bombaygazette-1879) and [public display scan](https://www.geographicus.com/mm5/graphics/00000001/L/Junagadh-bombaygazette-1879.jpg). The original is public domain by its publication date; the source page's Digital Map Information / Use & Copyright text also explicitly permits reuse, modification and publication of its scans. Credit: Courtesy of Geographicus Rare Antique Maps. No purchase or access restriction was bypassed; the downloaded file is the publicly displayed 1000 × 736 image.

The 1908 Gazetteer high-resolution India sheet and 1909 plate 20 were first inspected. They show Kathiawar's states together and do **not** provide a distinguishable Junagadh boundary. They therefore cannot support this individual state footprint. The 1879 map specifically depicts Junagadh with complex state boundaries. Its damaged and restored paper and its low-resolution public preview limit the result.

## Reproduction and actual source method

Run `pnpm tsx scripts/geo/south-asia-states/trace-junagadh.ts` with `raw/junagadh-geographicus-1879.jpg` available. The script selects the actual green boundary wash against the aged paper, removes dark label/river ink from classification, fills short print interruptions, and closes gaps within a four-pixel radius. It flood-fills the closed bands, retaining the contiguous main component around the Gir interior. It does not draw an invented outline or use a city-radius or bounding-box polygon. It excludes detached components instead of drawing connections to them.

`raw/junagadh-selected-preview.png` overlays the retained component on the original. This overlay was inspected. The broad mainland follows the printed wash and coast; complex northern enclaves and coastline details are generalized. The four-pixel operation corresponds to roughly 1–2 km on this sheet and is part of that generalization, not evidence for cadastral borders. Very small holes and detached territories are not reconstructed.

## Registration and output

Twelve visible graticule intersections span 70–71.5°E and 21–21.75°N. The source has a rectangular grid. The automatic fit chooses an equirectangular polynomial, with numerical fit RMS/max 0.003/0.004 km and leave-one-out RMS/max 0.005/0.006 km. These near-zero figures reflect the regular printed grid and rounded manual pixel coordinates: **do not interpret them as metre-level geographic accuracy**. The public scan's point reading, folded paper and print condition support only a conservative approximately 5 km registration uncertainty. Historical source accuracy and the long date gap remain separate from registration.

`work/junagadh-1947.geojson` has `holder: junagadh`, `src: S907`, and `certainty: approximate`. It contains one polygon, one ring, zero zero-area rings and zero self-crossings. Junagadh city and Veraval fall inside; Rajkot and Porbandar fall outside.

Before use, intersect with actual land and **subtract or overlay sourced Portuguese Diu geometry afterward**. The generalized coastal wash includes the Diu point; that does not establish Junagadh control of Portuguese Diu. The source mainland also includes the Mangrol area; its dependent/vassal status and effective control in August 1947 have not been independently established by this tracing pass.

## Date and control limits

This is an explicitly **68-year proxy**, not a verified 1947 cadastral reconstruction. Changes between 1879 and 1947, the exact status of dependent territories, detached enclaves and small foreign enclaves are unverified. The atlas frame label must disclose the earlier source and approximate boundary. The source geometry does not establish accession, recognition or actual administration on a particular 1947 date; those labels require the topic's separate historical evidence. No later modern claim map was traced.
