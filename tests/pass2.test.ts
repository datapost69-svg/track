import { describe, it, expect } from 'vitest';
import { scheduleUnits, blocksForDate, toMin, fromMin, isoWeekday } from '../src/core/scheduler';
import { bmrMifflin, setupTarget, netCalories, stepsToKcal, projectGoal, streaks } from '../src/core/body';
import { addDays } from '../src/core/dates';
import { makeService } from './helpers';

describe('timeline scheduler', () => {
  const work = [{ id: 'w', label: 'Work', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' }];
  it('blocked times apply only on their weekdays', () => {
    expect(isoWeekday('2026-11-16')).toBe(1); // Monday
    expect(blocksForDate(work, '2026-11-16')).toHaveLength(1);
    expect(blocksForDate(work, '2026-11-21')).toHaveLength(0); // Saturday
  });
  it('never places a unit inside a blocked band; moves to nearest free time', () => {
    const blocked = blocksForDate(work, '2026-11-16');
    const r = scheduleUnits([{ key: 'lunch', durationMin: 30, preferredMin: toMin('12:30') }, { key: 'fit', durationMin: 40, preferredMin: toMin('10:00') }], blocked, [], '07:00', '23:00');
    for (const [k, start] of r) {
      expect(start).not.toBeNull();
      const dur = k === 'lunch' ? 30 : 40;
      expect(start! + dur <= toMin('09:00') || start! >= toMin('17:00')).toBe(true);
    }
    expect(fromMin(r.get('fit')!)).toBe('08:20'); // nearest free slot ending at 09:00
  });
  it('units do not overlap each other or fixed items, and stay within wake/sleep', () => {
    const units = Array.from({ length: 6 }, (_, i) => ({ key: `u${i}`, durationMin: 30, preferredMin: toMin('08:00') }));
    const r = scheduleUnits(units, [], [{ start: toMin('08:00'), end: toMin('08:30') }], '07:00', '23:00');
    const iv = [...r.values()].map((s) => ({ s: s!, e: s! + 30 })).concat([{ s: toMin('08:00'), e: toMin('08:30') }]).sort((a, b) => a.s - b.s);
    for (let i = 1; i < iv.length; i++) expect(iv[i].s).toBeGreaterThanOrEqual(iv[i - 1].e);
    for (const s of r.values()) { expect(s!).toBeGreaterThanOrEqual(toMin('07:00')); expect(s! + 30).toBeLessThanOrEqual(toMin('23:00')); }
  });
  it('returns null when the day is fully blocked', () => {
    const r = scheduleUnits([{ key: 'x', durationMin: 30, preferredMin: 600 }], [{ start: 0, end: 1440 }], [], '07:00', '23:00');
    expect(r.get('x')).toBeNull();
  });
  it('service timeline respects blocks, keeps manual moves, and is stable', async () => {
    const { svc } = await makeService('2026-11-16'); // Monday
    svc.completeSetup({ method: 'manual', manualTarget: 1900 });
    svc.updateScheduleSettings({ blocks: [{ id: 'w', label: 'Work', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' }] });
    const day = svc.getDay('2026-11-16');
    // Standard block (default): meals may sit inside it, nothing else may.
    for (const u of day.timeline.units) if (u.start != null && !u.mealOk) expect(u.start + u.durationMin <= 540 || u.start >= 1020).toBe(true);
    const u = day.timeline.units[0];
    svc.moveUnit('2026-11-16', u.key, toMin('20:00'));
    const movedTo = svc.getDay('2026-11-16').timeline.units.find((x: any) => x.key === u.key)!.start;
    svc.updateScheduleSettings({ wake: '06:30' });
    const again = svc.getDay('2026-11-16').timeline.units.find((x: any) => x.key === u.key)!;
    expect(again.start).toBe(movedTo); // nearest free time to 20:00 (moves now avoid other items and blocks)
    expect(Math.abs(movedTo - toMin('20:00'))).toBeLessThanOrEqual(120);
    expect(again.manual).toBe(true);
    expect(svc.getDay('2026-11-16').timeline.units.map((x: any) => [x.key, x.start])).toEqual(svc.getDay('2026-11-16').timeline.units.map((x: any) => [x.key, x.start]));
    expect(day.timeline.blocks).toEqual([{ start: 540, end: 1020, label: 'Work', soft: true }]);
  });
});

describe('net calories', () => {
  it('math', () => { expect(netCalories(1800, 250)).toBe(1550); expect(stepsToKcal(10000, 70)).toBe(350); expect(stepsToKcal(10000, null)).toBe(400); });
  it('meal tick adds, exercise tick subtracts, activity subtracts; status uses net', async () => {
    const { svc } = await makeService('2026-01-01');
    const [nut, fit] = [svc.listTracks().find((t) => t.kind === 'nutrition')!, svc.listTracks().find((t) => t.kind === 'fitness')!];
    const meal = svc.getPlan(nut.id, '2026-01-01').entryIds[0];
    const ex = svc.getPlan(fit.id, '2026-01-01').entryIds[0];
    svc.toggleCheck(nut.id, '2026-01-01', meal);
    svc.toggleCheck(fit.id, '2026-01-01', ex);
    svc.addActivity('2026-01-01', { steps: 5000, kcal: 150 });
    const d = svc.getDay('2026-01-01');
    const mealK = svc.listEntries(nut.id).find((e) => e.id === meal)!.data.kcal;
    const exE = (d.tracks.find((t) => t.track.kind === 'fitness')!.plan.entries as any[]).find((e) => e.id === ex);
    expect(d.nutrition.eaten).toBe(mealK);
    expect(d.nutrition.burned).toBe(exE.burnKcal + 150);
    expect(d.nutrition.net).toBe(mealK - exE.burnKcal - 150);
    svc.toggleCheck(fit.id, '2026-01-01', ex);
    expect(svc.getDay('2026-01-01').nutrition.burned).toBe(150);
  });
  it('balancer/reduction use net and ignore days with no food logged', async () => {
    const { svc } = await makeService('2026-01-01');
    svc.addFood('2026-01-01', { name: 'x', kcal: 2400 });
    svc.addActivity('2026-01-01', { kcal: 500 });
    svc.addActivity('2026-01-02', { kcal: 900 }); // no food: ignored
    const days = svc.intakeDays();
    expect(days).toHaveLength(1);
    expect(days[0].intake).toBe(1900);
  });
  it('completing a fitness session with nothing ticked counts every exercise burn', async () => {
    const { svc } = await makeService('2026-01-01');
    const fit = svc.listTracks().find((t) => t.kind === 'fitness')!;
    svc.getDay('2026-01-01');
    svc.logCompletion(fit.id, '2026-01-01', { completed: true });
    const d = svc.getDay('2026-01-01');
    const sum = (d.tracks.find((t) => t.track.kind === 'fitness')!.plan.entries as any[]).reduce((a, e) => a + e.burnKcal, 0);
    expect(d.nutrition.burned).toBe(sum);
  });
});

describe('setup', () => {
  it('Mifflin–St Jeor', () => {
    expect(bmrMifflin(70, 175, 30, 'male')).toBeCloseTo(1648.75);
    expect(bmrMifflin(60, 165, 25, 'female')).toBeCloseTo(1345.25);
    const r = setupTarget({ weightKg: 70, heightCm: 175, age: 30, sex: 'male', activity: 1.55, deficit: 500 }, 1500);
    expect(r.tdee).toBe(2556);
    expect(r.target).toBe(2056);
  });
  it('clamps to floor', () => {
    const r = setupTarget({ weightKg: 50, heightCm: 155, age: 40, sex: 'female', activity: 1.2, deficit: 750 }, 1500);
    expect(r.target).toBe(1500); expect(r.clamped).toBe(true);
  });
  it('service setup sets target, floor, weight, flag', async () => {
    const { svc } = await makeService('2026-01-01');
    expect(svc.isSetupDone()).toBe(false);
    const r = svc.completeSetup({ method: 'calculated', weightKg: 70, heightCm: 175, age: 30, sex: 'male', activity: 1.55, deficit: 500, goalWeight: 65, name: 'A' });
    expect(r.target).toBe(2056);
    expect(svc.getNutritionSettings().calorieTarget).toBe(2056);
    expect(svc.isSetupDone()).toBe(true);
    expect(svc.latestWeight()).toBe(70);
    expect(svc.completeSetup({ method: 'manual', manualTarget: 1000 }).target).toBe(1500);
  });
  it('goal projection needs enough trend data and the right direction', () => {
    const today = '2026-02-01';
    const pts = [0, 7, 14].map((i) => ({ date: addDays(today, -14 + i), value: 72 - i * 0.1 })); // -0.1 kg/day
    expect(projectGoal(pts, 70, today)).toBe(addDays(today, 6)); // 70.6 -> 70 in 6 days
    expect(projectGoal(pts.slice(0, 2), 70, today)).toBeNull();
    expect(projectGoal(pts, 75, today)).toBeNull();
    expect(projectGoal(pts, null, today)).toBeNull();
  });
});

describe('streaks & weekly grid', () => {
  it('current and best', () => {
    const d = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-05', '2026-01-06'];
    expect(streaks(d, '2026-01-06')).toEqual({ current: 2, best: 3 });
    expect(streaks(d, '2026-01-07')).toEqual({ current: 2, best: 3 }); // today not done yet
    expect(streaks(d, '2026-01-08')).toEqual({ current: 0, best: 3 });
    expect(streaks([], '2026-01-08')).toEqual({ current: 0, best: 0 });
  });
  it('service weekly grid is 8x7 and marks completions', async () => {
    const { svc } = await makeService('2026-01-07');
    const fit = svc.listTracks().find((t) => t.kind === 'fitness')!;
    for (const d of ['2026-01-05', '2026-01-06', '2026-01-07']) svc.logCompletion(fit.id, d, { completed: true });
    const w = svc.weekly().find((x) => x.track.id === fit.id)!;
    expect(w.grid).toHaveLength(8); expect(w.grid[7]).toHaveLength(7);
    expect(w.grid[7][0].date).toBe('2026-01-05'); // Monday
    expect(w.grid[7].slice(0, 3).every((c) => c.done)).toBe(true);
    expect(w.current).toBe(3);
  });
});

describe('reasons and undo', () => {
  it('every generated item has a reason without phase wording', async () => {
    const { svc } = await makeService('2026-01-01');
    const d = svc.getDay('2026-01-01');
    for (const t of d.tracks) for (const e of t.plan.entries as any[]) { expect(e.reason.length).toBeGreaterThan(0); expect(e.reason).not.toMatch(/phase|level/i); }
  });
  it('undo restores Remove and Change including ticked calories', async () => {
    const { svc } = await makeService('2026-01-01');
    const nut = svc.listTracks().find((t) => t.kind === 'nutrition')!;
    const p = svc.getPlan(nut.id, '2026-01-01');
    svc.toggleCheck(nut.id, '2026-01-01', p.entryIds[0]);
    const before = svc.getDay('2026-01-01').nutrition.eaten;
    const r = svc.removeFromPlan(nut.id, '2026-01-01', p.entryIds[0]);
    expect(svc.getDay('2026-01-01').nutrition.eaten).toBe(0);
    svc.undoTrackDay(r.undo);
    expect(svc.getPlan(nut.id, '2026-01-01').entryIds).toEqual(p.entryIds);
    expect(svc.getDay('2026-01-01').nutrition.eaten).toBe(before);
    const c = svc.replaceInPlan(nut.id, '2026-01-01', p.entryIds[1]);
    expect(c.replacedWith).not.toBeNull();
    svc.undoTrackDay(c.undo);
    expect(svc.getPlan(nut.id, '2026-01-01').entryIds).toEqual(p.entryIds);
  });
});

describe('metrics', () => {
  it('custom metric log + chart series', async () => {
    const { svc } = await makeService('2026-01-03');
    svc.addMetric('Water', 'L');
    const m = svc.listMetrics().find((x: any) => x.name === 'Water');
    svc.logMetric(m.id, '2026-01-02', 2);
    svc.logMetric(m.id, '2026-01-02', 2.5); // replaces same day
    svc.logMetricByName('Sleep', '2026-01-03', 7.5);
    const ins = svc.insights(7);
    expect(ins.metrics.find((x: any) => x.name === 'Water')!.values.filter((v: any) => v != null)).toEqual([2.5]);
    expect(ins.metrics.find((x: any) => x.name === 'Sleep')!.values.at(-1)).toBe(7.5);
  });
});
