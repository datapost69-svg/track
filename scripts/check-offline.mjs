// Offline check: fails if the built app could reach the network.
// Scans dist/, dist-electron/, the runtime dependencies that ship (package.json "dependencies"), and, when
// present, the packaged release/win-unpacked/resources/app.asar.
// FAILS on:
//  - any network API call (fetch, XMLHttpRequest, WebSocket, EventSource, sendBeacon, importScripts,
//    Electron net.request/net.fetch, loadURL, openExternal, new Worker/SharedWorker, serviceWorker.register,
//    require of http/https/http2/net/tls/dgram/dns/undici/child_process) unless it is one of the reviewed
//    local call sites listed in ALLOWED_CALLS below, and always when its argument is a remote URL literal;
//  - any http(s)/ws(s)/ftp URL in code that is not a link from the bundled content (content/**) and not on
//    the short ALLOWED_ORIGINS list (XML namespaces and library error-doc links that are never fetched);
//  - remote url() in CSS and remote src/href in HTML.
// Content links (articles, shop pages) are allowed as text: the app opens them only through the shop handler.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'package.json'));
let fail = false;
const err = (...a) => { console.error('FAIL:', ...a); fail = true; };
const rel = (f) => (f.startsWith(root) ? path.relative(root, f) : f);

// Origins that appear in library code as identifiers or error-doc text, never fetched.
const ALLOWED_ORIGINS = [
  /^https?:\/\/www\.w3\.org\//, // SVG/XHTML/MathML/XLink namespaces
  /^https?:\/\/(react\.dev|reactjs\.org)\/(errors|docs\/error-decoder|link)/, // React error messages
  /^https?:\/\/github\.com\/kripken\/emscripten\/issues\//, // sql.js source comment
];
// Reviewed local call sites: [where, pattern that must match the code around the call, why]
const ALLOWED_CALLS = [
  ['renderer', /fetch\(\w+\.href,\s*\w+\)/, 'Vite modulepreload polyfill: fetches the app\'s own local bundle chunks'],
  ['main', /net\.fetch\(\s*\(0,\s*import_node_url\.pathToFileURL\)\(/, 'localimg: protocol serving local photo files via file: URLs'],
  ['main', /shopGate\(\)[\s\S]{0,200}shell\.openExternal\(url/, 'shop link Open button: https-only, URLs from bundled content, focused-window and gate checks'],
  ['sql.js', /fetch\(\w,\s*\{credentials:"same-origin"\}\)/, 'sql.js browser-only wasm loader; in Electron main it reads the wasm with fs'],
  ['sql.js', /new XMLHttpRequest;\w\.open\("GET",\w,/, 'sql.js browser-only wasm loader; not used under Node'],
];
const NET_CALL = /\bfetch\s*\(|\bXMLHttpRequest\b|\bnew\s+WebSocket\b|\bEventSource\b|\bsendBeacon\b|\bimportScripts\s*\(|\bnet\.(request|fetch)\s*\(|\.loadURL\s*\(|\bopenExternal\s*\(|\bnew\s+(Shared)?Worker\s*\(|serviceWorker\.register|require\(\s*["'](node:)?(http|https|http2|net|tls|dgram|dns|undici|child_process)["']\s*\)|\bfrom\s*["'](node:)?(http|https|http2|net|tls|dgram|dns|undici|child_process)["']/g;
const REMOTE = /\b(?:https?|wss?|ftp):\/\/[^\s"'`)<>\\]+/g;

// Links from bundled content (allowed as text).
const contentUrls = new Set();
const walk = (d, out, re) => { if (!fs.existsSync(d)) return out; for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p, out, re); else if (f.isFile() && (!re || re.test(f.name))) out.push(p); } return out; };
for (const f of walk(path.join(root, 'content'), [], /\.(md|json|ya?ml|txt)$/i)) for (const m of fs.readFileSync(f, 'utf8').matchAll(REMOTE)) contentUrls.add(m[0].replace(/[.,;:]+$/, ''));

// Code to scan: [label, file, text]
const code = [];
const addDir = (label, d) => { for (const f of walk(path.join(root, d), [], /\.(m?js|cjs|html|css)$/i)) code.push([label, f, fs.readFileSync(f, 'utf8')]); };
if (!fs.existsSync(path.join(root, 'dist')) || !fs.existsSync(path.join(root, 'dist-electron'))) err('dist/ or dist-electron/ missing: run the build first');
addDir('renderer', 'dist');
addDir('main', 'dist-electron');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
for (const dep of Object.keys(pkg.dependencies || {})) {
  try { const f = require.resolve(dep); code.push([dep, f, fs.readFileSync(f, 'utf8')]); }
  catch { err('cannot resolve runtime dependency', dep, '(run npm install)'); }
}
const asarFile = path.join(root, 'release/win-unpacked/resources/app.asar');
let asarCount = 0;
if (fs.existsSync(asarFile)) {
  try {
    const asar = require('@electron/asar');
    for (const f of asar.listPackage(asarFile)) {
      const n = f.replace(/^[\\/]/, '');
      if (!/\.(m?js|cjs|html|css)$/i.test(n) || /node_modules[\\/](?!sql\.js[\\/]dist[\\/]sql-wasm\.js)/.test(n)) continue;
      const label = n.startsWith('dist-electron') ? 'main' : n.startsWith('dist') ? 'renderer' : n.includes('sql.js') ? 'sql.js' : 'package';
      code.push([label, 'app.asar:' + n, asar.extractFile(asarFile, n).toString('utf8')]); asarCount++;
    }
  } catch (e) { err('could not read', rel(asarFile), String(e.message || e)); }
}

const lineOf = (s, i) => s.slice(0, i).split('\n').length;
const allowedUrl = (u) => contentUrls.has(u.replace(/[.,;:]+$/, '')) || ALLOWED_ORIGINS.some((re) => re.test(u));
let calls = 0, allowedCalls = 0, urls = 0;
for (const [label, f, s] of code) {
  for (const m of s.matchAll(NET_CALL)) {
    calls++;
    const around = s.slice(Math.max(0, m.index - 400), m.index + 200);
    const args = s.slice(m.index + m[0].length, m.index + m[0].length + 200);
    const literal = args.match(/^\s*\(?\s*["'`]((?:https?|wss?|ftp):\/\/[^"'`]+)/);
    if (literal) { err(`${rel(f)}:${lineOf(s, m.index)} ${m[0].trim()} with remote URL ${literal[1]}`); continue; }
    const ok = ALLOWED_CALLS.find(([where, re]) => where === label && re.test(around));
    if (ok) { allowedCalls++; continue; }
    err(`${rel(f)}:${lineOf(s, m.index)} network call not on the reviewed list: ${JSON.stringify(s.slice(Math.max(0, m.index - 60), m.index + 80))}`);
  }
  for (const m of s.matchAll(REMOTE)) {
    urls++;
    if (!allowedUrl(m[0])) err(`${rel(f)}:${lineOf(s, m.index)} URL not from bundled content or allowed origins: ${m[0]}`);
  }
  if (/\.css$/i.test(f)) for (const m of s.matchAll(/url\(\s*["']?([^"')]+)/g)) if (/^(?:https?:|wss?:|ftp:)?\/\//i.test(m[1])) err(`${rel(f)} remote CSS url(): ${m[1]}`);
  if (/\.html$/i.test(f)) for (const m of s.matchAll(/\b(?:src|href)\s*=\s*["']\s*((?:https?:|wss?:|ftp:)?\/\/[^"']+)/gi)) err(`${rel(f)} remote src/href: ${m[1]}`);
}
console.log(`check-offline: ${code.length} code files (${asarCount ? `incl. ${asarCount} from app.asar` : 'no packaged app.asar'}), ${calls} network-API references (${allowedCalls} reviewed local call sites), ${urls} URL strings (${contentUrls.size} content links allowed); ${fail ? 'FAILED' : 'passed'}`);
process.exitCode = fail ? 1 : 0;
