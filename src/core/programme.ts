/**
 * Programme engine: which imported content tasks are active for a track phase and the
 * questionnaire answers, and which are due on a date. Pure functions; deterministic.
 * Content level N maps 1:1 to the track's (hidden) phase N.
 */
import { tableRows, type ContentBundle, type Frequency } from './content/parse';
import { daysBetween } from './dates';

export interface ProgTask {
  id: string; programme: string; level: number; title: string; frequency: Frequency; minutes: number;
  applies_to: Record<string, any>; requires?: string[]; replaces?: string; safety?: string; items?: string[];
}
export interface Answers {
  skin_type?: string; skin_concerns?: string[]; hair_type?: string; length_goal?: string; scalp?: string;
  bh_areas?: Record<string, string>; style_direction?: string[]; decor_style?: string; fitness_limits?: string[];
  [k: string]: any;
}
export interface Locks { actives: boolean; ipl: boolean; voice: boolean; pelvicFloor: boolean }
export interface ProgConfig {
  programmes: string[]; answers: Answers; locks: Locks;
  /** Per-programme level that replaces the track phase (makeup: the look's level). `always` task ids stay regardless. */
  levels?: Record<string, { level: number; always?: string[] }>;
}

const ACTIVE_ITEMS = ['skin.vitc_serum', 'skin.retinoid_low', 'skin.bha_aha', 'skin.ceramide_moist'];
const PF_TASKS = ['sw.l1.pf_long', 'sw.l1.pf_quick', 'sw.l1.reverse', 'sw.l2.pf_positions', 'sw.l3.timer', 'sw.l4.pf_maintain'];

/** Branch values for applies_to keys. bh_method = the set of methods chosen across areas. */
export function branchValues(a: Answers): Record<string, string[]> {
  const bh = [...new Set(Object.values(a.bh_areas ?? {}).filter((m) => m && m !== 'leave'))];
  const skin = a.skin_type === 'not_sure' ? 'normal' : a.skin_type;
  return {
    skin_type: skin ? [skin] : [], hair_type: a.hair_type ? [a.hair_type] : [], length_goal: a.length_goal ? [a.length_goal] : [],
    bh_method: bh, style_direction: a.style_direction ?? [], decor_style: a.decor_style ? [a.decor_style] : [], fitness_limits: a.fitness_limits ?? [],
  };
}
export function appliesTo(at: Record<string, any> | undefined, a: Answers): boolean {
  if (!at) return true;
  const bv = branchValues(a);
  for (const [k, v] of Object.entries(at)) {
    if (k === 'all') continue;
    if (!Array.isArray(v) || v.includes('all')) continue;
    if (!(bv[k] ?? []).some((x) => v.includes(x))) return false;
  }
  return true;
}
/** Which skincare actives the answers allow (questionnaire.mapping rows for skin_concerns). */
export function allowedActives(a: Answers, b?: ContentBundle): string[] {
  const c = a.skin_concerns ?? []; const skin = a.skin_type === 'not_sure' ? 'normal' : a.skin_type;
  const out = new Set<string>();
  if (c.includes('breakouts') || c.includes('texture')) out.add(skin === 'oily' ? 'skin.bha_aha' : 'skin.retinoid_low');
  if (c.includes('dark_spots')) out.add('skin.vitc_serum');
  if (c.includes('redness') || c.includes('dryness')) { out.clear(); out.add('skin.ceramide_moist'); }
  if (!out.size && b) for (const id of tableRows(b.tables['skincare.branches']).find((r) => r.skin_type === skin)?.actives_default ?? []) out.add(id);
  return [...out];
}

/** Lock reason for a task, or null. */
export function lockReason(t: ProgTask, cfg: ProgConfig, b?: ContentBundle): string | null {
  const items = t.items ?? [];
  if (t.programme === 'skincare' && items.some((i) => ACTIVE_ITEMS.includes(i))) {
    if (cfg.locks.actives) return 'See a dermatologist before adding actives.';
    if (!items.filter((i) => ACTIVE_ITEMS.includes(i)).every((i) => allowedActives(cfg.answers, b).includes(i))) return 'not chosen for your skin answers';
  }
  if (cfg.locks.ipl && t.id.startsWith('bh.l4.')) return 'Most at-home IPL devices are not suitable for this skin tone.';
  if (cfg.locks.voice && t.programme === 'voice' && t.id !== 'voice.l1.hydrate') return 'See a doctor (ENT) or speech-language pathologist first.';
  if (cfg.locks.pelvicFloor && PF_TASKS.includes(t.id)) return 'See a GP or pelvic health physiotherapist first.';
  return null;
}

