// Build check: fails if any text from the private library could end up in the app.
// 1) A generated USER_LIBRARY_TEXT module must not exist with content.
// 2) No library text may appear in any file in dist/, dist-electron/ or release/ (win-unpacked, app.asar,
//    zips, binaries). Every field value and line of 12+ characters is checked: short ones (12-23) whole,
//    longer ones as every 24-character piece (stride 1), so any fragment of 24+ characters is caught.
//    Matching ignores case (Unicode lower-casing, NFC) and also runs on JSON/JS-unescaped text (\uXXXX, \xXX,
//    \", \', \n ...) and on UTF-16 text in either byte alignment. Whitespace runs (line wraps, double spaces)
//    are collapsed in text before matching. Every .exe under release/ (win-unpacked too) is unpacked when 7-Zip can.
// 3) The same library text must not be committed in tracked source (src, content, electron, scripts, tests).
//    Only generic body-area/category/intensity/duration terms and title-case section headings are exempt, plus
//    list items whose sha256 is in scripts/check-private-allow.txt (user-approved only). Without .git (a
//    `git archive` export) those folders are walked on disk instead. Up to 50 distinct hits are listed per file.
// Fails when there is no build output or it is empty, and when build output exists but there is no library file
// (PT_NO_LIBRARY_OK=1 overrides). Never prints library text; failures give file:line for text files.
// Library file: $PT_LIBRARY_FILE, else user-content/sexual-library.txt, else ../phase-tracker-ideas/user-content/.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fail = false;
const err = (...a) => { console.error('FAIL:', ...a); fail = true; };
const W = 24, MIN = 12;
const releaseDirEarly = path.join(root, 'release');

const gen = path.join(root, 'src/core/content/userLibrary.generated.ts');
if (fs.existsSync(gen)) {
  const m = fs.readFileSync(gen, 'utf8').match(/USER_LIBRARY_TEXT[^=]*=\s*("(?:[^"\\]|\\.)*")/);
  if (!m || JSON.parse(m[1]) !== '') err('USER_LIBRARY_TEXT is not empty in', gen);
}

const lib = [process.env.PT_LIBRARY_FILE, path.join(root, 'user-content/sexual-library.txt'), path.resolve(root, '../phase-tracker-ideas/user-content/sexual-library.txt')]
  .filter(Boolean).find((p) => fs.existsSync(p));

// Unicode lower-casing (so accented capitals match). Text also gets NFC (only when it has combining marks, as
// NFC is slow on large strings) so decomposed accents match; binaries are lower-cased only.
const fold = (str, nfc = true) => { const l = str.toLocaleLowerCase('en'); return nfc && /[\u0300-\u036f]/.test(l) ? l.normalize('NFC') : l; };
const collapse = (str) => str.replace(/\s+/g, ' ');
const lower = (buf) => Buffer.from(fold(buf.toString('utf8'), false));
const TEXT_EXT = /\.(md|markdown|txt|js|mjs|cjs|ts|tsx|jsx|json|html?|css|ya?ml|xml|svg|csv|map|ini|cfg|toml)$/i;
const looksText = (f, buf) => TEXT_EXT.test(f) || !buf.subarray(0, 8192).includes(0);

const GENERIC_KEYS = new Set(['Body Areas', 'Category', 'Intensity', 'Duration']);
const isHeading = (k, v) => !k && /^[A-Z][a-z]+( [A-Z][a-z]+){0,4}$/.test(v);
const values = []; // { key, bytes (lower-cased utf8), exempt }
if (lib) {
  for (const raw of fs.readFileSync(lib, 'utf8').split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    const i = line.indexOf(':');
    const key = i > 0 && i < 40 ? line.slice(0, i).trim() : '';
    const v = (key ? line.slice(i + 1) : line).trim().replace(/\s+/g, ' ');
    if (v.length < MIN) continue;
    const exempt = GENERIC_KEYS.has(key) || isHeading(key, v);
    values.push({ key, bytes: Buffer.from(collapse(fold(v))), exempt });
    // single list items (gear lists, pairings): each item of 12+ characters on its own
    const items = v.split(/\s*[,;]\s*|\s+\/\s+/).map((x) => x.trim()).filter((x) => x.length >= MIN && x !== v);
    for (const it of items) values.push({ key: key ? key + ' item' : 'line item', bytes: Buffer.from(collapse(fold(it))), exempt, item: true });
  }
}

