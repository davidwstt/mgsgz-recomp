// mgsgz-nx installer (2026-12-16): Metal Gear Solid V: Ground Zeroes keeps its files loose on the disc, each in a
// wrapper of its own (the XDK's XCompress header):
//   +0  u32 BE 0x0FF512ED   +4 u32 1   +8 u32 (a key; not used to decode)
//   +12 u32 BE: (low 16 bits) >> 6 nonzero = LZX (it is not the chunk count: the .fsop say 1 and hold 10-21 chunks);
//       0 = stored as it is (the data follows at +16)
//   +16 u32 BE: the decoded size << 12 (checked on all four .fsop: the LZX stream ends with no error at exactly it)
//   +20 the chunks: [u16 BE size][LZX bytes], window 2^17, 32 KB of output a chunk. Joined, they are one LZX stream,
//       the same form as an XEX's compressed blocks (lib/xex.js), so wasm/lzx decodes it.
// After it, some files carry Fox Engine's "Decrypt2" (header 0xA0F8EFE6 LE, 8 bytes, or 0xE3F8EFE6, 16 bytes; key u32
// at +4): the shader packs (.fsop) do not, the .lua and .fpk do.
// The shader packs (shaders/xbox360/*.fsop) decoded: records [u8 len][name, NUL-terminated][u32 BE size][container],
// every container byte XORed with 0x9C (the names are not). The codec below XORs the whole decoded file, so the
// containers sit at their offsets as they are (the names become noise, unused).
//
// A variant not handled: the big texture packs (*.pftxs over ~1 MB, the manuals) have +12 = 0x00000262 and +16 is not
// the size; the shaders never need them (PENDENCIAS.md).

const MAGIC = 0x0ff512ed;

function be32(b, o) {
  return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
}
function le32(b, o) {
  return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
}

// Fox Engine's Decrypt2 (mgsv-nx's tools/foxfs_decode.py, as the port helper's gz_decode.py has it): little-endian 32-bit
// words, each XORed with a key stream: bk = key | ((key ^ 25974) << 16), then bk = 278 * key + 48828125 * bk.
// The bytes past the last whole word are left as they are.
export function decrypt2(payload, key) {
  const out = new Uint8Array(payload);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
  key >>>= 0;
  let bk = (key | (((key ^ 25974) << 16) >>> 0)) >>> 0;
  const step = Math.imul(278, key) >>> 0;
  for (let n = 0; n + 4 <= out.length; n += 4) {
    view.setUint32(n, (bk ^ view.getUint32(n, true)) >>> 0, true);
    bk = (step + Math.imul(48828125, bk)) >>> 0;
  }
  return out;
}

export function isWrapped(bytes) {
  return bytes.length >= 20 && be32(bytes, 0) === MAGIC;
}

// The wrapper's facts: { chunks (nonzero: LZX), size } (size: the decoded length, or the stored length when chunks is 0).
export function wrapperInfo(bytes) {
  if (!isWrapped(bytes)) throw new Error('not a Ground Zeroes wrapped file (no 0FF512ED)');
  const chunks = (be32(bytes, 12) & 0xffff) >>> 6;
  return { chunks, size: chunks ? be32(bytes, 16) >>> 12 : bytes.length - 16 };
}

// bytes: the whole file; lzx: the LZX step (lib/sources.js lzxStep(module)): (compressed, bits, size) -> Promise<bytes>.
export async function unwrap(bytes, lzx) {
  const { chunks, size } = wrapperInfo(bytes);
  let data;
  if (!chunks) {
    data = bytes.subarray(16);
  } else {
    const pieces = [];
    let total = 0, p = 20;
    while (p + 2 <= bytes.length) {
      const n = (bytes[p] << 8) | bytes[p + 1];
      p += 2;
      if (!n) break;
      if (p + n > bytes.length) throw new Error('an LZX chunk runs past the end of the file');
      pieces.push(bytes.subarray(p, p + n));
      total += n;
      p += n;
    }
    const joined = new Uint8Array(total);
    let at = 0;
    for (const piece of pieces) { joined.set(piece, at); at += piece.length; }
    data = await lzx(joined, 17, size);
    if (data.length !== size) throw new Error(`LZX gave ${data.length} bytes, the header says ${size}`);
  }
  if (data.length >= 16) {
    const m = le32(data, 0);
    if (m === 0xa0f8efe6 || m === 0xe3f8efe6) {
      const header = m === 0xe3f8efe6 ? 16 : 8;
      data = decrypt2(data.subarray(header), le32(data, 4));
    }
  }
  return data;
}

// The codec of lib/sources.js for a shader pack: unwrapped, then every byte XORed with 0x9C.
export async function fsopBytes(bytes, lzx) {
  const data = await unwrap(bytes, lzx);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) out[i] = data[i] ^ 0x9c;
  return out;
}

// The containers of a decoded shader pack, walked by its records (as gz_shader_dump.py does): [{ at, length, name }].
// plain: the pack unwrapped but not XORed; x: XORed. A record is a container where the XORed bytes after its size word
// start with 0x102A11xx and their virtual + physical sizes fit.
export function fsopContainers(plain, x) {
  const found = [];
  let p = 0, technique = '';
  while (p < plain.length) {
    if (p + 16 <= plain.length && x[p + 4] === 0x10 && x[p + 5] === 0x2a && x[p + 6] === 0x11) {
      const size = be32(plain, p);
      const h = p + 4;
      const length = be32(x, h + 4) + be32(x, h + 8);
      if (size >= length && h + length <= x.length && length > 16) {
        found.push({ at: h, length, technique });
        p = h + size;
        continue;
      }
    }
    const n = plain[p];
    if (n && p + 1 + n <= plain.length && plain[p + n] === 0) {
      let ok = true;
      for (let i = p + 1; i < p + n; i++) if (plain[i] < 32 || plain[i] > 126) { ok = false; break; }
      if (ok) {
        technique = new TextDecoder().decode(plain.subarray(p + 1, p + n));
        p += 1 + n;
        continue;
      }
    }
    p++;
  }
  return found;
}
