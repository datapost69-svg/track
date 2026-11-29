import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';

// Builds main/preload from a copy of the repo, so the real dist-electron/ is untouched.
function copyRepo(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-demo-'));
  for (const d of ['scripts', 'electron', 'src', 'content']) fs.cpSync(d, path.join(dir, d), { recursive: true });
  fs.symlinkSync(path.resolve('node_modules'), path.join(dir, 'node_modules'), 'dir');
  return dir;
}
const build = (dir: string, env: Record<string, string>) => execFileSync(process.execPath, ['scripts/build-main.mjs'], { cwd: dir, env: { ...process.env, PT_SCREENSHOTS: '', ...env }, stdio: 'pipe' });

describe('demo library ships only in screenshot builds', () => {
  it('a normal build has no demo-library.js (and removes a stale one); PT_SCREENSHOTS=1 builds it; main.js never holds it', () => {
    const dir = copyRepo();
    try {
      const demo = path.join(dir, 'dist-electron', 'demo-library.js');
      build(dir, { PT_SCREENSHOTS: '1' });
      expect(fs.existsSync(demo)).toBe(true);
      const mainJs = fs.readFileSync(path.join(dir, 'dist-electron', 'main.js'), 'utf8');
      expect(mainJs).not.toContain('DEMO_LIBRARY =');
      build(dir, {});
      expect(fs.existsSync(demo)).toBe(false);
      expect(fs.readdirSync(path.join(dir, 'dist-electron')).sort()).toEqual(['main.js', 'preload.js']);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }, 60000);
  it('the screenshots script sets the flag; installer scripts do not; the build section is unchanged', () => {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    // Cross-platform (UI 792b7e8): the Node script sets the flag in the child env, no shell-specific VAR=1 prefix.
    expect(pkg.scripts.screenshots).toBe('node scripts/screenshots.mjs');
    const sh = fs.readFileSync('scripts/screenshots.mjs', 'utf8');
    expect(sh).toMatch(/PT_SCREENSHOTS: '1'/);
    expect(sh).toMatch(/\['run', 'build'\]/);
    for (const k of ['build', 'dist:win', 'dist:linux', 'start']) expect(pkg.scripts[k]).not.toMatch(/PT_SCREENSHOTS/);
    expect(JSON.stringify(pkg.build)).not.toMatch(/demo/);
  });
});
