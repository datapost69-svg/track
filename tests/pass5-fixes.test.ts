import { describe, it, expect } from 'vitest';
import { buildMealPlan } from '../src/core/generators';
import { mulberry32 } from '../src/core/rng';
import { entry, makeService } from './helpers';

describe('#9 snack top-up ids', () => {
  const meal = (slot: string, kcal: number) => entry({ name: `${slot}${kcal}`, data: { slot, kcal, protein: 0, carbs: 0, fat: 0 } });
  it('never repeats an entry id; extra servings carry the floor instead', () => {
    const small = [meal('breakfast', 200), meal('lunch', 300), meal('dinner', 400), meal('snack', 150)];
    const r = buildMealPlan(small, 1300, 1500, [], mulberry32(1));
    expect(new Set(r.entryIds).size).toBe(r.entryIds.length);
    const sv = r.meta.servings ?? {};
    const total = r.entryIds.reduce((a, id) => a + small.find((m) => m.id === id)!.data.kcal * (sv[id] ?? 1), 0);
    expect(total).toBeGreaterThanOrEqual(1500);
    expect(r.meta.planKcal).toBe(total);
  });
  it('uses distinct snacks before adding servings', () => {
    const ms = [meal('breakfast', 200), meal('lunch', 300), meal('dinner', 400), meal('snack', 300), meal('snack', 320), meal('snack', 310)];
    const r = buildMealPlan(ms, 1500, 1500, [], mulberry32(2));
    expect(new Set(r.entryIds).size).toBe(r.entryIds.length);
    expect(r.meta.servings).toBeUndefined();
  });
});
