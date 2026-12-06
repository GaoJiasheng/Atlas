"""Flat-colour the four panels of map 10745 [G8] used by K12-K15.

    python3 -E scripts/geo/china-1911-1949/flatten-p9.py

Input: raw/P9-<date>.png, the panels cut out of raw/P9.jpg at one pixel frame
(origins in SOURCES-GEO.md; template matching on the dark-green foreign land
puts the four panels within 2 px of each other). Output: raw/P9-<date>-flat.png
with four flat colours: the dark-green land outside China, Communist-controlled (the map's red), "occupied by
U.S.S.R." (the map's pale pink, panel 15 Jan 1946 only) and everything else.

Why: the pink of the 1946-01-15 panel differs from the aged paper by only
about 15 levels of red-minus-green, so per-pixel palette matching speckles.
Black ink (lettering, railways, boundary lines, the dark-green foreign land)
is written as black, outside the palette, and filled from the neighbouring
class by georef-raster.ts. The pink (a screen of small red dots) is decided on the density of those dots
in a 41-px window (about 55 km on the ground) instead; red is decided per pixel
on the unblurred scan (its contrast is large), opened so that the dots of the
pink screen do not count and closed over thin strokes. Only the
largest pink component is kept (the area the map labels "OCCUPIED BY
U.S.S.R."); nothing is drawn by hand.
"""
from pathlib import Path

import cv2
import numpy as np

RAW = Path(__file__).resolve().parent / 'raw'
DATES = ['1945-08-15', '1946-01-15', '1946-08-01', '1947-07-01']
RED, PINK, OTHER, INK, FOREIGN = (77, 108, 183), (211, 224, 241), (241, 254, 252), (0, 0, 0), (59, 72, 37)  # BGR

for date in DATES:
    img = cv2.imread(str(RAW / f'P9-{date}.png'))
    b, g, r = [img[:, :, i].astype(np.int32) for i in range(3)]
    # Solid red: per pixel, then opened so that the red dots of the pink
    # screen (15 Jan 1946 panel) do not count, and closed over thin strokes.
    red = (((r - g) > 60) & (r > 120) & (g < 150)).astype(np.uint8)
    red = cv2.morphologyEx(red, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    redm = cv2.morphologyEx(red, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
    out = np.empty_like(img)
    out[:] = OTHER
    if date == '1946-01-15':
        # The pale pink is a screen of small red dots: its density in a
        # 41-px window (about 55 km) is 0.05-0.35, white paper is 0, solid red ~1.
        dots = (((r - g) > 20) & (r > 150)).astype(np.float32)
        dens = cv2.blur(dots, (41, 41))
        near_red = cv2.dilate(redm.astype(np.uint8), np.ones((45, 45), np.uint8)).astype(bool)
        pink = ((dens > 0.02) & (dens < 0.6) & ~near_red).astype(np.uint8)
        pink = cv2.morphologyEx(pink, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
        n, lab, stats, _ = cv2.connectedComponentsWithStats(pink, 8)
        if n > 1:
            big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
            pink = (lab == big).astype(np.uint8)
            pink = cv2.morphologyEx(pink, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
            # fill holes left by lettering inside the occupied area
            filled = pink.copy()
            h, w = filled.shape
            mask = np.zeros((h + 2, w + 2), np.uint8)
            cv2.floodFill(filled, mask, (0, 0), 1)
            pink = pink | (1 - filled)
        out[pink.astype(bool)] = PINK
    out[redm] = RED
    # Lettering, railways, boundaries and the dark-green foreign land: left
    # unclassified (black, not in the palette) so georef-raster.ts fills them
    # from the nearest classified pixel.
    ink = (r + g + b < 420) & ~redm
    out[ink] = INK
    # The dark-green land outside China (USSR, Mongolia, Korea, Japan), decided
    # on a 15-px median so that black lines are not taken for it: a colour of
    # its own, also outside the palette, so that georef-raster.ts fills it from
    # the nearest class inside China and the red and pink classes reach the
    # CShapes border wherever the two borders differ (the frame is clipped to
    # CShapes China).
    med = cv2.medianBlur(img, 15)
    mb, mg, mr = [med[:, :, i].astype(np.int32) for i in range(3)]
    foreign = ((mg - mr) > 15) & (mr < 110) & (mg < 130)
    out[foreign] = FOREIGN
    cv2.imwrite(str(RAW / f'P9-{date}-flat.png'), out)
    print(f'raw/P9-{date}-flat.png: red {redm.mean():.3f}' + (f', pink {(out == np.array(PINK, np.uint8)).all(axis=2).mean():.3f}' if date == '1946-01-15' else ''))
