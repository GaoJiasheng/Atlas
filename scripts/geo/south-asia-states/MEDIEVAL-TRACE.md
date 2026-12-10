# Malwa and Khandesh in 1398

`pnpm tsx scripts/geo/south-asia-states/trace-medieval.ts` extracts the two actual coloured areas from Charles Joppen's **India in 1398**, plate 10, Justus Perthes, Gotha, 1907. The source file is `raw/atlas-checks/preview-India_in_1398_Joppen.jpg` (960 × 1352 pixels). Its [Commons description](https://commons.wikimedia.org/wiki/File:India_in_1398_Joppen.jpg), saved beside the image, identifies the 1907 publication and explicitly marks public-domain status in the country of origin and the United States. No modern redraw or later OHM Malwa Sultanate boundary is used.

## Registration

Twenty-three visible graticule intersections span 70–85°E and 10–35°N, surrounding both areas. All are retained. `lib/fit.ts` selects equirectangular + second-order polynomial by leave-one-out RMS.

| Metric | Kilometres |
|---|---:|
| Fit RMS | 7.50 |
| Fit maximum | 12.74 |
| Leave-one-out RMS | 9.72 |
| Leave-one-out maximum | 14.68 |

Full coordinates and point residuals are in the script and generated `work/medieval-1398-fit.json`. The script rejects fit or leave-one-out maximum above 60 km. Residual measures registration accuracy; it does not establish the historical precision of the atlas outline.

## Extraction

The script classifies actual fill pixels into pale Malwa, green Khandesh, and their differently coloured neighbours. Dark lettering and river ink inherit the closest classified fill. A two-pixel morphological closing repairs small print gaps for Malwa; a four-pixel closing repairs the larger label interruption on the very small Khandesh area. It retains only the connected component at the labelled source area (Malwa pixel 380,600; Khandesh 300,716), then fills enclosed lettering/relief holes. It does not add manually drawn outlines, bounding-box territory or connecting polygons.

`lib/raster.ts` vectorises the selected image runs and simplifies by 0.75 pixels; the fitted model transforms these source boundaries to coordinates and mapshaper cleans them. Generated source overlays were inspected over the actual original. Malwa's narrow southward yellow projection beyond the Narmada and Khandesh's green northern strip are present in the source and retained.

Outputs:

- `work/medieval-malwa-1398.geojson`: `holder: malwa`, one polygon.
- `work/medieval-khandesh-sa-1398.geojson`: `holder: khandesh-sa`, one polygon.
- `work/medieval-1398.geojson`: both features.

Both features have `certainty: approximate`. Each has one ring, zero zero-area rings and zero self-crossings. The respective central points 75°E,23.5°N and 75°E,21°N lie inside the resulting polygons. Register the files as normal GeoJSON sources, overlay within K7, and repeat the normal land clip and final ring checks. Main-frame holder labels should call Malwa a kingdom or autonomous government in 1398; **Malwa Sultanate** would anticipate the later 1401 foundation.

## Limits

The atlas is the same year as the frame, but a later historical reconstruction rather than a contemporary cadastral map. Pale fills and hill shading soften the source boundary by a few pixels. Khandesh is small at this scan resolution: the four-pixel print repair generalizes gaps of roughly 25 km and should not be read as district-scale control. Both masks therefore remain approximate. No second independent same-year atlas was found in this tracing pass; agreement with the source original is verified, while independent historical boundary confirmation remains weak.
