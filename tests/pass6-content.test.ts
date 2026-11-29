import { describe, it, expect } from 'vitest';
import initSqlJs from 'sql.js';
import { Db } from '../src/core/db';
import { PhaseService } from '../src/core/service';
import { getContent, DATA_PROGRAMMES } from '../src/core/content';
import { validateContent, tableRows } from '../src/core/content/parse';
import { activeTasks } from '../src/core/programme';
import { mapAnswers } from '../src/core/questionnaire';

describe('pass 6 content (Research rework)', () => {
  it('parses swap groups, products and data-only files; validation is clean', () => {
    const b = getContent();
    expect(validateContent(b)).toEqual([]);
    expect(b.swapGroups.length).toBe(27);
    expect(b.swapGroups.flatMap((g) => g.alternates).every((a) => a.frequency.type === 'swap_only')).toBe(true);
    expect(b.products.every((p) => p.offers.every((o) => o.url.startsWith('https://')))).toBe(true);
    expect(tableRows(b.tables['swap.engine_notes']).length).toBe(5);
    for (const id of ['aesthetic-presets', 'body-goals', 'hair-presets', 'skincare-products', 'swap-alternatives']) expect(DATA_PROGRAMMES).toContain(id);
    expect(b.blocks['aesthetic-presets'].find((x) => x.block === 'bundles').bundles.map((x: any) => x.id)).toEqual(['aes.classic_femboy', 'aes.soft_femboy', 'aes.twink', 'aes.androgynous_bisexual', 'aes.custom']);
  });
  it('swap_only tasks are never active', () => {
    const tasks = [{ id: 'a', programme: 'p', level: 1, frequency: { type: 'swap_only' }, applies_to: { all: ['all'] } }, { id: 'b', programme: 'p', level: 1, frequency: { type: 'daily' }, applies_to: { all: ['all'] } }] as any;
    expect(activeTasks(tasks, 1, { programmes: ['p'], answers: {}, locks: {} as any }).map((t) => t.id)).toEqual(['b']);
  });
  it("style direction 'femboy' maps to 'classic_femboy' in new answers and in saved settings", async () => {
    expect(mapAnswers({ 'q.tracks_on': ['lifestyle'], 'q.lifestyle_areas': ['style'], 'q.style_direction': ['femboy', 'twink'] }).answers.style_direction).toEqual(['classic_femboy', 'twink']);
    const SQL = await initSqlJs(); const now = new Date(2026, 2, 4, 12); const db = new Db(new SQL.Database());
    const svc = new PhaseService(db, () => now).init('');
    svc.setSetting('questionnaire', { 'q.style_direction': ['femboy'] }); svc.setSetting('programme', { ...svc.getProgramme(), answers: { style_direction: ['femboy', 'classic_femboy'] } });
    db.run("DELETE FROM flags WHERE key='style.directions.v2'");
    new PhaseService(db, () => now).init('');
    expect((svc.getSetting('questionnaire') as any)['q.style_direction']).toEqual(['classic_femboy']);
    expect(svc.getProgramme().answers.style_direction).toEqual(['classic_femboy']);
  });
});
