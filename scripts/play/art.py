"""Art for the iPad app's entry page (docs/94), written to public/play/:
  s-<slug>     the topic's pencil drawing as a sticker (from public/illustrations)
  c-<slug>     the same drawing repainted in full colour (from scripts/play/repaint.sh)
  hero-<slug>  the colour version large, for the objects to play with

    python3 scripts/play/art.py <folder with <slug>/colour.png> [slug ...]"""
import json, os, sys
from PIL import Image

SRC, OUT = 'public/illustrations', 'public/play'


def colour(folder, slug):
    im = Image.open(os.path.join(folder, slug, 'colour.png')).convert('RGBA')
    assert im.width == im.height, f'{slug}: not square'
    alpha = im.getchannel('A').point(lambda v: 0 if v < 24 else v)  # stray specks around the object
    assert alpha.getextrema()[0] == 0, f'{slug}: background is not transparent'
    im.putalpha(alpha)
    clean = Image.new('RGBA', im.size, (0, 0, 0, 0))
    clean.paste(im, mask=alpha.point(lambda v: 255 if v else 0))
    return clean


if __name__ == '__main__':
    data = json.load(open('src/play/worlds.json'))
    listed = [s for w in data['worlds'] for g in w['groups'] for s in g['topics']]
    heroes = {w['groups'][0]['topics'][0] for w in data['worlds'] if w['id'] != 'time'} | {e['topic'] for e in data['eras']}
    folder, only = sys.argv[1], sys.argv[2:]
    os.makedirs(OUT, exist_ok=True)
    for slug in only or listed:
        pencil = Image.open(f'{SRC}/{slug}.webp').convert('RGBA')
        pencil.resize((240, 240), Image.LANCZOS).save(f'{OUT}/s-{slug}.webp', quality=78)
        painted = colour(folder, slug)
        painted.resize((400, 400), Image.LANCZOS).save(f'{OUT}/c-{slug}.webp', quality=80)
        if slug in heroes:
            painted.resize((1100, 1100), Image.LANCZOS).save(f'{OUT}/hero-{slug}.webp', quality=84)
    print(len(only or listed), 'topics,', len(heroes), 'big objects')
