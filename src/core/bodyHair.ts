/**
 * Body hair as a routine (spec body-hair.md; content body-hair-maintenance.md). Stored as bodyhair.config:
 * { preset, view: simple|advanced, areas: { <area>: { goal, method, interval_days, last_done } }, since, patch }.
 * The app never changes interval_days itself: only More often / Less often (the matrix step, within min/max) and
 * a method change by the user (which starts from that method's default). Due = last_done + interval_days, shown on
 * or after it. Areas due the same day with the same method are one task.
 */
import type { ContentBundle } from './content/parse';
import { tableRows } from './content/parse';
import { addDays, daysBetween } from './dates';

export const BH_AREAS = ['armpits', 'chest', 'stomach', 'back', 'arms', 'legs', 'pubic'] as const;
export type BhGoal = 'removed' | 'trimmed_light' | 'left_alone';
export interface BhArea { goal: BhGoal; method: string | null; interval_days: number | null; last_done: string | null }
export interface BhConfig { preset: string | null; view: 'simple' | 'advanced'; areas: Record<string, BhArea>; since: string; patch: Record<string, string> }
export const CREAM = 'depilatory_cream';
/** Hours between a cream patch test and the first cream session (spec: patch-test task 48 h before). */
export const PATCH_LEAD_DAYS = 2;

