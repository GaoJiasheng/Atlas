# Public-domain princely-state colour masks

`pnpm tsx scripts/geo/south-asia-states/trace-princely.ts` regenerates the files below from originals saved in ignored `raw/atlas-checks/`. No new dependencies, manually drawn territorial outlines, modern Commons redraws, 1931 sheets, or GFDL geometry are used.

| Target | Actual source | Rights checked | Georeferencing | Fit RMS / max | Leave-one-out RMS / max |
|---|---|---|---|---|---|
| 1857 | Right-hand 1857 panel of *British East India Company: India 1837 / India 1857*, Oxford University Press, 1907; original 1249 × 929 pixels, right panel cropped at x=625 | Commons description credits OUP 1907 and displays PD-old / PD Mark. The page lacks a separate US tag; its stated 1907 publication is before 1931. | 20 visible graticule intersections, 72–88°E and 8–36°N; automatic model selection chooses equirectangular + second-order polynomial | 4.72 / 12.70 km | 7.60 / 20.12 km |
| 1937-04-01 proxy | *Political Divisions of the Indian Empire*, Imperial Gazetteer Atlas of India plate 20, Edinburgh Geographical Institute / J. G. Bartholomew and Sons, OUP 1909; original 1498 × 1223 pixels | Commons description expressly dates this copy 1909 and marks expired Crown Copyright, public domain | 32 visible graticule intersections, 64–88°E and 8–36°N; automatic selection chooses Lambert conformal conic + affine | 15.11 / 30.00 km | 16.58 / 33.90 km |

Source pages, full HTML and image metadata were inspected:

- [1907 comparative 1837 / 1857 sheet](https://commons.wikimedia.org/wiki/File:Map_BEIC_1837-1857.jpg)
- [1909 plate 20](https://commons.wikimedia.org/wiki/File:British_Indian_Empire_1909_Imperial_Gazetteer_of_India.jpg)

The exact control points and classification thresholds are committed in `trace-princely.ts`; full point-by-point reports are generated as `work/princely-1857-fit.json` and `work/princely-1937-fit.json`. Every point is retained. The script rejects either fit maximum or leave-one-out maximum above 60 km. These figures measure registration error, not the historical accuracy of the atlas boundaries.

## Method and integration

The 1857 panel distinguishes British territory in pink from states in yellow and green. Both state colours are merged, without carrying over the atlas's religious categorisation. The 1909 plate distinguishes British territory in two pink shades from states in yellow. Bright, unambiguous fill pixels seed classification; dark text and rivers inherit nearby fill. A four-pixel morphological closing repairs print gaps. Small components under 70 pixels and holes under 90 pixels are absorbed; enclosed paper/ink holes are filled only when their mean red–green difference is below the British pink threshold. Thus the larger pink Ajmer-Merwara enclave remains.

Legends, decorative borders and the displaced Burma inset are excluded as page furniture, not drawn as geographic boundaries. `lib/raster.ts` converts the selected image runs to polygons and simplifies by 0.75 image pixels. `lib/fit.ts` fits and reports the projection; `lib/common.ts` / mapshaper clean the transformed geometry.

Outputs are one-feature MultiPolygon collections with `class: princely-states`:

- `work/princely-1857.geojson`
- `work/princely-1937.geojson`

The final source-mask ring check reports `1857: rings 34, zero-area 0, self-crossing 0` and `1937: rings 61, zero-area 0, self-crossing 0`. The main frame pipeline must repeat this after clipping and simplification.

Register these as GeoJSON datasets (`file: ../work/princely-1857.geojson`, etc.). They are **source masks**, requiring intersection with the applicable real EIC / Raj / CShapes footprint and the normal land clip. Remove sovereign Nepal and Bhutan and other foreign units using their sourced polygons. Apply sourced large-state OHM shapes afterward, removing their area from the merged holder. The original scans' offshore marks and paper-colour errors are not geographic territory and must not survive clipping. The masks themselves do not establish sovereignty or modern disputed boundaries.

Supplementary `work/princely-mysore-1857.geojson` and `work/princely-mysore-1937.geojson` retain only the connected native-fill polygon containing 76.6°E, 13°N. This is a selection of traced geometry, not a drawn outline. The 1937 selection can omit detached southern print fragments; prefer a complete verified OHM state boundary when available. The full merged mask retains those fragments.

## Cross-check and limitations

Both originals and their generated classification images (`raw/princely-1857-classes.png`, `raw/princely-1937-classes.png`) were visually inspected. Kashmir, Rajputana, central India, Hyderabad, Mysore and Travancore occupy their atlas positions; the 1857 map shows recently annexed Oudh and Nagpur in the direct-rule colour. The separately inspected public-domain 1908 high-resolution *Indian Empire* sheet (`raw/atlas-checks/large-British_Indian_Empire_Imperial_Gazetteer_of_India_1908_High_Resolution.jpg`, 3840 × 3593 downloaded thumbnail) corroborates the broad 1909 yellow/pink pattern, including Baluchistan, Kashmir, Rajputana, central India, Hyderabad and Mysore. It was not traced.

The 1909 source is a 28-year proxy for the 1937 frame, as authorised by the survey. This tracing does not verify every 1909–1937 merger or adjustment, especially Baluchistan and the eastern states. Frame labels and source notes must disclose the proxy and approximate internal boundaries. The reduced scan and print repair omit small enclaves, narrow corridors and some minor states. Existing OHM large states are a better source for named-state boundaries. Neither mask should be described as a cadastral reconstruction or complete list of princely states.

No 1931 scan was traced: publication-date rights are not yet clear in 2026. No `IGI1908India1857b` recolouring was traced because that file is GFDL. Generated masks may be incorporated into the topic's CC BY-NC-SA control layer; both underlying printed sources are public domain.
