/** sw.l3.timer templates: work and rest are counted in beats, not seconds. */

export const TIMER_BEAT_FIELDS = ['bpm_pattern', 'active_beats', 'pause_beats', 'rounds', 'cooldown_breaths', 'estimated_minutes'] as const;

const OLD_SECONDS_FIELDS = ['active_s', 'pause_s', 'cycles', 'total_min', 'cooldown_min'] as const;

/** 6 calm nose breaths per minute: used only to convert a stored cooldown_min value. */
export const COOLDOWN_BREATHS_PER_MIN = 6;

export function isLegacyTimerTemplate(row: any): boolean {
  return !!row && typeof row === 'object' && OLD_SECONDS_FIELDS.some((k) => row[k] != null) && !TIMER_BEAT_FIELDS.some((k) => row[k] != null);
}

/** Move a stored seconds-column template onto the beat columns. 1 second maps to 1 beat (60 BPM). Already-new rows are left as they are. */
export function migrateTimerTemplate(row: any): any {
  if (!row || typeof row !== 'object') return row;
  if (!isLegacyTimerTemplate(row)) return row;
  const out = { ...row };
  if (out.active_beats == null && out.active_s != null) out.active_beats = out.active_s;
  if (out.pause_beats == null && out.pause_s != null) out.pause_beats = out.pause_s;
  if (out.rounds == null && out.cycles != null) out.rounds = out.cycles;
  if (out.estimated_minutes == null && out.total_min != null) out.estimated_minutes = out.total_min;
  if (out.cooldown_breaths == null && out.cooldown_min != null) out.cooldown_breaths = Math.round(Number(out.cooldown_min) * COOLDOWN_BREATHS_PER_MIN);
  if (out.bpm_pattern == null) out.bpm_pattern = 'steady';
  for (const k of OLD_SECONDS_FIELDS) delete out[k];
  return out;
}

export function formatTimerTemplate(row: any): string {
  const t = migrateTimerTemplate(row) ?? {};
  const parts: string[] = [];
  if (t.rounds != null) parts.push(`${t.rounds} rounds`);
  if (t.active_beats != null || t.pause_beats != null) parts.push(`${t.active_beats ?? '—'} active beats / ${t.pause_beats ?? '—'} pause beats`);
  if (t.bpm_pattern) parts.push(String(t.bpm_pattern).replace(/_/g, ' '));
  if (t.cooldown_breaths != null) parts.push(`${t.cooldown_breaths} cool-down breaths`);
  if (t.estimated_minutes != null) parts.push(`about ${t.estimated_minutes} min`);
  return parts.join(' · ');
}