// Index every 12-byte piece of every value (rolling hash + bitset filter), then verify on a hit:
// a short value must match whole, a long one must match 24 bytes from that piece. Any 24-byte fragment
// of a long value starts with one of its 12-byte pieces, so nothing is missed. One pass per file variant.
const K = MIN, B = 257, BITS = 1 << 24;
let PK = 1; for (let i = 1; i < K; i++) PK = Math.imul(PK, B) >>> 0;
const hashOf = (buf, s) => { let h = 0; for (let i = 0; i < K; i++) h = (Math.imul(h, B) + buf[s + i]) >>> 0; return h; };
function buildIndex(list) {
  const bits = new Uint8Array(BITS >> 3), map = new Map();
  for (const v of list) {
    const n = v.bytes.length, last = n < W ? 0 : n - W;
    for (let s = 0; s <= last; s++) {
      const h = hashOf(v.bytes, s); bits[(h & (BITS - 1)) >> 3] |= 1 << (h & 7);
      (map.get(h) || map.set(h, []).get(h)).push({ v, s });
    }
  }
  return { bits, map };
}
// Returns the first match, or with `found` (a Map) collects the first match of every distinct value, up to MAXHITS.
const MAXHITS = 50;
function scan(hay, { bits, map }, found) {
  if (hay.length < K) return null;
  const hit = (m) => { if (!found) return m; if (!found.has(m.v)) found.set(m.v, m); return found.size >= MAXHITS ? m : null; };
  let h = hashOf(hay, 0);
  for (let i = 0; ; i++) {
    if (bits[(h & (BITS - 1)) >> 3] & (1 << (h & 7))) {
      const c = map.get(h);
      if (c) for (const { v, s } of c) {
        const n = v.bytes.length;
        let m = null;
        if (n < W) { if (i + n <= hay.length && hay.compare(v.bytes, 0, n, i, i + n) === 0) m = hit({ v, s: 0, n }); }
        else if (i + W <= hay.length && hay.compare(v.bytes, s, s + W, i, i + W) === 0) m = hit({ v, s, n: W });
        if (m) return m;
      }
    }
    if (i + K >= hay.length) break;
    h = (Math.imul((h - Math.imul(hay[i], PK)) >>> 0, B) + hay[i + K]) >>> 0;
  }
  return null;
}
// Undo JS/JSON string escapes into UTF-8 bytes (only when the buffer has backslashes).
function unescape(buf) {
  if (!buf.includes(92)) return null;
  const out = Buffer.alloc(buf.length); let o = 0;
  const hex = (s, n) => { const t = buf.toString('latin1', s, s + n); return /^[0-9a-fA-F]+$/.test(t) ? parseInt(t, 16) : -1; };
  const put = (cp) => { o += out.write(String.fromCodePoint(cp), o); };
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i];
    if (c !== 92 || i + 1 >= buf.length) { out[o++] = c; continue; }
    const d = buf[i + 1];
    if (d === 117) { // \uXXXX or \u{...}
      let cp = hex(i + 2, 4);
      if (cp >= 0) { if (cp >= 0xd800 && cp <= 0xdbff && buf[i + 6] === 92 && buf[i + 7] === 117) { const lo = hex(i + 8, 4); if (lo >= 0xdc00 && lo <= 0xdfff) { cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00); i += 6; } } put(cp); i += 5; continue; }
    } else if (d === 120) { const cp = hex(i + 2, 2); if (cp >= 0) { put(cp); i += 3; continue; } }
    const simple = { 110: 10, 116: 9, 114: 13, 34: 34, 39: 39, 92: 92, 47: 47, 96: 96 }[d];
    if (simple !== undefined) { out[o++] = simple; i++; continue; }
    out[o++] = c;
  }
  return out.subarray(0, o);
}
const utf16 = (buf, off) => (buf.length - off >= 2 * MIN ? buf.subarray(off, off + ((buf.length - off) & ~1)).toString('utf16le') : null);
// Text files: lower-cased + whitespace-collapsed (collapsing only after decoding to a string). Other files: the
// raw bytes lower-cased as UTF-8 (invalid bytes become U+FFFD, valid text inside is kept). Unescaped and UTF-16
// decoded forms are strings, so they are always collapsed.
const variants = (buf, text) => {
  const out = [text ? Buffer.from(collapse(fold(buf.toString('utf8')))) : lower(buf)];
  const u = unescape(buf); if (u) out.push(Buffer.from(collapse(fold(u.toString('utf8'), text))));
  for (const off of [0, 1]) { const t = utf16(buf, off); if (t) out.push(Buffer.from(collapse(fold(t, text)))); }
  return out;
};
// Every distinct library value found in any variant of the file (up to MAXHITS), in order of discovery.
const findAll = (buf, idx, text) => { const found = new Map(); for (const h of variants(buf, text)) { if (scan(h, idx, found)) break; } return [...found.values()]; };
// 1-based line of the first occurrence of the matched piece in the file text (lower-cased, whitespace runs collapsed
// with each collapsed character remembering the line it came from), or 0 when not found (e.g. only escaped/UTF-16).
function lineOf(buf, m) {
  const t = fold(buf.toString('utf8')); let line = 1, out = '', ws = false; const lines = [];
  for (const ch of t) {
    if (/\s/.test(ch)) { if (!ws) { out += ' '; lines.push(line); ws = true; } if (ch === '\n') line++; continue; }
    ws = false; out += ch; for (let k = 0; k < ch.length; k++) lines.push(line);
  }
  const hay = Buffer.from(out), at = hay.indexOf(m.v.bytes.subarray(m.s, m.s + m.n));
  if (at < 0) return 0;
  return lines[hay.subarray(0, at).toString('utf8').length] || 0;
}
const where = (label, buf, m, text) => { const l = text ? lineOf(buf, m) : 0; return l ? `${label}:${l}` : label; };

