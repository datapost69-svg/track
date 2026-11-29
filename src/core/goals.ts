/** Goal milestone evaluation. Rules come from goals.md; unsupported rules fall back to a manual tick. Pure. */
import { addDays, daysBetween } from './dates';

export interface Milestone { id: string; label: string; kind: string; rule: string }
export interface GoalCtx {
  today: string; start: string; inputs: Record<string, number>;
  pulled: string[];
  taskDates: (taskId: string) => string[];            // dates the task was ticked
  trackDates: (kind: string) => string[];             // completed days of a track kind
  values: (metric: string) => { date: string; value: number }[]; // number progress (length_cm, Waist, Hips…)
  weeklyMinutes?: () => number[];                     // fitness minutes per ISO week, oldest -> newest
  wardrobe?: { coreGapsFilled: boolean; distinctOutfits: number };
  manual: Set<string>;                                // milestone ids ticked by hand
}
export interface MilestoneState { id: string; label: string; reached: boolean; auto: boolean; detail: string }

const within = (dates: string[], today: string, days: number) => new Set(dates.filter((d) => d <= today && daysBetween(d, today) < days)).size;
const latest = (v: { date: string; value: number }[]) => (v.length ? v[v.length - 1].value : null);
function arith(expr: string): number | null {
  if (!/^[\d+\-*/(). ]+$/.test(expr)) return null;
  try { const v = Function(`"use strict";return (${expr})`)(); return Number.isFinite(v) ? v : null; } catch { return null; }
}
function consecutive(dates: Set<string>, today: string): number { let n = 0; for (let d = today; dates.has(d); d = addDays(d, -1)) n++; return n; }
const TASK_ALIAS: Record<string, string> = { 'decor.projects': 'decor.l3.project' };

