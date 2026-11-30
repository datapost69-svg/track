import { describe, it, expect } from 'vitest';
import { findReplacement, subCategoryOf } from '../src/core/generators';
import { eligibleEntries } from '../src/core/eligibility';
import { mulberry32 } from '../src/core/rng';
import { entry, makeService } from './helpers';
import type { Item } from '../src/core/types';

describe('same-category replacement (pure)', () => {
  const fit = (name: string, category: string, extra: any = {}) => entry({ name, data: { category, minutes: 5 }, ...extra });
  it('fitness swaps within same category only', () => {
    const a = fit('row', 'circuit'), b = fit('press', 'circuit'), c = fit('cardio', 'flow');
    for (let i = 0; i < 20; i++) expect(findReplacement(a, [a, b, c], 'fitness', [a.id], [], new Map(), mulberry32(i))).toBe(b.id);
  });
  it('meals swap within same slot', () => {
    const m = (slot: string) => entry({ data: { slot, kcal: 300 } });
    const l1 = m('lunch'), l2 = m('lunch'), d1 = m('dinner');
    expect(findReplacement(l1, [l1, l2, d1], 'nutrition', [l1.id, d1.id], [], new Map(), mulberry32(1))).toBe(l2.id);
    expect(subCategoryOf(l1, 'nutrition')).toBe('lunch');
  });
  it('sexual stays in same category', () => {
    const k = entry({ data: { category: 'pelvic-floor' } }), r = entry({ data: { category: 'pelvic-floor' } }), t = entry({ data: { category: 'timer' } });
    expect(findReplacement(k, [k, r, t], 'sexual', [k.id], [], new Map(), mulberry32(2))).toBe(r.id);
    expect(findReplacement(t, [k, r, t], 'sexual', [t.id], [], new Map(), mulberry32(2))).toBeNull();
  });
  it('prefers entries not in the previous plan, never ones already in today\'s plan', () => {
    const a = fit('a', 'flow'), b = fit('b', 'flow'), c = fit('c', 'flow');
    expect(findReplacement(a, [a, b, c], 'fitness', [a.id, b.id], [], new Map(), mulberry32(3))).toBe(c.id);
    expect(findReplacement(a, [a, b, c], 'fitness', [a.id], [b.id], new Map(), mulberry32(3))).toBe(c.id);
    // Everything was in the previous plan (daily tasks): fall back to those rather than "no alternative".
    expect([b.id, c.id]).toContain(findReplacement(a, [a, b, c], 'fitness', [a.id], [b.id, c.id], new Map(), mulberry32(3)));
    expect(findReplacement(a, [a, b], 'fitness', [a.id, b.id], [], new Map(), mulberry32(3))).toBeNull();
  });
  it('respects phase and item gating via eligible set', () => {
    const items = new Map<number, Item>([[500, { id: 500, name: 'db', category: 'x', minPhase: 1, available: false, custom: false, notes: '' }]]);
    const a = fit('a', 'circuit'), gated = fit('needs db', 'circuit', { requiredItemIds: [500] }), late = fit('late', 'circuit', { minPhase: 4 });
    const el = eligibleEntries([a, gated, late], 3, items);
    expect(findReplacement(a, el, 'fitness', [a.id], [], new Map(), mulberry32(4))).toBeNull();
  });
  it('different track never chosen', () => {
    const a = fit('a', 'flow'), other = entry({ trackId: 99, data: { category: 'flow' } });
    expect(findReplacement(a, [a, other], 'fitness', [a.id], [], new Map(), mulberry32(5))).toBeNull();
  });
});

