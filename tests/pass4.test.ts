import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';
import { planWeek } from '../src/core/programme';
import { explainTarget, explainEntry, explainMilestone } from '../src/core/why';
import { addDays } from '../src/core/dates';

const base = { 'q.time_per_day': 0, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare', 'haircare', 'voice', 'style'], 'q.cal_floor': 1500, 'q.cal_target': 1900, 'q.skin_type': 'normal', 'q.hair_type': 'wavy', 'q.scalp': 'normal', 'q.length_goal': 'shoulder', 'q.style_direction': ['femboy'] };
const kinds = (svc: any) => Object.fromEntries(svc.listTracks(true).map((t: any) => [t.kind, t]));
const ownAll = (svc: any) => svc.listItems().map((i: any) => i.id);
const planned = (svc: any, trackId: number, date: string) => { const p = svc.getPlan(trackId, date); const es = svc.listEntries(trackId); return p.entryIds.map((id: number) => es.find((e: any) => e.id === id)!); };
const PHASE_WORDS = /\b(phase|level|step \d|unlocks? at)\b/i;
const weekly = (svc: any, e: any) => (svc as any).isWeekly(e);
const MON = '2026-03-02';

describe('planWeek', () => {
  it('fills at most one session per day, spreads them and avoids back-to-back repeats', () => {
    const w = planWeek([{ id: 'a', times: 2, rank: 0 }, { id: 'b', times: 1, rank: 1 }]);
    expect(w.length).toBe(7);
    expect(w.filter(Boolean).length).toBe(3);
    const days = w.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
    for (let i = 1; i < days.length; i++) expect(days[i] - days[i - 1]).toBeGreaterThan(1); // no two sessions on adjacent days when there's room
    expect(w.filter((x) => x === 'a').length).toBe(2);
  });
  it('shares days out proportionally when over-subscribed, keeps every task, rest on Sunday', () => {
    const w = planWeek([{ id: 'mob', times: 4, rank: 0 }, { id: 'flow', times: 4, rank: 1 }, { id: 'core', times: 3, rank: 2 }, { id: 'rest', times: 1, rank: 3, rest: true }]);
    expect(w[6]).toBe('rest');
    expect(w.slice(0, 6).every(Boolean)).toBe(true);
    for (const id of ['mob', 'flow', 'core']) expect(w.filter((x) => x === id).length).toBeGreaterThanOrEqual(1);
    expect(w.filter((x) => x === 'mob').length).toBeGreaterThanOrEqual(w.filter((x) => x === 'core').length);
    for (let i = 1; i < 6; i++) expect(w[i]).not.toBe(w[i - 1]);
  });
});

describe('fitness pile-up fix', () => {
  it('never plans more than one weekly fitness session a day over two weeks, and uses several days', async () => {
    const { svc } = await makeService(MON);
    svc.applySetup(base, { itemIds: ownAll(svc) });
    const T = kinds(svc);
    for (const t of [T.fitness, T.sexual, T.lifestyle]) (svc as any).setPhase(t.id, Math.min(t.maxPhase, 3), 'manual', MON);
    const sessionDays = new Set<string>();
    for (let i = 0; i < 14; i++) {
      const d = addDays(MON, i);
      const p = svc.getPlan(T.fitness.id, d);
      const pair: number[] = p.meta.pairing?.ids ?? [];
      const sessions = planned(svc, T.fitness.id, d).filter((e: any) => !pair.includes(e.id) && weekly(svc, e) && (e.data.minutes ?? 0) > 0);
      expect(sessions.length, d).toBeLessThanOrEqual(1);
      if (sessions.length) sessionDays.add(d);
    }
    expect(sessionDays.size).toBeGreaterThanOrEqual(6);
    const wp = svc.weekPlan(MON);
    expect(wp.length).toBe(7);
    expect(wp.filter((x: any) => x.fitness).length).toBeGreaterThanOrEqual(3);
  });
  it('keeps fitness + sexual + lifestyle within the daily time budget (safety items excepted)', async () => {
    for (const budget of [25, 45, 90]) {
      const { svc } = await makeService(MON);
      svc.applySetup({ ...base, 'q.time_per_day': budget }, { itemIds: ownAll(svc) });
      const T = kinds(svc);
      for (const t of [T.fitness, T.sexual, T.lifestyle]) (svc as any).setPhase(t.id, Math.min(t.maxPhase, 3), 'manual', MON);
      for (let i = 0; i < 7; i++) {
        const d = addDays(MON, i);
        let total = 0;
        for (const t of [T.fitness, T.sexual, T.lifestyle]) for (const e of planned(svc, t.id, d)) {
          const safety = /patch_test|suitability|\.spf$|heat_protect|tension_check/.test(e.data.contentId ?? '');
          if (!safety) total += e.data.minutes ?? 0;
        }
        expect(total, `${budget} min on ${d}`).toBeLessThanOrEqual(budget);
      }
    }
  });
  it('skips the session with a message when the budget is tiny', async () => {
    const { svc } = await makeService(MON);
    svc.applySetup({ ...base, 'q.time_per_day': 5 }, { itemIds: ownAll(svc) });
    const T = kinds(svc);
    (svc as any).setPhase(T.fitness.id, 3, 'manual', MON);
    const msgs = Array.from({ length: 6 }, (_, i) => svc.getPlan(T.fitness.id, addDays(MON, i)).message);
    expect(msgs.some((m: any) => /not enough daily time/.test(m ?? ''))).toBe(true);
  });
});

describe('why explanations', () => {
  it('explains the calorie target from intake, reductions, goal and floor', () => {
    const s = explainTarget({ target: 1750, floor: 1500, netAvg7: 1820, loggedDays7: 7, reduced: true, paused: false, reason: '', reductionStep: 50, sustainedDays: 7, lastReduction: '2026-03-02', goalWeight: 70 });
    expect(s).toBe('Target 1750 kcal; net average 1820 over the last 7 logged days; reduced 50 after 7 on-target days toward your 70 kg goal; floor 1500.');
    expect(explainTarget({ target: 1500, floor: 1500, netAvg7: null, loggedDays7: 0, reduced: false, paused: false, reason: '', reductionStep: 50, sustainedDays: 7, lastReduction: null, goalWeight: null })).toMatch(/at your floor/);
    expect(explainTarget({ target: 1800, floor: 1500, netAvg7: 2000, loggedDays7: 3, reduced: false, paused: true, reason: 'weight trending down', reductionStep: 50, sustainedDays: 7, lastReduction: null, goalWeight: null, adjusted: 1700 })).toMatch(/held: weight trending down.*aims for 1700 kcal/);
  });
  it('explains entries with goal links and pairing, in at most 3 sentences and without phase wording', () => {
    const s = explainEntry({ name: 'glute bridge', track: 'fitness', source: 'pairing', purpose: 'Builds glute shape. Level 2 unlocks at day 14.', goals: ['Soft physique'], pairedWith: 'Pillow Practice', schedule: '3x a week' });
    expect(s).toMatch(/Soft physique/); expect(s).toMatch(/warm-up for today's paired session/);
    expect(s).not.toMatch(PHASE_WORDS);
    expect(s.split(/(?<=\.)\s/).length).toBeLessThanOrEqual(3);
    const m = explainEntry({ name: 'Oats', track: 'nutrition', kcal: 420, slot: 'breakfast', target: 1750, protein: 25, goalWeight: 70 });
    expect(m).toMatch(/420 kcal for breakfast within today's 1750 kcal target/); expect(m).toMatch(/70 kg/);
    expect(explainMilestone('Splits', { label: 'x', detail: '', reached: false, auto: false })).toMatch(/tick it/);
  });
  it('every planned item on Today has a why when on, none when off, plus the target why', async () => {
    const { svc } = await makeService(MON);
    svc.applySetup(base, { itemIds: ownAll(svc) });
    let day = svc.getDay(MON);
    expect(day.showWhy).toBe(true);
    expect(day.whyTarget).toMatch(/^Target \d+ kcal.*floor 1500\.$/);
    const all = day.tracks.flatMap((t: any) => t.plan.entries);
    expect(all.length).toBeGreaterThan(0);
    for (const e of all) { expect(e.why, e.name).toBeTruthy(); expect(e.why, e.name).not.toMatch(PHASE_WORDS); }
    expect((day as any).sexualCollapsed).toBeUndefined();
    svc.setAppearance({ showWhy: false });
    day = svc.getDay(MON);
    expect(day.whyTarget).toBeNull();
    expect(day.tracks.flatMap((t: any) => t.plan.entries).every((e: any) => !e.why)).toBe(true);
  });
});

describe('setup estimate', () => {
  it('needs the floor, computes Mifflin-St Jeor TDEE minus the deficit, clamps to the floor', async () => {
    const { svc } = await makeService(MON);
    const est = { weightKg: 70, heightCm: 175, age: 30, sex: 'male' as const, activity: 1.375, deficit: 500 };
    expect(() => svc.estimateTarget(est, null)).toThrow(/floor/);
    const r = svc.estimateTarget(est, 1500);
    expect(r.bmr).toBe(Math.round(10 * 70 + 6.25 * 175 - 5 * 30 + 5));
    expect(r.target).toBe(Math.round(r.tdee - 500));
    expect(r.clamped).toBe(false);
    const low = svc.estimateTarget({ ...est, weightKg: 45, heightCm: 150, sex: 'female', activity: 1.2, deficit: 750 }, 1500);
    expect(low.target).toBe(1500); expect(low.clamped).toBe(true);
    const ok = svc.applySetup({ ...base, 'q.cal_target': 9999, targetMethod: 'estimate', estimate: est } as any, { itemIds: ownAll(svc) });
    expect(ok.ok).toBe(true);
    expect(svc.getNutritionSettings().calorieTarget).toBe(r.target);
  });
});

describe('sexual track as a core track', () => {
  it('library entries link to custom goals with automatic milestones and goal whys', async () => {
    const { svc } = await makeService(MON);
    svc.applySetup(base, { itemIds: ownAll(svc) });
    const T = kinds(svc);
    const lib = svc.listEntries(T.sexual.id).find((e: any) => e.data.source === 'user-library')!;
    const id = svc.addGoal({ title: 'Comfort', track: 'sexual', progressType: 'checklist', trackDays: 3, entryIds: [lib.id], entryTimes: 2 });
    const g = svc.goalsOverview().find((x: any) => x.id === id)!;
    expect(g.track).toBe('sexual');
    expect(g.milestones.map((m: any) => m.label)).toEqual(['3 completed sexual days', `${lib.name} × 2`]);
    expect(g.pulls[0].title).toBe(lib.name);
    for (const m of g.milestones) expect(m.why).toMatch(/updates from your logs/);
    // Tick the entry on two days -> the entry milestone completes.
    for (const d of [addDays(MON, -1), MON]) { const p = svc.getPlan(T.sexual.id, d); if (!p.entryIds.includes(lib.id)) svc.db.run('UPDATE day_plans SET entry_ids=? WHERE track_id=? AND date=?', [JSON.stringify([...p.entryIds, lib.id]), T.sexual.id, d]); svc.toggleCheck(T.sexual.id, d, lib.id); }
    const g2 = svc.goalsOverview().find((x: any) => x.id === id)!;
    expect(g2.milestones.find((m: any) => m.label.endsWith('× 2'))!.reached).toBe(true);
    // The linked entry's why names the goal whenever it is scheduled.
    const ex = (svc as any).whyFor(lib, 'sexual', { meta: { reasons: {} } }, MON, { links: (svc as any).goalLinks(), target: null, hair: null, fitPairing: { names: [], forEntry: null } });
    expect(ex).toMatch(/Comfort/);
  });
  it('fitness pairing shows both ways: the library entry lists its warm-up, the warm-up names its session', async () => {
    const { svc } = await makeService(MON);
    svc.applySetup(base, { itemIds: ownAll(svc) });
    const T = kinds(svc);
    const lib = svc.listEntries(T.sexual.id).find((e: any) => e.data.source === 'user-library' && e.data.pairKeys?.length)!;
    const h = svc.entryHowTo(lib.id)!;
    expect(h.extra.find((x: any) => x.label === 'Paired warm-up')?.value).toBeTruthy();
    let found = false;
    for (let i = 0; i < 7 && !found; i++) {
      const d = addDays(MON, i); const day = svc.getDay(d);
      const fit = day.tracks.find((t: any) => t.track.kind === 'fitness');
      const warm = fit?.plan.entries.find((e: any) => e.data.source === 'pairing');
      if (warm) { found = true; expect(warm.why).toMatch(/warm-up for today's paired session/); expect(warm.howTo.extra.some((x: any) => x.label === 'Warm-up for')).toBe(true); }
    }
    expect(found).toBe(true);
  });
});
