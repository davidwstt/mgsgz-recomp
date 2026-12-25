#!/usr/bin/env python3
"""gz_slim_map.py (2026-12-24): Camp Omega with fewer things in it. Reads the map's own object lists and writes changed
copies of the .fpk / .fpkd files that hold them (never the originals). Under half of them, no
mission objects, people or vehicles.

  python tools/gz_slim_map.py DISC OUT [--report]
OUT gets only the files that change, under their own paths: copy them over a copy of the game's folder. Game data: private.

What it takes away (RULES, SCATTER; the choice is by place, the same every run):
 - gntn_common_asset*.fox2, StaticModelArray: decoration only (pipes and ducts, signs, loose boxes, rubbish, the plants that
   are placed as plain models). The map's collision grid (.geobv) names a thing by its array's hash and its index, so an
   index must not move: the thing stays in the list at 1/1000 of its size (nothing drawn, nothing to bump into).
 - gntn_common_objBrush.obr: stones, grass and bushes: their rows leave the file.
 - gntn_common_drum.fox2, and the breakable crates of gntn_common_gimmick_ld.fox2: 'enable' off.
Kept: anything with another thing on top of it (nothing floats), and boxes near a cover point.
"""
import collections, hashlib, os, re, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gz_fpk
from gz_fox2 import Fox2

# model name -> (share taken, how). 'one': each by itself; 'run': whole connected runs (a pipe with a hole looks broken)
RULES = [
    (r'gntn_grss0(16|08)', 65, 'one'),
    (r'(gntn_trsh001|mafr_grbg\d+|gntn_boxx001|gntn_chck001|gntn_irbx002|gntn_tlbx001|afgh_tire\d+\w*|afgh_char005)', 45, 'one'),
    (r'(gntn_wdbx00[124]\w*|afgh_wdbx002\w*|gntn_pllt00[12]|gntn_crto002|gntn_bnch001|afgh_drum002|mafr_drum005)', 35, 'box'),
    (r'(gntn_clth00[34]|gntn_sgbd002\w*)', 35, 'one'),
    (r'gntn_rock00[35]', 30, 'one'),
    (r'(gntn_pipe0\d+\w*|gntn_duct0\d+\w*)', 45, 'run'),
]
STONE, GRASS, BUSH, CACTUS, DRUM, CRATE = 50, 35, 25, 0, 35, 35
BLOCK = '/Assets/tpp/level/location/gntn/block_common/'

def share(*key):  # 0..99 by place
    return int.from_bytes(hashlib.md5(repr(key).encode()).digest()[:4], 'big') % 100

def bounds(fmdl):
    if fmdl[:4] != b'FMDL': return None
    n, s0 = struct.unpack_from('>I', fmdl, 0x20)[0], struct.unpack_from('>I', fmdl, 0x28)[0]
    for i in range(n):
        t, _, _, o = struct.unpack_from('>BBHI', fmdl, 0x40 + 8 * i)
        if t == 13:
            hi = struct.unpack_from('>8f', fmdl, s0 + o); return np.array(hi[4:7]), np.array(hi[:3])
    return None

class Pack:
    def __init__(self, path):
        self.path, self.raw = path, open(path, 'rb').read()
        self.data, self.changed = bytearray(gz_fpk.open_file(path)), False
        self.files = {n: (o, s) for n, o, s in gz_fpk.entries(self.data)}
    def get(self, name):
        o, s = self.files[name]; d = bytes(self.data[o:o + s])
        if d[:4] == b'\xe6\xef\xf8\xa0': d = gz_fpk.decrypt2(d[8:], struct.unpack_from('<I', d, 4)[0])
        return d
    def put(self, name, new):
        o, s = self.files[name]; key = b''
        if self.data[o:o + 4] == b'\xe6\xef\xf8\xa0':
            key = bytes(self.data[o:o + 8]); new = gz_fpk.decrypt2(bytes(new), struct.unpack_from('<I', key, 4)[0])
        assert len(key) + len(new) == s, name
        self.data[o:o + s] = key + bytes(new); self.changed = True
    def save(self, out):  # the wrapper's plain form: 'stored', the same Decrypt2 layer
        key = 0x5A17C0DE
        body = gz_fpk.decrypt2(bytes(self.data), key)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'wb').write(self.raw[:12] + struct.pack('>I', 0x22) + b'\xe6\xef\xf8\xa0' + struct.pack('<I', key) + body)