const what = (v) => `(a ${v.key || 'line'} value; text not printed${v.item ? `; sha256 ${v.hash}` : ''})`;
let skipped = 0;

// No automatic exemption for list items that tracked source also uses: a private phrase copied into content
// would hide itself that way. A list item that is truly generic (e.g. a plain exercise name) can be allowed only
// by adding its sha256 (of the lower-cased item, as printed on failure) to scripts/check-private-allow.txt.
const allowFile = path.join(root, 'scripts/check-private-allow.txt');
const ALLOW_HEADER = `# check-private allowlist: one sha256 per line (64 lower-case hex), as printed by a check-private failure.
# These are unsalted sha256 hashes of short phrases, so they can be guessed: only truly generic, non-private
# list items (e.g. a plain exercise name) belong here, and every entry needs the user's approval.
# Lines starting with # are comments. Any other line that is not a hash fails the check.
`;
if (!fs.existsSync(allowFile)) { try { fs.writeFileSync(allowFile, ALLOW_HEADER); console.warn('created', path.relative(root, allowFile), '(header only, no hashes)'); } catch { /* read-only tree: nothing allowed */ } }
const allowed = new Set();
if (fs.existsSync(allowFile)) fs.readFileSync(allowFile, 'utf8').split(/\r?\n/).forEach((l, i) => {
  const t = l.replace(/#.*/, '').trim(); if (!t) return;
  if (/^[0-9a-f]{64}$/.test(t)) allowed.add(t); else err(`scripts/check-private-allow.txt:${i + 1} is not a sha256 hash (64 lower-case hex); line not printed`);
});
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
let allowedCount = 0;
for (const v of values) { v.hash = sha(v.bytes); if (!v.exempt && v.item && allowed.has(v.hash)) { v.exempt = true; allowedCount++; } }
// Tracked source from git; in a `git archive` export (no .git) or without git, walk the same folders on disk instead.
const SRC_DIRS = ['src', 'content', 'electron', 'scripts', 'tests'];
let srcFallback = false;
const walkSrc = (d, out) => { let ents; try { ents = fs.readdirSync(path.join(root, d), { withFileTypes: true }); } catch { return out; }
  for (const e of ents) { const r = path.posix.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== '.git') walkSrc(r, out); } else if (e.isFile()) out.push(r); } return out; };
