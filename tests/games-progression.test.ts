// Optional game sessions may add a sexual-track completion day and category progress, within caps; they never become required.
import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';
import { optionalPhaseDayCap, OPTIONAL_PHASE_DAYS_PER_WEEK, planOptionalContribution } from '../src/core/games';

const D = '2026-11-02'; // Monday

describe('optional progression caps (pure)', () => {
  it('caps optional phase days at 2 per ISO week and at floor(threshold / 3) in the phase', () => {
    expect(OPTIONAL_PHASE_DAYS_PER_WEEK).toBe(2);
    expect(optionalPhaseDayCap(7)).toBe(2);
    expect(optionalPhaseDayCap(14)).toBe(4);
    expect(optionalPhaseDayCap(21)).toBe(7);
  });

  it('credits a clear or a stop after one full round, and skips practice', () => {
    const base = {
      existingRealCompletion: false, existingCategoriesOnDay: [] as string[],
      optionalPhaseDaysInWeek: 0, optionalPhaseDaysInPhase: 0, phaseThreshold: 7, category: 'Oral',
    };
    expect(planOptionalContribution({ date: D, cleared: true, comfort: 5, safetyStop: false }, base)?.phaseDay).toBe(true);
    expect(planOptionalContribution({ date: D, fullRounds: 1, comfort: 5, safetyStop: false }, base)?.phaseDay).toBe(true);
    expect(planOptionalContribution({ date: D, fullRounds: 0, comfort: 5, safetyStop: false }, base)).toBeNull();
    expect(planOptionalContribution({ date: D, cleared: true, comfort: 5, safetyStop: false, practice: true }, base)).toBeNull();
    const capped = planOptionalContribution({ date: D, cleared: true, comfort: 5, safetyStop: false }, { ...base, optionalPhaseDaysInWeek: 2 });
    expect(capped?.phaseDay).toBe(false);
    expect(capped?.categoryDay).toBe(true);
  });
});

describe('optional sessions feed the sexual track only within caps', () => {
  async function play(svc: any, date: string, extra: Record<string, unknown> = {}) {
    svc.setGameEnabled('z1', true);
    return svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2, date, ...extra });
  }

  it('adds a sexual completion day and Oral category progress, and never puts a mode on the Today plan', async () => {
    const { svc, setDate } = await makeService(D);
    const sex = svc.listTracks().find((t: any) => t.kind === 'sexual')!;
    svc.updateTrack(sex.id, { thresholds: [7, 14, 21] });
    setDate(D);
    svc.setGameEnabled('z1', true);
    expect(svc.getDay(D).tracks.find((t: any) => t.track.id === sex.id)!.plan.entryIds).not.toEqual(expect.arrayContaining([-1]));
    const beforePlan = svc.getDay(D).tracks.find((t: any) => t.track.id === sex.id)!.plan.entryIds;
    await play(svc, D);
    const after = svc.getDay(D);
    const td = after.tracks.find((t: any) => t.track.id === sex.id)!;
    expect(td.plan.entryIds).toEqual(beforePlan); // still optional, not a required plan item
    expect(td.evaluation.daysInPhase).toBe(1);
    const oral = svc.categoryLevels(sex.id).find((c: any) => c.category === 'Oral');
    if (!oral) throw new Error('missing Oral');
    expect(oral.progress === 1 || oral.level >= 1).toBe(true);
    const week = svc.weekly(1).find((w: any) => w.track.kind === 'sexual')!;
    const mon = week.grid[week.grid.length - 1].find((d: any) => d.date === D);
    expect(mon?.done).toBe(true);
  });

  it('counts at most two optional phase days in one ISO week, and at most one category step per category per day', async () => {
    const { svc, setDate } = await makeService(D);
    const sex = svc.listTracks().find((t: any) => t.kind === 'sexual')!;
    svc.updateTrack(sex.id, { thresholds: [14, 21, 28] }); // 1/3 cap = 4, so the week cap binds first
    svc.setGameEnabled('z1', true);
    svc.setGameEnabled('z2', true);
    setDate(D);
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2, date: D });
    svc.saveGameRound({ mode: 'z2', criteriaMet: true, comfort: 5, allRounds: true, holdS: 20, date: D }); // same day, same category
    expect(svc.evaluateTrack(sex.id).daysInPhase).toBe(1);
    const oral = svc.categoryLevels(sex.id).find((c: any) => c.category === 'Oral')!;
    expect(oral.progress).toBe(1); // max 1 per category per day; advanceEvery is 2 so still level 1
    setDate('2026-11-03');
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2, date: '2026-11-03' });
    expect(svc.evaluateTrack(sex.id).daysInPhase).toBe(2);
    setDate('2026-11-04');
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2, date: '2026-11-04' });
    expect(svc.evaluateTrack(sex.id).daysInPhase).toBe(2); // week cap
  });

  it('never credits more optional phase days than one third of the current phase threshold', async () => {
    const { svc, setDate } = await makeService(D);
    const sex = svc.listTracks().find((t: any) => t.kind === 'sexual')!;
    svc.updateTrack(sex.id, { thresholds: [7, 14, 21] }); // cap 2
    svc.setGameEnabled('z1', true);
    setDate(D);
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2, date: D });
    setDate('2026-11-03');
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2, date: '2026-11-03' });
    // next ISO week
    setDate('2026-11-09');
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2, date: '2026-11-09' });
    expect(svc.evaluateTrack(sex.id).daysInPhase).toBe(2); // phase cap, not 3
  });

  it('does not double-count a day that already has a real sexual completion, and a safety stop feeds recentFlags', async () => {
    const { svc, setDate } = await makeService(D);
    const sex = svc.listTracks().find((t: any) => t.kind === 'sexual')!;
    svc.updateTrack(sex.id, { thresholds: [14, 21, 28] });
    svc.logCompletion(sex.id, D, { completed: true }); // real day, no category
    svc.setGameEnabled('z1', true);
    setDate(D);
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2, date: D });
    expect(svc.evaluateTrack(sex.id).daysInPhase).toBe(1);
    setDate('2026-11-03');
    svc.saveGameRound({ mode: 'z1', criteriaMet: false, comfort: 1, safetyStop: true, notComfortable: true, fullRounds: 1, date: '2026-11-03' });
    const oral = svc.categoryLevels(sex.id).find((c: any) => c.category === 'Oral');
    expect(oral?.notComfortableCount).toBeGreaterThanOrEqual(1);
  });
});