describe('replacement via service', () => {
  it('Change keeps sub-category, Remove drops for today only, items can be disabled', async () => {
    const { svc } = await makeService('2026-01-01');
    const nut = svc.listTracks().find((t) => t.kind === 'nutrition')!;
    const plan = svc.getPlan(nut.id, '2026-01-01');
    const entries = svc.listEntries(nut.id);
    const lunch = plan.entryIds.map((id) => entries.find((e) => e.id === id)!).find((e) => e.data.slot === 'lunch')!;
    const r = svc.replaceInPlan(nut.id, '2026-01-01', lunch.id);
    expect(r.replacedWith).not.toBeNull();
    expect(entries.find((e) => e.id === r.replacedWith)!.data.slot).toBe('lunch');
    const after = svc.getPlan(nut.id, '2026-01-01');
    expect(after.entryIds).toContain(r.replacedWith);
    expect(after.entryIds).not.toContain(lunch.id);
    svc.removeFromPlan(nut.id, '2026-01-01', r.replacedWith!);
    const left = svc.getPlan(nut.id, '2026-01-01');
    expect(left.entryIds).not.toContain(r.replacedWith);
    // Removing a meal never leaves the plan under the floor: a top-up is added when needed.
    if (left.entryIds.length >= plan.entryIds.length) expect(svc.plannedKcal(nut.id, '2026-01-01')).toBeGreaterThanOrEqual(svc.getNutritionSettings().calorieFloor);
    else expect(left.entryIds.length).toBe(plan.entryIds.length - 1);
    // day view tags every item with track + sub-category
    const day = svc.getDay('2026-01-01');
    for (const t of day.tracks) for (const e of t.plan.entries as any[]) { expect(e.tag.trackId).toBe(t.track.id); expect(e.tag.subCategory).toBeTruthy(); }
  });
  it('returns neutral message when no alternative fits', async () => {
    const { svc } = await makeService('2026-01-01');
    const sex = svc.listTracks().find((t) => t.kind === 'sexual')!;
    const plan = svc.getPlan(sex.id, '2026-01-01');
    const e = svc.listEntries(sex.id).find((x) => x.id === plan.entryIds[0])!;
    // disable every other entry in that category
    for (const o of svc.listEntries(sex.id)) if (o.id !== e.id) svc.saveEntry({ ...o, active: false });
    expect(svc.replaceInPlan(sex.id, '2026-01-01', e.id)).toMatchObject({ replacedWith: null, message: expect.stringMatching(/^No alternative available/) });
  });
  it('disabling a required item removes dependent entries from future generation', async () => {
    const { svc } = await makeService('2026-01-01');
    const fit = svc.listTracks().find((t) => t.kind === 'fitness')!;
    const mat = svc.listItems().find((i) => i.name === 'Exercise mat')!;
    svc.saveItem({ ...mat, available: false });
    for (let i = 1; i <= 5; i++) {
      const p = svc.getPlan(fit.id, `2026-01-0${i}`);
      for (const id of p.entryIds) expect(svc.listEntries(fit.id).find((e) => e.id === id)!.requiredItemIds).not.toContain(mat.id);
    }
  });

  it('Change (same sub-category) does not bring back a meal removed or swapped out earlier that day', async () => {
    const { svc } = await makeService('2026-03-04');
    svc.applySetup({ 'q.tracks_on': ['nutrition','fitness','sexual','lifestyle'], 'q.time_per_day': 0, 'q.lifestyle_areas': ['skincare'], 'q.skin_type': 'dry', 'q.skin_concerns': ['none'], 'q.skin_conditions': false, 'q.fitness_level': 'mostly_inactive', 'q.fitness_limits': ['none'], 'q.diet': 'omnivore', 'q.eating_disorder': false, 'q.cal_floor': 1500, targetMethod: 'manual', 'q.cal_target': 1700, 'q.pelvic_symptoms': false, 'q.gear_materials': ['none'] } as any, { itemIds: svc.listItems().map((i) => i.id) });
    const n = svc.listTracks().find((t) => t.kind === 'nutrition')!;
    const D = '2026-03-04';
    const by = new Map(svc.listEntries(n.id).map((e) => [e.id, e]));
    const gone = new Set<number>();
    const back: string[] = [];
    const meals = () => svc.getPlan(n.id, D).entryIds.filter((id) => by.get(id)?.data?.kcal != null);
    for (let i = 0; i < 12; i++) {
      const ms = meals(); if (!ms.length) break;
      if (i % 3 === 2) {
        const r = svc.replaceInPlan(n.id, D, ms[0]);
        if (r.replacedWith) { gone.add(ms[0]); if (gone.has(r.replacedWith)) back.push(`step ${i}: swap brought back ${by.get(r.replacedWith)!.name}`); }
      } else { svc.removeFromPlan(n.id, D, ms[0]); gone.add(ms[0]); }
    }
    expect(back).toEqual([]);
    // diet, allergies and the floor still apply after those swaps
    const plan = svc.getPlan(n.id, D);
    const prog = svc.getProgramme();
    for (const id of plan.entryIds) {
      const e = by.get(id)!;
      if (e.data?.kcal != null) expect((svc as any).mealOk(e, prog)).toBe(true);
    }
    expect(svc.plannedKcal(n.id, D)).toBeGreaterThanOrEqual(svc.getNutritionSettings().calorieFloor);
  });
});
