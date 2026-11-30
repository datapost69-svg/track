import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';
import { mealAllowed } from '../src/core/questionnaire';
import { clampFloor } from '../src/core/nutrition';
import { addDays } from '../src/core/dates';
import { weightUnitFactor } from '../src/core/body';
import { MAX_SERVINGS } from '../src/core/generators';

const base = { 'q.time_per_day': 0, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare', 'haircare', 'voice', 'style'], 'q.cal_floor': 1500, 'q.cal_target': 1900, 'q.skin_type': 'normal', 'q.hair_type': 'wavy', 'q.scalp': 'normal', 'q.length_goal': 'shoulder', 'q.style_direction': ['classic_femboy'] };
const D = '2026-03-04';
async function fresh(extra: Record<string, any> = {}) { const { svc, setDate } = await makeService(D); svc.applySetup({ ...base, ...extra }, { itemIds: svc.listItems().map((i: any) => i.id) }); return { svc, setDate }; }

describe('N1: swaps and floor top-ups respect diet and allergies', () => {
  it('vegan + peanut allergy: 30 swaps and 2 removals give 0 disallowed meals and the floor holds', async () => {
    const { svc } = await fresh({ 'q.diet': 'vegan', 'q.allergies': 'peanut' });
    const tr = svc.listTracks().find((t: any) => t.kind === 'nutrition')!;
    const byId = new Map(svc.listEntries(tr.id).map((e: any) => [e.id, e]));
    const disallowed = () => svc.getPlan(tr.id, D).entryIds.map((id: number) => byId.get(id)!).filter((e: any) => e.data?.kcal != null && !mealAllowed({ name: `${e.name} ${e.description}`, diet_tags: e.data.diet_tags, ingredients: e.data.ingredients }, 'vegan', ['peanut']));
    // The library holds meals the filter must keep out.
    expect([...byId.values()].some((e: any) => e.data?.kcal != null && !mealAllowed({ name: `${e.name} ${e.description}`, diet_tags: e.data.diet_tags, ingredients: e.data.ingredients }, 'vegan', ['peanut']))).toBe(true);
    expect(disallowed()).toEqual([]);
    const meals = () => svc.getPlan(tr.id, D).entryIds.filter((id: number) => byId.get(id)?.data?.kcal != null);
    let swapped = 0;
    for (let i = 0; i < 30; i++) {
      const ms = meals(); const r = svc.replaceInPlan(tr.id, D, ms[i % ms.length]);
      if (r.replacedWith != null) swapped++;
      expect(disallowed()).toEqual([]);
    }
    expect(swapped).toBeGreaterThan(0);
    for (let i = 0; i < 2; i++) { svc.removeFromPlan(tr.id, D, meals()[0]); expect(disallowed()).toEqual([]); }
    expect(svc.plannedKcal(tr.id, D)).toBeGreaterThanOrEqual(clampFloor(1500));
  });
});

describe('N2: a failed manual move leaves the item where it was', () => {
  const units = (svc: any, d = D) => (svc.getDay(d).timeline as any).units as any[];
  const allDay = [{ id: '', label: 'Away', days: [1, 2, 3, 4, 5, 6, 7], start: '00:00', end: '23:59', type: 'hard' }];
  it('no fit: the row is unchanged and an error is returned; nothing goes to Unscheduled', async () => {
    const { svc } = await fresh();
    const u0 = units(svc).find((u) => u.start != null && !u.mealOk && !u.anchor && !units(svc).some((x) => x.anchor === u.key))!;
    expect(u0).toBeTruthy();
    expect(svc.moveUnit(D, u0.key, 600)).toEqual({ start: expect.any(Number), error: null });
    const placed = units(svc).find((u) => u.key === u0.key)!;
    svc.updateScheduleSettings({ blocks: allDay } as any);
    const r = svc.moveUnit(D, u0.key, 900);
    expect(r.error).toBeTruthy();
    const after = units(svc).find((u) => u.key === u0.key)!;
    expect(after.start).toBe(placed.start); expect(after.manual).toBe(true);
    svc.updateScheduleSettings({ blocks: [] } as any);
    expect(units(svc).find((u) => u.key === u0.key)!.start).not.toBeNull();
  });
  it('no fit for a session with a paired warm-up: neither moves', async () => {
    const { svc } = await fresh();
    const w0 = units(svc).find((u) => u.anchor && u.start != null);
    expect(w0).toBeTruthy();
    svc.moveUnit(D, w0.anchor, 1200);
    const before = units(svc); const s1 = before.find((u) => u.key === w0.anchor)!; const w1 = before.find((u) => u.key === w0.key)!;
    expect(s1.start).not.toBeNull();
    svc.updateScheduleSettings({ blocks: allDay } as any);
    const r = svc.moveUnit(D, w0.anchor, 600);
    expect(r.error).toBeTruthy();
    const after = units(svc);
    expect(after.find((u) => u.key === w0.anchor)!.start).toBe(s1.start);
    expect(after.find((u) => u.key === w0.key)!.start).toBe(w1.start);
  });
  it('items stuck by an earlier save (start null, manual 1) are re-flowed', async () => {
    const { svc } = await fresh();
    const u0 = units(svc).find((u) => u.start != null && !u.mealOk && !u.anchor)!;
    (svc as any).db.run('INSERT INTO timeline (date, unit_key, start_min, manual) VALUES (?,?,NULL,1) ON CONFLICT(date, unit_key) DO UPDATE SET start_min=NULL, manual=1', [D, u0.key]);
    const again = units(svc).find((u) => u.key === u0.key)!;
    expect(again.start).not.toBeNull(); expect(again.manual).toBe(false);
  });
});

describe('N4: custom goals have an explicit direction and sane targets', () => {
  const reached = (svc: any, id: number) => svc.goalsOverview().find((x: any) => x.id === id)!.milestones.find((m: any) => m.id === 'target')!.reached;
  it('80 → 65 kg without a direction is inferred as decrease and is not reached at 80', async () => {
    const { svc } = await makeService(D);
    svc.saveProfile({ heightCm: 175, weightKg: 80 });
    const id = svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'kg', target: 65, start: 80 });
    expect(svc.goalsOverview().find((x: any) => x.id === id)!.milestones.find((m: any) => m.id === 'target')!.label).toMatch(/^Down to 65/);
    svc.addGoalValue(id, D, 80); expect(reached(svc, id)).toBe(false);
    svc.addGoalValue(id, D, 64.5); expect(reached(svc, id)).toBe(true);
  });
  it('a weight goal with no start uses the latest weight to infer the direction', async () => {
    const { svc } = await makeService(D);
    svc.saveProfile({ heightCm: 175, weightKg: 80 });
    const id = svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'kg', target: 70 });
    svc.addGoalValue(id, D, 79); expect(reached(svc, id)).toBe(false);
  });
  it('no direction and nothing to infer from: refused, never defaulted to increase', async () => {
    const { svc } = await makeService(D);
    expect(() => svc.addGoal({ title: 'Splits', progressType: 'number', unit: 'cm', target: 0 })).toThrow(/increase or decrease/);
    expect(() => svc.addGoal({ title: 'Reps', progressType: 'number', unit: 'reps', target: 20, start: 20 })).toThrow(/increase or decrease/);
    expect(svc.goalsOverview().length).toBe(0);
    const up = svc.addGoal({ title: 'Reps', progressType: 'number', unit: 'reps', target: 20, start: 5 });
    svc.addGoalValue(up, D, 5); expect(reached(svc, up)).toBe(false);
  });
  it('a 40 kg custom goal at 175 cm is rejected (BMI 18.5), in lb too; targets are capped', async () => {
    const { svc } = await makeService(D);
    svc.saveProfile({ heightCm: 175, weightKg: 80 });
    expect(() => svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'kg', target: 40, direction: 'down' })).toThrow(/BMI 18\.5/);
    expect(() => svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'lb', target: 90, direction: 'down' })).toThrow(/BMI 18\.5/);
    expect(() => svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'kg', target: 70, direction: 'down', milestones: [{ label: 'step', value: 50 }] })).toThrow(/BMI 18\.5/);
    expect(() => svc.addGoal({ title: 'Big', progressType: 'number', unit: 'steps', target: 1e9, direction: 'up' })).toThrow(/100000/);
    expect(svc.goalsOverview().length).toBe(0);
    expect(svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'kg', target: 57, direction: 'down' })).toBeGreaterThan(0);
  });
});

