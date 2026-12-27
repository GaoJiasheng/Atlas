# img6 — Round 3 delivery

Only the three requested subjects changed: the cube-layer figure, the lift cover at both densities, and the lift sticker pair. SHA-256 comparison confirms that every other public illustration and sticker is unchanged. No new images were dropped; the conditional every-floor figure remains omitted as documented in [dropped.json](dropped.json).

## Corrections and export sizes

| Image | Method and verified result | WebP bytes |
|---|---|---|
| volume-cube-layers | Code-drawn graphite on a 1000 × 1800 portrait canvas. Three aligned 4 × 3 layers; all 12 top squares and whole front/right faces visible in every layer. Painter order bottom → middle → top. Equal 30-unit projected gaps, 450-unit physical gaps. Draw order and separation of every projected face are asserted in `scripts/figures/volume-plates.ts`. | 108,424 |
| hdb-lift cover | Walls, roof, landings, slabs, rails and ropes redrawn in code with continuous contours. Existing graphite machinery textures composited only inside inset mechanical masks. Counts retained: 1 car, 1 higher counterweight, 5 ropes, 2 sheaves, 4 rails, 2 pit buffers, 3 landings. | 72,854 / 216,604 |
| s-hdb-lift | Same clean vector envelope and graphite machinery; 240 × 240. | 6,552 |
| c-hdb-lift | Warm ivory structural gradients, silver-blue metal, gold motor and turquoise cabin; finished colour machinery from the accepted render. Same per-pixel master alpha as pencil; 400 × 400. | 18,910 |

All graphite exports are exact neutral RGB with transparent margins. The figure is below 120 KB, and both cover densities are within their existing budgets. No labels, fake writing, brands or people were added.

## Visual review and reproducibility

All revised exports were inspected at 420 px and 2×. Native-pixel 2× crops cover the roof, inner machine-room edges, every landing surround/slab, full shaft walls and pit slab. Both sticker versions were checked on white, dark and blue backgrounds, including complete 840 px views. The three volume layers were each reviewed in 2× crops. Paper and cinema sheets were regenerated with the portrait aspect ratio preserved.

- [Visual review](round3/visual-review.json), [pixel/geometry/integrity audit](round3/audit.json), [export sizes](round3/exports.json).
- Edge crops and colour-ground reviews: `round3/detail-*.png`, `round3/edges-*.png`, `round3/{s,c}-hdb-lift-2x-*.png`.
- [Round 3 renderer](round3/render.ts), [metadata updater](round3/delivery.ts), [preview renderer](round3/preview.py), [audit](round3/audit.py).
- [Volume paper](preview/volume-paper.png) / [cinema](preview/volume-cinema.png).
- [HDB lift paper](preview/hdb-lift-paper.png) / [cinema](preview/hdb-lift-cinema.png).
- [Sticker sheet](preview/stickers.png).
- [Round 2 delivery record](round3/README-round2.md); all other subjects, sources and image-tail savings remain as recorded there.

The affected topic manifests, volume alt text, pixel audit, sticker registration and cover mask are updated. `noInvert: false` remains appropriate. Subject captions still match the pictures.

## Verification

- `pnpm check`: passed, 0 errors, 0 warnings, 59 hints — [log](round3/check.log).
- Figure geometry and play entry tests: **24 passed** — [log](round3/tests.log).
- Volume/lift geometry assertions, neutral pixels, dimensions, transparent margins, 16 continuous structural rectangles, no disconnected alpha specks, exact shared sticker master alpha, raster layer separation and actual SVG painter order: passed.
- `python3 art/img6/final-audit.py`: cover densities, sticker colour/dimensions/registration and manifest links passed.
- Final `tsc --noEmit`: passed — [log](round3/tsc-final.log).
- No browser/desktop use, git writes, topic content, engine, package, lockfile or docs edits.

## Cover-mask entries for integration

Use [cover-mask-entries.json](cover-mask-entries.json) for `src/lib/illustrations.json`; the engine index is untouched. Only the lift entry was refreshed this round.

```json
{
  "volume": {
    "mask": [
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "000004cb30000000",
      "0002affff9100000",
      "002effffffe70000",
      "003fffffffffd200",
      "003ffffffffff300",
      "003ffffffffff300",
      "003ffffffffff300",
      "0018fffffffff300",
      "00002bffffffb100",
      "0000004dffd50000",
      "0000000077000000",
      "0000000000000000"
    ]
  },
  "hdb-lift": {
    "mask": [
      "0000000000000000",
      "000255ca66452000",
      "000267fc4e562000",
      "009ea43236290000",
      "00af922016b90000",
      "00af922017e90000",
      "008ca22016c90000",
      "00af922014190000",
      "00af922013090000",
      "00afb78773090000",
      "008c9bffe3090000",
      "00af9bffe3090000",
      "00af9bffe3090000",
      "0069a89a93290000",
      "0057988978991000",
      "0000000000000000"
    ]
  },
  "singapore-reclamation": {
    "mask": [
      "0000000000000000",
      "0000210000000000",
      "0004eb4200000000",
      "008a8df500000000",
      "007cd99159464000",
      "005effffffffeb82",
      "05fffffffffffff6",
      "3efffffffffffff6",
      "6ffffffffffffff6",
      "6ffffffffffffff6",
      "6ffffffffffffff5",
      "5ffffffffffffe50",
      "28beffffffffd300",
      "0000258adffc2000",
      "0000000001410000",
      "0000000000000000"
    ]
  }
}
```
