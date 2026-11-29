/** "Why" explanations: 1–3 neutral sentences from item data, goal links and engine state. No phase/level wording. Pure. */

const firstSentence = (t?: string | null) => { const s = (t ?? '').trim(); if (!s) return ''; const m = s.match(/^.*?[.!?](\s|$)/); return (m ? m[0] : s).trim().replace(/[^.!?]$/, (c) => c + '.'); };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const PHASE_WORDS = /\b(phase|level|step|unlock(s|ed)? at)\b[^,;.]*/gi;
export function scrub(s: string) { return s.replace(PHASE_WORDS, '').replace(/\s+,/g, ',').replace(/,\s*(,|$)/g, '$1').replace(/\s{2,}/g, ' ').trim(); }
const list = (xs: string[]) => xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;

export interface WhyEntryInput {
  name: string; track: 'nutrition' | 'fitness' | 'sexual' | 'lifestyle' | 'custom' | string;
  purpose?: string | null;          // content "why" or description
  source?: string | null;           // content | pairing | user-library | hair-preset | extra-meals | own
  goals?: string[];                 // linked goal titles
  goalWeight?: number | null;       // kg, nutrition/fitness link
  schedule?: string | null;         // engine reason (e.g. "4x a week")
  pairedWith?: string | null;       // fitness warm-up: the session it prepares for (shown neutrally)
  warmup?: string[];                // sexual entry: today's paired warm-up moves
  kcal?: number | null; target?: number | null; slot?: string | null; protein?: number | null;
  category?: string | null; hairStage?: string | null; hairStyle?: string | null;
}
/** Explanation for one scheduled item. */
export function explainEntry(x: WhyEntryInput): string {
  const s: string[] = [];
  if (x.track === 'nutrition' && x.kcal != null) {
    s.push(`${x.kcal} kcal${x.slot ? ` for ${x.slot}` : ''}${x.target ? ` within today's ${x.target} kcal target` : ''}${x.protein ? `, with ${x.protein} g protein` : ''}.`);
  } else if (x.source === 'hair-preset') {
    s.push(`${x.hairStyle ? `Daily care for your ${x.hairStyle} goal` : 'Hair goal care'}${x.hairStage ? ` at the "${x.hairStage}" stage` : ''}.`);
  } else if (x.source === 'pairing') {
    s.push(`${cap(x.name)}: a short, simple warm-up move${x.purpose ? ` (${firstSentence(x.purpose).replace(/\.$/, '').toLowerCase()})` : ''}.`);
  } else if (x.source === 'user-library') {
    s.push(`From your library${x.category ? ` (${x.category})` : ''}, picked in rotation so it isn't repeated from the day before.`);
  } else if (x.purpose) {
    s.push(firstSentence(x.purpose));
  } else s.push(`${cap(x.name)} is part of your ${x.track} plan.`);
  const links: string[] = [...(x.goals ?? [])];
  const goalBits: string[] = [];
  if (links.length) goalBits.push(`Feeds your goal${links.length > 1 ? 's' : ''} ${list(links.map((g) => `"${g}"`))}`);
  if ((x.track === 'nutrition' || x.track === 'fitness') && x.goalWeight) goalBits.push(`${x.track === 'nutrition' ? 'keeps you on course for your' : 'adds activity toward your'} ${x.goalWeight} kg goal weight`);
  if (x.pairedWith) goalBits.push(`also the warm-up for today's paired session`);
  if (x.warmup?.length) goalBits.push(`today's fitness warm-up (${list(x.warmup)}) prepares for it`);
  const sched = x.schedule && !(x.track === 'nutrition' && x.kcal != null) ? scrub(x.schedule) : '';
  if (sched) goalBits.push(`scheduled ${sched}`);
  if (goalBits.length) s.push(cap(goalBits.join('; ')) + '.');
  return s.slice(0, 3).join(' ');
}

export interface WhyTargetInput {
  target: number; floor: number; netAvg7: number | null; loggedDays7: number;
  reduced: boolean; paused: boolean; reason: string; reductionStep: number; sustainedDays: number;
  lastReduction: string | null; goalWeight: number | null; adjusted?: number | null; atStart?: boolean;
}
/** Explanation for the calorie target (the ring). */
export function explainTarget(x: WhyTargetInput): string {
  const parts: string[] = [`Target ${x.target} kcal`];
  if (x.netAvg7 != null && x.loggedDays7 > 0) parts.push(`net average ${Math.round(x.netAvg7)} over the last ${x.loggedDays7} logged day${x.loggedDays7 > 1 ? 's' : ''}`);
  if (x.reduced) parts.push(`reduced ${x.reductionStep} after ${x.sustainedDays} on-target days${x.goalWeight ? ` toward your ${x.goalWeight} kg goal` : ''}`);
  else if (x.paused) parts.push(`held: ${x.reason}`);
  else if (x.target <= x.floor) parts.push('at your floor, so it is not reduced further');
  else parts.push(`${x.lastReduction ? `last reduced on ${x.lastReduction}` : 'not reduced yet'}; it drops ${x.reductionStep} after ${x.sustainedDays} on-target days in a row${x.goalWeight ? ` toward your ${x.goalWeight} kg goal` : ''}`);
  parts.push(`floor ${x.floor}`);
  let out = parts.join('; ') + '.';
  if (x.adjusted != null && x.adjusted !== x.target) out += ` Today's meal plan aims for ${x.adjusted} kcal to even out the last 7 days.`;
  return out;
}

/** Explanation for a goal milestone. */
export function explainMilestone(goal: string, m: { label: string; auto: boolean; detail: string; reached: boolean }): string {
  const a = `Milestone of "${goal}".`;
  const b = m.auto ? `It updates from your logs (${m.detail}).` : 'There is no log that measures it, so you tick it when done.';
  return `${a} ${b}`;
}
