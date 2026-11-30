// Restore the executable bit on the 7za binary that electron-builder ships
// (npm ci and some archives leave it mode 644). No-op on Windows or if the
// file is missing. Used as postinstall, prebuild, and before check-private.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.platform === 'win32') process.exit(0);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidates = [
  path.join(root, 'node_modules', '7zip-bin', 'linux', 'x64', '7za'),
  path.join(root, 'node_modules', '7zip-bin', 'mac', 'x64', '7za'),
  path.join(root, 'node_modules', '7zip-bin', 'mac', 'arm64', '7za'),
];

for (const p of candidates) {
  try {
    if (fs.existsSync(p)) fs.chmodSync(p, 0o755);
  } catch (e) {
    if (e && e.code === 'ENOENT') continue;
    throw e;
  }
}
