// mgsgz-nx installer (2026-12-16): the records of Ground Zeroes' shaders, for tools/make_release.py --records, made by
// the page's own code (lib/gzwrap.js, lib/xiso.js), so what the release lists is what the page will find.
//
//   node tools/gz_shader_records.mjs <the game's .iso, or the folder it was extracted to> <records.json>
//
// Checks the disc first: default.xex's title ID must be 4B4E085C (Ground Zeroes) and its size 21,610,496 bytes.
// Writes [{ file, offset, stored, size, codec: "gz_fsop", containers: [{ at, length, sha256 }] }], one per
// shaders/xbox360/*.fsop. The two shaders in default.xex itself (ps_a79863f4aa8853b3, vs_a70c4f70e8ae3f38) are not
// records: make_release.py finds them in the port's image (out/renut_image.bin) and lists their SHA-256 as
// "image_sha256" (lib/sources.js imageContainers, which reads 0x102A1111 since 2026-12-16).
// Prints default.xex's SHA-256 (the build's "xex_sha256").
import { createHash } from 'node:crypto';
import { closeSync, openSync, readdirSync, readSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fsopBytes, fsopContainers, unwrap } from '../lib/gzwrap.js';
import { lzxStep } from '../lib/sources.js';
import { listXiso } from '../lib/xiso.js';

const TITLE_ID = 0x4b4e085c;
const XEX_SIZE = 21610496;
const [src, out] = process.argv.slice(2);
if (!src || !out) {
  console.error('usage: node tools/gz_shader_records.mjs <iso or folder> <records.json>');
  process.exit(2);
}
const sha = (b) => createHash('sha256').update(b).digest('hex');

// the game's files: [{ path, size, read(offset, length) }]
async function gameFiles(path) {
  if (statSync(path).isDirectory()) {
    const files = [];
    const walk = (dir) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, e.name);
        if (e.isDirectory()) walk(full);
        else {
          files.push({ path: relative(path, full).replace(/\\/g, '/'), size: statSync(full).size,
                       read: async (o, l) => readAt(full, o, l) });
        }
      }
    };
    walk(path);
    return files;
  }
  const size = statSync(path).size;
  const listing = await listXiso(async (o, l) => readAt(path, o, l), size);
  if (!listing) throw new Error(`${path} is not an Xbox 360 disc image`);
  return listing.map((f) => ({ path: f.path.replace(/\\/g, '/'), size: f.size,
                               read: async (o, l) => readAt(path, f.offset + o, l) }));
}

function readAt(path, offset, length) {
  const fd = openSync(path, 'r');
  try {
    const b = Buffer.alloc(length);
    let got = 0;
    while (got < length) {
      const n = readSync(fd, b, got, length - got, offset + got);
      if (!n) break;
      got += n;
    }
    return new Uint8Array(b.buffer, b.byteOffset, got);
  } finally {
    closeSync(fd);
  }
}

// XEX2: the optional header 0x00040006 (execution info) holds the title ID at +12.
function titleId(xex) {
  const v = new DataView(xex.buffer, xex.byteOffset, xex.byteLength);
  if (v.getUint32(0) !== 0x58455832) throw new Error('default.xex is not an XEX2');
  const count = v.getUint32(0x14);
  for (let i = 0; i < count; i++) {
    const key = v.getUint32(0x18 + 8 * i), value = v.getUint32(0x1c + 8 * i);
    if (key === 0x00040006) return v.getUint32(value + 12);
  }
  throw new Error('default.xex has no execution info');
}

const files = await gameFiles(src);
const xexFile = files.find((f) => f.path.toLowerCase() === 'default.xex');
if (!xexFile) throw new Error('no default.xex');
const xex = await xexFile.read(0, xexFile.size);
const id = titleId(xex);
console.log(`default.xex: ${xex.length} bytes, title ID ${id.toString(16).toUpperCase()}, SHA-256 ${sha(xex)}`);
if (id !== TITLE_ID) throw new Error(`not Ground Zeroes (title ID ${id.toString(16).toUpperCase()}, want 4B4E085C)`);
if (xex.length !== XEX_SIZE) console.warn(`warning: default.xex is not the ${XEX_SIZE}-byte one the port was made from`);

const lzx = lzxStep(await (await import('../wasm/lzx.mjs')).default({ print() {}, printErr() {} }));
const records = [];
let total = 0;
const distinct = new Set();
for (const f of files.filter((f) => /^shaders\/xbox360\/[^/]+\.fsop$/i.test(f.path)).sort((a, b) => (a.path < b.path ? -1 : 1))) {
  const stored = await f.read(0, f.size);
  const plain = await unwrap(stored, lzx);
  const x = await fsopBytes(stored, lzx);
  const found = fsopContainers(plain, x);
  const containers = found.map((c) => ({ at: c.at, length: c.length, sha256: sha(x.subarray(c.at, c.at + c.length)) }));
  containers.forEach((c) => distinct.add(c.sha256));
  total += containers.length;
  records.push({ file: f.path, offset: 0, stored: f.size, size: plain.length, codec: 'gz_fsop', containers });
  console.log(`${f.path}: ${containers.length} containers`);
}
if (records.length !== 4) throw new Error(`expected 4 shader packs, found ${records.length}`);
writeFileSync(out, JSON.stringify(records, null, 1));
console.log(`${out}: ${records.length} records, ${total} containers, ${distinct.size} distinct`);
