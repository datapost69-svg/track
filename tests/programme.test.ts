import { describe, it, expect } from 'vitest';
import { getContent } from '../src/core/content';
import { activeTasks, appliesTo, dueTasks, isDue, weeklyDays, applyBudget, taskPriority, lockReason, resolveFrequency, allowedActives, type ProgConfig, type DueCtx } from '../src/core/programme';

const b = getContent();
const ALL = ['skincare', 'haircare', 'body-hair', 'posture-gait', 'voice', 'style', 'decor', 'fitness', 'nutrition', 'sexual-wellness'];
const cfg = (answers: any = {}, locks: any = {}): ProgConfig => ({ programmes: ALL, answers, locks: { actives: false, ipl: false, voice: false, pelvicFloor: false, ...locks } });
const ctx = (date: string, p: Partial<DueCtx> = {}): DueCtx => ({ date, lastDone: () => null, firstDone: () => null, flags: new Set(), sessionToday: () => false, bundle: b, answers: {}, ...p });

describe('programme engine', () => {
  it('level N is available at phase >= N; replaces removes the earlier task', () => {
    const fit = b.tasks.filter((t) => t.programme === 'fitness');
    const p1 = activeTasks(fit, 1, cfg()).map((t) => t.id);
    expect(p1).toContain('fit.l1.walk'); expect(p1).not.toContain('fit.l2.walk');
    const p2 = activeTasks(fit, 2, cfg()).map((t) => t.id);
    expect(p2).toContain('fit.l2.walk'); expect(p2).not.toContain('fit.l1.walk');
    expect(activeTasks(fit, 3, cfg()).map((t) => t.id)).toContain('fit.l3.cardio');
  });
  it('applies_to filters by questionnaire branches', () => {
    expect(appliesTo({ skin_type: ['oily', 'combination'] }, { skin_type: 'dry' })).toBe(false);
    expect(appliesTo({ skin_type: ['oily', 'combination'] }, { skin_type: 'oily' })).toBe(true);
    expect(appliesTo({ all: true }, {})).toBe(true);
    expect(appliesTo({ bh_method: ['shave'] }, { bh_areas: { legs: 'shave', arms: 'leave' } })).toBe(true);
    expect(appliesTo({ bh_method: ['wax'] }, { bh_areas: { legs: 'shave' } })).toBe(false);
  });
  it('locks from answers (pelvic symptoms, voice issues, skin conditions, IPL)', () => {
    const t = (id: string) => b.tasks.find((x) => x.id === id)!;
    expect(lockReason(t('sw.l1.pf_long'), cfg({}, { pelvicFloor: true }))).toMatch(/pelvic health/);
    expect(lockReason(t('voice.l1.breath'), cfg({}, { voice: true }))).toMatch(/ENT/);
    expect(lockReason(t('voice.l1.hydrate'), cfg({}, { voice: true }))).toBeNull();
    expect(lockReason(t('skin.l3.vitc'), cfg({ skin_type: 'normal' }, { actives: true }), b)).toMatch(/dermatologist/);
    expect(allowedActives({ skin_type: 'oily', skin_concerns: ['breakouts'] }, b)).toEqual(['skin.bha_aha']);
    expect(allowedActives({ skin_type: 'dry', skin_concerns: ['redness'] }, b)).toEqual(['skin.ceramide_moist']);
  });
  it('frequency rules', () => {
    const walk = b.tasks.find((t) => t.id === 'fit.l1.walk')!;
    const days = weeklyDays(walk.id, 5); expect(days.length).toBe(5);
    let due = 0; for (let d = 1; d <= 7; d++) if (isDue(walk, ctx(`2026-03-0${d + 1}`)).due) due++;
    expect(due).toBe(5);
    const measure = b.tasks.find((t) => t.id === 'fit.l1.measure')!;
    expect(isDue(measure, ctx('2026-03-10', { lastDone: () => '2026-03-01' })).due).toBe(false);
    expect(isDue(measure, ctx('2026-03-15', { lastDone: () => '2026-03-01' })).due).toBe(true);
    const once = b.tasks.find((t) => t.id === 'style.l1.inventory')!;
    expect(isDue(once, ctx('2026-03-10')).due).toBe(true);
    expect(isDue(once, ctx('2026-03-10', { lastDone: () => '2026-03-01' })).due).toBe(false);
    expect(resolveFrequency({ type: 'by_branch', table: 'haircare.wash_frequency' }, { bundle: b, answers: { hair_type: 'curly', scalp: 'oily' } })).toMatchObject({ type: 'times_per_week', times: 1 });
    expect(resolveFrequency({ type: 'per_cycle', table: 'bodyhair.methods:shave' }, { bundle: b, answers: {} }).type).toBe('every_n_days');
  });
  it('with_task / event dependencies and requires gates', () => {
    const bh = activeTasks(b.tasks.filter((t) => t.programme === 'body-hair'), 1, cfg({ bh_areas: { legs: 'shave' } }));
    const due = dueTasks(bh, ctx('2026-03-02', { answers: { bh_areas: { legs: 'shave' } } })).map((d) => d.task.id);
    expect(due).toEqual(expect.arrayContaining(['bh.l1.shave', 'bh.l1.blade_log', 'bh.l1.aftercare']));
    const care = b.tasks.find((t) => t.id === 'sw.l1.gear_care')!;
    expect(isDue(care, ctx('2026-03-02', { sessionToday: (k) => k === 'sexual' })).due).toBe(true);
    expect(isDue(care, ctx('2026-03-02')).due).toBe(false);
    const vitc = b.tasks.find((t) => t.id === 'skin.l3.vitc')!;
    expect(isDue(vitc, ctx('2026-03-02')).due).toBe(false);
    expect(isDue(vitc, ctx('2026-03-02', { flags: new Set(['patch_test_passed:skin.vitc_serum']) })).due).toBe(true);
  });
  it('time budget keeps safety and daily tasks first and overflows the rest', () => {
    const list = [{ id: 'a', minutes: 20, priority: 2 }, { id: 'b', minutes: 10, priority: 1 }, { id: 'c', minutes: 10, priority: 0 }, { id: 'd', minutes: 15, priority: 3 }];
    const r = applyBudget(list, 30);
    expect(r.kept.map((x) => x.id)).toEqual(['b', 'c']);
    expect(r.overflow.map((x) => x.id)).toEqual(['a', 'd']);
    expect(applyBudget(list, null).kept.length).toBe(4);
    // rank breaks ties inside a priority
    expect(applyBudget([{ id: 'x', minutes: 10, priority: 1, rank: 50 }, { id: 'y', minutes: 10, priority: 1, rank: 10 }], 10).kept.map((x) => x.id)).toEqual(['y']);
  });
  it('safety priority comes from the task kind, not from its caution note', () => {
    const f = { type: 'daily' } as any;
    expect(taskPriority({ id: 'skin.l3.patch_test', safety: 'x' } as any, f)).toBe(0);
    expect(taskPriority({ id: 'skin.l1.spf' } as any, f)).toBe(0);
    expect(taskPriority({ id: 'voice.l1.warmup', safety: 'Stop on strain' } as any, f)).toBe(1);
  });
});
