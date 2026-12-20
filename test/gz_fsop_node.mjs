// mgsgz-nx installer (2026-12-16): the page's own code path for Ground Zeroes' shaders, in Node, against the Python
// tools' dump (C:\gz\helper\gz_shader_dump.py, the fixed one: 774 distinct containers).
//   1. each of the four .fsop is decoded by lib/gzwrap.js (wasm/lzx, the module the page loads) and its records walked;
//   2. the records are written as the build's "shaders" entry (tools/gz_shader_records.mjs makes the same entry) and
//      lib/sources.js gameContainers() reads them back from the files, as the page does with the player's disc;
//   3. every container must be, byte for byte, one of the dump's, and every one of the dump's must be found.
//
//   node test/gz_fsop_node.mjs [the game's .iso or folder] [dump folder]
// Defaults: C:/gz/disc and C:/gz/helper/tmp/dump_full. Game data: reads only, writes nothing.
import { createHash } from 'node:crypto';
import { closeSync, openSync, readdirSync, readFileSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fsopBytes, fsopContainers, unwrap, wrapperInfo } from '../lib/gzwrap.js';
import { gameContainers, lzxStep } from '../lib/sources.js';
import { listXiso } from '../lib/xiso.js';

const here = new URL('..', import.meta.url);
const gameDir = process.argv[2] || 'C:/gz/disc';
const dumpDir = process.argv[3] || 'C:/gz/helper/tmp/dump_full';
const quiet = () => ({ print: () => {}, printErr: () => {} });
const createLzx = (await import(new URL('wasm/lzx.mjs', here))).default;
const lzxMod = await createLzx(quiet());
const lzx = lzxStep(lzxMod);
const sha = (b) => createHash('sha256').update(b).digest('hex');

function readAt(path, offset, length) {
  const fd = openSync(path, 'r');
  try { const b = Buffer.alloc(length); const n = readSync(fd, b, 0, length, offset); return new Uint8Array(b.buffer, 0, n); }
  finally { closeSync(fd); }
}
// the shader packs as the page sees them: [{ path, size, read(offset, length) }]
let all;
if (statSync(gameDir).isDirectory()) {
  const dir = join(gameDir, 'shaders/xbox360');
  all = readdirSync(dir).map((n) => ({ path: `shaders/xbox360/${n}`, size: statSync(join(dir, n)).size,
                                       read: async (o, l) => readAt(join(dir, n), o, l) }));
} else {
  const listing = await listXiso(async (o, l) => readAt(gameDir, o, l), statSync(gameDir).size);
  if (!listing) throw new Error(`${gameDir} is not an Xbox 360 disc image`);
  all = listing.map((f) => ({ path: f.path.replace(/\\/g, '/'), size: f.size, read: async (o, l) => readAt(gameDir, f.offset + o, l) }));
}
const files = all.filter((f) => /^shaders\/xbox360\/[^/]+\.fsop$/i.test(f.path)).sort((a, b) => (a.path < b.path ? -1 : 1));
if (files.length !== 4) throw new Error(`expected 4 .fsop, found ${files.length}`);

// 1. decode and walk
const records = [];
for (const f of files) {
  const stored = await f.read(0, f.size);
  const info = wrapperInfo(stored);
  const plain = await unwrap(stored, lzx);
  const x = await fsopBytes(stored, lzx);
  const found = fsopContainers(plain, x);
  console.log(`${f.path}: ${stored.length} bytes stored (${info.chunks ? 'LZX' : 'stored'}), ${plain.length} decoded, ${found.length} containers`);
  records.push({ file: f.path, offset: 0, stored: stored.length, size: plain.length, codec: 'gz_fsop',
                 containers: found.map((c) => ({ at: c.at, length: c.length, sha256: sha(x.subarray(c.at, c.at + c.length)) })) });
}

// 2. through lib/sources.js, as the page does
const containers = await gameContainers(files, null, { records }, lzxMod, (t) => console.log(`  ${t}`));

// 3. byte for byte against the dump
const dump = new Map();
for (const f of readdirSync(dumpDir).filter((n) => n.endsWith('.bin'))) {
  const b = readFileSync(join(dumpDir, f));
  dump.set(sha(b), { name: f, bytes: b });
}
let same = 0;
const extra = [];
const seen = new Set();
for (const c of containers) {
  const d = dump.get(sha(c));
  if (d && Buffer.compare(Buffer.from(c), d.bytes) === 0) { same++; seen.add(d.name); } else extra.push(sha(c));
}
const missing = [...dump.values()].filter((d) => !seen.has(d.name)).map((d) => d.name);
console.log(`containers: ${containers.length} distinct from the page's path; dump: ${dump.size}; byte for byte the same: ${same}`);
if (extra.length) console.log(`not in the dump: ${extra.length} (${extra.slice(0, 3).join(', ')})`);
if (missing.length) console.log(`in the dump, not found: ${missing.length} (${missing.slice(0, 3).join(', ')})`);
const ok = !extra.length && !missing.length && same === dump.size;
console.log(ok ? 'PASS' : 'FAIL');
process.exit(ok ? 0 : 1);
