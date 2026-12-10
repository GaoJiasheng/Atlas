# Central Asia map handoff

The complete registry is `data/entities.json`: all 87 entity IDs in spec §4.1 are unchanged, with 17 additional source-backed neighbouring polities (`-ca` suffixes). All blocs are neutral. Camera registry has 13 custom views. Preset **`afghanistan-ca`** replaces the spec's `afghanistan`, because entities and presets share one namespace. `default` is the default camera; the engine supplies the whole-plate view (key 1), and validation prohibits another `whole-area` preset. All other §4.5 camera IDs are unchanged.

Frame changes that chapter beats must respect:

- K10 is **1594**, not 1600 or the survey's suggested 1595. Point tests put Samarkand in the Kazakh polygon starting in 1595; 1594 is the final exact-year Cliopatria record showing Bukhara there.
- K14 is **1873-08-12**, with Bukhara and Khiva as labelled Russian protectorates. Yaqub Beg has no polygon: the Tarim gap is intentional; use an event/site and text.
- K16 is **1937-01-01**, replacing unsupported 1926. Show the 1924 delimitation through events and text. Five SSR holders are individually coloured and named as Soviet republics, with approximate borders.
- K19 is **1992-06-01**, after the government change. It is a national envelope, not a faction-control map.
- K21 is **2002-07-01**, the Transitional Administration, also a national envelope. The `islamic-republic` entity is reserved for content from 2004; the 2002 frame deliberately does not use it.
- K1, K6 and K20 are omitted. In particular there is no 1996–2001 Taliban/United Front control map. Use events and prose; do not imply that the 1992 envelope is factional control in 2000.
- K22 is **2025-12-31**. Taliban authorities control the Afghan national envelope; recognition is described in the label. Natural Earth has not incorporated the 2023 Kyrgyz–Uzbek / 2025 Kyrgyz–Tajik settlements.

## Activate dispute layers in chapter `state.layers`

These existing engine layers are opt-in; the map job does not edit content-owned chapters. Add the appropriate IDs to chapters 06–09 and their late beats (keeping `base`, `control`, etc.). Do **not** enable `borders` on this region plate.

- `durand-line-ca`: visible from late 1893; approximate modern NE boundary, with Afghan objections in the bilingual key label.
- `loc-ca`: visible from 1972; approximate NE Kashmir LoC.
- `lac-ca`: visible from late 1962; modern NE approximation of the LAC, explicitly not a surveyed historical line.
- Modern claim hatching, visible from 1992: `claim-jammu-and-kashmir-ca`, `claim-gilgit-baltistan-ca`, `claim-azad-kashmir-ca`, `claim-aksai-chin-ca`, `claim-shaksam-valley-ca`, `claim-arunachal-pradesh-ca`, `claim-siachen-glacier-ca`.

Full administration and claim wording appears in each layer's bilingual key label and the control feature label. The engine shortens parenthetical territory labels on the map; do not rely on the short map name alone to communicate claims.

## Reading-note points

Empty areas mean the source supplies no defensible polygon, not that nobody lived there. Pre-1800 and nomadic areas are approximate fiscal/military spheres. Southern-edge 1914 British boundaries include claims. In 1950 Aksai Chin is cut out of CShapes' premature Chinese assignment; Tawang's pre-1951 administration is unresolved and stated in the India label. Soviet internal changes are not fully reconstructed. River courses are modern geographical context; there is **no Aral lake layer or inferred drying chronology**. Post-1949 Xinjiang history is outside this topic, although it remains coloured by the controlling state.

The first content scaffold in this isolated map worktree still has example text and cameras. It belongs to the content job. Runtime chapter camera/beat/highlight acceptance must be repeated after merging content.
