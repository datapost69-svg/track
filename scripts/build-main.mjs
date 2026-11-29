import './sync-content.mjs';
import fs from 'node:fs';
import { build } from 'esbuild';
const common = { bundle: true, platform: 'node', target: 'node20', format: 'cjs', external: ['electron', 'sql.js'], sourcemap: false, loader: { '.md': 'text' } };
await build({ ...common, entryPoints: ['electron/main.ts'], outfile: 'dist-electron/main.js' });
await build({ ...common, entryPoints: ['electron/preload.ts'], outfile: 'dist-electron/preload.js' });
// Demo library: its own file, built only for screenshot runs (PT_SCREENSHOTS=1, set by `npm run screenshots`).
// Every other build removes it, so the installer, zip and portable (which pack dist-electron/**) never contain it.
const demo = 'dist-electron/demo-library.js';
if (process.env.PT_SCREENSHOTS === '1') await build({ ...common, entryPoints: ['src/core/content/demoLibrary.ts'], outfile: demo });
else fs.rmSync(demo, { force: true });
console.log(`main+preload built${process.env.PT_SCREENSHOTS === '1' ? ' (+ demo library for screenshots)' : ''}`);
