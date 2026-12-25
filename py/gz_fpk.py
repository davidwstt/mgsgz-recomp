#!/usr/bin/env python3
"""gz_fpk.py (2026-12-24): opens Ground Zeroes' .fpk / .fpkd (loose files of the disc, read only).
Wrapper (stored or LZX) -> Decrypt2 -> 'foxfpk[d]x36': +36 u32 BE files, +40 references, entries of 48 bytes from +48
(u64 data, u64 size, u32 0, u32 name, u32 length, u32 0, md5). Output only under C:/gz/helper (game data: never shared).
  python gz_fpk.py list FILE...        python gz_fpk.py extract FILE OUTDIR
"""
import os, struct, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
_A = np.ones(1, np.uint32); _S = np.zeros(1, np.uint32)
def decrypt2(data, key):  # gz_decode.decrypt2 with numpy (its own inverse); word n's key is A[n] * first + S[n] * step
    global _A, _S
    n = len(data) // 4
    while len(_A) < n:
        k = len(_A)
        a = np.uint32(int(_A[-1]) * 48828125 & 0xFFFFFFFF); s = np.uint32((int(_S[-1]) * 48828125 + 1) & 0xFFFFFFFF)
        _A, _S = np.concatenate([_A, _A * a]), np.concatenate([_S, _A * s + _S])
    first = np.uint32((key | ((key ^ 25974) << 16)) & 0xFFFFFFFF); step = np.uint32(278 * key & 0xFFFFFFFF)
    w = np.frombuffer(data, '<u4', n) ^ (_A[:n] * first + _S[:n] * step)
    return w.astype('<u4').tobytes() + data[4 * n:]
import gz_decode
LZX = os.environ.get('GZ_LZX', 'C:/gz/helper/lzx_try.exe')  # libmspack's lzxd (helper/lzx_try.c)

def open_file(path):
    raw = open(path, 'rb').read()
    if raw[:4] == b'\x0f\xf5\x12\xed':
        if (struct.unpack_from('>H', raw, 14)[0] >> 6):
            # 20-bit unpacked sizes, one a block; every block is its own LZX stream and starts on 128 KB of the file
            n = struct.unpack_from('>H', raw, 14)[0] >> 6
            h = raw[16:16 + n * 5].hex(); at = (16 + (n * 5 + 1) // 2 + 3) & ~3
            fd, tmp = tempfile.mkstemp(); os.close(fd); out = b''
            for i in range(n):
                size = int(h[i * 5:i * 5 + 5], 16)
                p = at if i == 0 else i << 17
                if raw[p:p + 2] == b'\0\0':  # a stored block
                    out += raw[p + 2:p + 2 + size]
                    continue
                r = subprocess.run([LZX, path, str(at if i == 0 else i << 17), '17', '1', str(size), tmp], capture_output=True, text=True).stdout
                if not r.strip().endswith('err 0'):
                    print('LZX', path, i, size, r.strip(), file=sys.stderr)
                out += open(tmp, 'rb').read()
            os.remove(tmp); raw = out
        else:
            raw = raw[16:]
    if raw[:4] == b'\xe6\xef\xf8\xa0':
        raw = decrypt2(raw[8:], struct.unpack_from('<I', raw, 4)[0])
    return raw

def entries(b):
    assert b[:6] == b'foxfpk', b[:16]
    n = struct.unpack_from('>I', b, 36)[0]
    for i in range(n):
        off, size, _, so, sl, _ = struct.unpack_from('>QQIIII', b, 48 + 48 * i)
        yield b[so:so + sl].decode('latin1'), off, size

if __name__ == '__main__':
    if sys.argv[1] == 'list':
        for p in sys.argv[2:]:
            b = open_file(p); print('==', p, len(b))
            for n, o, s in entries(b): print('%9d %s' % (s, n))
    else:
        b = open_file(sys.argv[2])
        for n, o, s in entries(b):
            q = os.path.join(sys.argv[3], n.lstrip('/').replace(':', '')); os.makedirs(os.path.dirname(q), exist_ok=True)
            d = b[o:o + s]
            if d[:4] in (b'\xe6\xef\xf8\xa0',): d = decrypt2(d[8:], struct.unpack_from('<I', d, 4)[0])
            open(q, 'wb').write(d)