const blocks = (b: ContentBundle) => b.blocks['body-hair-maintenance'] ?? [];
export function bhMatrix(b: ContentBundle): any[] { return tableRows(b.tables['bodyhair.matrix']); }
export function bhMethods(b: ContentBundle): any[] { return tableRows(b.tables['bodyhair.methods']); }
export function bhPresets(b: ContentBundle): { id: string; title: string; areas: Record<string, any> }[] { return blocks(b).find((x: any) => x.block === 'presets' && x.kind === 'body_hair')?.presets ?? []; }
export function methodResult(b: ContentBundle, method: string): BhGoal | null { return (blocks(b).find((x: any) => x.block === 'programme')?.methods ?? {})[method]?.result ?? null; }
export function matrixRow(b: ContentBundle, area: string, method: string | null) { return method ? bhMatrix(b).find((r) => r.area === area && r.method === method) ?? null : null; }
/** Methods offered for an area and goal: suitable in the matrix and giving that result. */
export function methodsFor(b: ContentBundle, area: string, goal: BhGoal): string[] {
  if (goal === 'left_alone') return [];
  return bhMatrix(b).filter((r) => r.area === area && r.suitable !== false && methodResult(b, r.method) === goal).map((r) => r.method);
}
export function clampInterval(b: ContentBundle, area: string, method: string, days: number): number {
  const c = matrixRow(b, area, method)?.interval_control ?? { min: 1, max: 60, step: 1 };
  return Math.min(c.max, Math.max(c.min, Math.round(days)));
}
/** More often / Less often: one matrix step, within min/max. The only way an interval changes. */
export function stepInterval(b: ContentBundle, a: BhArea, area: string, dir: 'more' | 'less'): number | null {
  if (!a.method || a.interval_days == null) return a.interval_days;
  const c = matrixRow(b, area, a.method)?.interval_control ?? { min: 1, max: 60, step: 1 };
  return Math.min(c.max, Math.max(c.min, a.interval_days + (dir === 'more' ? -c.step : c.step)));
}
export function configFromPreset(b: ContentBundle, presetId: string, prev: BhConfig | null, today: string): BhConfig {
  const p = bhPresets(b).find((x) => x.id === presetId); if (!p) throw new Error('Unknown body-hair preset.');
  const areas: Record<string, BhArea> = {};
  for (const ar of BH_AREAS) {
    const v = p.areas?.[ar] ?? { goal: 'left_alone', method: null, interval_days: null };
    const goal: BhGoal = v.goal ?? 'left_alone'; const method = goal === 'left_alone' ? null : v.method ?? null;
    const row = matrixRow(b, ar, method);
    areas[ar] = { goal, method, interval_days: method ? clampInterval(b, ar, method, v.interval_days ?? row?.default_interval_days ?? 7) : null, last_done: prev?.areas?.[ar]?.last_done ?? null };
  }
  return { preset: presetId, view: prev?.view ?? 'simple', areas, since: prev?.since ?? today, patch: prev?.patch ?? {} };
}
/** The preset chip that matches the areas exactly, else 'custom' (Simple shows Custom with "Edit in Advanced"). */
export function matchingPreset(b: ContentBundle, c: BhConfig): string {
  for (const p of bhPresets(b)) {
    if (p.id === 'bhm.custom') continue;
    if (BH_AREAS.every((ar) => { const v = p.areas?.[ar] ?? {}; const a = c.areas[ar]; return a && (v.goal ?? 'left_alone') === a.goal && (a.goal === 'left_alone' || ((v.method ?? null) === a.method && v.interval_days === a.interval_days)); })) return p.id;
  }
  return 'custom';
}
export function nextDue(c: BhConfig, area: string): string | null {
  const a = c.areas[area]; if (!a || a.goal === 'left_alone' || !a.method || !a.interval_days) return null;
  return a.last_done ? addDays(a.last_done, a.interval_days) : c.since;
}
/** Cream needs a patch test 48 h before the first session. */
export function patchReady(c: BhConfig, date: string): boolean { const p = c.patch?.[CREAM]; return !!p && daysBetween(p, date) >= PATCH_LEAD_DAYS; }
/** Due groups for a date: one per method (areas due on or before the date), plus the cream patch-test task when needed. */
export function dueGroups(c: BhConfig, date: string): { method: string; areas: string[] }[] {
  const by = new Map<string, string[]>();
  for (const ar of BH_AREAS) {
    const a = c.areas[ar]; const d = nextDue(c, ar);
    if (!a?.method || !d || d > date) continue;
    if (a.method === CREAM && !patchReady(c, date)) { if (!c.patch?.[CREAM]) { if (!by.has('patch_test')) by.set('patch_test', []); by.get('patch_test')!.push(ar); } continue; }
    if (!by.has(a.method)) by.set(a.method, []); by.get(a.method)!.push(ar);
  }
  return [...by.entries()].map(([method, areas]) => ({ method, areas }));
}
const VERB: Record<string, string> = { razor: 'Shave', electric_shaver: 'Shave (electric)', trimmer: 'Trim', depilatory_cream: 'Hair removal cream', waxing: 'Wax', epilation: 'Epilate', patch_test: 'Patch test: hair removal cream' };
export const methodTitle = (m: string) => VERB[m] ?? m.replace(/_/g, ' ');
export const areaLabel = (a: string) => a.charAt(0).toUpperCase() + a.slice(1);
const GOAL: Record<string, string> = { removed: 'remove', trimmed_light: 'trim', left_alone: 'leave' };
/** Simple view summary, e.g. "Razor: armpits, legs every 4 days · Trimmer: pubic every 10 days". */
export function summaryLines(c: BhConfig): { area: string; text: string }[] {
  return BH_AREAS.filter((ar) => c.areas[ar] && c.areas[ar].goal !== 'left_alone' && c.areas[ar].method).map((ar) => { const a = c.areas[ar];
    return { area: ar, text: `${areaLabel(ar)}: ${GOAL[a.goal]} with ${String(a.method).replace(/_/g, ' ')}, every ${a.interval_days} day${a.interval_days === 1 ? '' : 's'}` }; });
}
/** Old setup answer q.bh_areas (face/underarms/bikini..., trim/shave/...) as a starting config. */
export function configFromOldAnswer(b: ContentBundle, raw: Record<string, string> | null | undefined, today: string): BhConfig | null {
  if (!raw || typeof raw !== 'object' || !Object.keys(raw).length) return null;
  const AREA: Record<string, string> = { underarms: 'armpits', bikini: 'pubic', chest: 'chest', arms: 'arms', legs: 'legs', back: 'back' };
  const METHOD: Record<string, string> = { trim: 'trimmer', shave: 'razor', depilatory: CREAM, epilate: 'epilation', wax: 'waxing' };
  const areas: Record<string, BhArea> = {};
  for (const ar of BH_AREAS) areas[ar] = { goal: 'left_alone', method: null, interval_days: null, last_done: null };
  for (const [k, v] of Object.entries(raw)) {
    const ar = AREA[k]; const m = METHOD[v]; if (!ar || !m) continue;
    const row = matrixRow(b, ar, m); if (!row || row.suitable === false) continue;
    areas[ar] = { goal: methodResult(b, m) ?? 'removed', method: m, interval_days: row.default_interval_days, last_done: null };
  }
  return { preset: null, view: 'simple', areas, since: today, patch: {} };
}
