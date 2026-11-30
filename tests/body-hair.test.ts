// Pass 5: body hair as a routine (spec body-hair.md, content body-hair-maintenance.md).
import { describe, it, expect } from 'vitest';
import { getContent } from '../src/core/content';
import { configFromPreset, matchingPreset, stepInterval, dueGroups, bhPresets, methodsFor, BH_AREAS } from '../src/core/bodyHair';
import { addDays } from '../src/core/dates';
import { makeService } from './helpers';

const b = getContent();
const D = '2026-11-23';
const base = { 'q.time_per_day': 0, 'q.tracks_on': ['lifestyle'], 'q.lifestyle_areas': ['body-hair'], 'q.eating_disorder': false };
async function setup(preset = 'bhm.smooth_all_over') {
  const { svc, setDate } = await makeService(D, '');
  svc.applySetup(base, { itemIds: svc.listItems().map((i: any) => i.id) });
  svc.setBodyHairPreset(preset);
  const life = svc.listTracks().find((t: any) => t.kind === 'lifestyle')!;
  return { svc: svc as any, setDate, life };
}
const bhCards = (svc: any, life: any, d: string) => svc.getDay(d).tracks.find((t: any) => t.track.id === life.id).plan.entries.filter((e: any) => e.bodyHair);

describe('body hair: model', () => {
  it('presets fill all seven areas; matching preset detected, an edit makes it custom', () => {
    const c = configFromPreset(b, 'bhm.smooth_all_over', null, D);
    expect(Object.keys(c.areas)).toEqual([...BH_AREAS]); expect(c.view).toBe('simple');
    expect(matchingPreset(b, c)).toBe('bhm.smooth_all_over');
    c.areas.legs.interval_days = 9; expect(matchingPreset(b, c)).toBe('custom');
    expect(bhPresets(b).length).toBeGreaterThanOrEqual(6);
  });
  it('More/Less often move by the matrix step within min and max', () => {
    const c = configFromPreset(b, 'bhm.smooth_all_over', null, D);
    let a = { ...c.areas.armpits }; // razor: min 2, step 1
    for (let i = 0; i < 10; i++) a = { ...a, interval_days: stepInterval(b, a, 'armpits', 'more') };
    expect(a.interval_days).toBe(2);
    for (let i = 0; i < 100; i++) a = { ...a, interval_days: stepInterval(b, a, 'armpits', 'less') };
    expect(a.interval_days).toBe(30);
  });
  it('same-day same-method areas merge into one group; cream needs a patch test first', () => {
    const c = configFromPreset(b, 'bhm.smooth_all_over', null, D);
    const g = dueGroups(c, D);
    expect(g.find((x) => x.method === 'razor')!.areas.length).toBeGreaterThan(3);
    expect(g.filter((x) => x.method === 'razor')).toHaveLength(1);
    c.areas.legs.method = 'depilatory_cream';
    const g2 = dueGroups(c, D);
    expect(g2.find((x) => x.method === 'patch_test')!.areas).toEqual(['legs']);
    expect(g2.some((x) => x.method === 'depilatory_cream')).toBe(false);
    c.patch = { depilatory_cream: D };
    expect(dueGroups(c, addDays(D, 1)).some((x) => x.method === 'depilatory_cream')).toBe(false);
    expect(dueGroups(c, addDays(D, 2)).find((x) => x.method === 'depilatory_cream')!.areas).toEqual(['legs']);
  });
  it('methods come from the content matrix; the back row is marked hard to reach', async () => {
    expect(methodsFor(b, 'back', 'removed').length).toBeGreaterThan(0);
    const { svc } = await setup(); expect(svc.bodyHair().rows.find((r: any) => r.area === 'back').hardToReach).toBe(true);
    expect(methodsFor(b, 'legs', 'removed')).toContain('razor');
    expect(methodsFor(b, 'legs', 'left_alone')).toEqual([]);
  });
});

