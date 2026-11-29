import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';
import { addDays } from '../src/core/dates';
// Ported from QA's retest of f957e0d (zz-qa3.test.ts): all four tracks, every item owned, Wednesday 2026-03-04.
const base = { 'q.time_per_day': 0, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare', 'haircare', 'voice', 'style'], 'q.cal_floor': 1500, 'q.cal_target': 1900, 'q.skin_type': 'normal', 'q.hair_type': 'wavy', 'q.scalp': 'normal', 'q.length_goal': 'shoulder', 'q.style_direction': ['femboy'] };
const D = '2026-03-04';
async function fresh(lib?: string) { const { svc, setDate } = await makeService(D, lib); svc.applySetup(base, { itemIds: svc.listItems().map((i: any) => i.id) }); return { svc, setDate }; }
const units = (svc: any, d = D) => (svc.getDay(d).timeline as any).units as any[];
const isMeal = (u: any) => u.kind === 'nutrition' && !u.key.endsWith('habits');
const inside = (u: any, a: number, b: number) => u.start != null && u.start < b && u.start + u.durationMin > a;

describe('QA bug (a): paired warm-up stays just before its session', () => {
  it('R3 workday + Wednesday 17:00-19:00: warm-up within 60 min before the session, or both unscheduled', async () => {
    const { svc } = await fresh();
    svc.updateScheduleSettings({ blocks: [{ id: '', label: 'Work', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' }, { id: '', label: 'Class', days: [3], start: '17:00', end: '19:00' }] } as any);
    const us = units(svc);
    expect(us.filter((u) => !isMeal(u) && (inside(u, 540, 1020) || inside(u, 1020, 1140))).map((u) => u.key)).toEqual([]);
    const w = us.find((u) => u.key.includes('warmup')); const s = us.find((u) => u.key.startsWith('s:') && u.key.endsWith('session'));
    expect(w && s).toBeTruthy();
    if (w.start == null || s.start == null) { expect(w.start).toBeNull(); expect(s.start).toBeNull(); }
    else { expect(w.start + w.durationMin).toBeLessThanOrEqual(s.start); expect(s.start - (w.start + w.durationMin)).toBeLessThanOrEqual(60); }
  });
});

describe('QA bug (a): placement and manual move keep the pair tight', () => {
  it('no blocks: warm-up ends 15-60 min before the session on every day of a week', async () => {
    const { svc } = await fresh();
    for (let k = 0; k < 7; k++) {
      const d = addDays(D, k);
      const us = units(svc, d); const w = us.find((u) => u.key.includes('warmup')); const s = us.find((u) => u.key.startsWith('s:') && u.key.endsWith('session'));
      if (!w || !s || w.anchor == null) continue;
      if (w.start == null || s.start == null) { expect(w.start).toBeNull(); expect(s.start).toBeNull(); continue; }
      const gap = s.start - (w.start + w.durationMin); expect(gap).toBeGreaterThanOrEqual(15); expect(gap).toBeLessThanOrEqual(60);
    }
  });
  it('moving the session moves the warm-up with it, still within 60 min', async () => {
    const { svc } = await fresh();
    const s0 = units(svc).find((u) => u.key.startsWith('s:') && u.key.endsWith('session'));
    svc.moveUnit(D, s0.key, 1260);
    const us = units(svc); const s1 = us.find((u) => u.key === s0.key); const w1 = us.find((u) => u.key.includes('warmup'));
    if (w1?.anchor) { expect(s1.start).not.toBeNull(); const gap = s1.start - (w1.start + w1.durationMin); expect(gap).toBeGreaterThanOrEqual(15); expect(gap).toBeLessThanOrEqual(60); }
  });
});