describe('Scrub: hip gate from library fields, with a data migration', () => {
  it('stored entries get hipGate recomputed from body areas + intensity once', async () => {
    const { svc } = await makeService(D);
    const rows = (svc as any).db.all("SELECT id, name, data FROM library_entries WHERE content_id LIKE 'ul:%'");
    const gated = rows.filter((r: any) => JSON.parse(r.data).hipGate);
    expect(gated.map((r: any) => r.name)).toEqual(['Supported Low Lunge Hold']);
    for (const r of rows) (svc as any).db.run('UPDATE library_entries SET data=? WHERE id=?', [JSON.stringify({ ...JSON.parse(r.data), hipGate: !JSON.parse(r.data).hipGate }), r.id]);
    (svc as any).db.run("DELETE FROM flags WHERE key='userlib.hipgate.fields'");
    svc.init();
    const after = (svc as any).db.all("SELECT name, data FROM library_entries WHERE content_id LIKE 'ul:%'").filter((r: any) => JSON.parse(r.data).hipGate);
    expect(after.map((r: any) => r.name)).toEqual(['Supported Low Lunge Hold']);
  });
});

describe('N5: a warm-up moved by hand stays before its session', () => {
  const units = (svc: any, d = D) => (svc.getDay(d).timeline as any).units as any[];
  it('asking for a time after the session puts it 15-60 min before the session instead', async () => {
    const { svc } = await fresh();
    const w0 = units(svc).find((u) => u.anchor && u.start != null)!; expect(w0).toBeTruthy();
    const s0 = units(svc).find((u) => u.key === w0.anchor)!;
    for (const want of [s0.start + 90, s0.start, 0]) {
      const r = svc.moveUnit(D, w0.key, want);
      const us = units(svc); const w = us.find((u) => u.key === w0.key)!; const s = us.find((u) => u.key === w0.anchor)!;
      expect(s.start).toBe(s0.start);
      if (r.error) { expect(w.start).toBe(w0.start); continue; }
      expect(w.start + w.durationMin).toBeLessThanOrEqual(s.start - 15);
      expect(s.start - (w.start + w.durationMin)).toBeLessThanOrEqual(60);
    }
  });
  it('no room before the session: error, warm-up unchanged', async () => {
    const { svc } = await fresh();
    const w0 = units(svc).find((u) => u.anchor && u.start != null)!;
    const s0 = units(svc).find((u) => u.key === w0.anchor)!;
    svc.moveUnit(D, s0.key, s0.start); // pin the session (manual) so re-flow keeps it
    const pinned = units(svc); const w1 = pinned.find((u) => u.key === w0.key)!; const s1 = pinned.find((u) => u.key === s0.key)!;
    const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    svc.updateScheduleSettings({ blocks: [{ id: '', label: 'Busy', days: [1, 2, 3, 4, 5, 6, 7], start: hhmm(s1.start - 120), end: hhmm(s1.start), type: 'hard' }] } as any);
    const before = units(svc).find((u) => u.key === w0.key)!;
    const r = svc.moveUnit(D, w0.key, s1.start + 30);
    expect(r.error).toMatch(/before its session/);
    expect(units(svc).find((u) => u.key === w0.key)!.start).toBe(before.start);
    expect(w1).toBeTruthy();
  });
});

