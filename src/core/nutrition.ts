import type { NutritionSettings } from './types';
import { addDays } from './dates';

export const DEFAULT_NUTRITION: NutritionSettings = {
  calorieTarget: 1900,
  calorieFloor: 1500,
  tolerance: 100,
  sustainedDays: 7,
  reductionStep: 50,
  overWindow: 7,
  overDays: 3,
  balancerEnabled: true,
  balancerMaxAdjust: 200,
};

/** Absolute minimum accepted for the user-set floor (guards against 0/typos). */
export const HARD_MIN_FLOOR = 1200;

export function clampFloor(floor: number): number {
  return Math.max(HARD_MIN_FLOOR, Math.round(floor || 0));
}

export interface IntakeDay { date: string; intake: number; target: number; }

export type DayStatus = 'on' | 'over' | 'under';
export function dayStatus(intake: number, target: number, tolerance: number): DayStatus {
  if (intake > target + tolerance) return 'over';
  if (intake < target - tolerance) return 'under';
  return 'on';
}

export interface ReductionResult { target: number; reduced: boolean; paused: boolean; reason: string; }

/**
 * Slow target reduction. Reduces by `reductionStep` only after `sustainedDays`
 * consecutive calendar days (ending yesterday) that were logged and on target,
 * all after the last reduction. Paused if over target on >= overDays of the
 * last overWindow logged days. Never goes below the floor.
 */
export function evaluateReduction(
  days: IntakeDay[],
  s: NutritionSettings,
  today: string,
  lastReductionDate: string | null,
): ReductionResult {
  const floor = clampFloor(s.calorieFloor);
  const target = Math.max(floor, s.calorieTarget);
  const byDate = new Map(days.map((d) => [d.date, d]));
  const logged = days.filter((d) => d.date < today).sort((a, b) => a.date.localeCompare(b.date));
  const recent = logged.slice(-s.overWindow);
  const overCount = recent.filter((d) => dayStatus(d.intake, d.target, s.tolerance) === 'over').length;
  if (overCount >= s.overDays) return { target, reduced: false, paused: true, reason: `over target on ${overCount} of last ${recent.length} logged days` };
  for (let i = 1; i <= s.sustainedDays; i++) {
    const date = addDays(today, -i);
    if (lastReductionDate && date <= lastReductionDate) return { target, reduced: false, paused: false, reason: 'not enough days since last reduction' };
    const d = byDate.get(date);
    if (!d) return { target, reduced: false, paused: false, reason: `no log for ${date}` };
    if (dayStatus(d.intake, d.target, s.tolerance) !== 'on') return { target, reduced: false, paused: false, reason: `${date} not on target` };
  }
  if (target <= floor) return { target: floor, reduced: false, paused: false, reason: 'at floor' };
  return { target: Math.max(floor, target - s.reductionStep), reduced: true, paused: false, reason: 'sustained on-target days' };
}

export interface BalancerResult { planned: number; adjusted: number; delta: number; surplus7: number; }

/**
 * Hidden rolling 7-day balancer: looks at the 7 calendar days before `date`,
 * sums (intake - target) over logged days and nudges the next plan to offset
 * a third of it, capped at ±balancerMaxAdjust and never below the floor.
 */
export function computeBalancedTarget(baseTarget: number, days: IntakeDay[], s: NutritionSettings, date: string): BalancerResult {
  const floor = clampFloor(s.calorieFloor);
  const planned = Math.max(floor, baseTarget);
  const from = addDays(date, -7);
  const window = days.filter((d) => d.date >= from && d.date < date);
  const surplus7 = window.reduce((acc, d) => acc + (d.intake - d.target), 0);
  if (!s.balancerEnabled || window.length === 0) return { planned, adjusted: planned, delta: 0, surplus7 };
  const raw = -surplus7 / 3;
  const delta = Math.round(Math.max(-s.balancerMaxAdjust, Math.min(s.balancerMaxAdjust, raw)));
  const adjusted = Math.max(floor, planned + (s.balancerNoCut ? Math.max(0, delta) : delta));
  return { planned, adjusted, delta: adjusted - planned, surplus7 };
}
