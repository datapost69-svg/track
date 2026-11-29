import { describe, it, expect } from 'vitest';
import { computeCategoryLevels, scaledMinutes, DEFAULT_PROGRESSION, type SessionLog } from '../src/core/progression';
import { addDays } from '../src/core/dates';
import { makeService } from './helpers';

const S = { ...DEFAULT_PROGRESSION, advanceEvery: 1, stepBackCount: 2, stepBackWindow: 3, holdSessions: 0 };
const seq = (flags: boolean[], category = 'pelvic-floor', start = '2026-01-01'): SessionLog[] =>
  flags.map((nc, i) => ({ date: addDays(start, i), category, completed: true, notComfortable: nc }));
const level = (logs: SessionLog[], s = S) => computeCategoryLevels(logs, s).get('pelvic-floor')!;

describe('comfort hold progression', () => {
  it('normal completions progress', () => {
    expect(level(seq([false, false, false])).level).toBe(4);
    expect(level(seq([false, false, false, false]), { ...S, advanceEvery: 2 }).level).toBe(3);
  });
  it('a not-comfortable tick holds (no increase)', () => {
    const st = level(seq([false, false, true]));
    expect(st.level).toBe(3);
    expect(st.held).toBe(true);
  });
  it('unticked completion after a tick resumes progression', () => {
    expect(level(seq([false, true, false])).level).toBe(3);
  });
  it('holdSessions extends the hold to following sessions', () => {
    const s = { ...S, holdSessions: 2 };
    expect(level(seq([false, true, false, false]), s).level).toBe(2);
    expect(level(seq([false, true, false, false, false]), s).level).toBe(3);
  });
  it('2 ticks within last 3 sessions steps back one level, then window resets', () => {
    const st = level(seq([false, false, false, true, false, true])); // 4 -> hold -> 5 -> tick(2 of last 3) -> 4
    expect(st.level).toBe(4);
    expect(st.steppedBack).toBe(true);
    // one more tick right after does not step back again (window cleared)
    expect(level(seq([false, false, false, true, false, true, true])).level).toBe(4);
  });
  it('ticks spread beyond the window do not step back', () => {
    expect(level(seq([true, false, false, true])).level).toBe(3); // 1 hold,2,3,hold
  });
  it('never below level 1; never above max', () => {
    expect(level(seq([true, true, true, true])).level).toBe(1);
    expect(level(seq(Array(20).fill(false)), { ...S, maxLevel: 5 }).level).toBe(5);
  });
  it('categories are independent', () => {
    const logs = [...seq([true, true], 'timer'), ...seq([false, false], 'pelvic-floor', '2026-02-01')];
    const m = computeCategoryLevels(logs, S);
    expect(m.get('timer')!.level).toBe(1);
    expect(m.get('pelvic-floor')!.level).toBe(3);
  });
  it('step-back thresholds are configurable', () => {
    expect(level(seq([false, false, true, true]), { ...S, stepBackCount: 3, stepBackWindow: 3 }).level).toBe(3);
  });
  it('duration scales by level', () => { expect(scaledMinutes(10, 3, { levelStepPct: 10 })).toBe(12); expect(scaledMinutes(10, 1)).toBe(10); });
});

describe('comfort flag via service', () => {
  it('not-comfortable still counts as completed day for the phase engine', async () => {
    const { svc } = await makeService('2026-01-01');
    const sex = svc.listTracks().find((t) => t.kind === 'sexual')!;
    svc.updateTrack(sex.id, { thresholds: [2, 2, 2] });
    svc.getPlan(sex.id, '2026-01-01'); svc.getPlan(sex.id, '2026-01-02');
    const r1 = svc.logCompletion(sex.id, '2026-01-01', { notComfortable: true });
    expect(r1.log!.completed).toBe(true);
    expect(r1.log!.category).toBeTruthy();
    svc.logCompletion(sex.id, '2026-01-02', { completed: true });
    expect(svc.getTrack(sex.id).phase).toBe(2);
  });
  it('flag defaults unticked and day view exposes held level, no rating prompt data required', async () => {
    const { svc, setDate } = await makeService('2026-01-01');
    const sex = svc.listTracks().find((t) => t.kind === 'sexual')!;
    svc.updateProgressionSettings({ advanceEvery: 1 });
    for (let i = 0; i < 4; i++) {
      const d = addDays('2026-01-01', i); setDate(d);
      svc.getPlan(sex.id, d);
      svc.logCompletion(sex.id, d, { completed: true, notComfortable: i === 3 });
    }
    expect(svc.getLog(sex.id, '2026-01-01')!.notComfortable).toBe(false);
    const levels = svc.categoryLevels(sex.id);
    expect(levels.some((c) => c.held)).toBe(true);
    setDate('2026-01-05');
    const day = svc.getDay('2026-01-05');
    const e = day.tracks.find((t) => t.track.kind === 'sexual')!.plan.entries[0] as any;
    expect(e.progression.minutes).toBeGreaterThan(0);
    expect(JSON.stringify(e.progression)).not.toMatch(/level/i);
  });
  it('progression settings are editable and sanitised', async () => {
    const { svc } = await makeService();
    const p = svc.updateProgressionSettings({ stepBackCount: 9, stepBackWindow: 4 });
    expect(p.stepBackCount).toBe(4);
  });
});
