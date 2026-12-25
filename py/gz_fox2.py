#!/usr/bin/env python3
"""gz_fox2.py (2026-12-24): reads Fox Engine's .fox2 (big-endian, Xbox 360). Header 32 bytes ('\\xf2box6', u32 entities at
+8, u32 string table at +12, u32 first entity at +16); an entity's header is 64 bytes (address u64 at +10, class u64 at +28, properties u16 at
+36 / +38, first property u32 at +40, whole size u32 at +48); a property's 32 (name u64, type u8, container u8, count u16,
offset u16, size u32), then its values. Strings are hashes, with their texts in the table.
  python gz_fox2.py FILE...   one line an entity"""
import collections, struct, sys
TYPES = {0:(1,'>b'),1:(1,'>B'),2:(2,'>h'),3:(2,'>H'),4:(4,'>i'),5:(4,'>I'),6:(8,'>q'),7:(8,'>Q'),8:(4,'>f'),9:(8,'>d'),10:(1,'>B'),
         11:(8,'s'),12:(8,'s'),13:(8,'>Q'),14:(16,'>4f'),15:(16,'>4f'),16:(16,'>4f'),17:(48,'>12f'),18:(64,'>16f'),19:(16,'>4f'),
         20:(8,'s'),21:(8,'>Q'),22:(32,'>4Q'),24:(16,'>4f')}

class Fox2:
    def __init__(self, b):
        self.b = b
        self.n, self.table, self.first = struct.unpack_from('>III', b, 8)
        self.names, p = {0: ''}, self.table
        while p + 12 <= len(b):
            h, ln = struct.unpack_from('>QI', b, p)
            if not h: break
            self.names[h] = b[p + 12:p + 12 + ln].decode('latin1'); p += 12 + ln
        self.entities, p = [], self.first
        for _ in range(self.n):
            e = Entity(self, p); self.entities.append(e); p += e.size
        self.end = p
        self.by_address = {e.address: e for e in self.entities}

class Entity:
    def __init__(self, f, at):
        b = f.b; self.f, self.at = f, at
        assert b[at + 6:at + 9] == b'ent', hex(at)
        self.address, = struct.unpack_from('>Q', b, at + 10)
        self.id, = struct.unpack_from('>I', b, at + 22)
        self.cls = f.names.get(struct.unpack_from('>Q', b, at + 28)[0], '?')
        ns, nd, off, _, self.size = struct.unpack_from('>HHIII', b, at + 36)
        self.props, self.where, p = {}, {}, at + off
        for _ in range(ns + nd):
            h, t, c, n, o, sz = struct.unpack_from('>QBBHHI', b, p)
            name = f.names.get(h, hex(h)); w, fmt = TYPES[t]; q, v = p + o, []
            for i in range(n):
                k = None
                if c == 2:
                    k = f.names.get(struct.unpack_from('>Q', b, q)[0], '?'); q += 8
                x = f.names.get(struct.unpack_from('>Q', b, q)[0], '?') if fmt == 's' else struct.unpack_from(fmt, b, q)
                if fmt != 's' and len(x) == 1: x = x[0]
                q += w
                if c == 2: q = (q + 15) & ~15 if w > 8 else q
                v.append((k, x) if c == 2 else x)
            self.props[name] = v if c or n != 1 else v[0]; self.where[name] = (p, t, c, n, o, sz)
            p += sz
    def get(self, k, d=None): return self.props.get(k, d)

if __name__ == '__main__':
    for path in sys.argv[1:]:
        f = Fox2(open(path, 'rb').read()); print('==', path, f.n, 'end', hex(f.end), hex(f.table))
        print(collections.Counter(e.cls for e in f.entities).most_common(40))
