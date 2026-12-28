# teeth: geometry inventory

## Source mesh

| File | From | Licence | SHA-256 |
|---|---|---|---|
| `SkeletalSystem100.fbx` | Z-Anatomy (https://github.com/LluisV/Z-Anatomy), built on BodyParts3D; the anatomy cache of the main checkout, `scripts/anatomy/cache/` (not in git), read only | CC BY-SA 4.0; upstream BodyParts3D CC BY-SA 2.1 Japan | `294a649765cd060a62a4095da52b9c8ef2d97769aa447e196448aa5f7d596dea` |

Taken from it: the 14 left adult teeth, central incisor to second molar, upper and lower. The file has no wisdom teeth and no milk teeth.

## Rebuild

```
blender -b --factory-startup -P scripts/geo/teeth/extract.py -- <SkeletalSystem100.fbx> scripts/geo/teeth/refs/adult.json
npx tsx scripts/geo/teeth/build.ts
```

`refs/` is git-ignored. The second command writes `public/models/teeth.glb` and prints the size and triangles of every part.

## Source size and drawn size

Whole length by width in mm. The source teeth are longer than the averages in the measured studies, so crown, root and width are each scaled to docs/99 table B. Cells marked D have a crown or root length that is a design value between its neighbours, because no measured average was found.

| Tooth | Source mesh | Drawn | |
|---|---|---|---|
| upper central incisor | 27.7 × 9.1 | 23.4 × 8.88 | |
| upper lateral incisor | 29.6 × 8.2 | 22.2 × 7.01 | D |
| upper canine | 31.3 × 9.0 | 25.7 × 8.06 | |
| upper first premolar | 28.0 × 7.3 | 20.8 × 7.35 | D |
| upper second premolar | 25.6 × 7.2 | 19.6 × 7.10 | |
| upper first molar | 24.0 × 11.0 | 19.5 × 10.42 | |
| upper second molar | 22.7 × 9.4 | 18.8 × 9.40 | D |
| lower central incisor | 30.0 × 6.1 | 20.9 × 5.69 | |
| lower lateral incisor | 29.1 × 5.9 | 21.8 × 6.19 | D |
| lower canine | 29.4 × 7.6 | 25.0 × 6.98 | |
| lower first premolar | 24.5 × 8.0 | 21.7 × 7.36 | D |
| lower second premolar | 24.8 × 7.6 | 21.2 × 7.51 | |
| lower first molar | 21.7 × 11.8 | 19.7 × 11.26 | |
| lower second molar | 19.1 × 10.8 | 19.2 × 10.80 | D |

## Drawn by Atlas

- Wisdom teeth: width, depth, crown and root from S19. Milk teeth: crowns from docs/99 table C (S20); root length is 1.47 times the crown height, from one measured tooth (S21).
- Cut molar: enamel 0.89 mm at the bottom of the groove and 1.90 to 1.98 mm on the cusps, against 0.93 to 1.93 mm in S9. The ligament gap is drawn wider than life.
- Gums, jawbone, changing tooth, plaque and the four steps of decay: explanatory shapes, no case traced.
- Animal teeth: simplified shapes. No outline was traced from a picture.