/** Tasks active at `phase`: level <= phase, replaced tasks removed, applies_to + locks + programme enabled. Rules excluded. */
export function activeTasks<T extends ProgTask>(tasks: T[], phase: number, cfg: ProgConfig, b?: ContentBundle): T[] {
  const reached = tasks.filter((t) => { const o = cfg.levels?.[t.programme]; return (o ? t.level <= o.level || (o.always ?? []).some((p) => t.id.startsWith(p)) : t.level <= phase) && cfg.programmes.includes(t.programme); });
  const replaced = new Set(reached.filter((t) => t.replaces).map((t) => t.replaces!));
  return reached.filter((t) => !replaced.has(t.id) && t.frequency.type !== 'rule' && t.frequency.type !== 'swap_only' && appliesTo(t.applies_to, cfg.answers) && !lockReason(t, cfg, b));
}

// ---------------- due-ness ----------------
export interface DueCtx {
  date: string;
  /** Makeup: the user tapped "Doing a look today" for this date (with_look tasks only appear then). */
  lookToday?: boolean;
  lastDone: (taskId: string) => string | null;
  firstDone: (taskId: string) => string | null;
  flags: Set<string>;
  sessionToday: (kind: 'fitness' | 'sexual') => boolean;
  bundle?: ContentBundle;
  answers: Answers;
  goalPulled?: Set<string>;
}
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/** Spread `n` sessions over the ISO week, offset per task so not everything lands on Monday. */
export function weeklyDays(taskId: string, n: number): number[] {
  const k = Math.max(1, Math.min(7, Math.round(n)));
  const off = hash(taskId) % 7;
  return [...new Set(Array.from({ length: k }, (_, i) => ((Math.floor((i * 7) / k) + off) % 7) + 1))].sort();
}
export function isoWeekdayOf(date: string): number { const [y, m, d] = date.split('-').map(Number); const w = new Date(y, m - 1, d).getDay(); return w === 0 ? 7 : w; }

/** Resolves by_branch / per_cycle frequencies to a plain one using the content tables. */
export function resolveFrequency(f: Frequency, ctx: Pick<DueCtx, 'bundle' | 'answers'>): Frequency {
  const b = ctx.bundle; const a = ctx.answers;
  if (f.type === 'by_branch' && b) {
    if (f.table === 'haircare.wash_frequency') {
      const rows = tableRows(b.tables[f.table]);
      const r = rows.find((x) => x.hair_type === a.hair_type && x.scalp === a.scalp) ?? rows.find((x) => x.hair_type === a.hair_type && x.scalp === 'any') ?? rows.find((x) => x.hair_type === a.hair_type);
      return r ? { ...r.default_frequency, slot: f.slot } : { type: 'every_n_days', n: 3 };
    }
    if (f.table === 'haircare.trim_by_goal') {
      const r = tableRows(b.tables[f.table]).find((x) => x.length_goal === (a.length_goal ?? 'shoulder'));
      return { type: 'every_n_days', n: r?.trim_every_days ?? 70 };
    }
  }
  if (f.type === 'per_cycle' && b) {
    const [table, key] = (f.table ?? '').split(':');
    if (table === 'bodyhair.methods') return { type: 'every_n_days', n: tableRows(b.tables[table]).find((x) => x.method === key)?.default_cycle_days ?? 7 };
    if (table === 'bodyhair.ipl_schedule') return { type: 'every_n_days', n: tableRows(b.tables[table])[0]?.every_days ?? 14 };
  }
  return f;
}

function flagOk(req: string, t: ProgTask, ctx: DueCtx, dueSet: Set<string>): boolean {
  const [k, v] = req.split(':');
  if (k === 'not_same_day') return !dueSet.has(v);
  if (k === 'no_other_active_started_within_days') return ctx.firstDone(t.id) != null || !ctx.flags.has(`active_started_within:${v}`);
  if (k === 'no_irritation_logged_days') { const f = ctx.firstDone('skin.l3.retinoid_start'); return !!f && daysBetween(f, ctx.date) >= Number(v) && !ctx.flags.has('irritation'); }
  if (k === 'active_stable_days') return ctx.flags.has(`active_stable:${v}`);
  return ctx.flags.has(req);
}

