/** Hair goal presets (content/app/hair-presets.json): stage from current length, ETA, and the plan they feed. */
import data from '../../content/app/hair-presets.json';
import { addDays } from './dates';

export interface HairStage { name: string; untilCm: number; look: string; ask: string; styling: string }
export interface HairPreset {
  id: string; name: string; featured?: boolean; reference?: boolean; summary: string; lengthGoal: 'keep_short' | 'chin' | 'shoulder' | 'long';
  targetCm: number; minLengthCm: Record<'top' | 'fringe' | 'sides' | 'back', number>; monthsFromShort: number; stages: HairStage[];
  stylingSteps: string[]; products: { name: string; item: string }[]; trimEveryDays: number;
  suits: { hairTypes: string[]; faceShapes: string[]; lengthNeeded: string; upkeep: string; settings: string[] }; worksBestWhen: string;
}
export const HAIR_PRESETS: HairPreset[] = (data as any).presets;
export const GROWTH_CM_PER_MONTH: number = (data as any).growth_cm_per_month;
export function hairPreset(id: string | null | undefined): HairPreset | null { return HAIR_PRESETS.find((p) => p.id === id) ?? null; }

export function hairStage(p: HairPreset, currentCm: number | null) {
  const cm = currentCm ?? 5;
  let index = p.stages.findIndex((s) => cm < s.untilCm);
  if (index < 0) index = p.stages.length - 1;
  const months = Math.max(0, (p.targetCm - cm) / GROWTH_CM_PER_MONTH);
  return { index, stage: p.stages[index], next: p.stages[index + 1] ?? null, reached: cm >= p.targetCm, monthsToTarget: Math.round(months * 10) / 10, cm };
}
export function hairEta(p: HairPreset, currentCm: number | null, today: string): string {
  return addDays(today, Math.round(hairStage(p, currentCm).monthsToTarget * 30.4));
}
/** What a preset feeds into the programme: length branch, trim interval, a daily styling task and a trim task with what to ask. */
export function presetPlan(p: HairPreset, currentCm: number | null, ownedItems: Set<string>) {
  const st = hairStage(p, currentCm);
  return {
    lengthGoal: p.lengthGoal,
    trimEveryDays: p.trimEveryDays,
    styleTask: { title: `Style: ${p.name}`, slot: 'am' as const, minutes: 10, steps: [st.stage.styling, ...(st.index === p.stages.length - 1 ? p.stylingSteps : [])], stage: st.stage.name },
    trimTask: { title: `Trim: ${st.stage.name}`, everyDays: p.trimEveryDays, ask: st.stage.ask },
    products: p.products.map((x) => ({ ...x, owned: ownedItems.has(x.item) })),
    stage: st,
  };
}
