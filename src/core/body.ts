/** Setup maths, net calories, steps burn, weight projection, streaks. */
export type Sex = 'male' | 'female';
export const ACTIVITY_LEVELS: [string, number][] = [['Sedentary', 1.2], ['Light (1–3 days/week)', 1.375], ['Moderate (3–5 days/week)', 1.55], ['High (6–7 days/week)', 1.725], ['Very high', 1.9]];
/** Weight goals (profile goal weight and weight-unit goals): above 0 and at most 300 kg, checked before the BMI minimum. */
export const WEIGHT_GOAL_MAX_KG = 300;
/** Profile, setup body, and logged weights: 20 to 400 kg. The range is checked on the value before it is rounded to 0.1 kg. */
export const WEIGHT_LOG_MIN_KG = 20;
export const WEIGHT_LOG_MAX_KG = 400;
export const roundKg = (n: number) => Math.round(n * 10) / 10;

/** Mifflin–St Jeor BMR (kcal/day). */
export function bmrMifflin(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
}
/** Problems with setup body inputs (empty list = usable). Blank or non-numeric fields are reported, never turned into NaN. */
export function bodyInputErrors(p: { weightKg?: unknown; heightCm?: unknown; age?: unknown; sex?: unknown; activity?: unknown; deficit?: unknown }): string[] {
  const e: string[] = []; const num = (v: unknown) => (v === '' || v == null ? NaN : Number(v));
  const chk = (v: unknown, name: string, lo: number, hi: number) => { const n = num(v); if (!Number.isFinite(n)) e.push(`Enter your ${name}.`); else if (n < lo || n > hi) e.push(`${name[0].toUpperCase()}${name.slice(1)} must be between ${lo} and ${hi}.`); };
  chk(p.weightKg, 'weight (kg)', WEIGHT_LOG_MIN_KG, WEIGHT_LOG_MAX_KG); chk(p.heightCm, 'height (cm)', 120, 230); chk(p.age, 'age', 16, 100); chk(p.activity, 'activity level', 1.1, 2.0);
  if (p.sex !== 'male' && p.sex !== 'female') e.push('Pick the formula sex (male or female).');
  if (p.deficit != null && p.deficit !== '' && !(Number(p.deficit) >= 0 && Number(p.deficit) <= 1000)) e.push('Deficit must be between 0 and 1000 kcal.');
  return e;
}
/** Lowest goal weight the app accepts: BMI 18.5 for the given height. null without a height. */
export function minGoalWeight(heightCm: number | null | undefined): number | null {
  const h = Number(heightCm); if (!(h > 0)) return null;
  return Math.ceil(18.5 * (h / 100) ** 2 * 10) / 10;
}
/** kg per unit for a weight unit label (kg, lb, st), or null when the unit is not a weight. Combined "st lb" values aren't supported (enter lb or st as decimals). */
/** Canonical weight unit for common spellings ('kgs', 'lbs.', 'Stone', 'st lb', 'st & lb'…); null for blank or unknown. */
export function normalizeWeightUnit(unit: string | null | undefined): 'kg' | 'lb' | 'st' | 'st_lb' | null {
  const u = String(unit ?? '').trim().toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ');
  if (/^(kg|kgs|kilo|kilos|kilogram|kilograms|kilogramme|kilogrammes)$/.test(u)) return 'kg';
  if (/^(lb|lbs|pound|pounds|#)$/.test(u)) return 'lb';
  if (/^(st|sts|stone|stones)$/.test(u)) return 'st';
  if (/^(st|stone|stones) ?(and|&|\+|\/|,)? ?(lb|lbs|pounds?)$/.test(u) || u === 'stlb') return 'st_lb';
  return null;
}
/** kg per unit for kg, lb and st (any spelling); null for compound st+lb, blank or unknown units. */
export function weightUnitFactor(unit: string | null | undefined): number | null {
  const n = normalizeWeightUnit(unit);
  return n === 'kg' ? 1 : n === 'lb' ? 0.45359237 : n === 'st' ? 6.35029318 : null;
}
export const WEIGHT_INPUT_HELP = 'Enter a weight like 72.5 (kg), 160 lb or 10 st 4 lb.';
/**
 * A typed weight to kg: a number in `unit` (blank = kg), a number with its own unit ('160 lb', '72 kg'), or stones and
 * pounds ('10 st 4 lb', '10st 4', or '10 4' with the unit 'st lb'). Errors are readable messages.
 */
export function parseWeightKg(value: string | number | null | undefined, unit?: string | null): { kg: number; rawKg: number; entered: string } | { error: string } {
  const text = String(value ?? '').trim().toLowerCase().replace(/,/g, '.');
  if (!text) return { error: WEIGHT_INPUT_HELP };
  const pack = (kg: number, entered: string) => ({ kg: roundKg(kg), rawKg: kg, entered });
  const stlb = /^(\d+(?:\.\d+)?)\s*(?:st|stone|stones)\.?\s*(?:(\d+(?:\.\d+)?)\s*(?:lb|lbs|pounds?)?\.?)?$/.exec(text)
    ?? (normalizeWeightUnit(unit) === 'st_lb' ? /^(\d+(?:\.\d+)?)(?:\s*[-\s/]\s*(\d+(?:\.\d+)?))?$/.exec(text) : null);
  if (stlb) {
    const st = Number(stlb[1]); const lb = stlb[2] != null ? Number(stlb[2]) : 0;
    if (lb >= 14) return { error: `Pounds must be under 14 when given with stones (${lb} lb). ${WEIGHT_INPUT_HELP}` };
    return pack(st * 6.35029318 + lb * 0.45359237, `${st} st${lb ? ` ${lb} lb` : ''}`);
  }
  const own = /^(\d+(?:\.\d+)?)\s*([a-z.#]+)$/.exec(text);
  if (own) { const f = weightUnitFactor(own[2]); if (f == null) return { error: `Unknown weight unit "${own[2]}". ${WEIGHT_INPUT_HELP}` }; return pack(Number(own[1]) * f, `${own[1]} ${normalizeWeightUnit(own[2])}`); }
  if (!/^\d+(?:\.\d+)?$/.test(text)) return { error: WEIGHT_INPUT_HELP };
  const u = String(unit ?? '').trim();
  const f = u ? weightUnitFactor(u) : 1;
  if (f == null) return { error: `Unknown weight unit "${u}". Use kg, lb or st (or "st lb" for stones and pounds).` };
  return pack(Number(text) * f, `${Number(text)} ${u ? normalizeWeightUnit(u) : 'kg'}`);
}
/** Profile / setup body weight: 20–400 kg, checked before rounding to 0.1 kg (so 19.96 and 400.04 are refused). Blank is allowed. */
export function profileWeightError(weightKg: unknown): string | null {
  if (weightKg == null || weightKg === '') return null;
  const n = Number(weightKg);
  if (!Number.isFinite(n)) return 'Weight must be a number.';
  if (n < WEIGHT_LOG_MIN_KG || n > WEIGHT_LOG_MAX_KG) return `Weight must be between ${WEIGHT_LOG_MIN_KG} and ${WEIGHT_LOG_MAX_KG} kg.`;
  return null;
}
export function goalWeightError(goalWeight: unknown, heightCm: unknown): string | null {
  if (goalWeight == null || goalWeight === '') return null;
  const g = Number(goalWeight); if (!Number.isFinite(g)) return 'Goal weight must be a number.';
  if (g <= 0) return 'Goal weight must be more than 0 kg.';
  if (g > WEIGHT_GOAL_MAX_KG) return `Goal weight must be ${WEIGHT_GOAL_MAX_KG} kg or less.`;
  const min = minGoalWeight(heightCm as number);
  if (min == null) return 'Enter your height to set a goal weight.';
  return g < min ? `Goal weight must be at least ${min} kg (BMI 18.5 for your height).` : null;
}
export function setupTarget(p: { weightKg: number; heightCm: number; age: number; sex: Sex; activity: number; deficit: number }, floor: number) {
  const errs = bodyInputErrors(p); if (errs.length) throw new Error(errs.join(' '));
  const bmr = bmrMifflin(p.weightKg, p.heightCm, p.age, p.sex);
  const tdee = Math.round(bmr * p.activity);
  const raw = Math.round(tdee - p.deficit);
  return { bmr: Math.round(bmr), tdee, target: Math.max(floor, raw), clamped: raw < floor };
}

/** Net = eaten − burned. */
export function netCalories(eaten: number, burned: number) { return Math.round(eaten - burned); }
/** Rough walking burn: ~0.0005 kcal per step per kg (≈0.04 kcal/step at 80 kg). */
export function stepsToKcal(steps: number, weightKg: number | null) { return Math.round(steps * (weightKg ? 0.0005 * weightKg : 0.04)); }

const MET_RATE: Record<string, number> = { mobility: 3, posture: 3, flow: 4, circuit: 7, integrated: 6 };
/** Estimated burn for a fitness entry when the entry has no explicit value. */
export function defaultBurn(category: string, minutes: number) { return Math.round((MET_RATE[category] ?? 4) * (minutes || 0)); }

export interface WeightPoint { date: string; value: number }
const dayNum = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return Date.UTC(y, m - 1, dd) / 86400000; };
/**
 * Linear trend over the last 28 days of weights; needs >=3 points spanning >=7 days
 * and a trend moving toward the goal. Returns projected ISO date or null.
 */
export function projectGoal(points: WeightPoint[], goal: number | null, today: string): string | null {
  if (goal == null || !isFinite(goal)) return null;
  const from = dayNum(today) - 28;
  const pts = points.filter((p) => dayNum(p.date) >= from && dayNum(p.date) <= dayNum(today)).sort((a, b) => a.date.localeCompare(b.date));
  if (pts.length < 3 || dayNum(pts[pts.length - 1].date) - dayNum(pts[0].date) < 7) return null;
  const xs = pts.map((p) => dayNum(p.date)), ys = pts.map((p) => p.value);
  const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  if (sxx === 0) return null;
  const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / sxx;
  const current = my + slope * (dayNum(today) - mx);
  const diff = goal - current;
  if (Math.abs(diff) < 0.05) return today;
  if (slope === 0 || Math.sign(slope) !== Math.sign(diff)) return null;
  const days = Math.ceil(diff / slope);
  if (days > 730) return null;
  const d = new Date((dayNum(today) + days) * 86400000);
  return d.toISOString().slice(0, 10);
}

/** Current streak counts back from today (or yesterday if today not yet done). */
export function streaks(dates: Iterable<string>, today: string): { current: number; best: number } {
  const set = new Set(dates);
  const sorted = [...set].filter((d) => d <= today).sort();
  let best = 0, run = 0, prev: number | null = null;
  for (const d of sorted) { const n = dayNum(d); run = prev != null && n - prev === 1 ? run + 1 : 1; best = Math.max(best, run); prev = n; }
  let current = 0;
  let n = dayNum(today);
  const iso = (x: number) => new Date(x * 86400000).toISOString().slice(0, 10);
  if (!set.has(iso(n))) n -= 1;
  while (set.has(iso(n))) { current++; n--; }
  return { current, best };
}
