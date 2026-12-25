#!/usr/bin/env python3
"""gz_decode.py - HELPER (2026-12-15): Ground Zeroes (4B4E085C) loose-file wrapper probe.

GZ files start with 0FF512ED 01000000 <u32> <BE u32 flags>, then a payload that may be the TPP
Decrypt2 header (A0F8EFE6 / E3F8EFE6, tools/foxfs_decode.py of mgsv-nx, copied logic) or plain.
Reads only; prints what it finds. Never writes game data outside C:\\gz.

  python -I gz_decode.py sniff FILE...
"""
import os
import struct
import sys
import zlib

M = 0xFFFFFFFF


def u32(b, o):
    return struct.unpack_from('<I', b, o)[0]


def decrypt2(payload, key):
    bk = (key | ((key ^ 25974) << 16)) & M
    step = (278 * key) & M
    b = bytearray(payload)
    for n in range(len(b) // 4):
        struct.pack_into('<I', b, 4 * n, (bk ^ u32(b, 4 * n)) & M)
        bk = (step + 48828125 * bk) & M
    return bytes(b)


def try_zlib(b):
    for start in (0, 2):
        for wbits in (15, -15):
            try:
                d = zlib.decompressobj(wbits)
                out = d.decompress(b[start:], 1 << 26)
                if out:
                    return out, 'zlib(start=%d,wbits=%d)' % (start, wbits)
            except Exception:
                pass
    return None, None


def decode(raw):
    steps = []
    b = raw
    if len(b) >= 16 and b[:4] == b'\x0f\xf5\x12\xed':
        steps.append('gzwrap(k=%08x,f=%08x)' % (u32(b, 8), struct.unpack_from('>I', b, 12)[0]))
        b = b[16:]
    if len(b) >= 16 and u32(b, 0) in (0xE3F8EFE6, 0xA0F8EFE6):
        hdr = 16 if u32(b, 0) == 0xE3F8EFE6 else 8
        key = u32(b, 4)
        b = decrypt2(b[hdr:], key)
        steps.append('decrypt2(hdr=%d,key=%08x)' % (hdr, key))
    z, how = try_zlib(b)
    if z is not None:
        steps.append(how)
        b = z
    return b, ' + '.join(steps) or 'raw'


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return
    for p in sys.argv[2:]:
        raw = open(p, 'rb').read()
        out, how = decode(raw)
        asc = ''.join(chr(c) if 32 <= c < 127 else '.' for c in out[:64])
        print('%-40s %9d -> %9d  %-60s | %s' % (os.path.basename(p), len(raw), len(out), how, asc))


if __name__ == '__main__':
    main()