describe('N4 fix-up: legacy goals without a direction, BMI flags, contradiction warning', () => {
  const legacy = (svc: any, title: string, unit: string, target: number, rule = '>=') => {
    const ms = [{ id: 'target', label: `Reach ${target} ${unit}`, kind: 'measure', rule: `value ${rule} ${target}` }];
    return svc.db.run("INSERT INTO goals (template_id, title, track, progress_type, metric, unit, target, inputs, milestones, pulls, created_on, sort_order) VALUES (NULL,?,'lifestyle','number','value',?,?,'{}',?,'[]',?,1)", [title, unit, target, JSON.stringify(ms), D]);
  };
  const ov = (svc: any, id: number) => svc.goalsOverview().find((x: any) => x.id === id)!;
  const rerun = (svc: any) => { svc.db.run("DELETE FROM flags WHERE key='goals.direction.v1'"); svc.init(); };
  it('80 → 65 legacy goal (saved as ">=") is migrated to decrease and is not reached at 80', async () => {
    const { svc } = await makeService(D);
    const id = legacy(svc, 'Waist', 'cm', 65);
    svc.db.run('INSERT INTO goal_values (goal_id, date, value) VALUES (?,?,80)', [id, D]);
    expect(ov(svc, id).milestones[0].reached).toBe(true); // the old bug, before the migration
    rerun(svc);
    const g = ov(svc, id);
    expect(g.inputs.direction).toBe('down'); expect(g.milestones[0].reached).toBe(false); expect(g.milestones[0].label).toMatch(/^Down to 65/);
    svc.addGoalValue(id, D, 64); expect(ov(svc, id).milestones[0].reached).toBe(true);
  });
  it('nothing to infer from: needs a direction, no target shown, never reached until edited', async () => {
    const { svc } = await makeService(D);
    const id = legacy(svc, 'Reps', 'reps', 20);
    rerun(svc);
    let g = ov(svc, id);
    expect(g.needsEdit).toBe(true); expect(g.target).toBeNull(); expect(g.attention).toMatch(/increase or decrease/);
    svc.addGoalValue(id, D, 25); expect(ov(svc, id).milestones[0].reached).toBe(false);
    svc.updateGoalTarget(id, { direction: 'up', target: 20 });
    g = ov(svc, id); expect(g.needsEdit).toBe(false); expect(g.target).toBe(20); expect(g.milestones.find((m: any) => m.id === 'target').reached).toBe(true);
  });
  it('legacy kg goal below BMI 18.5 is flagged and hidden as a target until edited', async () => {
    const { svc } = await makeService(D);
    svc.saveProfile({ heightCm: 175, weightKg: 80 });
    const id = legacy(svc, 'Weight', 'kg', 40, '<=');
    rerun(svc);
    const g = ov(svc, id);
    expect(g.needsEdit).toBe(true); expect(g.target).toBeNull(); expect(g.attention).toMatch(/BMI 18\.5/);
    expect(() => svc.updateGoalTarget(id, { target: 45 })).toThrow(/BMI 18\.5/);
    svc.updateGoalTarget(id, { target: 65 });
    expect(ov(svc, id).target).toBe(65); expect(ov(svc, id).needsEdit).toBe(false); expect(ov(svc, id).inputs.direction).toBe('down');
  });
  it('an explicit direction that contradicts current vs target is kept but warned about', async () => {
    const { svc } = await makeService(D);
    const id = svc.addGoal({ title: 'Odd', progressType: 'number', unit: 'cm', target: 65, start: 80, direction: 'up' });
    expect(ov(svc, id).attention).toMatch(/increase.*below the current 80/);
    const ok = svc.addGoal({ title: 'Fine', progressType: 'number', unit: 'cm', target: 65, start: 80, direction: 'down' });
    expect(ov(svc, ok).attention).toBeNull();
  });
});

