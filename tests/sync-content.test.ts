import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';

describe('#12 sync-content resolves its own folder from a path with spaces', () => {
  it('runs from "a folder with spaces" and writes into that copy, not a %20 path', () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'pt sync é '));
    const repo = path.join(base, 'phase tracker copy');
    fs.mkdirSync(path.join(repo, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(repo, 'content/programme'), { recursive: true });
    fs.writeFileSync(path.join(repo, 'content/programme/a.md'), '# a');
    fs.copyFileSync(path.resolve('scripts/sync-content.mjs'), path.join(repo, 'scripts/sync-content.mjs'));
    const out = execFileSync(process.execPath, [path.join(repo, 'scripts/sync-content.mjs')], { cwd: os.tmpdir(), encoding: 'utf8' });
    expect(out).toMatch(/content: 1 files/);
    expect(fs.readdirSync(base)).toEqual(['phase tracker copy']);
  });
});