describe('body hair: service and Today', () => {
  it('one merged card per method on Today; ticking sets last_done for all its areas and the next card is interval days later', async () => {
    const { svc, life } = await setup();
    const cards = bhCards(svc, life, D);
    const razor = cards.find((e: any) => e.bodyHair.method === 'razor');
    expect(razor.name).toMatch(/^Shave · armpits, chest/);
    expect(razor.bodyHair.aftercare).toMatch(/moisturiser/i);
    // the content session tasks are replaced by the routine
    const names = svc.getDay(D).tracks.find((t: any) => t.track.id === life.id).plan.entries.map((e: any) => e.data.contentId);
    expect(names).not.toContain('bh.l1.shave');
    svc.toggleCheck(life.id, D, razor.id);
    const c = svc.bodyHair().config;
    for (const ar of razor.bodyHair.areas) expect(c.areas[ar].last_done).toBe(D);
    expect(bhCards(svc, life, addDays(D, 1)).find((e: any) => e.bodyHair.method === 'razor')).toBeUndefined();
    const armDay = addDays(D, c.areas.armpits.interval_days);
    expect(bhCards(svc, life, armDay).find((e: any) => e.bodyHair.method === 'razor').bodyHair.areas).toContain('armpits');
    svc.toggleCheck(life.id, D, razor.id); // untick restores
    expect(svc.bodyHair().config.areas.armpits.last_done).toBeNull();
  });
  it('30 days of ticks and skips never change an interval', async () => {
    const { svc, life } = await setup();
    const before = JSON.stringify(Object.fromEntries(Object.entries(svc.bodyHair().config.areas).map(([k, v]: any) => [k, v.interval_days])));
    for (let k = 0; k < 30; k++) { const d = addDays(D, k); if (k % 3 === 0) for (const e of bhCards(svc, life, d)) svc.toggleCheck(life.id, d, e.id); }
    const after = JSON.stringify(Object.fromEntries(Object.entries(svc.bodyHair().config.areas).map(([k, v]: any) => [k, v.interval_days])));
    expect(after).toBe(before);
  });
  it('More often / Less often are the only interval change, with a toast', async () => {
    const { svc } = await setup();
    const n = svc.bodyHair().config.areas.legs.interval_days;
    const r = svc.stepBodyHairInterval('legs', 'less');
    expect(r.toast).toBe(`Legs now every ${n + 1} days`);
    expect(r.matched).toBe('custom');
  });
  it('Simple is the default; switching views changes nothing; an Advanced edit makes the chip Custom', async () => {
    const { svc } = await setup();
    const v0 = svc.bodyHair(); expect(v0.view).toBe('simple'); expect(v0.matched).toBe('bhm.smooth_all_over');
    const v1 = svc.setBodyHairView('advanced'); expect(JSON.stringify(v1.config.areas)).toBe(JSON.stringify(v0.config.areas));
    const v2 = svc.setBodyHairArea('pubic', { goal: 'trimmed_light' });
    expect(v2.config.areas.pubic).toMatchObject({ goal: 'trimmed_light', method: 'trimmer' });
    expect(v2.matched).toBe('bhm.except_pubic');
    const v3 = svc.setBodyHairArea('arms', { goal: 'left_alone' });
    expect(v3.matched).toBe('custom'); expect(v3.config.areas.arms.method).toBeNull();
  });
  it('cream adds a one-off patch-test task; the cream session follows 48 h after it', async () => {
    const { svc, life } = await setup('bhm.armpits_only');
    svc.setBodyHairArea('legs', { goal: 'removed', method: 'depilatory_cream' });
    const p = bhCards(svc, life, D).find((e: any) => e.bodyHair.method === 'patch_test');
    expect(p.name).toMatch(/^Patch test/);
    expect(bhCards(svc, life, D).some((e: any) => e.bodyHair.method === 'depilatory_cream')).toBe(false);
    svc.toggleCheck(life.id, D, p.id);
    expect(bhCards(svc, life, addDays(D, 1)).some((e: any) => e.bodyHair.method === 'patch_test' || e.bodyHair.method === 'depilatory_cream')).toBe(false);
    expect(bhCards(svc, life, addDays(D, 2)).some((e: any) => e.bodyHair.method === 'depilatory_cream')).toBe(true);
    const cream = bhCards(svc, life, addDays(D, 2)).find((e: any) => e.bodyHair.method === 'depilatory_cream');
    expect(cream.bodyHair.reminder).toBe('Follow the label and patch-test before every use.');
    expect(cream.howTo.notes).toContain('Follow the label and patch-test before every use.');
  });
  it('a look fills body hair; editing it shows as a body-hair change on the chip', async () => {
    const { svc } = await makeService(D, '');
    const fill = svc.presetSetupFill('aes.twink', 'oily')!;
    svc.applySetup({ ...base, ...fill.answers }, { itemIds: [], hairPreset: fill.hairPreset, goalTemplates: fill.goalTemplates, aestheticPreset: 'aes.twink' });
    expect(svc.bodyHair().matched).toBe('bhm.smooth_all_over');
    svc.stepBodyHairInterval('legs', 'more');
    expect(svc.aesthetic().chips.find((c: any) => c.section === 'body_hair')!.label).toBe('Twink · 1 change');
    svc.resetAestheticSection('body_hair');
    expect(svc.bodyHair().matched).toBe('bhm.smooth_all_over');
  });
});
