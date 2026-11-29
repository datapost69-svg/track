import { describe, it, expect } from 'vitest';
import { countCompletionDays, evaluatePhase } from '../src/core/phase';
import { track, makeService } from './helpers';
import { addDays } from '../src/core/dates';

describe('phase engine (pure)', () => {
  it('counts distinct non-consecutive completion days since phase start', () => {
    const logs = [{ date: '2026-01-01', completed: true }, { date: '2026-01-03', completed: true }, { date: '2026-01-03', completed: true }, { date: '2026-01-05', completed: false }, { date: '2025-12-30', completed: true }];
    expect(countCompletionDays(logs, '2026-01-01')).toBe(2);
  });
  it('advances only when threshold met; respects confirm and hold and max', () => {
    const logs = ['01', '02', '04'].map((d) => ({ date: `2026-01-${d}`, completed: true }));
    expect(evaluatePhase(track(), logs.slice(0, 2)).action).toBe('none');
    expect(evaluatePhase(track(), logs).action).toBe('advance');
    expect(evaluatePhase(track({ confirmAdvance: true }), logs).action).toBe('await-confirm');
    expect(evaluatePhase(track({ hold: true }), logs).action).toBe('hold');
    expect(evaluatePhase(track({ phase: 4 }), logs).action).toBe('max');
  });
  it('uses per-phase threshold', () => {
    const logs = Array.from({ length: 4 }, (_, i) => ({ date: `2026-01-0${i + 1}`, completed: true }));
    expect(evaluatePhase(track({ phase: 2 }), logs).ready).toBe(false); // needs 5
    expect(evaluatePhase(track({ phase: 2, thresholds: [3, 4, 7] }), logs).ready).toBe(true);
  });
});

describe('phase engine (service)', () => {
  it('tracks are independent: logging one track never moves another', async () => {
    const { svc, setDate } = await makeService('2026-01-01');
    const [nut, fit] = svc.listTracks();
    svc.updateTrack(fit.id, { thresholds: [2, 2, 2] });
    svc.updateTrack(nut.id, { thresholds: [2, 2, 2] });
    for (let i = 0; i < 3; i++) { setDate(addDays('2026-01-01', i)); svc.logCompletion(fit.id, svc.today(), { completed: true }); }
    expect(svc.getTrack(fit.id).phase).toBe(2);
    expect(svc.getTrack(nut.id).phase).toBe(1);
  });
  it('auto-advance records a dated phase change; confirm mode waits; step back works', async () => {
    const { svc, setDate } = await makeService('2026-01-01');
    const fit = svc.listTracks().find((t) => t.kind === 'fitness')!;
    const sex = svc.listTracks().find((t) => t.kind === 'sexual')!;
    svc.updateTrack(fit.id, { thresholds: [2, 3, 3] });
    svc.updateTrack(sex.id, { thresholds: [2, 3, 3], confirmAdvance: true });
    svc.logCompletion(fit.id, '2026-01-01', { completed: true });
    svc.logCompletion(sex.id, '2026-01-01', { completed: true });
    setDate('2026-01-04');
    svc.logCompletion(fit.id, '2026-01-04', { completed: true });
    const r = svc.logCompletion(sex.id, '2026-01-04', { completed: true });
    expect(svc.getTrack(fit.id).phase).toBe(2);
    expect(svc.getTrack(sex.id).phase).toBe(1);
    expect(r.evaluation.action).toBe('await-confirm');
    const st = svc.phaseStatus().find((s) => s.track.id === fit.id)!;
    expect(st.history[0]).toMatchObject({ date: '2026-01-04', fromPhase: 1, toPhase: 2, reason: 'auto' });
    svc.advancePhase(sex.id);
    expect(svc.getTrack(sex.id).phase).toBe(2);
    svc.stepBack(sex.id);
    expect(svc.getTrack(sex.id).phase).toBe(1);
  });
  it('the triggering day does not count toward the next phase', async () => {
    const { svc } = await makeService('2026-01-01');
    const fit = svc.listTracks().find((t) => t.kind === 'fitness')!;
    svc.updateTrack(fit.id, { thresholds: [1, 1, 1] });
    svc.logCompletion(fit.id, '2026-01-01', { completed: true });
    expect(svc.getTrack(fit.id).phase).toBe(2); // not cascaded to 4
  });
  it('user-added tracks get the same engine', async () => {
    const { svc } = await makeService('2026-01-01');
    const t = svc.addTrack('Reading', 3);
    svc.saveEntry({ trackId: t.id, name: 'Read 20 pages' });
    svc.saveEntry({ trackId: t.id, name: 'Read 1 chapter' });
    const day = svc.getDay();
    const td = day.tracks.find((x) => x.track.id === t.id)!;
    expect(td.plan.entries.length).toBe(2);
    expect(t.thresholds.length).toBe(2);
  });
});