const trackedList = (() => {
  try { if (!fs.existsSync(path.join(root, '.git'))) throw new Error('no .git'); return execFileSync('git', ['ls-files', '-z', ...SRC_DIRS], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().split('\0').filter(Boolean); }
  catch { srcFallback = true; console.warn('git not available here (no .git?): checking src/, content/, electron/, scripts/, tests/ on disk instead'); return SRC_DIRS.flatMap((d) => walkSrc(d, [])); }
})();
// 3) tracked source
const checkIdx = buildIndex(values.filter((v) => !v.exempt));
skipped = values.filter((v) => v.exempt).length;
if (values.length) {
  for (const f of trackedList) {
    let buf; try { buf = fs.readFileSync(path.join(root, f)); } catch { continue; }
    const text = looksText(f, buf);
    for (const m of findAll(buf, checkIdx, text)) err('library text committed in tracked source:', where(f, buf, m, text), what(m.v));
  }
}

// 2) build output
const dirs = ['dist', 'dist-electron', 'release'].map((d) => path.join(root, d)).filter((d) => fs.existsSync(d));
if (!dirs.length) err('no build output found (dist/, dist-electron/, release/): nothing was checked');
const walk = (d, out) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p, out); else if (f.isFile()) out.push(p); } return out; };
const files = dirs.flatMap((d) => walk(d, []));
if (!lib) {
  const packaging = fs.existsSync(releaseDirEarly) && fs.readdirSync(releaseDirEarly).some((f) => /\.(exe|zip)$/i.test(f));
  const override = process.env.PT_NO_LIBRARY_OK === '1';
  if (packaging && !override) err('no library file found, so the package cannot be checked for library text. Put it in user-content/sexual-library.txt (or set PT_LIBRARY_FILE); set PT_NO_LIBRARY_OK=1 only if this machine has no library at all');
  else if (files.length && !override) err('no library file found, so the build output (dist/, dist-electron/, release/) cannot be checked for library text. Put it in user-content/sexual-library.txt (or set PT_LIBRARY_FILE); set PT_NO_LIBRARY_OK=1 only if this machine has no library at all');
  else console.warn('WARNING: no library file found: only the generated-module check ran' + (override ? ' (PT_NO_LIBRARY_OK=1)' : ''));
}
// Unpack archives and installers so compressed payloads are inspected too: zips, 7z, every .exe under release/
// (NSIS setup/portable at the top, and win-unpacked/ too; the app-64.7z inside them), and gzip files. Up to 3 levels deep.
// 7-Zip: 7z, 7zz, the default Windows install, then the 7za that electron-builder ships (7zip-bin).
const bundled7za = (() => { try { return createRequire(path.join(root, 'package.json'))('7zip-bin').path7za; } catch { return null; } })();
// Fallback if postinstall/prebuild did not run (a fresh npm ci can leave 7za mode 644).
if (bundled7za && process.platform !== 'win32') {
  try { fs.chmodSync(bundled7za, 0o755); } catch { /* missing or not writable; exec below reports EACCES */ }
}
let bundled7zaBlocked = false;
const sevenZip = ['7z', '7zz', 'C:\\Program Files\\7-Zip\\7z.exe', bundled7za].filter(Boolean)
  .find((c) => {
    try { execFileSync(c, ['i'], { stdio: 'ignore' }); return true; }
    catch (e) {
      if (c === bundled7za && e && e.code === 'EACCES') bundled7zaBlocked = true;
      return false;
    }
  });
