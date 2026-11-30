/** Week-level achievement events from saved Today/Week data. Pure helpers; the service must not call getPlan just to inspect. */
import { addDays } from './dates';
import { isoWeek, isoWeekMonday } from './games';

export const MIN_REST_DAYS_PER_WEEK = 2;
export const WEEKLY_PLAN_COMPLETED = 'weekly_plan_completed';
export const SEXUAL_REST_RULE_MET_WEEK = 'sexual_rest_rule_met_week';

/** Content task that is a paced (beat-counted) sexual session. Pelvic-floor work may continue on a rest day. */
export const PACED_SESSION_CONTENT_IDS = new Set(['sw.l3.timer']);

export function weekSpan(date: string): { mon: string; sun: string; week: string } {
  const week = isoWeek(date);
  const mon = isoWeekMonday(week);
  return { mon, sun: addDays(mon, 6), week };
}

export function datesInSpan(mon: string, last: string): string[] {
  const out: string[] = [];
  let d = mon;
  while (d <= last) { out.push(d); d = addDays(d, 1); }
  return out;
}

export interface PlannedWeekItem {
  date: string;
  trackId: number;
  entryId: number;
  checked: boolean;
}

/** A week with no planned items is not complete. Every current planned item must be ticked (swapped-out items are no longer on the plan). */
export function weekPlanIsComplete(items: PlannedWeekItem[]): boolean {
  return items.length > 0 && items.every((i) => i.checked);
}

export function isPacedSexualEntry(data: { source?: string; contentId?: string; category?: string } | null | undefined): boolean {
  if (!data) return false;
  if (data.contentId && PACED_SESSION_CONTENT_IDS.has(data.contentId)) return true;
  if (data.source === 'user-library') return true;
  if (data.category === 'timer' || data.category === 'user') return true;
  if (data.source && data.source !== 'content' && data.source !== 'pairing') return true;
  return false;
}

/** When a sexual day is marked complete but no entries can be inspected. */
export function isPacedSexualCategory(category: string | null | undefined): boolean {
  if (category == null || category === '' || category === 'pelvic-floor' || category === 'sexual-wellness') return false;
  return true;
}

export function restDaysInWeek(pacedOn: (date: string) => boolean, mon: string, lastObserved: string): number {
  return datesInSpan(mon, lastObserved).filter((d) => !pacedOn(d)).length;
}

export function shouldEmitWeekEvent(already: boolean, eligible: boolean): boolean {
  return eligible && !already;
}

export function weekEventAlreadyEmitted(events: { event: string; payload?: Record<string, unknown> }[], event: string, week: string): boolean {
  return events.some((e) => e.event === event && e.payload?.iso_week === week);
}
