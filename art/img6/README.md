# img6 — Round 4 delivery

The HDB lift cover (1× and 2×) and its pencil/colour stickers now use **six hoisting ropes**, over both sheaves, joining the car and counterweight. Only the sixth rope was added to the accepted master: every original pixel outside that rope’s support is identical. All other public illustrations and stickers retain their prior SHA-256 hashes. Nothing was dropped.

| Export | Method | Dimensions | WebP bytes |
|---|---|---|---|
| hdb-lift | Accepted graphite master plus one deterministic continuous rope | 800 × 800 | 73,114 |
| hdb-lift@2x | Same master | 1600 × 1600 | 217,382 |
| s-hdb-lift | Same graphite master | 240 × 240 | 6,574 |
| c-hdb-lift | Accepted colour master plus the identical rope geometry | 400 × 400 | 19,022 |

The pencil and colour masters share identical per-pixel alpha. Existing walls, roof, slabs, machinery, colours, crop and proportions are unchanged. Neutral graphite, transparent margins, 16 continuous structural rectangles and no detached alpha specks are asserted. The SVG contains six complete rope paths. Raster scans count six separate alpha runs on both suspension sides in both cover densities; geometry checks also assert clearance from the counterweight rail. Rope and edge crops were reviewed at 2× on white, dark and blue grounds.

The six-rope assertion, cover manifest, English/Chinese alt text and captions, current source/prompt notes, sticker registration, pixel audit and cover mask are updated. `noInvert: false` is retained. The historical Round 2/3 reports retain their original five-rope counts.

- [Paper contact sheet](preview/hdb-lift-paper.png) / [cinema contact sheet](preview/hdb-lift-cinema.png), with 420 px columns.
- [Sticker sheet](preview/stickers.png).
- [2× rope detail](round4/ropes-cover-2x-white.png); complete edge/background reviews in `round4/edges-*.png` and `round4/{s,c}-hdb-lift-2x-*.png`.
- [Visual review](round4/visual-review.json), [pixel/geometry/integrity audit](round4/audit.json), [export sizes](round4/exports.json).
- [Renderer](round4/render.ts), [metadata updater](round4/delivery.ts), [preview generator](round4/preview.py), [audit](round4/audit.py).
- [Previous delivery](round4/README-round3.md); its accepted volume fix and all other img6 assets remain unchanged.

`pnpm check` passed with 0 errors, 0 warnings and 59 hints ([log](round4/check.log)). Figure geometry and play tests: **24 passed** ([log](round4/tests.log)). Lift geometry, six-rope raster counts, exact local change, shared alpha, image dimensions, colour, transparent margins and manifest links passed. Final TypeScript check: [log](round4/tsc-final.log).

Cover-mask entries for integration remain in [cover-mask-entries.json](cover-mask-entries.json); only the lift entry changed this round. Do not change the engine index as part of this delivery. No browser/desktop, git writes, content JSON, docs, engine, package or lockfile changes.