export interface DueResult { due: boolean; reason: string }
/** Is task `t` due on ctx.date? `dueSet` = ids already found due today (for with_task / after_any / not_same_day). */
export function isDue(t: ProgTask, ctx: DueCtx, dueSet: Set<string> = new Set()): DueResult {
  const f = resolveFrequency(t.frequency, ctx);
  for (const r of t.requires ?? []) if (!flagOk(r, t, ctx, dueSet)) return { due: false, reason: `waiting for ${r.split(':')[0].replace(/_/g, ' ')}` };
  const last = ctx.lastDone(t.id);
  switch (f.type) {
    case 'daily': return { due: true, reason: f.times && f.times > 1 ? `daily, ${f.times}x` : 'daily' };
    case 'times_per_week': {
      const days = weeklyDays(t.id, f.times ?? 1);
      return days.includes(isoWeekdayOf(ctx.date)) ? { due: true, reason: `${f.times}x a week` } : { due: false, reason: 'not this weekday' };
    }
    case 'every_n_days': {
      const n = f.n ?? 1;
      if (!last) return { due: true, reason: n === 1 ? 'daily' : `every ${n} days, first time` };
      const d = daysBetween(last, ctx.date);
      return d >= n || d === 0 ? { due: true, reason: `every ${n} days, last done ${d} d ago` } : { due: false, reason: `next in ${n - d} d` };
    }
    case 'once': case 'once_per_new_item': case 'project':
      if (f.type === 'project') return { due: isoWeekdayOf(ctx.date) === 6 || isoWeekdayOf(ctx.date) === 7, reason: 'weekend project step' };
      return last ? { due: last === ctx.date, reason: 'done' } : { due: true, reason: 'one-off, open until done' };
    case 'with_task': return dueSet.has(f.task!) ? { due: true, reason: 'with the related task' } : { due: false, reason: 'related task not today' };
    case 'after_any': return (f.tasks ?? []).some((x) => dueSet.has(x)) ? { due: true, reason: 'after the related task' } : { due: false, reason: 'no related task today' };
    case 'event': {
      const kind = f.on === 'fitness_session_logged' ? 'fitness' : 'sexual';
      return ctx.sessionToday(kind) ? { due: true, reason: `after the ${kind} session` } : { due: false, reason: `no ${kind} session today` };
    }
    case 'generator': return { due: true, reason: 'session template' };
    case 'with_look': return ctx.lookToday ? { due: true, reason: 'doing a look today' } : { due: false, reason: 'only on look days' };
    default: return { due: false, reason: 'not scheduled' };
  }
}

/** Due tasks in dependency order (plain frequencies first, then with_task/after_any, then not_same_day gates). */
export function dueTasks<T extends ProgTask>(tasks: T[], ctx: DueCtx): { task: T; reason: string }[] {
  const order = (t: T) => (['with_task', 'after_any'].includes(t.frequency.type) ? 2 : (t.requires ?? []).some((r) => r.startsWith('not_same_day')) ? 3 : 1);
  const sorted = tasks.slice().sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id));
  const dueSet = new Set<string>(); const out: { task: T; reason: string }[] = [];
  for (const t of sorted) {
    const r = isDue(t, ctx, dueSet);
    const pulled = ctx.goalPulled?.has(t.id);
    if (r.due) { dueSet.add(t.id); out.push({ task: t, reason: pulled ? `${r.reason} · goal` : r.reason }); }
  }
  return out;
}

/** Daily minutes budget (q.time_per_day): fill by priority safety > daily base > weekly > optional; the rest overflows to tomorrow. */
/** Keeps tasks within the daily minutes: by priority, then `rank` (lower first), then list order. Safety (0) and 0-minute tasks always stay. */
export function applyBudget<T extends { id: string | number; minutes: number; priority: number; rank?: number }>(list: T[], budget: number | null | undefined): { kept: T[]; overflow: T[] } {
  if (budget == null) return { kept: list, overflow: [] }; // no budget set; 0 = nothing left (only safety and 0-minute items stay)
  const sorted = list.map((x, i) => ({ x, i })).sort((a, b) => a.x.priority - b.x.priority || (a.x.rank ?? 0) - (b.x.rank ?? 0) || a.i - b.i);
  const kept: T[] = []; const overflow: T[] = []; let used = 0;
  for (const { x } of sorted) { if (used + x.minutes <= budget || x.minutes === 0 || x.priority === 0) { kept.push(x); used += x.minutes; } else overflow.push(x); }
  const idx = new Map(list.map((x, i) => [x, i]));
  kept.sort((a, b) => idx.get(a)! - idx.get(b)!);
  return { kept, overflow };
}
/**
 * Safety tasks are checks that protect skin/hair/body (patch tests, suitability checks, sunscreen, heat protection).
 * A task's `safety` text is a caution note shown in its how-to; it does not make the task a safety task.
 */