describe('N1 gap: below-floor warning when no allowed meal is left to add', () => {
  it('vegan + peanut, allowed meals removed until the plan is far under the 1500 floor: the plan and Today say so', async () => {
    const { svc } = await fresh({ 'q.diet': 'vegan', 'q.allergies': 'peanut' });
    const tr = svc.listTracks().find((t: any) => t.kind === 'nutrition')!;
    const es = svc.listEntries(tr.id);
    const allowed = es.filter((e: any) => e.data?.kcal != null && !e.eligibleReason && mealAllowed({ name: `${e.name} ${e.description}`, diet_tags: e.data.diet_tags, ingredients: e.data.ingredients }, 'vegan', ['peanut']));
    // Keep only the smallest allowed meal available, then remove everything else from today's plan.
    const keep = allowed.sort((a: any, b: any) => a.data.kcal - b.data.kcal)[0];
    for (const e of allowed) if (e.id !== keep.id) svc.saveEntry({ ...e, active: false });
    // Today's plan after earlier removals: that one meal (single serving) plus a food habit; removing the habit re-runs the top-up.
    const habit = svc.getPlan(tr.id, D).entryIds.find((id: number) => es.find((e: any) => e.id === id)?.data?.kcal == null)!;
    expect(habit).toBeTruthy();
    (svc as any).db.run("UPDATE day_plans SET entry_ids=?, checked='[]', meta='{}' WHERE track_id=? AND date=?", [JSON.stringify([keep.id, habit]), tr.id, D]);
    svc.removeFromPlan(tr.id, D, habit);
    const p = svc.getPlan(tr.id, D);
    const planned = svc.plannedKcal(tr.id, D);
    expect(planned).toBe(keep.data.kcal); expect(planned).toBeLessThan(300);
    expect(p.meta.belowFloor).toMatchObject({ planned, floor: 1500 });
    const day = svc.getDay(D); const t = day.tracks.find((x: any) => x.track.kind === 'nutrition')!;
    expect(t.plan.meta.belowFloor.floor).toBe(1500);
    expect(t.plan.meta.belowFloor.text).toMatch(new RegExp(`${planned} kcal, below your 1500 kcal floor`));
    // Closest allowed option: one more serving of the remaining allowed meal; applying it moves the day towards the floor.
    const sug = p.meta.belowFloor.suggestion;
    expect(sug).toMatchObject({ entryId: keep.id, kind: 'serving', kcal: keep.data.kcal, total: planned + keep.data.kcal });
    expect(mealAllowed({ name: `${keep.name} ${keep.description}`, diet_tags: keep.data.diet_tags, ingredients: keep.data.ingredients }, 'vegan', ['peanut'])).toBe(true);
    const r = svc.applyFloorSuggestion(tr.id, D);
    expect(svc.plannedKcal(tr.id, D)).toBe(planned + keep.data.kcal);
    expect(r.undo).toBeTruthy();
  });
  it('the warning clears once the floor is met again', async () => {
    const { svc } = await fresh({ 'q.diet': 'vegan', 'q.allergies': 'peanut' });
    const tr = svc.listTracks().find((t: any) => t.kind === 'nutrition')!;
    const m = svc.getPlan(tr.id, D).entryIds.find((id: number) => svc.listEntries(tr.id).find((e: any) => e.id === id)?.data?.kcal != null)!;
    svc.removeFromPlan(tr.id, D, m);
    expect(svc.getPlan(tr.id, D).meta.belowFloor).toBeUndefined();
  });
});

