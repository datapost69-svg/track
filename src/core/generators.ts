import type { LibraryEntry, MealData } from './types';
import { pickRotation } from './rotation';

export interface GenResult { entryIds: number[]; message: string | null; meta?: any; }

// ---------- Nutrition ----------
export interface Macro { kcal: number; protein: number; carbs: number; fat: number; }
export function sumMacros(list: Macro[]): Macro {
  return list.reduce((a, m) => ({ kcal: a.kcal + m.kcal, protein: a.protein + m.protein, carbs: a.carbs + m.carbs, fat: a.fat + m.fat }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });
}

const MAIN_SLOTS = ['breakfast', 'lunch', 'dinner'] as const;

/**
 * Picks breakfast/lunch/dinner + 0-2 snacks closest to `target`. Penalises
 * meals that were in the previous day's plan. Plan total is topped up with
 * snacks if needed so it never falls below `floor`.
 */
export function buildMealPlan(meals: LibraryEntry[], target: number, floor: number, previousIds: number[], rng: () => number): GenResult {
  const bySlot = (slot: string) => meals.filter((m) => (m.data as MealData).slot === slot);
  const kcal = (m: LibraryEntry) => (m.data as MealData).kcal;
  const prev = new Set(previousIds);
  const mains = MAIN_SLOTS.map(bySlot);
  const snacks = bySlot('snack');
  if (meals.length === 0) return { entryIds: [], message: 'No meals available for the current phase and items.' };
  const missing = MAIN_SLOTS.filter((_, i) => mains[i].length === 0);
  // Missing slots are skipped (treated as one empty option).
  const opts = mains.map((l) => (l.length ? l : [null]));
  const snackSets: LibraryEntry[][] = [[]];
  snacks.forEach((a, i) => { snackSets.push([a]); snacks.slice(i + 1).forEach((b) => snackSets.push([a, b])); });

  type Cand = { ids: number[]; total: number; score: number };
  const cands: Cand[] = [];
  for (const b of opts[0]) for (const l of opts[1]) for (const d of opts[2]) for (const ss of snackSets) {
    const chosen = [b, l, d, ...ss].filter(Boolean) as LibraryEntry[];
    if (!chosen.length) continue;
    const total = chosen.reduce((a, m) => a + kcal(m), 0);
    const repeats = chosen.filter((m) => prev.has(m.id)).length;
    let score = Math.abs(total - target) + repeats * 60 + ss.length * 5;
    if (total < floor) score += 10000; // floor is binding
    cands.push({ ids: chosen.map((m) => m.id), total, score });
  }
  cands.sort((a, b) => a.score - b.score);
  const best = cands[0].score;
  const pool = cands.filter((c) => c.score <= best + 40).slice(0, 25);
  const pick = pool[Math.floor(rng() * pool.length)];
  const ids = pick.ids.slice();
  let total = pick.total;
  // Top up rather than go under the floor. Every top-up is a different entry (snacks first, then any other
  // available meal), so ids stay unique: check-offs, calories and React keys are per entry id.
  const used = new Set(ids);
  const extras = [...snacks.slice().sort((a, b) => kcal(b) - kcal(a)), ...meals.filter((m) => (m.data as MealData).slot !== 'snack').sort((a, b) => kcal(b) - kcal(a))];
  const reasons: Record<number, string> = {};
  for (const s of extras) {
    if (total >= floor) break;
    if (used.has(s.id)) continue;
    used.add(s.id); ids.push(s.id); total += kcal(s); reasons[s.id] = 'added to reach the calorie floor';
  }
  // Still short: add servings to the largest snack (or meal) already planned instead of repeating its id.
  // At most MAX_SERVINGS of any one item; then the next largest.
  const servings: Record<number, number> = {};
  const bigs = [...snacks, ...meals].filter((m) => used.has(m.id) && kcal(m) > 0).sort((a, b) => kcal(b) - kcal(a));
  for (const big of bigs) {
    while (total < floor && (servings[big.id] ?? 1) < MAX_SERVINGS) { servings[big.id] = (servings[big.id] ?? 1) + 1; total += kcal(big); reasons[big.id] = 'extra serving to reach the calorie floor'; }
    if (total >= floor) break;
  }
  let message: string | null = null;
  if (missing.length) message = `No available ${missing.join('/')} entries for the current phase and items.`;
  if (total < floor) message = `Available meals total ${total} kcal, below the ${floor} kcal floor. Add meals or items.`;
  return { entryIds: ids, message, meta: { planKcal: total, reasons, ...(Object.keys(servings).length ? { servings } : {}) } };
}

// ---------- Fitness ----------
export const FITNESS_PHASE_CATEGORIES: Record<number, string[]> = {
  1: ['mobility', 'posture'],
  2: ['mobility', 'posture', 'flow'],
  3: ['flow', 'circuit'],
  4: ['integrated', 'circuit', 'flow'],
};
export function fitnessCategoriesFor(phase: number): string[] {
  return FITNESS_PHASE_CATEGORIES[Math.min(4, Math.max(1, phase))];
}
export function fitnessSessionSize(phase: number, configured: number): number {
  return configured > 0 ? configured : Math.min(7, 3 + phase);
}

