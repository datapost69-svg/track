import { describe, it, expect } from 'vitest';
import { eligibleEntries } from '../src/core/eligibility';
import { pickRotation } from '../src/core/rotation';
import { buildFitnessSession, buildGenericSession, buildMealPlan } from '../src/core/generators';
import { mulberry32 } from '../src/core/rng';
import { entry, makeService } from './helpers';
import type { Item } from '../src/core/types';
import { addDays } from '../src/core/dates';

const item = (p: Partial<Item>): Item => ({ id: 1, name: 'i', category: 'x', minPhase: 1, available: true, custom: false, notes: '', ...p });

describe('item & phase gating', () => {
  it('excludes entries above phase, past maxPhase, inactive, or needing unavailable/higher-phase items', () => {
    const items = new Map([[1, item({ id: 1 })], [2, item({ id: 2, available: false })], [3, item({ id: 3, minPhase: 3 })]]);
    const ok = entry({ name: 'ok' });
    const list = [ok, entry({ minPhase: 2 }), entry({ maxPhase: 0 }), entry({ active: false }), entry({ requiredItemIds: [2] }), entry({ requiredItemIds: [3] }), entry({ requiredItemIds: [99] }), entry({ name: 'needs1', requiredItemIds: [1] })];
    expect(eligibleEntries(list, 1, items).map((e) => e.name)).toEqual(['ok', 'needs1']);
    expect(eligibleEntries(list, 3, items).length).toBe(4); // minPhase2 + item3 entries unlock
  });
  it('service generators never draw unavailable items', async () => {
    const { svc } = await makeService();
    const fit = svc.listTracks().find((t) => t.kind === 'fitness')!;
    svc.updateTrack(fit.id, { thresholds: [1, 1, 1] });
    for (let p = 1; p < 4; p++) svc.advancePhase(fit.id);
    const items = new Map(svc.listItems().map((i) => [i.id, i]));
    for (let i = 0; i < 10; i++) {
      const plan = svc.getPlan(fit.id, addDays('2026-01-01', i));
      const entries = svc.listEntries(fit.id).filter((e) => plan.entryIds.includes(e.id));
      for (const e of entries) for (const id of e.requiredItemIds) expect(items.get(id)!.available).toBe(true);
    }
  });
});

describe('no-repeat rotation', () => {
  it('never repeats previous selection when alternatives exist', () => {
    const rng = mulberry32(1);
    let prev: number[] = [];
    for (let i = 0; i < 50; i++) {
      const r = pickRotation([1, 2, 3], 1, prev, new Map(), rng);
      expect(prev).not.toContain(r.ids[0]);
      prev = r.ids;
    }
  });
  it('prefers least recently used', () => {
    const r = pickRotation([1, 2, 3], 1, [3], new Map([[1, '2026-01-05'], [2, '2026-01-01'], [3, '2026-01-06']]), mulberry32(2));
    expect(r.ids).toEqual([2]);
  });
  it('falls back to a repeat only when nothing else is eligible, and flags it', () => {
    const e = entry();
    const r = buildGenericSession([e], 1, [e.id], new Map(), mulberry32(3), 'session');
    expect(r.entryIds).toEqual([e.id]);
    expect(r.message).toMatch(/previous session/);
  });
  it('sexual track via service: no back-to-back repeat across 20 days', async () => {
    const { svc } = await makeService();
    const sex = svc.listTracks().find((t) => t.kind === 'sexual')!;
    let prev: number[] = [];
    for (let i = 0; i < 20; i++) {
      const p = svc.getPlan(sex.id, addDays('2026-01-01', i));
      expect(p.entryIds.length).toBe(1);
      expect(prev).not.toContain(p.entryIds[0]);
      prev = p.entryIds;
    }
  });
  it('neutral message when no entries are buildable', () => {
    expect(buildGenericSession([], 1, [], new Map(), mulberry32(1), 'session').message).toBe('No session entries available for the current phase and items.');
  });
});

describe('fitness phase scaling', () => {
  const lib = [
    ...['mobility', 'posture', 'flow', 'circuit', 'integrated'].flatMap((cat, i) => Array.from({ length: 4 }, (_, k) => entry({ name: `${cat}${k}`, minPhase: Math.max(1, i), data: { category: cat, minutes: 3 } }))),
  ];
  it('phase 1 uses only mobility/posture; phase 4 is integrated-led with warmup', () => {
    const p1 = eligibleEntries(lib, 1, new Map());
    const s1 = buildFitnessSession(p1, 1, 0, [], new Map(), mulberry32(1));
    const cat = (id: number) => lib.find((e) => e.id === id)!.data.category;
    expect(s1.entryIds.length).toBe(4);
    expect(s1.entryIds.every((id) => ['mobility', 'posture'].includes(cat(id)))).toBe(true);
    const p4 = eligibleEntries(lib, 4, new Map());
    const s4 = buildFitnessSession(p4, 4, 0, [], new Map(), mulberry32(1));
    expect(s4.entryIds.length).toBe(7);
    expect(['mobility', 'posture']).toContain(cat(s4.entryIds[0]));
    expect(s4.entryIds.slice(1).every((id) => ['integrated', 'circuit', 'flow'].includes(cat(id)))).toBe(true);
  });
});

describe('meal plan', () => {
  const meal = (slot: string, kcal: number) => entry({ name: `${slot}${kcal}`, data: { slot, kcal, protein: 0, carbs: 0, fat: 0, estimate: true } });
  const meals = [meal('breakfast', 300), meal('breakfast', 400), meal('lunch', 500), meal('lunch', 600), meal('dinner', 600), meal('dinner', 700), meal('snack', 150), meal('snack', 200)];
  it('lands near target', () => {
    const r = buildMealPlan(meals, 1800, 1500, [], mulberry32(1));
    const total = r.entryIds.reduce((a, id) => a + meals.find((m) => m.id === id)!.data.kcal, 0);
    expect(Math.abs(total - 1800)).toBeLessThanOrEqual(60);
  });
  it('tops up with snacks rather than going under the floor', () => {
    const small = [meal('breakfast', 200), meal('lunch', 300), meal('dinner', 400), meal('snack', 150)];
    const r = buildMealPlan(small, 1300, 1500, [], mulberry32(1));
    const total = r.entryIds.reduce((a, id) => a + small.find((m) => m.id === id)!.data.kcal * (r.meta.servings?.[id] ?? 1), 0);
    expect(total).toBeGreaterThanOrEqual(1500);
  });
  it('saved plan is stable across reopen; regenerate changes it', async () => {
    const { svc } = await makeService();
    const nut = svc.listTracks().find((t) => t.kind === 'nutrition')!;
    const a = svc.getPlan(nut.id, '2026-01-01');
    svc.saveEntry({ trackId: nut.id, name: 'new snack', data: { slot: 'snack', kcal: 100, protein: 1, carbs: 1, fat: 1 } });
    expect(svc.getPlan(nut.id, '2026-01-01').entryIds).toEqual(a.entryIds);
    let changed = false;
    for (let i = 0; i < 5 && !changed; i++) changed = JSON.stringify(svc.regenerate(nut.id, '2026-01-01').entryIds) !== JSON.stringify(a.entryIds);
    expect(changed).toBe(true);
  });
});
