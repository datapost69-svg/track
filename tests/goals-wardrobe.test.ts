import { describe, it, expect } from 'vitest';
import { getContent } from '../src/core/content';
import { tableRows } from '../src/core/content/parse';
import { evaluateGoal, evaluateMilestone, hairEtaFromLogs, type GoalCtx } from '../src/core/goals';
import { formulaSlots, suggestOutfit, nextBuys, distinctOutfits, type Piece } from '../src/core/wardrobe';

const b = getContent();
const tpl = (id: string) => tableRows(b.tables['goals.templates']).find((g) => g.id === id)!;
const ctx = (p: Partial<GoalCtx> = {}): GoalCtx => ({ today: '2026-03-31', start: '2026-01-01', inputs: {}, pulled: [], taskDates: () => [], trackDates: () => [], values: () => [], manual: new Set(), ...p });

describe('goal milestones', () => {
  it('hair length measures with inputs', () => {
    const g = tpl('goal.hair_shoulder');
    const r = evaluateGoal(g.milestones, ctx({ inputs: { current_cm: 6, target_cm: 26 }, values: () => [{ date: '2026-03-01', value: 17 }] }));
    expect(r.milestones.map((m) => m.reached)).toEqual([true, false, true, false]);
    expect(r.next!.label).toBe('Chin length'); expect(r.total).toBe(4);
  });
  it('log, count, time and track rules', () => {
    const g = tpl('goal.posture_walk');
    const dates = Array.from({ length: 21 }, (_, i) => `2026-03-${String(i + 5).padStart(2, '0')}`);
    const r = evaluateGoal(g.milestones, ctx({ pulled: g.pulls_tasks, taskDates: (t) => (t === 'pg.l1.wall_stand' ? dates : t === 'pg.l3.mirror_review' ? ['2026-03-02'] : []) }));
    expect(r.milestones.map((m) => m.reached)).toEqual([true, true, false]);
    expect(r.milestones[2].detail).toBe('0/10');
    const w = tpl('goal.waist_appearance');
    const fit = Array.from({ length: 20 }, (_, i) => `2026-03-${String(i + 10).padStart(2, '0')}`);
    const s = evaluateGoal(w.milestones, ctx({ trackDates: () => fit, inputs: { start_waist_cm: 80, start_hip_cm: 95 }, values: (k) => [{ date: '2026-03-30', value: k === 'Waist' ? 76 : 96 }] }));
    expect(s.milestones.map((m) => m.reached)).toEqual([true, true, true]);
  });
  it('unsupported rules become a manual tick', () => {
    const m = evaluateMilestone({ id: 'm9', label: 'x', kind: 'log', rule: 'something bespoke' }, ctx());
    expect(m).toMatchObject({ reached: false, auto: false });
    expect(evaluateMilestone({ id: 'm9', label: 'x', kind: 'log', rule: 'something bespoke' }, ctx({ manual: new Set(['m9']) })).reached).toBe(true);
  });
  it('weekly minutes and hair ETA from own logs', () => {
    const g = tpl('goal.active_150');
    const r = evaluateGoal(g.milestones, ctx({ weeklyMinutes: () => [80, 160, 150, 155, 170] }));
    expect(r.milestones.map((m) => m.reached)).toEqual([true, true, true]);
    expect(hairEtaFromLogs([{ date: '2026-01-01', value: 10 }], 20, '2026-01-01').date).toBe('2026-09-01');
    const own = hairEtaFromLogs([{ date: '2026-01-01', value: 10 }, { date: '2026-02-01', value: 11 }, { date: '2026-03-03', value: 14 }], 20, '2026-03-03');
    expect(own.own).toBe(true); expect(own.rate).toBeGreaterThan(1.25);
  });
});

describe('wardrobe', () => {
  const P = (id: number, type: string, name = type): Piece => ({ id, name, type, colour: 'cream', fit: 'relaxed', occasion: '', available: true });
  it('formula slots map to inventory categories', () => {
    expect(formulaSlots('fitted crop top + pleated skirt + thigh-high socks + platforms').map((s) => s.category)).toEqual(['tops_statement', 'bottoms_shorts_skirts', 'socks_hosiery', 'shoes']);
    expect(formulaSlots('fine knit + straight trousers + longline coat').map((s) => s.category)).toEqual(['knitwear', 'bottoms_trousers', 'outerwear']);
  });
  it('suggests a deterministic outfit from available pieces only', () => {
    const pieces = [P(1, 'knitwear'), P(2, 'bottoms_trousers'), P(3, 'outerwear'), { ...P(4, 'bottoms_trousers'), available: false }];
    const a = suggestOutfit(b, pieces, ['androgynous'], '2026-01-15')!; const c = suggestOutfit(b, pieces, ['androgynous'], '2026-01-15')!;
    expect(a).toEqual(c);
    expect(a.formulaId).toBe('f3'); expect(a.complete).toBe(true);
    expect(a.pieces.map((p) => p.piece!.id).sort()).toEqual([1, 2, 3]);
  });
  it('next-buy rules in priority order; core gaps; distinct outfits', () => {
    const r = nextBuys(b, [P(1, 'tops_basic')], ['femboy'], '2026-01-15');
    expect(r.open[0].priority).toBe(1); expect(r.open.map((x) => x.priority)).toContain(7); expect(r.coreGapsFilled).toBe(false);
    const full = [1, 2, 3, 4, 5].map((i) => P(i, 'tops_basic')).concat([P(6, 'bottoms_trousers'), P(7, 'bottoms_trousers'), P(8, 'shoes'), P(9, 'shoes'), P(10, 'knitwear'), P(11, 'knitwear'), P(12, 'outerwear')]);
    expect(nextBuys(b, full, ['androgynous'], '2026-01-15').coreGapsFilled).toBe(true);
    expect(distinctOutfits(b, full, ['androgynous'])).toBeGreaterThanOrEqual(10);
  });
});
