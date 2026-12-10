"""Section II ("temporarily occupied") of Ukraine's official List of territories
where hostilities are (were) conducted or which are temporarily occupied by the
Russian Federation (Ministry for Communities and Territories Development order
No. 376 of 2025-02-28, consolidated with order No. 1151 of 2025-07-15, PDF on
mindev.gov.ua), then the later amendment orders available as .docx (No. 1609 of
2025-11-17; No. 239, 454, 562 of 2026), applied in date order: a row of
section II in an amendment replaces or adds that code's row (the later row of a
code wins, which is how "викласти в такій редакції" and "доповнити" read).

Output raw/ualist/occupied.json: { code: { level, name, periods: [[start, end|null], ...] } }.

  pdftotext -layout raw/ualist/perelik-nakaz-1151-vid-15-lypnja-2025.pdf raw/ualist/p1151.txt
  python3 -I scripts/geo/russia-north-asia-states/parse-ua-list.py

KATOTTG codes: UA + oblast(2) raion(2) hromada(3) settlement(3) district(2) + 5 check digits.
"""
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

DIR = Path(sys.argv[0]).resolve().parent / 'raw' / 'ualist'
DATE = re.compile(r'(\d\d)\.(\d\d)\.(\d{4})')
CODE = re.compile(r'UA\d{17}')
iso = lambda m: f'{m.group(3)}-{m.group(2)}-{m.group(1)}'


def level(c):
    if c[4:14] == '0' * 10:
        return 'oblast'
    if c[6:14] == '0' * 8:
        return 'raion'
    if c[9:14] == '0' * 5:
        return 'hromada'
    return 'settlement'


def periods(starts, ends):
    out = []
    for i, s in enumerate(starts):
        out.append([s, ends[i] if i < len(ends) else None])
    return out


# ---- consolidated list (PDF, layout text) ----
lines = (DIR / 'p1151.txt').read_text(encoding='utf-8').split('\n')
first = next(k for k, l in enumerate(lines) if 'ІІ. Тимчасово окуповані' in l)
sec = lines[first:]
code_lines = [k for k, l in enumerate(sec) if CODE.search(l)]
rows = {}
order = []
for k in code_lines:
    c = CODE.search(sec[k]).group(0)
    name = sec[k][CODE.search(sec[k]).end():]
    name = DATE.sub('', name).strip()
    rows.setdefault(c, {'level': level(c), 'name': name, 'starts': [], 'ends': [], 'lines': []})
    order.append(c)
ties = 0
for k, l in enumerate(sec):
    ds = list(DATE.finditer(l))
    if not ds:
        continue
    # A date belongs to the nearest code line (the code sits mid-row in the layout text).
    best = min(code_lines, key=lambda j: (abs(j - k), j))
    if sum(1 for j in code_lines if abs(j - k) == abs(best - k)) > 1:
        ties += 1
    r = rows[CODE.search(sec[best]).group(0)]
    for m in ds:
        (r['ends'] if m.start() >= 82 else r['starts']).append((k, iso(m)))
out = {}
for c, r in rows.items():
    starts = [d for _, d in sorted(r['starts'])]
    ends = [d for _, d in sorted(r['ends'])]
    out[c] = {'level': r['level'], 'name': r['name'], 'periods': periods(starts, ends), 'src': 'order 376 / 1151'}
print(f'consolidated list (1151): {len(out)} codes in section II, {ties} ambiguous date lines', file=sys.stderr)

# ---- amendments (.docx tables) ----
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
for f, label in [('Nakaz_1609.docx', 'order 1609 (2025-11-17)'), ('239.docx', 'order 239 (2026-02-09)'),
                 ('454.docx', 'order 454 (2026-03-09)'), ('562.docx', 'order 562 (2026-03-18)')]:
    p = DIR / f
    if not p.exists():
        continue
    body = ET.fromstring(zipfile.ZipFile(p).read('word/document.xml')).find(W + 'body')
    section = None
    changed = 0
    for el in body.iter():
        if el.tag == W + 'p' and el.find('.//' + W + 'tbl') is None:
            text = ''.join(t.text or '' for t in el.iter(W + 't'))
            if re.search(r'розділ[іу] II\b|розділ[іу] ІІ\b', text):
                section = 2
            elif re.search(r'розділ[іу] I\b|розділ[іу] І\b', text):
                section = 1
        if el.tag != W + 'tr' or section != 2:
            continue
        cells = [[''.join(t.text or '' for t in par.iter(W + 't')) for par in tc.iter(W + 'p')] for tc in el.findall(W + 'tc')]
        flat = [' '.join(x) for x in cells]
        codes = [m.group(0) for x in flat for m in CODE.finditer(x)]
        if len(codes) != 1 or len(cells) < 3:
            continue
        c = codes[0]
        starts = [iso(m) for m in DATE.finditer(' '.join(cells[2]))]
        ends = [iso(m) for x in cells[3:] for m in DATE.finditer(' '.join(x))]
        out[c] = {'level': level(c), 'name': flat[1].strip(), 'periods': periods(starts, ends), 'src': label}
        changed += 1
    print(f'{label}: {changed} section II rows applied', file=sys.stderr)

bad = [c for c, r in out.items() if any(e and e < s for s, e in r['periods']) or not r['periods']]
for c in bad:
    print(f'dropped (no period or end before start): {c} {out[c]}', file=sys.stderr)
    del out[c]
(DIR / 'occupied.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{len(out)} codes written', file=sys.stderr)
