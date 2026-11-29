import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import { makeService, SAMPLE_LIBRARY } from './helpers';
import { addDays } from '../src/core/dates';
import { subCategoryOf } from '../src/core/generators';

// QA cases: Lifestyle swapped 0 of 16 and Sexual 1 of 5 before swap groups. Library text is never printed: entries are
// referred to by id, category length and level only.
const base = { 'q.time_per_day': 0, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare', 'haircare', 'body-hair', 'posture-gait', 'voice', 'style', 'decor'], 'q.cal_floor': 1500, 'q.cal_target': 1900, 'q.skin_type': 'normal', 'q.hair_type': 'wavy', 'q.scalp': 'normal', 'q.length_goal': 'shoulder', 'q.style_direction': ['classic_femboy'] };
const D = '2026-03-04';
const REAL = 'user-content/sexual-library.txt';
const hasReal = fs.existsSync(REAL);

async function swapAll(lib: string) {
  const { svc } = await makeService(D, lib); svc.applySetup(base, { itemIds: svc.listItems().map((i: any) => i.id) });
  const out: Record<string, { planned: number; swapped: number; removeOnly: number; none: number; bad: string[] }> = {};
  for (const t of svc.listTracks().filter((x: any) => ['lifestyle', 'sexual'].includes(x.kind))) {
    const p = svc.getPlan(t.id, D); const es = new Map(svc.listEntries(t.id).map((e: any) => [e.id, e]));
    const r0 = { planned: p.entryIds.length, swapped: 0, removeOnly: 0, none: 0, bad: [] as string[] };
    for (const id of p.entryIds) {
      const e: any = es.get(id); const r = svc.replaceInPlan(t.id, D, id);
      if (r.replacedWith != null) {
        r0.swapped++; const n: any = es.get(r.replacedWith);
        if (subCategoryOf(n, t.kind) !== subCategoryOf(e, t.kind)) r0.bad.push(`${id}: other group`);
        if (e.data.source === 'user-library' && (n.data.source !== 'user-library' || n.data.category !== e.data.category || n.minPhase > e.minPhase)) r0.bad.push(`${id}: library swap left its category or went up a level`);
        if (n.data.swapOnly && !svc.getProgramme().programmes.includes(n.data.programme)) r0.bad.push(`${id}: alternate from an unused programme`);
      } else if (/removed for today but not swapped/.test(r.message ?? '')) r0.removeOnly++;
      else { r0.none++; r0.bad.push(`${id}: ${e.data.source} ${e.data.source === 'user-library' ? `level ${e.minPhase}` : e.data.contentId}`); }
      if (r.undo) svc.undoTrackDay(r.undo);
    }
    out[t.kind] = r0;
  }
  return { svc, out };
}

describe('swap groups (swap-alternatives.md)', () => {
  for (const [name, get] of [['SAMPLE_LIBRARY', () => SAMPLE_LIBRARY], ['the real library', () => fs.readFileSync(REAL, 'utf8')]] as const) {
    it.skipIf(name !== 'SAMPLE_LIBRARY' && !hasReal)(`with ${name}: every Lifestyle and Sexual item swaps or is remove-only with a reason`, async () => {
      const { out } = await swapAll(get());
      expect(out.lifestyle.bad).toEqual([]); expect(out.sexual.bad).toEqual([]);
      expect(out.lifestyle.none).toBe(0); expect(out.sexual.none).toBe(0);
      expect(out.lifestyle.swapped).toBeGreaterThanOrEqual(16);
      expect(out.sexual.swapped).toBeGreaterThan(1);
      expect(out.lifestyle.swapped + out.lifestyle.removeOnly).toBe(out.lifestyle.planned);
      expect(out.sexual.swapped + out.sexual.removeOnly).toBe(out.sexual.planned);
    });
  }
  it('swap_only alternates are never scheduled on their own (14 days)', async () => {
    const { svc } = await makeService(D); svc.applySetup(base, { itemIds: svc.listItems().map((i: any) => i.id) });
    for (const t of svc.listTracks()) {
      const alt = new Set(svc.listEntries(t.id).filter((e: any) => e.data?.swapOnly).map((e: any) => e.id));
      for (let k = 0; k < 14; k++) for (const id of svc.getPlan(t.id, addDays(D, k)).entryIds) expect(alt.has(id)).toBe(false);
    }
  });
  it('remove-only tasks say why; a library entry alone in its category and level says so instead of swapping up', async () => {
    const { svc } = await makeService(D); svc.applySetup(base, { itemIds: svc.listItems().map((i: any) => i.id) });
    const life = svc.listTracks().find((t: any) => t.kind === 'lifestyle')!;
    const ns = svc.listEntries(life.id).find((e: any) => e.data?.noSwap && !/patch_test|suitability|\.spf$|heat_protect|tension_check/.test(e.data.contentId));
    expect(ns).toBeTruthy();
    const p = svc.getPlan(life.id, D);
    svc.saveEntry({ ...ns!, active: true });
    const plan = p.entryIds.includes(ns!.id) ? p.entryIds : [...p.entryIds, ns!.id];
    (svc as any).writePlan(life.id, D, plan, [], p.meta);
    const r = svc.replaceInPlan(life.id, D, ns!.id);
    expect(r.replacedWith).toBeNull(); expect(r.message).toMatch(new RegExp(`^Remove only \\(${ns!.data.noSwap}\\)`));
    // Sexual: the top-level library entry has nothing at its level in its category: it never swaps to a higher level.
    const sex = svc.listTracks().find((t: any) => t.kind === 'sexual')!;
    const lib = svc.listEntries(sex.id).filter((e: any) => e.data?.source === 'user-library');
    const top = lib.reduce((a: any, b: any) => (b.minPhase > a.minPhase ? b : a));
    (svc as any).setPhase(sex.id, Math.max(sex.phase, top.minPhase), 'test');
    const sp = svc.getPlan(sex.id, D);
    (svc as any).writePlan(sex.id, D, [...sp.entryIds.filter((x: number) => x !== top.id), top.id], [], sp.meta);
    const r2 = svc.replaceInPlan(sex.id, D, top.id);
    if (r2.replacedWith != null) { const n = lib.find((e: any) => e.id === r2.replacedWith)!; expect(n.data.category).toBe(top.data.category); expect(n.minPhase).toBeLessThanOrEqual(top.minPhase); }
    else expect(r2.message).toMatch(/^No alternative available in /);
  });
});