export function evaluateMilestone(m: Milestone, ctx: GoalCtx): MilestoneState {
  const out = (reached: boolean, detail: string, auto = true): MilestoneState => ({ id: m.id, label: m.label, reached: reached || ctx.manual.has(m.id), auto, detail });
  const r = m.rule.trim();
  const pulledDates = () => ctx.pulled.flatMap((t) => ctx.taskDates(t));
  let x: RegExpMatchArray | null;
  if ((x = r.match(/^([a-z_]+) <= (.+)$/i)) && m.kind === 'measure') {
    const v = latest(ctx.values(x[1]));
    const thr = arith(x[2].replace(/[a-z_]+/gi, (k) => String(ctx.inputs[k] ?? NaN)));
    if (thr == null) return out(false, 'needs inputs', false);
    return out(v != null && v <= thr, v == null ? `log ${x[1].replace('_', ' ')}` : `${v} / ${Math.round(thr * 10) / 10}`);
  }
  if ((x = r.match(/^([a-z_]+) >= (.+)$/i)) && m.kind === 'measure') {
    const v = latest(ctx.values(x[1]));
    const expr = x[2].replace(/[a-z_]+/gi, (k) => String(ctx.inputs[k] ?? NaN));
    const thr = arith(expr);
    if (thr == null) return out(false, 'needs inputs', false);
    return out(v != null && v >= thr, v == null ? `log ${x[1].replace('_', ' ')}` : `${v} / ${Math.round(thr * 10) / 10}`);
  }
  if (/^waist\/hip < start ratio - ([\d.]+)$/.test(r)) {
    const d = Number(r.match(/- ([\d.]+)$/)![1]); const w = latest(ctx.values('Waist')); const h = latest(ctx.values('Hips'));
    const s = ctx.inputs.start_waist_cm && ctx.inputs.start_hip_cm ? ctx.inputs.start_waist_cm / ctx.inputs.start_hip_cm : null;
    if (!w || !h || !s) return out(false, 'log waist and hips', true);
    return out(w / h < s - d, `ratio ${(w / h).toFixed(2)} (start ${s.toFixed(2)})`);
  }
  if ((x = r.match(/^(\d+) times (entry:\d+)$/))) { const n = ctx.taskDates(x[2]).length; return out(n >= +x[1], `${n}/${x[1]}`); }
  if ((x = r.match(/^(\w+) logged days >= (\d+) within (\d+)$/))) { const n = within(ctx.trackDates(x[1]), ctx.today, +x[3]); return out(n >= +x[2], `${n}/${x[2]} days`); }
  if ((x = r.match(/^(\d+) logged days within (\d+)$/))) { const n = within(pulledDates(), ctx.today, +x[2]); return out(n >= +x[1], `${n}/${x[1]} days`); }
  if ((x = r.match(/^(\d+) logged days and .*$/))) { const n = new Set(pulledDates()).size; return out(n >= +x[1], `${n}/${x[1]} days`); }
  if ((x = r.match(/^(\d+) days with >= 1 set logged$/))) { const n = new Set(pulledDates()).size; return out(n >= +x[1], `${n}/${x[1]} days`); }
  if ((x = r.match(/^(\d+) consecutive days all .* done$/))) {
    const per = ctx.pulled.map((t) => new Set(ctx.taskDates(t)));
    const all = new Set([...new Set(pulledDates())].filter((d) => per.every((s) => s.has(d))));
    const n = consecutive(all, ctx.today) || consecutive(all, addDays(ctx.today, -1));
    return out(n >= +x[1], `${n}/${x[1]} in a row`);
  }
  if ((x = r.match(/^(?:first )?([a-z]+\.[a-z0-9_.]+)(?: complete)?$/i))) { const id = TASK_ALIAS[x[1]] ?? x[1]; const n = ctx.taskDates(id).length; return out(n >= 1, n ? 'done' : 'not yet'); }
  if ((x = r.match(/^(\d+) ([a-z]+\.[a-z0-9_.]+)(?: complete)?$/i))) { const id = TASK_ALIAS[x[2]] ?? x[2]; const n = ctx.taskDates(id).length; return out(n >= +x[1], `${n}/${x[1]}`); }
  if ((x = r.match(/^(\d+) monthly recordings$/))) { const n = ctx.taskDates('voice.l5.monthly_compare').length; return out(n >= +x[1], `${n}/${x[1]}`); }
  if ((x = r.match(/^day (\d+)/))) { const d = daysBetween(ctx.start, ctx.today); return out(d >= +x[1], `day ${d} of ${x[1]}`); }
  if ((x = r.match(/^(?:weekly moderate minutes )?>= (\d+)$/)) && ctx.weeklyMinutes) { const w = ctx.weeklyMinutes(); const best = Math.max(0, ...w); return out(best >= +x[1], `best week ${best} min`); }
  if ((x = r.match(/^(\d+) consecutive weeks >= (\d+)$/)) && ctx.weeklyMinutes) {
    const w = ctx.weeklyMinutes(); let run = 0, best = 0; for (const v of w) { run = v >= +x[2] ? run + 1 : 0; best = Math.max(best, run); }
    return out(best >= +x[1], `${best}/${x[1]} weeks`);
  }
  if (/next_buy rules 1-5 all satisfied/.test(r) && ctx.wardrobe) return out(ctx.wardrobe.coreGapsFilled, ctx.wardrobe.coreGapsFilled ? 'core pieces covered' : 'gaps left');
  if ((x = r.match(/generator can build >= (\d+) distinct outfits/)) && ctx.wardrobe) return out(ctx.wardrobe.distinctOutfits >= +x[1], `${ctx.wardrobe.distinctOutfits}/${x[1]} outfits`);
  return out(false, 'tick when done', false);
}

export function evaluateGoal(milestones: Milestone[], ctx: GoalCtx) {
  const states = milestones.filter((m) => m.kind !== 'computed').map((m) => evaluateMilestone(m, ctx));
  const reached = states.filter((s) => s.reached).length;
  const next = states.find((s) => !s.reached) ?? null;
  return { milestones: states, reached, total: states.length, progress: states.length ? reached / states.length : 0, next };
}

/** Hair-length ETA (goals.md eta rule): 1.25 cm/month, or the user's own rate once 3+ measurements span 2+ months. */
export function hairEtaFromLogs(values: { date: string; value: number }[], target: number, today: string, defaultRate = 1.25): { date: string | null; rate: number; own: boolean } {
  const v = latest(values);
  if (v == null) return { date: null, rate: defaultRate, own: false };
  if (v >= target) return { date: today, rate: defaultRate, own: false };
  let rate = defaultRate, own = false;
  if (values.length >= 3) {
    const a = values[0], b = values[values.length - 1]; const months = daysBetween(a.date, b.date) / 30.4;
    if (months >= 2 && b.value > a.value) { rate = (b.value - a.value) / months; own = true; }
  }
  return { date: addDays(today, Math.round(((target - v) / rate) * 30.4)), rate: Math.round(rate * 100) / 100, own };
}
