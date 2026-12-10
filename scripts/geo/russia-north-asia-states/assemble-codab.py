"""Rebuild the admin-3 members of OCHA's COD-AB Ukraine shapefile archive
(ukr_admin_boundaries.shp.zip, 37,965,781 bytes, HDX resource
843fc363-34d2-421b-968d-78058df203e8) from HTTP range downloads.

The HDX file store served this archive at a few hundred bytes per second per
connection, so it was fetched in byte ranges: raw/codab/parts/NNNN (200,000
bytes each) and raw/codab/parts50/NNNN (50,000 bytes each). This script reads
the archive's central directory from the last range and inflates the
ukr_admin3.* members into raw/codab/; it fails if a byte it needs is missing.

  python3 -I scripts/geo/russia-north-asia-states/assemble-codab.py
"""
import struct
import sys
import zlib
from pathlib import Path

D = Path(sys.argv[0]).resolve().parent / 'raw' / 'codab'
SIZE = 37965781


def read(lo, hi):
    """Bytes [lo, hi) of the archive from whichever ranges are on disk."""
    out = bytearray()
    pos = lo
    while pos < hi:
        got = None
        for folder, chunk in (('parts', 200000), ('parts50', 50000)):
            i = pos // chunk
            f = D / folder / f'{i:04d}'
            want = min(chunk, SIZE - i * chunk)
            if f.exists() and f.stat().st_size == want:
                data = f.read_bytes()
                if not data.startswith(b'<?xml'):
                    got = data[pos - i * chunk: min(hi, (i + 1) * chunk) - i * chunk]
                    break
        if got is None:
            raise SystemExit(f'byte {pos} missing (no complete range on disk)')
        out += got
        pos += len(got)
    return bytes(out)


tail = read(SIZE - 66000, SIZE)
e = tail.rfind(b'PK\x05\x06')
count = struct.unpack('<H', tail[e + 10:e + 12])[0]
cd_size, cd_off = struct.unpack('<II', tail[e + 12:e + 20])
cd = read(cd_off, cd_off + cd_size)
p = 0
for _ in range(count):
    method = struct.unpack('<H', cd[p + 10:p + 12])[0]
    csize, usize = struct.unpack('<II', cd[p + 20:p + 28])
    fl, el, cl = struct.unpack('<HHH', cd[p + 28:p + 34])
    lho = struct.unpack('<I', cd[p + 42:p + 46])[0]
    name = cd[p + 46:p + 46 + fl].decode()
    p += 46 + fl + el + cl
    if not name.startswith('ukr_admin3.'):
        continue
    head = read(lho, lho + 30)
    nfl, nel = struct.unpack('<HH', head[26:30])
    start = lho + 30 + nfl + nel
    comp = read(start, start + csize)
    data = zlib.decompress(comp, -15) if method == 8 else comp
    if len(data) != usize:
        raise SystemExit(f'{name}: {len(data)} bytes, expected {usize}')
    (D / name).write_bytes(data)
    print(f'{name}: {usize} bytes', file=sys.stderr)