export const SAFETY_TASK = /patch_test|suitability|\.spf$|heat_protect|tension_check/;
export function taskPriority(t: ProgTask, f: Frequency, optional = false): number {
  if (SAFETY_TASK.test(t.id)) return 0;
  if (optional) return 3;
  return f.type === 'daily' ? 1 : 2;
}

/** Fitness-limit swaps on a session's exercise list (questionnaire.mapping rows for q.fitness_limits). */
export function adaptExercises(list: { name: string; dose?: string; notes?: string }[], limits: string[]) {
  const out: { name: string; dose?: string; notes?: string; swapped?: string }[] = [];
  for (const ex of list) {
    const n = ex.name.toLowerCase();
    if (limits.includes('knee') && /deep squat/.test(n)) continue;
    if (limits.includes('knee') && /lunge|step-up/.test(n)) { out.push({ ...ex, name: 'glute bridge variation', swapped: ex.name }); continue; }
    if (limits.includes('lower_back') && /bird-dog/.test(n)) { out.push({ ...ex, name: 'dead bug', swapped: ex.name }); continue; }
    if (limits.includes('lower_back') && /forward fold/.test(n)) { out.push({ ...ex, name: 'supine hamstring stretch', swapped: ex.name }); continue; }
    if ((limits.includes('shoulder') || limits.includes('wrist')) && /side plank/.test(n)) { out.push({ ...ex, name: 'standing side bend', swapped: ex.name }); continue; }
    if ((limits.includes('shoulder') || limits.includes('wrist')) && /band/.test(n) && /row|press|pull|raise|fly/.test(n)) continue;
    out.push(ex);
  }
  return out;
}

/**
 * Weekly fitness plan: at most one session per day. Each session asks for `times` days a week; when the
 * total asks for more than the available days, days are shared out in proportion (largest remainder, every
 * session gets at least one day while days last, higher rank first). Days are spread over the week and the
 * same session is not put on consecutive days when another can go there. A rest task takes Sunday.
 * Returns Mon..Sun (index 0..6) -> task id or null (no session).
 */
export function planWeek(tasks: { id: string; times: number; rank: number; rest?: boolean }[]): (string | null)[] {
  const week: (string | null)[] = Array(7).fill(null);
  const rest = tasks.filter((t) => t.rest); const sess = tasks.filter((t) => !t.rest && t.times > 0).sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
  const free = [0, 1, 2, 3, 4, 5, 6];
  if (rest.length) { week[6] = rest[0].id; free.pop(); }
  if (!sess.length) return week;
  const total = sess.reduce((a, t) => a + Math.min(7, t.times), 0);
  const slots = free.length;
  let counts: number[];
  if (total <= slots) counts = sess.map((t) => Math.min(7, t.times));
  else {
    const base: number[] = sess.map(() => (sess.length <= slots ? 1 : 0));
    if (sess.length > slots) for (let i = 0; i < slots; i++) base[i] = 1;
    let left = slots - base.reduce((a, b) => a + b, 0);
    const want = sess.map((t, i) => Math.max(0, Math.min(7, t.times) - base[i]));
    const wsum = want.reduce((a, b) => a + b, 0) || 1;
    const exact = want.map((w) => (w * left) / wsum);
    const add = exact.map(Math.floor); left -= add.reduce((a, b) => a + b, 0);
    const order = exact.map((e, i) => ({ i, r: e - Math.floor(e) })).sort((a, b) => b.r - a.r || sess[a.i].rank - sess[b.i].rank);
    for (const o of order) { if (left <= 0) break; add[o.i]++; left--; }
    counts = base.map((b, i) => b + add[i]);
  }
  const k = counts.reduce((a, b) => a + b, 0);
  const days = Array.from({ length: k }, (_, i) => free[Math.floor((i * slots) / k)]);
  const remaining = [...counts]; let prev: string | null = null;
  for (const d of days) {
    const cands = sess.map((t, i) => ({ t, i })).filter((x) => remaining[x.i] > 0);
    cands.sort((a, b) => (a.t.id === prev ? 1 : 0) - (b.t.id === prev ? 1 : 0) || remaining[b.i] - remaining[a.i] || a.t.rank - b.t.rank);
    const pick = cands[0]; if (!pick) break;
    week[d] = pick.t.id; remaining[pick.i]--; prev = pick.t.id;
  }
  return week;
}
