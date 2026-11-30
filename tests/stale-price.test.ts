import fs from 'node:fs';
// Settings: stale-price limit (default 60, 7 to 365 days), persisted, used by Recommendations and Compare.
import { describe, it, expect } from 'vitest';
import initSqlJs from 'sql.js';
import { Db } from '../src/core/db';
import { PhaseService } from '../src/core/service';
import { makeService } from './helpers';
import { getContent } from '../src/core/content';
import { addDays } from '../src/core/dates';

const cleansers = getContent().products.filter((p: any) => p.programme === 'skincare-products' && p.category === 'cleanser' && p.last_checked);
const checked = String(cleansers[0].last_checked);
async function at(daysAfter: number) {
  const { svc: s0 } = await makeService(addDays(checked, daysAfter), ''); const svc: any = s0;
  const card = () => svc.recommendations('skincare', { skinType: null }).rows.find((r: any) => r.category === 'cleanser').items.find((p: any) => p.id === cleansers[0].id) ?? null;
  return { svc, card };
}

describe('stale-price limit', () => {
  it('defaults to 60 and shows the bounds', async () => {
    const { svc } = await at(0);
    expect(svc.getRecommendationSettings()).toEqual({ staleDays: 60, min: 7, max: 365, default: 60 });
  });
  it('Recommendations and Compare use it', async () => {
    const { svc, card } = await at(100);
    const c0 = card(); expect(c0).not.toBeNull();
    expect(c0.price.stale).toBe(true);
    svc.updateRecommendationSettings({ staleDays: 365 });
    expect(card().price.stale).toBe(false);
    svc.updateRecommendationSettings({ staleDays: 7 });
    expect(card().price.stale).toBe(true);
  });
  it('Compare follows the limit', async () => {
    const { svc } = await at(100);
    const ids = cleansers.slice(0, 2).map((p: any) => p.id);
    expect(svc.compareProducts(ids).products[0].price.stale).toBe(true);
    svc.updateRecommendationSettings({ staleDays: 365 });
    expect(svc.compareProducts(ids).products[0].price.stale).toBe(false);
    expect(svc.recommendations('skincare').staleDays).toBe(365);
  });
  it('rejects out-of-range values, null resets to the default', async () => {
    const { svc } = await at(0);
    for (const bad of [0, 6, 366, 30.5, NaN]) expect(() => svc.updateRecommendationSettings({ staleDays: bad })).toThrow(/7 to 365/);
    svc.updateRecommendationSettings({ staleDays: 90 });
    expect(svc.getRecommendationSettings().staleDays).toBe(90);
    svc.updateRecommendationSettings({ staleDays: null });
    expect(svc.getRecommendationSettings().staleDays).toBe(60);
  });
  it('an invalid stored value falls back to 60', async () => {
    const { svc } = await at(0);
    svc.setSetting('recommendations', { staleDays: 5000 });
    expect(svc.getRecommendationSettings().staleDays).toBe(60);
  });
  it('persists in the database', async () => {
    const SQL = await initSqlJs(); const now = () => new Date(2026, 10, 23, 12);
    const a = new PhaseService(new Db(new SQL.Database()), now).init('') as any;
    a.updateRecommendationSettings({ staleDays: 120 });
    const bytes = (a.db as any).raw.export();
    const b = new PhaseService(new Db(new SQL.Database(bytes)), now).init('') as any;
    expect(b.getRecommendationSettings().staleDays).toBe(120);
  });
});

import { staleDaysInput } from '../src/renderer/views/Settings';
describe('Settings stale-price field', () => {
  const r = { min: 7, max: 365 };
  it('rejects decimals and out-of-range values instead of rounding', () => {
    for (const v of ['7.4', '30.0', '6', '366', '-5', '-', 'abc', '1e', '1e2']) expect(staleDaysInput(v, r), v).toHaveProperty('error');
  });
  it('an empty field is no change (nothing to save)', () => {
    expect(staleDaysInput('', r)).toEqual({ value: null }); expect(staleDaysInput('  ', r)).toEqual({ value: null });
  });
  it('whole days in range are saved as typed', () => {
    expect(staleDaysInput('7', r)).toEqual({ value: 7 }); expect(staleDaysInput(' 90 ', r)).toEqual({ value: 90 }); expect(staleDaysInput('365', r)).toEqual({ value: 365 });
  });

  it('the Settings field is text with numeric inputMode so 1e, - and abc reach staleDaysInput as typed (a type=number input would give an empty value and validity.badInput)', () => {
    const s = fs.readFileSync('src/renderer/views/Settings.tsx', 'utf8');
    const tag = s.slice(s.indexOf('data-stale-days') - 180, s.indexOf('data-stale-days') + 20);
    expect(tag).toMatch(/type="text"/);
    expect(tag).toMatch(/inputMode="numeric"/);
    expect(tag).not.toMatch(/type="number"/);
  });
});
