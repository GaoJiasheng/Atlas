# img6 — Round 5 delivery

Only the HDB lift cover (1× / 2×) and pencil / colour stickers changed. Both pit buffers are now **oil buffers**: a plain upright cylinder, round base plate, thinner plunger and small flat cap. No coil texture remains on either buffer. Nothing was dropped this round.

The car stays at its accepted height. Its empty gap is **18.25 drawing units**, against a **26-unit full buffer height** (70.2%; required ≥33⅓%). The native 240 px pencil sticker has **2 clear rows** above a 6-pixel buffer; the 400 px colour sticker has **6 clear rows** above a 9-pixel buffer. Exported gap scans use the existing sticker cleanup threshold of alpha 24/255. Both cover densities also pass the one-third-height assertion.

| Export | Dimensions | WebP bytes |
|---|---|---:|
| hdb-lift.webp | 800 × 800 | 72,520 |
| hdb-lift@2x.webp | 1600 × 1600 | 215,232 |
| s-hdb-lift.webp | 240 × 240 | 6,510 |
| c-hdb-lift.webp | 400 × 400 | 18,832 |

Method: deterministic local SVG oil-buffer geometry replaces the two old buffer regions in the accepted Round 4 rasters. Pencil and colour masters have identical per-pixel alpha. Every original master pixel outside those two regions is identical, including the entire car, landings, ropes, rails, machinery and pit slab. SHA-256 comparison confirms every other public illustration and sticker is unchanged. Six complete rope paths and six separate suspension runs on both sides in both covers still pass. No detached alpha specks.

Cover manifest, bilingual cover alt/caption, registration, source/prompt notes, pixel audit and cover mask entries are current. The spring in the separate historical Otis figure remains correct and unchanged. Historical Round 2–4 records retain their original claims. `noInvert: false` is retained.

- [Paper contact sheet](preview/hdb-lift-paper.png) / [cinema contact sheet](preview/hdb-lift-cinema.png), 420 px columns.
- [Sticker sheet](preview/stickers.png).
- [Buffer review sheet](round5/buffer-review-sheet.png): 420 px views and native 2× crops on white, dark and blue grounds.
- [2× cover buffer crop](round5/buffers-cover-2x-white.png); matching pencil/colour and other grounds in `round5/buffers-*.png`.
- [Visual review](round5/visual-review.json), [pixel/geometry/integrity audit](round5/audit.json), [export sizes](round5/exports.json).
- [Renderer](round5/render.ts), [metadata updater](round5/delivery.ts), [preview generator](round5/preview.py), [audit](round5/audit.py).
- [Previous delivery](round5/README-round4.md).

`pnpm check` passed (0 errors, 0 warnings, 59 hints; [log](round5/check.log)). Figure geometry and play tests: **24 passed** ([log](round5/tests.log)). Lift source assertions, native exported gap assertions, unchanged car/surroundings, shared outline, six ropes and public-file scope passed. Final TypeScript check: [log](round5/tsc-final.log).

Cover-mask integration entries remain in [cover-mask-entries.json](cover-mask-entries.json). No browser/desktop, git writes, content JSON, docs, engine, package or lockfile changes.
