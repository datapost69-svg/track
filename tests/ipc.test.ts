import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { RENDERER_METHODS } from '../electron/ipcAllowList';
import { PhaseService } from '../src/core/service';

const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]);
const rendererFiles = walk('src/renderer').filter((f) => /\.(ts|tsx)$/.test(f));

describe('IPC allow-list', () => {
  it('equals the service methods the renderer calls', () => {
    const used = new Set<string>();
    for (const f of rendererFiles) {
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\bcall(?:<[^>]*>)?\(\s*['"`]([A-Za-z]+)['"`]/g)) used.add(m[1]);
      // Every call() must name its method literally, or this check can't see it.
      if (!f.endsWith(path.join('renderer', 'api.ts'))) expect(src.match(/\bcall(?:<[^>]*>)?\(\s*[^'"`\s)]/g) ?? [], f).toEqual([]);
    }
    expect([...RENDERER_METHODS].sort()).toEqual([...used].sort());
  });
  it('every allowed name is a real service method; internal and migration helpers are not exposed', () => {
    for (const n of RENDERER_METHODS) expect(typeof (PhaseService.prototype as any)[n], n).toBe('function');
    const all = Object.getOwnPropertyNames(PhaseService.prototype);
    for (const n of all.filter((x) => /^migrate|^init$|^getSetting$|^setSetting$|^clearFlag$|^resetPlansFrom$|^importUserLibraryText$|^constructor$/.test(x))) expect(RENDERER_METHODS).not.toContain(n);
    expect(RENDERER_METHODS.length).toBeLessThan(all.length);
  });
  it('main and preload both enforce the list', () => {
    const main = fs.readFileSync('electron/main.ts', 'utf8'); const pre = fs.readFileSync('electron/preload.ts', 'utf8');
    expect(main).toMatch(/new Set\(RENDERER_METHODS/); expect(main).not.toMatch(/getOwnPropertyNames\(PhaseService\.prototype\)/);
    expect(pre).toMatch(/allowed\.has\(method\)/);
  });
});
