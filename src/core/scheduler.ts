/** Time-of-day scheduler. Times are minutes from midnight. */
/**
 * days: 1=Mon … 7=Sun. type: 'standard' (default, e.g. work) lets meals sit inside it but nothing else
 * (no fitness, warm-ups or sexual sessions); 'hard' keeps everything out, meals included.
 * end <= start means the block runs past midnight into the next day.
 */
export interface BlockedTime { id: string; label: string; days: number[]; start: string; end: string; type?: 'standard' | 'hard' }
export interface SchedulePrefs {
  breakfast: string; lunch: string; snack: string; snack2: string; dinner: string;
  fitness: string; sexual: string; morning: string; midday: string; evening: string; custom: string;
}
/** mealsAnytime: meals go to an 'Anytime' list instead of a time slot (still counted and tickable). */
export interface ScheduleSettings { wake: string; sleep: string; prefs: SchedulePrefs; blocks: BlockedTime[]; mealsAnytime?: boolean }

export const DEFAULT_SCHEDULE: ScheduleSettings = {
  wake: '07:00', sleep: '23:00',
  prefs: { breakfast: '07:45', lunch: '12:30', snack: '15:30', snack2: '20:30', dinner: '18:30', fitness: '17:30', sexual: '21:30', morning: '07:15', midday: '13:15', evening: '22:15', custom: '19:30' },
  blocks: [], mealsAnytime: false,
};

/**
 * Minutes from midnight for "HH:MM" (also "H", "H:M", "HHMM" or a number of minutes).
 * Blank or unreadable input returns `fallback` instead of throwing.
 */
export function parseTime(t: unknown, fallback: number): number {
  if (typeof t === 'number') return Number.isFinite(t) && t >= 0 ? Math.round(t) % 1440 : fallback;
  if (typeof t !== 'string') return fallback;
  const v = t.trim(); if (!v) return fallback;
  let m = v.match(/^(\d{1,2})(?::(\d{1,2}))?$/) ?? v.match(/^(\d{2})(\d{2})$/);
  if (!m) return fallback;
  const h = +m[1], mi = +(m[2] ?? 0);
  return (h < 24 && mi < 60) || (h === 24 && mi === 0) ? h * 60 + mi : fallback;
}
export const toMin = (t: unknown, fallback = 0): number => parseTime(t, fallback);
/** Settings with every time readable: blank/invalid wake, sleep or preferred times fall back to the defaults. */
export function sanitizeSchedule(x: Partial<ScheduleSettings> | null | undefined): ScheduleSettings {
  const fix = (v: unknown, d: string) => (parseTime(v, -1) >= 0 ? (typeof v === 'number' ? fromMin(v) : String(v).trim()) : d);
  const prefs: any = { ...DEFAULT_SCHEDULE.prefs };
  for (const k of Object.keys(prefs)) prefs[k] = fix((x?.prefs as any)?.[k], prefs[k]);
  const blocks = (Array.isArray(x?.blocks) ? x!.blocks : []).map((b) => ({ ...b, type: b?.type === 'hard' ? 'hard' as const : 'standard' as const }));
  return { wake: fix(x?.wake, DEFAULT_SCHEDULE.wake), sleep: fix(x?.sleep, DEFAULT_SCHEDULE.sleep), prefs, blocks, mealsAnytime: !!x?.mealsAnytime };
}
export const fromMin = (m: number): string => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };

/** ISO weekday 1=Mon..7=Sun for YYYY-MM-DD. */
export function isoWeekday(date: string): number { const [y, m, d] = date.split('-').map(Number); const w = new Date(y, m - 1, d).getDay(); return w === 0 ? 7 : w; }

/** soft: a standard blocked time (meals may go inside). */
export interface Interval { start: number; end: number; label?: string; soft?: boolean }
export function blocksForDate(blocks: BlockedTime[], date: string): Interval[] {
  const wd = isoWeekday(date); const prev = wd === 1 ? 7 : wd - 1;
  const out: Interval[] = [];
  // Blocks with a blank or unreadable time are ignored rather than breaking the day.
  for (const b of Array.isArray(blocks) ? blocks : []) {
    if (!b || !Array.isArray(b.days)) continue;
    const st = parseTime(b.start, -1), en = parseTime(b.end, -1); if (st < 0 || en < 0 || st === en) continue;
    const soft = b.type !== 'hard'; const label = b.label;
    if (en > st) { if (b.days.includes(wd)) out.push({ start: st, end: en, label, soft }); continue; }
    // Overnight: split at midnight. Tonight's part (and its after-midnight tail, for late sleep times) and the tail of last night's block.
    if (b.days.includes(wd)) out.push({ start: st, end: 1440 + en, label, soft });
    if (b.days.includes(prev)) out.push({ start: 0, end: en, label, soft });
  }
  return out;
}

/** earliest/latestEnd: the unit's time window (e.g. breakfast in the morning, evening skincare in the evening). */
export interface Unit { key: string; durationMin: number; preferredMin: number; latestEnd?: number | null; earliest?: number | null; widen?: number; mealOk?: boolean }
const overlaps = (a: Interval, b: Interval) => a.start < b.end && b.start < a.end;

/**
 * Places each unit at the free start nearest its preferred time (5-min steps),
 * inside [wake, sleep] and the unit's own window, never overlapping blocked intervals,
 * fixed placements or other units. If the window is full it tries the window widened by
 * `widen` minutes each side (default 60); after that the unit gets null (unscheduled)
 * rather than landing at an unrelated time of day.
 */
export function scheduleUnits(units: Unit[], blocked: Interval[], fixed: Interval[], wake: unknown, sleep: unknown, step = 5): Map<string, number | null> {
  const w = parseTime(wake, DEFAULT_WAKE); let s = parseTime(sleep, DEFAULT_SLEEP); if (s <= w) s += 1440;
  const busy: Interval[] = [...blocked, ...fixed];
  const out = new Map<string, number | null>();
  const sorted = units.slice().sort((a, b) => a.preferredMin - b.preferredMin || a.key.localeCompare(b.key));
  for (const u of sorted) {
    const placed = findSlot(u, busy, w, s, step);
    out.set(u.key, placed);
    if (placed != null) busy.push({ start: placed, end: placed + Math.max(5, u.durationMin) });
  }
  return out;
}
export const DEFAULT_WAKE = 7 * 60, DEFAULT_SLEEP = 23 * 60;
/** Nearest free start for one unit (window first, then widened window), or null. */
export function findSlot(u: Unit, busy: Interval[], w: number, s: number, step = 5): number | null {
  const dur = Math.max(5, u.durationMin);
  const windowed = u.earliest != null || u.latestEnd != null;
  const tries = windowed ? [0, u.widen ?? 60] : [0];
  for (const extra of tries) {
    const lo = Math.max(w, (u.earliest ?? w) - extra); const hi = Math.min(s, (u.latestEnd ?? s) + extra);
    if (hi - lo < dur) continue;
    const pref = Math.min(Math.max(u.preferredMin, lo), hi - dur);
    for (let off = 0; off <= hi - lo; off += step) {
      for (const cand of off === 0 ? [pref] : [pref + off, pref - off]) {
        if (cand < lo || cand + dur > hi) continue;
        const iv = { start: cand, end: cand + dur };
        if (!busy.some((b) => overlaps(iv, b) && !(u.mealOk && b.soft))) return cand;
      }
    }
  }
  return null;
}