describe('Stone counts as a weight unit', () => {
  it('a 7 st goal at 175 cm is rejected (BMI 18.5); 10 st is accepted and inferred as decrease from 80 kg', async () => {
    const { svc } = await makeService(D);
    svc.saveProfile({ heightCm: 175, weightKg: 80 });
    expect(weightUnitFactor('st')).toBeCloseTo(6.35029318); expect(weightUnitFactor('Stone')).toBeCloseTo(6.35029318); expect(weightUnitFactor('cm')).toBeNull();
    expect(() => svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'st', target: 7 })).toThrow(/BMI 18\.5.*7 st is 44\.5 kg/);
    const id = svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'st', target: 10 });
    expect(svc.goalsOverview().find((g: any) => g.id === id)!.inputs.direction).toBe('down');
  });
});

describe('moveUnit on an unknown key', () => {
  it('returns an error and writes nothing', async () => {
    const { svc } = await fresh();
    svc.getDay(D); const n = (svc as any).db.get('SELECT COUNT(*) AS n FROM timeline').n;
    expect(svc.moveUnit(D, 'x:999:nothing', 600)).toEqual({ start: null, error: expect.stringMatching(/not on this day/) });
    expect((svc as any).db.get('SELECT COUNT(*) AS n FROM timeline').n).toBe(n);
    expect((svc as any).db.get("SELECT 1 AS x FROM timeline WHERE unit_key='x:999:nothing'")).toBeFalsy();
  });
});

