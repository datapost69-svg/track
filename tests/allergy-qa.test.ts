// Ported from QA's qa/allergy-repro.test.ts (synthetic, no private data), extended to every case in QA's report.
import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';
import { addDays } from '../src/core/dates';

const D = '2026-11-23';
async function plannedNames(diet: string | null, allergies: string, days = 7) {
  const { svc } = await makeService(D, '');
  svc.applySetup({ 'q.tracks_on': ['nutrition'], 'q.time_per_day': 90, ...(diet ? { 'q.diet': diet } : {}), 'q.allergies': allergies, 'q.eating_disorder': false, 'q.cal_floor': 1500, targetMethod: 'manual', 'q.cal_target': 1700 }, { itemIds: [] });
  const n = svc.listTracks().find((t: any) => t.kind === 'nutrition')!;
  const byId = new Map(svc.listEntries(n.id).map((e: any) => [e.id, e]));
  const names = new Set<string>();
  for (let k = 0; k < days; k++) {
    const d = addDays(D, k);
    for (const id of svc.getPlan(n.id, d).entryIds) { const e: any = byId.get(id); if (e?.data?.kcal != null) names.add(e.name); }
    // Swaps and removals (floor top-ups) must respect the same filter.
    const meals = svc.getPlan(n.id, d).entryIds.filter((id: number) => (byId.get(id) as any)?.data?.kcal != null);
    if (meals[0]) svc.replaceInPlan(n.id, d, meals[0]);
    if (meals[1]) svc.removeFromPlan(n.id, d, meals[1]);
    for (const id of svc.getPlan(n.id, d).entryIds) { const e: any = byId.get(id); if (e?.data?.kcal != null) names.add(e.name); }
  }
  return { names: [...names], svc, n };
}

describe('QA bug B: allergy matching uses structured allergens, not literal words', () => {
  it("QA repro: vegan + 'peanut, soy, sesame' plans no tofu, edamame or hummus", async () => {
    const { names } = await plannedNames('vegan', 'peanut, soy, sesame', 1);
    expect(names.filter((x) => /tofu|edamame|hummus/i.test(x))).toEqual([]);
  });
  const cases: [string, RegExp][] = [
    ['soy', /tofu|edamame|soy|miso|tempeh/i],
    ['sesame', /hummus|houmous|tahini|sesame/i],
    ['tree nuts', /almond|cashew|walnut|hazelnut|pecan|pistachio|trail mix|pesto/i],
    ['milk', /cheese|yog|skyr|milk|feta|cottage|quark|paneer|halloumi/i],
    ['gluten', /bread|toast|(?<!rice )pasta|bagel|wrap|couscous|noodle|oat|granola|cracker|sandwich|breakfast burrito/i], // rice pasta and a burrito bowl (no wrap) are gluten-free
    ['fish', /salmon|cod|tuna|mackerel|sardine|fish|haddock|trout/i],
    ['shellfish', /prawn|shrimp|crab|lobster|mussel|squid|scallop/i],
  ];
  for (const [allergy, bad] of cases) it(`'${allergy}': no matching meal in 7 days of plans, swaps and top-ups`, async () => {
    const { names } = await plannedNames(null, allergy);
    expect(names.length).toBeGreaterThan(3);
    expect(names.filter((x) => bad.test(x))).toEqual([]);
  });
  it('peanut and tree nuts stay distinct', async () => {
    const pn = await plannedNames(null, 'peanut', 14);
    expect(pn.names.filter((x) => /peanut/i.test(x))).toEqual([]);
    const all = pn.svc.listEntries(pn.n.id).filter((e: any) => e.data?.kcal != null);
    const ok = (allergies: string[], e: any) => !e.data.allergens.some((a: string) => allergies.includes(a));
    expect(all.filter((e: any) => /almond/i.test(e.name)).every((e: any) => ok(['peanut'], e))).toBe(true);
    expect(all.filter((e: any) => /peanut/i.test(e.name)).every((e: any) => ok(['tree_nut'], e))).toBe(true);
  });
  it('free-text extras use whole words and the ingredient map as a backstop', async () => {
    const { names } = await plannedNames(null, 'banana, berries');
    expect(names.filter((x) => /banana|berr/i.test(x))).toEqual([]);
  });
});
