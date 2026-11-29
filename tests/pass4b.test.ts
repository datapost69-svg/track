import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';
import { scheduleUnits, blocksForDate, toMin, parseTime, sanitizeSchedule } from '../src/core/scheduler';
import { bodyInputErrors, minGoalWeight, setupTarget } from '../src/core/body';
import { computeBalancedTarget, DEFAULT_NUTRITION } from '../src/core/nutrition';
import { addDays } from '../src/core/dates';
import fs from 'node:fs';

const base = { 'q.time_per_day': 150, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare', 'haircare', 'body-hair', 'posture-gait', 'voice', 'style', 'decor'], 'q.cal_floor': 1500, 'q.cal_target': 1900, 'q.skin_type': 'normal', 'q.hair_type': 'wavy', 'q.scalp': 'normal', 'q.length_goal': 'shoulder', 'q.style_direction': ['femboy'], 'q.bh_areas': { legs: 'trim' }, 'q.decor_style': 'soft_minimal' };
const kinds = (svc: any) => Object.fromEntries(svc.listTracks(true).map((t: any) => [t.kind, t]));
const ownAll = (svc: any) => svc.listItems().map((i: any) => i.id);
const WED = '2026-11-18';
const WORK = [{ id: 'w', label: 'Work', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' }, { id: 'c', label: 'Class', days: [3], start: '17:00', end: '19:00' }];
const ov = (a: number, b: number, c: number, d: number) => a < d && c < b;

async function workday(type: 'standard' | 'hard') {
  const { svc } = await makeService(WED);
  svc.applySetup(base, { itemIds: ownAll(svc) });
  const T = kinds(svc);
  for (const t of [T.fitness, T.sexual, T.lifestyle]) (svc as any).setPhase(t.id, Math.min(t.maxPhase, 3), 'manual', WED);
  svc.updateScheduleSettings({ blocks: WORK.map((b) => ({ ...b, type })) as any });
  return { svc, T, tl: svc.getDay(WED).timeline };
}

describe('QA timeline with workday blocks (Mon–Fri 09–17 + Wed 17–19)', () => {
  it('standard blocks: only meals inside; routines split; windows respected; pairs kept together', async () => {
    const { tl } = await workday('standard');
    const blocks = tl.blocks;
    for (const u of tl.units as any[]) {
      if (u.start == null) continue;
      if (!u.mealOk) for (const b of blocks) expect(ov(u.start, u.start + u.durationMin, b.start, b.end), `${u.key} at ${u.start}`).toBe(false);
      if (u.key.startsWith('l:') && u.entryIds.length > 1) expect(u.durationMin, u.key).toBeLessThanOrEqual(30);
      if (/:morning/.test(u.key)) expect(u.start).toBeLessThan(toMin('12:00'));
      if (/:evening/.test(u.key)) expect(u.start).toBeGreaterThanOrEqual(toMin('18:00'));
      if (/:breakfast/.test(u.key)) expect(u.start).toBeLessThan(toMin('11:30'));
      if (/:lunch/.test(u.key)) { expect(u.start).toBeGreaterThanOrEqual(toMin('10:00')); expect(u.start).toBeLessThan(toMin('15:30')); }
      if (/:dinner/.test(u.key)) { expect(u.start).toBeGreaterThanOrEqual(toMin('16:00')); expect(u.start).toBeLessThan(toMin('22:00')); }
    }
    // Lunch fits inside the standard work block at its usual time.
    const lunch = (tl.units as any[]).find((u) => /:lunch/.test(u.key));
    if (lunch) expect(lunch.start).not.toBeNull();
    const warm = (tl.units as any[]).find((u) => u.anchor);
    if (warm) {
      const s = (tl.units as any[]).find((u) => u.key === warm.anchor)!;
      if (warm.start == null || s.start == null) { expect(warm.start).toBeNull(); expect(s.start).toBeNull(); }
      else expect(warm.start + warm.durationMin).toBeLessThanOrEqual(s.start - 15);
    }
    // A 142-min midday routine no longer moves as one block: chunks exist.
    expect((tl.units as any[]).filter((u) => u.key.startsWith('l:')).length).toBeGreaterThan(2);
  });
  it('hard blocks: nothing inside, meals included', async () => {
    const { tl } = await workday('hard');
    for (const u of tl.units as any[]) if (u.start != null) for (const b of tl.blocks) expect(ov(u.start, u.start + u.durationMin, b.start, b.end), u.key).toBe(false);
    expect(tl.blocks.every((b: any) => !b.soft)).toBe(true);
  });
  it('pure scheduler: meals may use a standard block, exercise may not', () => {
    const blocked = blocksForDate([{ ...WORK[0], type: 'standard' }] as any, '2026-11-16');
    const r = scheduleUnits([{ key: 'lunch', durationMin: 30, preferredMin: toMin('12:30'), mealOk: true }, { key: 'fit', durationMin: 40, preferredMin: toMin('12:30') }], blocked, [], '07:00', '23:00');
    expect(r.get('lunch')).toBe(toMin('12:30'));
    expect(r.get('fit')! >= toMin('17:00') || r.get('fit')! + 40 <= toMin('09:00')).toBe(true);
    const hard = blocksForDate([{ ...WORK[0], type: 'hard' }] as any, '2026-11-16');
    const r2 = scheduleUnits([{ key: 'lunch', durationMin: 30, preferredMin: toMin('12:30'), mealOk: true, earliest: toMin('11:00'), latestEnd: toMin('14:30') }], hard, [], '07:00', '23:00');
    expect(r2.get('lunch')).toBeNull(); // no slot in its window (+60) → unscheduled, not at a random time
  });
  it('blocks without a type migrate to standard', async () => {
    const { svc } = await makeService(WED);
    (svc as any).setSetting('schedule', { blocks: [{ id: 'x', label: 'Work', days: [3], start: '09:00', end: '17:00' }] });
    svc.init();
    expect(svc.getScheduleSettings().blocks[0].type).toBe('standard');
    expect((svc as any).getSetting('schedule', {}).blocks[0].type).toBe('standard');
  });
});

describe('unscheduled ("Anytime") meals', () => {
  it('meals sit in Anytime with no time, still count and can be ticked', async () => {
    const { svc } = await makeService(WED);
    svc.applySetup(base, { itemIds: ownAll(svc) });
    svc.updateScheduleSettings({ mealsAnytime: true });
    const T = kinds(svc);
    const day = svc.getDay(WED);
    const meals = (day.timeline.units as any[]).filter((u) => u.key.startsWith('n:') && u.mealOk);
    expect(meals.length).toBeGreaterThan(0);
    for (const m of meals) { expect(m.anytime).toBe(true); expect(m.start).toBeNull(); }
    const id = meals[0].entryIds[0];
    svc.toggleCheck(T.nutrition.id, WED, id);
    const eaten = svc.db.get<any>('SELECT SUM(kcal) AS k FROM food_entries WHERE date=?', [WED]).k;
    expect(eaten).toBeGreaterThan(0);
    expect(svc.plannedKcal(T.nutrition.id, WED)).toBeGreaterThan(0);
  });
});

describe('swap finds same-track, same-sub-category alternatives', () => {
  it('lifestyle, sexual and nutrition items mostly swap; safety checks say why', async () => {
    const { svc } = await makeService(WED);
    svc.applySetup(base, { itemIds: ownAll(svc) });
    const T = kinds(svc);
    for (const t of [T.fitness, T.sexual, T.lifestyle]) (svc as any).setPhase(t.id, Math.min(t.maxPhase, 3), 'manual', WED);
    for (const k of ['lifestyle', 'nutrition', 'sexual']) {
      const ids = svc.getPlan(T[k].id, WED).entryIds.slice();
      let ok = 0, safety = 0;
      for (const id of ids) {
        const undo = null;
        const r = svc.replaceInPlan(T[k].id, WED, id);
        if (r.replacedWith != null) { ok++; expect(r.replacedWith).not.toBe(id); if (r.undo) svc.undoTrackDay(r.undo); } else if (/Safety/.test(r.message ?? '')) safety++;
        void undo;
      }
      console.log(`swap ${k}: ${ok}/${ids.length} swapped, ${safety} safety checks`);
      expect(ok + safety, k).toBeGreaterThan(ids.length / 2);
    }
  });
});

describe('meal swaps and removals keep the floor', () => {
  it('a swap prefers a calorie-similar meal; removal tops back up to the floor', async () => {
    const { svc } = await makeService(WED);
    svc.applySetup({ ...base, 'q.cal_floor': 1500, 'q.cal_target': 1500 }, { itemIds: ownAll(svc) });
    const T = kinds(svc); const es = svc.listEntries(T.nutrition.id);
    const meal = svc.getPlan(T.nutrition.id, WED).entryIds.map((id: number) => es.find((e: any) => e.id === id)!).find((e: any) => e.data.slot === 'dinner')!;
    const r = svc.replaceInPlan(T.nutrition.id, WED, meal.id);
    if (r.replacedWith != null) {
      const alt = es.find((e: any) => e.id === r.replacedWith)!;
      const pool = es.filter((e: any) => e.data.slot === 'dinner' && e.id !== meal.id && e.data.kcal != null);
      const best = Math.min(...pool.map((e: any) => Math.abs(e.data.kcal - meal.data.kcal)));
      expect(Math.abs(alt.data.kcal - meal.data.kcal)).toBeLessThanOrEqual(best + 50);
    }
    expect(svc.plannedKcal(T.nutrition.id, WED)).toBeGreaterThanOrEqual(1500);
    for (const id of svc.getPlan(T.nutrition.id, WED).entryIds.slice(0, 2)) svc.removeFromPlan(T.nutrition.id, WED, id);
    expect(svc.plannedKcal(T.nutrition.id, WED)).toBeGreaterThanOrEqual(1500);
  });
});

describe('time parsing falls back instead of throwing', () => {
  it('blank, numeric and junk times', async () => {
    expect(parseTime('', 420)).toBe(420); expect(parseTime(undefined, 420)).toBe(420); expect(parseTime('abc', 420)).toBe(420);
    expect(parseTime(540, 0)).toBe(540); expect(parseTime('9', 0)).toBe(540); expect(parseTime('0930', 0)).toBe(570); expect(parseTime('25:00', 7)).toBe(7);
    expect(sanitizeSchedule({ wake: '', sleep: 'x' } as any)).toMatchObject({ wake: '07:00', sleep: '23:00' });
    expect(blocksForDate([{ id: 'b', label: 'x', days: [3], start: '', end: 600 as any }], WED)).toEqual([]);
    const { svc } = await makeService(WED);
    svc.applySetup(base, { itemIds: ownAll(svc) });
    // N6: a blank block time is refused at save; a blank block saved by an older version is still ignored safely.
    expect(() => svc.updateScheduleSettings({ wake: '' as any, blocks: [{ id: 'b', label: 'x', days: [3], start: 540 as any, end: '' }] as any })).toThrow(/start and an end/);
    svc.updateScheduleSettings({ wake: '' as any });
    svc.setSetting('schedule', { ...svc.getScheduleSettings(), blocks: [{ id: 'b', label: 'x', days: [3], start: 540, end: '' }] });
    expect(() => svc.getDay(WED)).not.toThrow();
    expect(svc.getDay(WED).timeline.wake).toBe(420);
  });
});

describe('overnight blocked times split at midnight', () => {
  it('22:00–06:00 on Wed blocks Wed night and Thu early morning', () => {
    const b = [{ id: 'n', label: 'Night shift', days: [3], start: '22:00', end: '06:00', type: 'hard' }] as any;
    expect(blocksForDate(b, WED)).toEqual([{ start: 1320, end: 1440 + 360, label: 'Night shift', soft: false }]);
    expect(blocksForDate(b, addDays(WED, 1))).toEqual([{ start: 0, end: 360, label: 'Night shift', soft: false }]);
    expect(blocksForDate(b, addDays(WED, 2))).toEqual([]);
  });
});

describe('moving the sexual session moves its warm-up and respects blocks', () => {
  it('pair moves together, outside blocked times', async () => {
    const { svc } = await makeService('2026-03-02');
    svc.applySetup({ ...base, 'q.time_per_day': 0 }, { itemIds: ownAll(svc) });
    svc.updateScheduleSettings({ blocks: [{ id: 'w', label: 'Work', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00', type: 'standard' }] as any });
    let d = '2026-03-02', warm: any = null;
    for (let i = 0; i < 7 && !warm; i++) { d = addDays('2026-03-02', i); warm = (svc.getDay(d).timeline.units as any[]).find((u) => u.anchor && u.start != null); }
    expect(warm).toBeTruthy();
    const sessKey = warm.anchor;
    svc.moveUnit(d, sessKey, toMin('12:00')); // inside work → nearest free time outside it
    const tl = svc.getDay(d).timeline; const s = (tl.units as any[]).find((u) => u.key === sessKey)!; const w = (tl.units as any[]).find((u) => u.key === warm.key)!;
    for (const b of tl.blocks) { expect(ov(s.start, s.start + s.durationMin, b.start, b.end)).toBe(false); expect(ov(w.start, w.start + w.durationMin, b.start, b.end)).toBe(false); }
    expect(w.start + w.durationMin).toBeLessThanOrEqual(s.start - 15);
    expect(s.manual && w.manual).toBe(true);
    svc.moveUnit(d, sessKey, toMin('20:30'));
    const tl2 = svc.getDay(d).timeline; const s2 = (tl2.units as any[]).find((u) => u.key === sessKey)!; const w2 = (tl2.units as any[]).find((u) => u.key === warm.key)!;
    expect(w2.start + w2.durationMin).toBeLessThanOrEqual(s2.start - 15);
    expect(s2.start - (w2.start + w2.durationMin)).toBeLessThanOrEqual(60); // pass 5: warm-up stays within 60 min of its session (the evening here is full, so 21:30 is the only free pair slot)
  });
});

describe('setup validation', () => {
  it('missing body fields give errors, not NaN or a silent floor target', async () => {
    expect(bodyInputErrors({ weightKg: '', heightCm: 175, age: 30, sex: 'male', activity: 1.375 })).toContain('Enter your weight (kg).');
    expect(() => setupTarget({ weightKg: NaN, heightCm: 175, age: 30, sex: 'male', activity: 1.375, deficit: 500 }, 1500)).toThrow(/weight/);
    const { svc } = await makeService(WED);
    expect(() => svc.completeSetup({ method: 'calculated', heightCm: 175, age: 30, sex: 'male', activity: 1.375, floor: 1500 } as any)).toThrow(/weight/);
    const r = svc.applySetup({ ...base, targetMethod: 'estimate', estimate: { heightCm: 175, weightKg: '', age: 30, sex: 'male', activity: 1.375, deficit: 500 } } as any, { itemIds: ownAll(svc) });
    expect(r.ok).toBe(false); expect(r.errors!.join(' ')).toMatch(/weight/);
  });
  it('goal weight has a minimum of BMI 18.5 for the height (setup, settings/profile, service)', async () => {
    expect(minGoalWeight(175)).toBe(56.7);
    const { svc } = await makeService(WED);
    const bad = svc.applySetup(base, { itemIds: ownAll(svc), body: { heightCm: 175, weightKg: 70, goalWeight: 50 } });
    expect(bad.ok).toBe(false); expect(bad.errors!.join(' ')).toMatch(/at least 56.7 kg/);
    expect(svc.applySetup(base, { itemIds: ownAll(svc), body: { heightCm: 175, weightKg: 70, goalWeight: 60 } }).ok).toBe(true);
    expect(() => svc.saveProfile({ goalWeight: 55 })).toThrow(/56.7/);
    expect(svc.saveProfile({ goalWeight: 57 }).goalWeight).toBe(57);
  });
});

describe('goal direction', () => {
  it('a "decrease to" goal is not reached straight away', async () => {
    const { svc } = await makeService(WED);
    const id = svc.addGoal({ title: 'Waist', progressType: 'number', unit: 'cm', target: 70, direction: 'down', milestones: [{ label: '75', value: 75 }] });
    let g = svc.goalsOverview().find((x: any) => x.id === id)!;
    expect(g.milestones.every((m: any) => !m.reached)).toBe(true);
    svc.addGoalValue(id, WED, 80);
    g = svc.goalsOverview().find((x: any) => x.id === id)!;
    expect(g.milestones.every((m: any) => !m.reached)).toBe(true);
    svc.addGoalValue(id, WED, 74);
    g = svc.goalsOverview().find((x: any) => x.id === id)!;
    expect(g.milestones.find((m: any) => m.label === '75')!.reached).toBe(true);
    expect(g.milestones.find((m: any) => m.label.startsWith('Down to'))!.reached).toBe(false);
  });
});

describe('eating disorder answer', () => {
  it('turns off reductions and the balancer cut (it may still raise)', async () => {
    const { svc } = await makeService(WED);
    svc.applySetup({ ...base, 'q.eating_disorder': true }, { itemIds: ownAll(svc) });
    const s = svc.getNutritionSettings();
    expect(s.reductionStep).toBe(0); expect(s.balancerNoCut).toBe(true);
    const over = Array.from({ length: 7 }, (_, i) => ({ date: addDays(WED, -7 + i), intake: 2400, target: 1900 }));
    expect(computeBalancedTarget(1900, over, s, WED).adjusted).toBe(1900);
    const under = over.map((d) => ({ ...d, intake: 1600 }));
    expect(computeBalancedTarget(1900, under, s, WED).adjusted).toBeGreaterThan(1900);
    expect(computeBalancedTarget(1900, over, { ...DEFAULT_NUTRITION, balancerNoCut: false }, WED).adjusted).toBeLessThan(1900);
  });
});

describe('private library is not bundled', () => {
  it('no generated library module; service starts with an empty library by default', async () => {
    expect(fs.existsSync('src/core/content/userLibrary.generated.ts')).toBe(false);
    const src = fs.readFileSync('src/core/service.ts', 'utf8');
    expect(src).not.toMatch(/userLibrary\.generated/);
    const { svc } = await makeService(WED, '');
    expect(svc.userLibraryStatus().entries).toBe(0);
  });
});