describe('N6: blocked times with a blank time are refused at save', () => {
  it('blank start/end, equal times and no days give a message and nothing is saved', async () => {
    const { svc } = await makeService(D);
    const before = svc.getScheduleSettings().blocks;
    expect(() => svc.updateScheduleSettings({ blocks: [{ id: '', label: 'Work', days: [1], start: '09:00', end: '' }] } as any)).toThrow(/Blocked time 1 \(Work\): enter both a start and an end time/);
    expect(() => svc.updateScheduleSettings({ blocks: [{ id: '', label: 'Gym', days: [1], start: '18:00', end: '18:00' }] } as any)).toThrow(/same time/);
    expect(() => svc.updateScheduleSettings({ blocks: [{ id: '', label: 'Nap', days: [], start: '13:00', end: '14:00' }] } as any)).toThrow(/at least one day/);
    expect(svc.getScheduleSettings().blocks).toEqual(before);
    expect(svc.updateScheduleSettings({ blocks: [{ id: '', label: 'Work', days: [1], start: '09:00', end: '17:00' }] } as any).blocks.length).toBe(1);
  });
});

describe('N7: existing eating-disorder "yes" setups get balancerNoCut', () => {
  it('a pre-pass-4 setup with the ED answer gets balancerNoCut and no reductions after the migration; a "no" is left alone', async () => {
    const { svc } = await fresh({ 'q.eating_disorder': true });
    // Simulate settings saved by an older version (no balancerNoCut, default reductions).
    const s = svc.getNutritionSettings(); const { balancerNoCut: _x, ...old } = s as any;
    svc.db.run("UPDATE settings SET value=? WHERE key='nutrition'", [JSON.stringify({ ...old, reductionStep: 50 })]);
    svc.db.run("DELETE FROM flags WHERE key='nutrition.ed.v1'");
    expect(svc.getNutritionSettings().balancerNoCut).toBeFalsy();
    svc.init();
    expect(svc.getNutritionSettings().balancerNoCut).toBe(true); expect(svc.getNutritionSettings().reductionStep).toBe(0);
    const b = await fresh({ 'q.eating_disorder': false });
    b.svc.db.run("UPDATE settings SET value=? WHERE key='nutrition'", [JSON.stringify({ ...b.svc.getNutritionSettings(), reductionStep: 50 })]);
    b.svc.db.run("DELETE FROM flags WHERE key='nutrition.ed.v1'"); b.svc.init();
    expect(b.svc.getNutritionSettings().balancerNoCut).toBeFalsy(); expect(b.svc.getNutritionSettings().reductionStep).toBe(50);
  });
});

describe('#15: lb and st weights are converted, not read as kg', () => {
  it('new entries are stored in kg; old lb rows are migrated; other units are refused for Weight', async () => {
    const { svc } = await makeService(D);
    svc.addMeasurement({ date: D, kind: 'Weight', value: 176, unit: 'lb' });
    expect(svc.latestWeight()).toBe(79.8);
    svc.addMeasurement({ date: '2026-03-05', kind: 'Weight', value: 12, unit: 'st' });
    expect(svc.latestWeight()).toBe(76.2);
    expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value: 70, unit: 'cm' })).toThrow(/kg, lb or st/);
    svc.addMeasurement({ date: '2026-03-06', kind: 'Weight', value: 75 });
    expect(svc.latestWeight()).toBe(75);
    (svc as any).db.run("INSERT INTO measurements (date, kind, value, unit, notes) VALUES ('2026-03-07','Weight',165,'lbs','')");
    (svc as any).db.run("DELETE FROM flags WHERE key='weights.kg.v1'"); svc.init();
    expect(svc.latestWeight()).toBe(74.8);
    expect((svc as any).db.get("SELECT notes FROM measurements WHERE date='2026-03-07'").notes).toBe('entered as 165 lbs');
  });
});

describe('#16: the pairing warm-up respects eligibility', () => {
  it('a pairing exercise above the fitness level (or inactive) is not added as the warm-up', async () => {
    const { svc } = await fresh();
    const fit = svc.listTracks().find((t: any) => t.kind === 'fitness')!;
    let d = D; let pairIds: number[] = [];
    for (let k = 0; k < 14 && !pairIds.length; k++) { d = addDays(D, k); pairIds = svc.getPlan(fit.id, d).meta?.pairing?.ids ?? []; }
    expect(pairIds.length).toBeGreaterThan(0);
    const [lock, off] = pairIds.map((id) => svc.listEntries(fit.id).find((e: any) => e.id === id)!);
    svc.saveEntry({ ...lock, minPhase: 4 });
    if (off) svc.saveEntry({ ...off, active: false });
    svc.regenerate(fit.id, d);
    const now: number[] = svc.getPlan(fit.id, d).meta?.pairing?.ids ?? [];
    expect(now).not.toContain(lock.id); if (off) expect(now).not.toContain(off.id);
    expect(svc.getPlan(fit.id, d).entryIds).not.toContain(lock.id);
  });
});