/** Warm-up (mobility/posture) first, then phase-primary categories; avoids previous session's entries. */
export function buildFitnessSession(eligible: LibraryEntry[], phase: number, size: number, previousIds: number[], lastUsed: Map<number, string>, rng: () => number, sizeAdjust = 0): GenResult {
  if (!eligible.length) return { entryIds: [], message: 'No fitness entries available for the current phase and items.' };
  const n = Math.max(2, fitnessSessionSize(phase, size) + sizeAdjust);
  const cats = fitnessCategoriesFor(phase);
  const warm = eligible.filter((e) => ['mobility', 'posture'].includes(e.data.category)).map((e) => e.id);
  const ids: number[] = [];
  const reasons: Record<number, string> = {};
  if (phase >= 3 && warm.length) { const w = pickRotation(warm, 1, previousIds, lastUsed, rng).ids; ids.push(...w); w.forEach((id) => (reasons[id] = 'warm-up')); }
  const primary = eligible.filter((e) => cats.includes(e.data.category) && !ids.includes(e.id)).map((e) => e.id);
  ids.push(...pickRotation(primary, n - ids.length, previousIds, lastUsed, rng).ids);
  if (ids.length < n) {
    const rest = eligible.map((e) => e.id).filter((id) => !ids.includes(id));
    ids.push(...pickRotation(rest, n - ids.length, previousIds, lastUsed, rng).ids);
  }
  const minutes = ids.reduce((a, id) => a + (eligible.find((e) => e.id === id)?.data.minutes ?? 0), 0);
  return { entryIds: ids, message: null, meta: { minutes, reasons } };
}

// ---------- Lifestyle ----------
export function buildLifestyleChecklist(eligible: LibraryEntry[], size: number, previousIds: number[], lastUsed: Map<number, string>, rng: () => number): GenResult {
  if (!eligible.length) return { entryIds: [], message: 'No lifestyle entries available for the current phase and items.' };
  const daily = eligible.filter((e) => e.data.frequency !== 'rotate').map((e) => e.id);
  const rotating = eligible.filter((e) => e.data.frequency === 'rotate').map((e) => e.id);
  const extra = pickRotation(rotating, size > 0 ? size : 3, previousIds, lastUsed, rng).ids;
  const reasons: Record<number, string> = {};
  daily.forEach((id) => (reasons[id] = 'daily'));
  return { entryIds: [...daily, ...extra], message: null, meta: { reasons } };
}

// ---------- Sexual / custom (generic) ----------
export function buildGenericSession(eligible: LibraryEntry[], size: number, previousIds: number[], lastUsed: Map<number, string>, rng: () => number, label: string): GenResult {
  if (!eligible.length) return { entryIds: [], message: `No ${label} entries available for the current phase and items.` };
  const r = pickRotation(eligible.map((e) => e.id), Math.max(1, size), previousIds, lastUsed, rng);
  return { entryIds: r.ids, message: r.repeatedFromPrevious.length ? 'Only entries from the previous session were available.' : null };
}

// ---------- Replacement ("not currently available" -> Change) ----------
/** Sub-category tag used for same-category swaps. Meals: slot; others: category. */
/** Readable name for a sub-category ('swap.skin.cleanse' → 'skincare: cleanse'). */
/** Most servings of one meal or snack in a day plan (generator, floor top-up and the below-floor suggestion). */
export const MAX_SERVINGS = 3;
export function subCategoryLabel(cat: string): string {
  const m = /^swap\.([a-z]+)\.(.+)$/.exec(cat); if (!m) return cat;
  const area: Record<string, string> = { skin: 'skincare', hair: 'haircare', bh: 'body hair', pg: 'posture', voice: 'voice', style: 'style', decor: 'decor', mk: 'makeup', sw: 'sexual wellness' };
  return `${area[m[1]] ?? m[1]}: ${m[2].replace(/_/g, ' ')}`;
}
export function subCategoryOf(e: Pick<LibraryEntry, 'data'>, kind: string): string {
  if (kind === 'nutrition') return e.data?.slot ?? 'meal';
  if (e.data?.source === 'pairing') return 'warm-up';
  if (e.data?.swapGroup) return e.data.swapGroup;
  return e.data?.category ?? e.data?.programme ?? 'general';
}

/**
 * Replacement for one planned entry: same track (caller passes that track's eligible
 * entries — phase and item gating already applied), same sub-category, not already in
 * today's plan, not the entry itself, and not in the previous plan (no-repeat).
 * Returns null when nothing fits.
 */
export function findReplacement(
  target: LibraryEntry,
  eligible: LibraryEntry[],
  kind: string,
  planIds: number[],
  previousIds: number[],
  lastUsed: Map<number, string>,
  rng: () => number,
): number | null {
  const cat = subCategoryOf(target, kind);
  const excluded = new Set([target.id, ...planIds, ...previousIds]);
  const base = eligible.filter((e) => e.trackId === target.trackId && subCategoryOf(e, kind) === cat && e.id !== target.id && !planIds.includes(e.id));
  // Prefer entries not in the previous plan; daily tasks repeat every day, so fall back to those.
  let pool = base.filter((e) => !excluded.has(e.id));
  if (!pool.length) pool = base;
  if (!pool.length) return null;
  // Meals: the closest kcal wins (ties broken by rotation), so a swap keeps the day near its target.
  if (kind === 'nutrition' && target.data?.kcal != null) {
    const d = (e: LibraryEntry) => Math.abs((e.data?.kcal ?? Infinity) - target.data.kcal);
    const best = Math.min(...pool.map(d));
    pool = pool.filter((e) => d(e) <= best + 50);
  }
  return pickRotation(pool.map((e) => e.id), 1, [], lastUsed, rng).ids[0] ?? null;
}