def static(common, models, say):
    names = [n for n in common.files if n.startswith(BLOCK + 'gntn_common_asset') and n.endswith('.fox2')]
    items, cover = [], []
    doc = {n: (bytearray(common.get(n)), Fox2(common.get(n))) for n in names}
    f = Fox2(common.get(BLOCK + 'gntn_common_coverpoint.fox2'))
    for e in f.entities:
        t = f.by_address.get(e.get('transform')) if e.cls == 'TppCoverPoint' else None
        if t: cover.append(t.get('transform_translation')[:3])
    for n, (b, f) in doc.items():
        for e in f.entities:
            if e.cls == 'StaticModelArray': ms = [np.array(m).reshape(4, 4) for m in e.get('transforms')]
            else: continue
            m = e.get('modelFile'); name = m.split('/')[-1][:-5]; bb = models.get(m)
            rule = next((r for r in RULES if re.fullmatch(r[0], name) or re.match(r[0] + r'(_vrtn\d+)?$', name)), None)
            p, _, _, _, off, _ = e.where['transforms']
            for i, w in enumerate(ms):
                lo, hi = bb if bb else (np.full(3, -0.5), np.full(3, 0.5))
                c = np.array([[x, y, z, 1] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]) @ w
                items.append(dict(doc=n, at=p + off + 64 * i, name=name, rule=rule, lo=c[:, :3].min(0), hi=c[:, :3].max(0), w=w))
    lo = np.array([i['lo'] for i in items]); hi = np.array([i['hi'] for i in items]); mid = (lo + hi) / 2
    cover = np.array(cover); gone = np.zeros(len(items), bool)
    runs = [k for k, i in enumerate(items) if i['rule'] and i['rule'][2] == 'run']; seen = set()
    for k in runs:  # pieces whose boxes touch are one run
        if k in seen: continue
        run, todo = [], [k]; seen.add(k)
        while todo:
            a = todo.pop(); run.append(a)
            for c in runs:
                if c not in seen and (lo[c] <= hi[a] + 0.15).all() and (hi[c] >= lo[a] - 0.15).all(): seen.add(c); todo.append(c)
        if share('run', *np.round(mid[min(run)], 1).tolist()) < items[k]['rule'][1]: gone[run] = True
    for k in np.argsort(-lo[:, 1]):  # from the top down: what is on it was decided before
        i = items[k]
        if not i['rule'] or i['rule'][2] == 'run' or share(i['name'], *np.round(mid[k], 1).tolist()) >= i['rule'][1]: continue
        on = (~gone) & (np.abs(lo[:, 1] - hi[k, 1]) < 0.2) & (lo[:, 0] < hi[k, 0]) & (hi[:, 0] > lo[k, 0]) & (lo[:, 2] < hi[k, 2]) & (hi[:, 2] > lo[k, 2])
        on[k] = False
        if on.any(): continue
        if i['rule'][2] == 'box' and len(cover) and np.linalg.norm(cover - mid[k], axis=1).min() < 1.5: continue
        gone[k] = True
    by = collections.defaultdict(lambda: [0, 0])
    for k, i in enumerate(items):
        by[i['name']][0] += 1
        if gone[k]:
            by[i['name']][1] += 1; w = i['w'].copy(); w[:3, :3] *= 0.001
            struct.pack_into('>16f', doc[i['doc']][0], i['at'], *w.flatten())
    for n, (b, _) in doc.items(): common.put(n, b)
    say('objects placed one by one: %d, taken %d (%.0f %%)' % (len(items), gone.sum(), 100 * gone.mean()))
    for n, (a, g) in sorted(by.items(), key=lambda x: -x[1][1]):
        if g: say('   %-28s %4d of %4d' % (n, g, a))