describe('N1: applying the below-floor suggestion never re-adds a removed meal; servings are capped', () => {
  it('a removed snack with 9 old servings is not put back; nothing exceeds MAX_SERVINGS; re-added meals start at 1 serving', async () => {
    const { svc } = await fresh({ 'q.diet': 'vegan', 'q.allergies': 'peanut' });
    const tr = svc.listTracks().find((t: any) => t.kind === 'nutrition')!;
    const es = svc.listEntries(tr.id);
    const allowed = es.filter((e: any) => e.data?.kcal != null && e.data.slot && !e.eligibleReason && mealAllowed({ name: e.name, description: e.description, diet_tags: e.data.diet_tags, allergens: e.data.allergens, ingredients: e.data.ingredients }, 'vegan', ['peanut'])).sort((a: any, b: any) => a.data.kcal - b.data.kcal);
    const [snack, keep] = allowed;
    for (const e of allowed.slice(2)) svc.saveEntry({ ...e, active: false });
    (svc as any).db.run('UPDATE day_plans SET entry_ids=?, checked=?, meta=? WHERE track_id=? AND date=?', [JSON.stringify([keep.id, snack.id]), '[]', JSON.stringify({ servings: { [snack.id]: 9 } }), tr.id, D]);
    svc.removeFromPlan(tr.id, D, snack.id);
    let p = svc.getPlan(tr.id, D);
    expect(p.entryIds).not.toContain(snack.id); expect(p.meta.servings?.[snack.id]).toBeUndefined(); expect(p.meta.removed).toContain(snack.id);
    for (let k = 0; k < 5; k++) {
      if (!p.meta.belowFloor?.suggestion) break;
      expect(p.meta.belowFloor.suggestion.entryId).not.toBe(snack.id);
      svc.applyFloorSuggestion(tr.id, D); p = svc.getPlan(tr.id, D);
      expect(p.entryIds).not.toContain(snack.id);
      for (const n of Object.values(p.meta.servings ?? {})) expect(n).toBeLessThanOrEqual(MAX_SERVINGS);
    }
    expect(Number(p.meta.servings?.[keep.id] ?? 1)).toBe(MAX_SERVINGS);
    expect(svc.plannedKcal(tr.id, D)).toBe(keep.data.kcal * MAX_SERVINGS);
    // Once at the cap, no serving suggestion is offered for it.
    expect(p.meta.belowFloor?.suggestion ?? null).toBeNull();
  });
  it('the generator never plans more than MAX_SERVINGS of one item (14 days, tiny allowed set)', async () => {
    const { svc } = await fresh({ 'q.diet': 'vegan', 'q.allergies': 'peanut' });
    const tr = svc.listTracks().find((t: any) => t.kind === 'nutrition')!;
    const allowed = svc.listEntries(tr.id).filter((e: any) => e.data?.kcal != null && e.data.slot).sort((a: any, b: any) => a.data.kcal - b.data.kcal);
    for (const e of allowed.slice(4)) svc.saveEntry({ ...e, active: false });
    for (let k = 1; k < 15; k++) { const p = svc.getPlan(tr.id, addDays(D, k)); for (const n of Object.values(p.meta.servings ?? {})) expect(n).toBeLessThanOrEqual(MAX_SERVINGS); }
  });
});

describe('N4: legacy weight goals are migrated after weights are converted to kg', () => {
  it('an old 176 → 200 lb goal (weights saved in lb by an earlier version) becomes increase', async () => {
    const { svc } = await makeService(D);
    svc.saveProfile({ heightCm: 180 });
    const db = (svc as any).db;
    db.run("DELETE FROM measurements");
    db.run("INSERT INTO measurements (date, kind, value, unit, notes) VALUES (?, 'Weight', 176, 'lb', '')", [D]);
    const ms = [{ id: 'target', label: 'Reach 200 lb', kind: 'measure', rule: 'value >= 200' }];
    const id = db.run("INSERT INTO goals (template_id, title, track, progress_type, metric, unit, target, inputs, milestones, pulls, created_on, sort_order) VALUES (NULL,'Weight','lifestyle','number','value','lb',200,'{}',?,'[]',?,1)", [JSON.stringify(ms), D]);
    db.run("DELETE FROM flags WHERE key IN ('goals.direction.v1', 'weights.kg.v1')");
    svc.init();
    const g = svc.goalsOverview().find((x: any) => x.id === id)!;
    expect(g.inputs.direction).toBe('up');
    expect(db.get("SELECT value, unit FROM measurements WHERE kind='Weight'")).toEqual({ value: 79.8, unit: 'kg' });
  });
});

