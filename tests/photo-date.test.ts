// Reviewer item 5: photo:add puts the date into a file name, so only a real YYYY-MM-DD date is accepted.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { isIsoDate } from '../src/core/dates';
import { makeService } from './helpers';

describe('photo date validation', () => {
  it('isIsoDate accepts real dates only', () => {
    for (const ok of ['2026-11-23', '2024-02-29', '2026-01-01']) expect(isIsoDate(ok)).toBe(true);
    for (const bad of ['../../etc', '2026-11-23/../x', '2026-1-1', '2026-02-30', '2025-02-29', '2026-13-01', '20261123', ' 2026-11-23', '2026-11-23\n', '', null, 5, undefined]) expect(isIsoDate(bad as any)).toBe(false);
  });
  it('the service refuses a bad date or a file name with a path in it', async () => {
    const { svc } = await makeService('2026-11-23', '');
    expect(() => svc.addPhoto({ date: '../x', filePath: 'a.jpg' })).toThrow(/YYYY-MM-DD/);
    expect(() => svc.addPhoto({ date: '2026-11-23', filePath: '../a.jpg' })).toThrow(/file name/);
    expect(() => svc.addPhoto({ date: '2026-11-23', filePath: 'sub\\a.jpg' })).toThrow(/file name/);
    expect(svc.listPhotos()).toHaveLength(0);
    svc.addPhoto({ date: '2026-11-23', filePath: '2026-11-23-1-a.jpg' });
    expect(svc.listPhotos()).toHaveLength(1);
  });
  it('photo:add checks the date before the file dialog opens', () => {
    const src = fs.readFileSync('electron/main.ts', 'utf8');
    const h = src.slice(src.indexOf("ipcMain.handle('photo:add'"));
    expect(h.indexOf('isIsoDate(date)')).toBeGreaterThan(-1);
    expect(h.indexOf('isIsoDate(date)')).toBeLessThan(h.indexOf('showOpenDialog'));
  });
});
