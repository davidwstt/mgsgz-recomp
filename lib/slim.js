// mgsgz-nx (2026-12-25): the slim map (the game menu's "Objects on the map"), made here from the player's own disc.
// py/gz_slim_map.py (the port's tool, unchanged) runs in Pyodide. It reads the map's object lists and writes changed
// copies of seven files, which go to game_root/slim/; the game's own files stay as they are in the zip.
// The tool has no LZX decoder in the browser, so the wrapped files are opened here first (wasm/lzx) and handed over in
// the wrapper's plain "stored" form.
const PY = ['gz_decode.py', 'gz_fpk.py', 'gz_fox2.py', 'gz_slim_map.py'];
const WANTED = /(?:^|\/)pack\/(?:location\/gntn\/pack_common\/gntn_common\.fpkd?|mission\/.*_area(?:01)?\.fpkd)$/;

const be16 = (b, o) => (b[o] << 8) | b[o + 1];

// A wrapped file in its stored form: LZX in blocks (a 20-bit unpacked size each from +16; every block is a stream of its
// own that starts on 128 KB of the file; one that starts with 0000 is stored).
async function stored(raw, lzx) {
  const n = be16(raw, 14) >>> 6;
  if (be16(raw, 0) !== 0x0ff5 || be16(raw, 2) !== 0x12ed || !n) return raw;
  const digit = (i) => (raw[16 + (i >> 1)] >> (i & 1 ? 0 : 4)) & 15;
  const first = (16 + ((n * 5 + 1) >> 1) + 3) & ~3;
  const parts = [];
  for (let i = 0; i < n; i++) {
    let size = 0;
    for (let k = 0; k < 5; k++) size = size * 16 + digit(i * 5 + k);
    let p = i ? i * 131072 : first;
    if (!be16(raw, p)) { parts.push(raw.subarray(p + 2, p + 2 + size)); continue; }
    const pieces = [];
    const end = Math.min(raw.length, (i + 1) * 131072);
    while (p + 2 <= end) {
      const c = be16(raw, p);
      if (!c || p + 2 + c > raw.length) break;
      pieces.push(raw.subarray(p + 2, p + 2 + c));
      p += 2 + c;
    }
    const out = await lzx(join(pieces), 17, size);
    if (out.length !== size) throw new Error(`a map block gave ${out.length} bytes of ${size}`);
    parts.push(out);
  }
  const head = raw.slice(0, 16);
  head[14] = 0; head[15] = 0x22;
  return join([head, ...parts]);
}

function join(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

// files: the game's ({ path, size, read }); lzx: lib/sources.js lzxStep(module); python(names): Pyodide with numpy and
// those py/ files in /py. Returns [{ path (in the game folder), bytes }].
export async function slimMap(files, lzx, python) {
  const wanted = files.filter((f) => WANTED.test(f.path));
  if (!wanted.some((f) => f.path.endsWith('gntn_common.fpk'))) throw new Error('the map files are not in this copy');
  const py = await python(PY);
  for (const f of wanted) {
    const at = '/disc/' + f.path;
    py.FS.mkdirTree(at.slice(0, at.lastIndexOf('/')));
    py.FS.writeFile(at, await stored(await f.read(0, f.size), lzx));
  }
  py.runPython(`
import sys, runpy
sys.path.insert(0, '/py')
sys.argv = ['gz_slim_map.py', '/disc', '/out']
runpy.run_path('/py/gz_slim_map.py', run_name='__main__')
`);
  return py.runPython(`
import os
chr(10).join(sorted(os.path.relpath(os.path.join(r, f), '/out') for r, _, fs in os.walk('/out') for f in fs))
`).split('\n').filter(Boolean).map((p) => ({ path: `slim/${p}`, bytes: py.FS.readFile('/out/' + p) }));
}