def scatter(common, pack, say):
    f = Fox2(common.get(BLOCK + 'gntn_common_objBrush.fox2'))
    brush = next(e for e in f.entities if e.cls == 'ObjectBrush').get('pluginHandle')
    kind = {}
    for i, a in enumerate(brush):
        e = f.by_address.get(a)
        if e: kind[i] = STONE if 'ston' in e.get('name') else GRASS if 'Fluttering' in e.cls else BUSH if 'Bush' in e.cls else 0
    name = BLOCK + 'gntn_common_objBrush.obr'; b = bytearray(pack.get(name))
    count, = struct.unpack_from('<I', b, 0xAC); first = 0x100
    assert first + 24 * count <= len(b) < first + 24 * count + 16
    rows = [bytes(b[first + 24 * i:first + 24 * i + 24]) for i in range(count)]
    keep = [r for r in rows if share(r[:12]) >= kind.get(r[18], 0)]
    b[first:first + 24 * count] = b''.join(keep) + bytes(24 * (count - len(keep)))
    struct.pack_into('<I', b, 0xAC, len(keep)); pack.put(name, b)
    say('stones, grass and bushes: %d, taken %d (%.0f %%)' % (count, count - len(keep), 100 - 100 * len(keep) / count))
    for k, w in ((STONE, 'stones'), (GRASS, 'grass'), (BUSH, 'bushes')):
        say('   %-28s %4d of %4d' % (w, sum(kind.get(r[18]) == k for r in rows) - sum(kind.get(r[18]) == k for r in keep), sum(kind.get(r[18]) == k for r in rows)))

def locators(pack, name, model, percent, say):
    b = bytearray(pack.get(name)); f = Fox2(bytes(b)); n = g = 0
    group = lambda e: (e.get('name') or '').split('|')[0]
    out = set()
    for e in f.entities:
        if e.cls == 'ChCharacterLocatorData' and re.match(model, e.get('name')):
            n += 1
            if share(group(e)) < percent: out.add(group(e)); g += 1
    for e in f.entities:
        if group(e) in out and 'enable' in e.where:
            p, _, _, _, off, _ = e.where['enable']; b[p + off] = 0
    pack.put(name, b); say('%-48s %d, taken %d' % (name.split('/')[-1] + ' ' + model, n, g))

def main():
    disc, out = sys.argv[1:3]; say = print if '--report' in sys.argv else (lambda *_: None); done = []
    root = next(r for r, d, _ in os.walk(disc) if r.replace('\\', '/').endswith('/pack/location/gntn'))
    a, b = (Pack(os.path.join(root, 'pack_common', 'gntn_common.' + x)) for x in ('fpkd', 'fpk'))
    models = {n: bounds(b.get(n)) for n in b.files if n.endswith('.fmdl')}
    static(a, models, say); scatter(a, b, say)
    locators(a, BLOCK + 'gntn_common_gimmick_ld.fox2', 'gntn_wdbx001', CRATE, say)
    packs = [a, b]
    for r, _, fs in os.walk(os.path.join(os.path.dirname(os.path.dirname(root)), 'mission')):
        for x in fs:
            if x.endswith('_area.fpkd') or x.endswith('_area01.fpkd'):
                p = Pack(os.path.join(r, x)); n = next((n for n in p.files if n.endswith('/gntn_common_drum.fox2')), None)
                if n: locators(p, n, 'gntn_drum003', DRUM, say); packs.append(p)
    for p in packs:
        q = os.path.join(out, os.path.relpath(p.path, disc)); p.save(q)
        assert gz_fpk.open_file(q) == bytes(p.data), q
        print('gz_slim_map:', os.path.relpath(q, out), len(p.raw), '->', os.path.getsize(q))

main()