const tmps = []; let unpacked = 0; const plainExe = [];
const releaseDir = path.join(root, 'release');
const isReleaseExe = (f) => /\.exe$/i.test(f) && f.startsWith(releaseDir + path.sep);
const isArchive = (f) => /\.(zip|7z)$/i.test(f) || isReleaseExe(f);
const isGzip = (f) => { try { const fd = fs.openSync(f, 'r'); const b = Buffer.alloc(2); fs.readSync(fd, b, 0, 2, 0); fs.closeSync(fd); return b[0] === 0x1f && b[1] === 0x8b; } catch { return false; } };
let queue = files.slice();
for (let depth = 0; depth < 3 && queue.length; depth++) {
  const next = [];
  for (const f of queue) {
    if (isArchive(f)) {
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'chk-')); tmps.push(tmp);
      try {
        if (sevenZip) execFileSync(sevenZip, ['x', '-y', '-bso0', '-bsp0', '-o' + tmp, f], { stdio: 'pipe' });
        else if (/\.zip$/i.test(f)) execFileSync('unzip', ['-q', '-o', f, '-d', tmp]);
        else { err('cannot inspect', path.basename(f), '(install 7-Zip so installers and .7z payloads can be unpacked)'); continue; }
        const got = walk(tmp, []); next.push(...got); unpacked++;
      } catch {
        // A program inside win-unpacked/ that 7-Zip cannot open as an archive (e.g. 7za has no PE support) has no
        // compressed payload to hide text in; its raw bytes are scanned like any file. Top-level installers must unpack.
        if (isReleaseExe(f) && path.dirname(f) !== releaseDir) plainExe.push(path.relative(root, f));
        else err('could not unpack', path.basename(f), '(inspect it by hand or delete it)');
      }
    } else if (isGzip(f)) {
      try { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'chk-')); tmps.push(tmp); const o = path.join(tmp, path.basename(f) + '.out'); fs.writeFileSync(o, zlib.gunzipSync(fs.readFileSync(f))); next.push(o); unpacked++; } catch { /* not really gzip */ }
    }
  }
  files.push(...next); queue = next;
}
if (!files.length) err('build output folders are empty: nothing was checked');
let hits = 0, hitFiles = 0;
if (values.length) for (const f of files) {
  let buf;
  try {
    if (fs.statSync(f).size > 400 * 1024 * 1024) { err('file over 400 MB not checked:', f); continue; }
    buf = fs.readFileSync(f);
  } catch (e) { if (e.code === 'ENOENT') continue; throw e; } // temp files that vanish mid-scan
  const inTree = !path.relative(root, f).startsWith('..'), text = inTree && looksText(f, buf);
  const found = findAll(buf, checkIdx, looksText(f, buf));
  for (const m of found) err('library text in', inTree ? where(path.relative(root, f), buf, m, text) : path.basename(f), what(m.v));
  if (found.length) { hits += found.length; hitFiles++; }
}
for (const t of tmps) fs.rmSync(t, { recursive: true, force: true });
console.log(`check-private: ${values.length - skipped} library values checked (24-char pieces, any case, escaped and UTF-16 too) against ${files.length} files${unpacked ? ` incl. ${unpacked} unpacked archives/installers` : ''}; ${hits} hits${hitFiles ? ` in ${hitFiles} files` : ''}` + (skipped ? `; ${skipped} generic terms skipped` : '') + (allowedCount ? `; ${allowedCount} list items allowed by scripts/check-private-allow.txt` : '') + (srcFallback ? `; source walked on disk (no git): ${trackedList.length} files` : '') + (plainExe.length ? `; ${plainExe.length} .exe under release/ not an archive to 7-Zip, scanned raw` : '') + (sevenZip ? '' : (bundled7zaBlocked ? '; bundled 7za not executable' : '; 7-Zip not found')) + (lib ? '' : ' (NO library file on this machine: only the generated-module check ran)'));
process.exitCode = fail ? 1 : 0; // not process.exit(): it can hang in Node 24 when output goes to a file