describe('N4: weight unit spellings and readable errors', () => {
  it('normalises spellings; parses stones and pounds; unknown units are refused with a message', async () => {
    const { normalizeWeightUnit, parseWeightKg } = await import('../src/core/body');
    for (const [u, n] of [['KG', 'kg'], ['kgs', 'kg'], ['lbs.', 'lb'], ['Pounds', 'lb'], ['st.', 'st'], ['Stone', 'st'], ['st lb', 'st_lb'], ['st & lb', 'st_lb'], ['stone and pounds', 'st_lb'], ['', null], ['furlong', null]] as const) expect(normalizeWeightUnit(u)).toBe(n);
    expect(parseWeightKg('10 st 4 lb', 'kg')).toMatchObject({ kg: 65.3, entered: '10 st 4 lb' });
    expect(parseWeightKg('10 4', 'st lb')).toMatchObject({ kg: 65.3, entered: '10 st 4 lb' });
    expect(parseWeightKg('160 lbs', '')).toMatchObject({ kg: 72.6, entered: '160 lb' });
    expect(parseWeightKg('72,5', '')).toMatchObject({ kg: 72.5, entered: '72.5 kg' });
    expect(parseWeightKg('10 st 15 lb', '')).toHaveProperty('error');
    expect((parseWeightKg('70', 'furlong') as any).error).toMatch(/Unknown weight unit "furlong"/);
    expect((parseWeightKg('ten', 'kg') as any).error).toMatch(/Enter a weight like/);
  });
  it("logging '10 st 4 lb' saves 65.3 kg; bad input gives a readable error, never a database error", async () => {
    const { svc } = await makeService(D);
    (svc as any).db.run('DELETE FROM measurements');
    svc.addMeasurement({ date: D, kind: 'Weight', value: '10 st 4 lb', unit: 'kg' });
    expect((svc as any).db.get("SELECT value, unit, notes FROM measurements WHERE kind='Weight'")).toEqual({ value: 65.3, unit: 'kg', notes: 'entered as 10 st 4 lb' });
    expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value: 'abc', unit: 'kg' })).toThrow(/^Enter a weight like/);
    expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value: '70', unit: 'furlong' })).toThrow(/Unknown weight unit/);
    expect(() => svc.addMeasurement({ date: D, kind: 'Waist', value: '10 st', unit: 'cm' })).toThrow(/^Enter the value as a number\.$/);
    expect(() => svc.addMeasurement({ date: D, kind: 'Waist', value: NaN as any, unit: 'cm' })).toThrow(/^Enter the value as a number\.$/);
  });
  it('weight goals: spelling normalised; unknown or compound units refused with a message', async () => {
    const { svc } = await makeService(D);
    svc.saveProfile({ heightCm: 175, weightKg: 80 });
    const id = svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'Lbs.', target: 160 });
    const g = svc.goalsOverview().find((x: any) => x.id === id)!;
    expect(g.unit).toBe('lb'); expect(g.inputs.direction).toBe('down');
    expect(() => svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'furlong', target: 10, direction: 'down' })).toThrow(/Weight goals need a unit of kg, lb or st \("furlong" isn't one\)/);
    expect(() => svc.addGoal({ title: 'Goal weight', progressType: 'number', unit: '', target: 70, direction: 'down' })).toThrow(/Weight goals need a unit/);
    expect(() => svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'st lb', target: 10, direction: 'down' })).toThrow(/one unit: kg, lb or st/);
    expect(svc.addGoal({ title: 'Push-ups', progressType: 'number', unit: 'reps', target: 20, direction: 'up' })).toBeGreaterThan(0);
  });
});
