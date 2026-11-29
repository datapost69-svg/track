import { describe, it, expect } from 'vitest';
import { DEFAULT_NUTRITION, computeBalancedTarget, evaluateReduction, clampFloor, type IntakeDay } from '../src/core/nutrition';
import { addDays } from '../src/core/dates';
import { makeService } from './helpers';

const S = { ...DEFAULT_NUTRITION, calorieTarget: 2000, calorieFloor: 1500, tolerance: 100, sustainedDays: 5, reductionStep: 50, overWindow: 7, overDays: 3 };
const days = (today: string, intakes: number[], target = 2000): IntakeDay[] => intakes.map((intake, i) => ({ date: addDays(today, -intakes.length + i), intake, target }));

describe('calorie reduction', () => {
  const today = '2026-02-10';
  it('reduces after sustained on-target days', () => {
    const r = evaluateReduction(days(today, [2000, 1950, 2050, 2010, 1990]), S, today, null);
    expect(r).toMatchObject({ reduced: true, target: 1950 });
  });
  it('does not reduce with a gap or an off-target day', () => {
    expect(evaluateReduction(days(today, [2000, 2000, 2000, 2000]), S, today, null).reduced).toBe(false);
    expect(evaluateReduction(days(today, [2000, 1800, 2000, 2000, 2000]), S, today, null).reduced).toBe(false);
  });
  it('requires sustained days since the last reduction', () => {
    expect(evaluateReduction(days(today, [2000, 2000, 2000, 2000, 2000]), S, today, addDays(today, -3)).reduced).toBe(false);
  });
  it('pauses when consistently over', () => {
    const r = evaluateReduction(days(today, [2300, 2000, 2300, 2000, 2300, 2000, 2000]), S, today, null);
    expect(r.paused).toBe(true);
    expect(r.reduced).toBe(false);
    expect(r.target).toBe(2000);
  });
  it('never goes below the floor', () => {
    const r = evaluateReduction(days(today, [1520, 1520, 1520, 1520, 1520], 1520), { ...S, calorieTarget: 1520 }, today, null);
    expect(r.target).toBe(1500);
    const r2 = evaluateReduction(days(today, [1500, 1500, 1500, 1500, 1500], 1500), { ...S, calorieTarget: 1500 }, today, null);
    expect(r2).toMatchObject({ reduced: false, target: 1500, reason: 'at floor' });
  });
  it('floor itself has a hard minimum', () => { expect(clampFloor(0)).toBe(1200); expect(clampFloor(1600)).toBe(1600); });
});

describe('balancer', () => {
  const date = '2026-03-08';
  it('lowers next day after a surplus, capped', () => {
    const r = computeBalancedTarget(2000, days(date, [2300, 2000, 2000]), S, date);
    expect(r.delta).toBe(-100);
    const big = computeBalancedTarget(2000, days(date, [3000, 3000]), S, date);
    expect(big.delta).toBe(-S.balancerMaxAdjust);
  });
  it('raises after a deficit', () => { expect(computeBalancedTarget(2000, days(date, [1700]), S, date).delta).toBe(100); });
  it('only considers the previous 7 days', () => {
    const old = [{ date: addDays(date, -8), intake: 4000, target: 2000 }];
    expect(computeBalancedTarget(2000, old, S, date).delta).toBe(0);
  });
  it('never adjusts below the floor', () => {
    const r = computeBalancedTarget(1550, days(date, [3000], 1550), S, date);
    expect(r.adjusted).toBe(1500);
  });
  it('disabled returns planned', () => { expect(computeBalancedTarget(2000, days(date, [3000]), { ...S, balancerEnabled: false }, date).adjusted).toBe(2000); });
});

describe('nutrition via service', () => {
  it('records planned-vs-adjusted in balancer_log and keeps plan >= floor', async () => {
    const { svc, setDate } = await makeService('2026-01-01');
    svc.updateNutritionSettings({ calorieTarget: 1550, calorieFloor: 1500 });
    svc.addFood('2026-01-01', { name: 'big', kcal: 3500 });
    setDate('2026-01-02');
    const day = svc.getDay('2026-01-02');
    const log = svc.balancerLog();
    expect(log[0]).toMatchObject({ date: '2026-01-02', planned_target: 1550, adjusted_target: 1500 });
    const nut = day.tracks.find((t) => t.track.kind === 'nutrition')!;
    const kcal = nut.plan.entries.reduce((a: number, e: any) => a + (e.data.kcal ?? 0), 0);
    expect(kcal).toBeGreaterThanOrEqual(1500);
    // daily view payload does not include balancer data
    expect(JSON.stringify(day)).not.toMatch(/adjusted|surplus/);
  });
  it('running total updates immediately for extra food and ticked meals', async () => {
    const { svc } = await makeService('2026-01-01');
    const nut = svc.listTracks().find((t) => t.kind === 'nutrition')!;
    const plan = svc.getPlan(nut.id, '2026-01-01');
    svc.toggleCheck(nut.id, '2026-01-01', plan.entryIds[0]);
    svc.addFood('2026-01-01', { name: 'coffee', kcal: 40 });
    const meal = svc.listEntries(nut.id).find((e) => e.id === plan.entryIds[0])!;
    expect(svc.getDay('2026-01-01').nutrition.totals.kcal).toBe(meal.data.kcal + 40);
    svc.toggleCheck(nut.id, '2026-01-01', plan.entryIds[0]);
    expect(svc.getDay('2026-01-01').nutrition.totals.kcal).toBe(40);
  });
  it('service applies reduction once per day and floor setting binds target', async () => {
    const { svc, setDate } = await makeService('2026-01-01');
    svc.updateNutritionSettings({ calorieTarget: 1600, calorieFloor: 1500, sustainedDays: 2, reductionStep: 100 });
    for (const d of ['2026-01-01', '2026-01-02']) { setDate(d); svc.targetFor(d); svc.addFood(d, { name: 'x', kcal: 1600 }); }
    setDate('2026-01-03');
    expect(svc.targetFor('2026-01-03')).toBe(1500);
    svc.updateNutritionSettings({ calorieFloor: 1700 });
    expect(svc.getNutritionSettings().calorieTarget).toBe(1700);
    expect(svc.targetFor('2026-01-03')).toBe(1700);
  });
});
