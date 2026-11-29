import type { Track } from './types';

export interface PhaseLog { date: string; completed: boolean; }

/** Distinct completion days on/after `from`. Days need not be consecutive. */
export function countCompletionDays(logs: PhaseLog[], from: string): number {
  const days = new Set<string>();
  for (const l of logs) if (l.completed && l.date >= from) days.add(l.date);
  return days.size;
}

export function thresholdFor(track: Pick<Track, 'thresholds' | 'phase'>): number {
  const t = track.thresholds[track.phase - 1];
  if (t === undefined) return track.thresholds[track.thresholds.length - 1] ?? 14;
  return t;
}

export type PhaseAction = 'none' | 'advance' | 'await-confirm' | 'hold' | 'max';

export interface PhaseEvaluation { phase: number; daysInPhase: number; required: number; ready: boolean; action: PhaseAction; }

/**
 * Evaluate a single track using ONLY that track's logs. No other track is consulted.
 */
export function evaluatePhase(track: Track, logs: PhaseLog[]): PhaseEvaluation {
  const daysInPhase = countCompletionDays(logs, track.phaseStartedOn);
  const required = thresholdFor(track);
  const ready = daysInPhase >= required;
  let action: PhaseAction = 'none';
  if (track.phase >= track.maxPhase) action = 'max';
  else if (ready) action = track.hold ? 'hold' : track.confirmAdvance ? 'await-confirm' : 'advance';
  return { phase: track.phase, daysInPhase, required, ready, action };
}

export function defaultThresholds(maxPhase: number): number[] {
  return Array.from({ length: Math.max(1, maxPhase - 1) }, (_, i) => 7 + i * 7);
}
