/** Optional game modes inside the sexual track. Off and unscheduled by default; never shown on Today. */
import type { ContentBundle } from './content/parse';
import { isIsoDate } from './dates';

export type GameModeId = 'z1' | 'z2' | 'z3' | 'z4' | 'z5' | 'z6';
export const GAME_CONTENT_IDS: Record<GameModeId, string> = {
  z1: 'gm.keep_the_beat',
  z2: 'gm.hold_challenge',
  z3: 'gm.reach_the_count',
  z4: 'gm.max_hold',
  z5: 'gm.tower',
  z6: 'gm.daily_training',
};
export const CONTENT_TO_TILE: Record<string, GameModeId> = Object.fromEntries(Object.entries(GAME_CONTENT_IDS).map(([k, v]) => [v, k as GameModeId]));

export interface GameMode {
  id: GameModeId;
  contentId: string;
  badge: string;
  name: string;
  titleLines: string[];
  description: string;
  artClass: string;
}

export const GAME_MODES: GameMode[] = [
  { id: 'z1', contentId: 'gm.keep_the_beat', badge: 'Z1', name: 'Keep the Beat', titleLines: ['Keep the', 'Beat'], description: 'Pick or tap a BPM and keep pace with the beat player.', artClass: 'z1' },
  { id: 'z2', contentId: 'gm.hold_challenge', badge: 'Z2', name: 'Hold Challenge', titleLines: ['Hold', 'Challenge'], description: 'Holds reduce a target total; progress shows what is left.', artClass: 'z2' },
  { id: 'z3', contentId: 'gm.reach_the_count', badge: 'Z3', name: 'Reach the Count', titleLines: ['Reach the', 'Count'], description: 'Hit a target rep count, with optional short holds per rep.', artClass: 'z3' },
  { id: 'z4', contentId: 'gm.max_hold', badge: 'Z4', name: 'Max Hold', titleLines: ['Max', 'Hold'], description: 'Longest single hold, tracked as a personal best.', artClass: 'z4' },
  { id: 'z5', contentId: 'gm.tower', badge: 'Z5', name: 'Tower', titleLines: ['Tower'], description: 'Escalating hold durations floor by floor.', artClass: 'z5' },
  { id: 'z6', contentId: 'gm.daily_training', badge: 'Z6', name: 'Daily Training', titleLines: ['Daily', 'Training'], description: 'A short mixed plan that changes daily.', artClass: 'z6' },
];

export function modeEnabled(_id: GameModeId, enabled: Partial<Record<GameModeId, boolean>> = {}): boolean {
  return enabled[_id] === true;
}

export function matchCategoryKey(stored: string, expected: string): boolean {
  // Library categories are matched exactly (case-sensitive), as the app does elsewhere.
  return stored === expected;
}

export function clampBpm(bpm: number, range: { min_bpm: number; max_bpm: number }): number {
  if (!Number.isFinite(bpm)) return range.min_bpm;
  return Math.min(range.max_bpm, Math.max(range.min_bpm, Math.round(bpm)));
}

/** Half-width of the Keep the Beat window, in ms (the full window is `fraction` of one beat, centred on the beat). */
export function onPaceWindowMs(periodMs: number, fraction: number): number {
  const p = Number.isFinite(periodMs) ? Math.max(0, periodMs) : 0;
  const f = Number.isFinite(fraction) ? Math.max(0, fraction) : 0;
  return (f * p) / 2;
}

export function isHitOnPace(hitAt: number, beatAt: number, periodMs: number, windowFraction: number): boolean {
  return Math.abs(hitAt - beatAt) <= onPaceWindowMs(periodMs, windowFraction);
}

/** Index of the nearest unclaimed beat whose window covers the hit, or -1. */
export function claimOnPaceBeat(hitAt: number, beatAts: number[], periodMs: number, windowFraction: number, claimed: Iterable<number> = []): number {
  const taken = new Set(claimed);
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < beatAts.length; i++) {
    if (taken.has(i)) continue;
    if (!isHitOnPace(hitAt, beatAts[i], periodMs, windowFraction)) continue;
    const dist = Math.abs(hitAt - beatAts[i]);
    if (dist < bestDist) { bestDist = dist; best = i; }
  }
  return best;
}

export function roundCompletedAtPace(onPaceBeats: number, beatsPerRound: number, rate: number): boolean {
  if (!(beatsPerRound > 0) || !Number.isFinite(onPaceBeats) || !Number.isFinite(rate)) return false;
  return onPaceBeats / beatsPerRound >= Math.max(0, rate);
}

/** bpm.tap_tempo: average the last N taps (default 6, min 4, max 8). */
export const TAP_AVG_DEFAULT = 6;
export const TAP_AVG_MIN = 4;
export const TAP_AVG_MAX = 8;
export const TAP_RESTART_MULTIPLE = 3;
export const TAP_OUTLIER_HIGH = 1.5;
export const TAP_OUTLIER_LOW = 0.67;

export function clampTapWindow(n?: number): number {
  const v = Number.isFinite(n as number) ? Math.round(n as number) : TAP_AVG_DEFAULT;
  return Math.min(TAP_AVG_MAX, Math.max(TAP_AVG_MIN, v));
}

function medianMs(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** Average the last 6 taps (configurable 4–8). Restart after a pause over 3× the current average interval; drop intervals outside 1.5× or 0.67× the median. */
export function tapTempo(tapsMs: number[], opts?: { averageLastTaps?: number }): { bpm: number | null; taps: number; offered: boolean } {
  const window = clampTapWindow(opts?.averageLastTaps);
  const times = [...tapsMs].filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
  const series: number[] = [];
  for (const t of times) {
    if (series.length >= 2) {
      const iv: number[] = [];
      for (let i = 1; i < series.length; i++) iv.push(series[i] - series[i - 1]);
      const avg = iv.reduce((a, b) => a + b, 0) / iv.length;
      if (avg > 0 && t - series[series.length - 1] > TAP_RESTART_MULTIPLE * avg) series.length = 0;
    }
    series.push(t);
  }
  const taps = series.length;
  if (taps < TAP_AVG_MIN) return { bpm: null, taps, offered: false };
  const last = series.slice(Math.max(0, series.length - window));
  const intervals: number[] = [];
  for (let i = 1; i < last.length; i++) intervals.push(last[i] - last[i - 1]);
  const mid = medianMs(intervals);
  if (!(mid > 0)) return { bpm: null, taps, offered: false };
  const kept = intervals.filter((d) => d <= TAP_OUTLIER_HIGH * mid && d >= TAP_OUTLIER_LOW * mid);
  if (!kept.length) return { bpm: null, taps, offered: false };
  const mean = kept.reduce((a, b) => a + b, 0) / kept.length;
  const bpm = mean > 0 ? Math.round(60_000 / mean) : null;
  return { bpm, taps, offered: bpm != null };
}

export function maxHoldTarget(best: number | null, cap: number, increment: number): number {
  const raw = best == null ? increment : best + increment;
  return Math.min(cap, Math.round(raw * 10) / 10);
}

/** Per-hold cap, also limited by any remaining session total cap. */
export function holdLimitS(opts: { capS: number; sessionTotalCapS?: number | null; sessionHeldS?: number }): number {
  const per = Math.max(0, Number(opts.capS) || 0);
  if (opts.sessionTotalCapS == null || !Number.isFinite(opts.sessionTotalCapS)) return per;
  const remain = Math.max(0, opts.sessionTotalCapS - Math.max(0, opts.sessionHeldS ?? 0));
  return Math.min(per, remain);
}

export function clampHoldElapsed(elapsed: number, limit: number): { seconds: number; hitCap: boolean } {
  const n = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
  const cap = Math.max(0, Number(limit) || 0);
  if (n >= cap) return { seconds: cap, hitCap: cap > 0 || n > 0 };
  return { seconds: n, hitCap: false };
}

export function canStartHold(attempt: number, attemptsMax: number, limitS: number): boolean {
  return attempt >= 1 && attempt <= attemptsMax && limitS > 0;
}

/** Upper bound for a holdS value saved for this mode at this level (single-hold modes use hold_cap_s; session totals use the session cap). */
export function savedHoldCap(mode: GameModeId, row: any | null): number {
  const hold = Number(row?.hold_cap_s);
  const total = Number(row?.session_hold_total_cap_s);
  if (mode === 'z2' || mode === 'z6') return Number.isFinite(total) ? total : (Number.isFinite(hold) ? hold : 0);
  return Number.isFinite(hold) ? hold : (Number.isFinite(total) ? total : 0);
}

/** Calm-nose-breath rate used for the mandatory rest between holds (same 6/min as the timer cool-down conversion). */
export const REST_BREATHS_PER_MIN = 6;

export function restAfterHoldS(lastHoldS: number, minRestBreaths: number, breathsPerMin = REST_BREATHS_PER_MIN): number {
  const breathS = 60 / Math.max(1, breathsPerMin);
  return Math.max(Math.max(0, lastHoldS), Math.max(0, minRestBreaths) * breathS);
}

export function gameStopRule(bundle: ContentBundle): string {
  const note = modeDef(bundle, 'z1')?.safety?.note;
  return typeof note === 'string' ? note : '';
}


export function sessionLevel(baseLevel: number, stepBackNext: boolean): number {
  const n = Math.max(1, Math.min(7, Math.round(baseLevel) || 1));
  return stepBackNext ? Math.max(1, n - 1) : n;
}

export type Comfort = 1 | 2 | 3 | 4 | 5;

export interface GameSession {
  date: string;
  mode: GameModeId;
  level: number;
  criteriaMet: boolean;
  comfort: Comfort;
  safetyStop: boolean;
  badDay?: boolean;
  notComfortable?: boolean;
  allRounds?: boolean;
  cleared?: boolean;
  holdS?: number;
  /** Completed rounds in this session (a user stop after >= 1 full round still counts as an optional completion). */
  fullRounds?: number;
  /** When true, the session is practice and does not change progress or events. */
  practice?: boolean;
}

export interface ModeProgress {
  enabled: boolean;
  level: number;
  lastLevelUp: string | null;
  qualifyingDates: string[];
  lastSessions: { date: string; notComfortable: boolean; safetyStop: boolean }[];
  stepBackNext: boolean;
  lastBpm?: number | null;
  loggedCount: number;
}

export interface GameEvent {
  event: string;
  at: string;
  date: string;
  payload?: Record<string, unknown>;
}

export interface GamesState {
  modes: Record<GameModeId, ModeProgress>;
  bests: Partial<Record<GameModeId, { best_hold_s?: number; best_total_s?: number; set_at: string; history: number[] }>>;
  muted: boolean;
  visualOnly: boolean;
  events: GameEvent[];
  streak: { current: number; best: number; lastWeek: string | null; graceWeeks: string[] };
  lastSessionDate: string | null;
  contributions: OptionalContribution[];
}

export function blankModeProgress(): ModeProgress {
  return { enabled: false, level: 1, lastLevelUp: null, qualifyingDates: [], lastSessions: [], stepBackNext: false, lastBpm: null, loggedCount: 0 };
}

export function defaultGamesState(): GamesState {
  return {
    modes: Object.fromEntries(GAME_MODES.map((m) => [m.id, blankModeProgress()])) as Record<GameModeId, ModeProgress>,
    bests: {},
    muted: false,
    visualOnly: false,
    events: [],
    streak: { current: 0, best: 0, lastWeek: null, graceWeeks: [] },
    lastSessionDate: null,
    contributions: [],
  };
}

export function isoWeek(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((+dt - +yearStart) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

export function isQualifying(s: GameSession): boolean {
  if (s.practice) return false;
  if (s.badDay || s.comfort <= 2) return false;
  if (s.safetyStop) return false;
  if (s.comfort < 4) return false;
  return !!s.criteriaMet;
}

export function applySession(state: GamesState, session: GameSession, nowIso = session.date + 'T12:00:00'): { state: GamesState; events: GameEvent[] } {
  const next: GamesState = JSON.parse(JSON.stringify(state));
  const ev: GameEvent[] = [];
  const mode = next.modes[session.mode] ?? (next.modes[session.mode] = blankModeProgress());
  if (session.practice || !mode.enabled) return { state: next, events: ev };

  mode.loggedCount += 1;
  const notComfortable = !!session.notComfortable || session.comfort <= 2;
  mode.lastSessions = [...mode.lastSessions, { date: session.date, notComfortable, safetyStop: !!session.safetyStop }].slice(-8);

  const emit = (event: string, payload?: Record<string, unknown>) => {
    const e: GameEvent = { event, at: nowIso, date: session.date, payload };
    ev.push(e);
    next.events.push(e);
  };

  emit('game_mode_session_logged', {
    mode: GAME_CONTENT_IDS[session.mode],
    level: session.level,
    cleared: !!session.cleared || isQualifying(session),
    all_rounds: !!session.allRounds,
    stopped_for_safety: !!session.safetyStop,
  });

  if (session.holdS != null && !session.safetyStop) {
    if (session.mode === 'z4') {
      const prevBest = next.bests.z4?.best_hold_s;
      const rec = next.bests.z4 ?? { set_at: nowIso, history: [] };
      rec.history = [...(rec.history ?? []), session.holdS].slice(-8);
      if (prevBest == null || session.holdS > prevBest) {
        rec.best_hold_s = session.holdS;
        rec.set_at = nowIso;
        emit('personal_best_set', { mode: GAME_CONTENT_IDS.z4, best_hold_s: session.holdS });
      }
      next.bests.z4 = rec;
    } else if (session.mode === 'z2') {
      const prevTotal = next.bests.z2?.best_total_s;
      const rec = next.bests.z2 ?? { set_at: nowIso, history: [] };
      rec.history = [...(rec.history ?? []), session.holdS].slice(-8);
      if (prevTotal == null || session.holdS > prevTotal) {
        rec.best_total_s = session.holdS;
        rec.set_at = nowIso;
      }
      next.bests.z2 = rec;
    }
  }

  if (isQualifying(session) && !mode.qualifyingDates.includes(session.date)) {
    const recent = mode.qualifyingDates.filter((d) => daysBetween(d, session.date) < 1000);
    mode.qualifyingDates = [...recent, session.date];
    const sinceUp = mode.lastLevelUp ? daysBetween(mode.lastLevelUp, session.date) : Infinity;
    if (mode.level < 7 && mode.qualifyingDates.length >= 3 && sinceUp >= 3) {
      mode.level += 1; // one level at a time
      mode.lastLevelUp = session.date;
      mode.qualifyingDates = [];
    }
  }

  const last3 = mode.lastSessions.slice(-3);
  const twoNotComfortable = last3.filter((s) => s.notComfortable).length >= 2 && last3.length >= 3;
  mode.stepBackNext = !!session.safetyStop || twoNotComfortable;

  // Weekly streak: a week with a logged session counts; a gap pauses (1 grace week per 4 weeks); the best never drops.
  const week = isoWeek(session.date);
  if (next.lastSessionDate && daysBetween(next.lastSessionDate, session.date) >= 14) {
    emit('returned_after_gap', { min_gap_days: 14, gap_days: daysBetween(next.lastSessionDate, session.date) });
  }
  next.lastSessionDate = session.date;
  if (next.streak.lastWeek === week) {
    // already counted this week
  } else if (!next.streak.lastWeek) {
    next.streak.current = 1;
    next.streak.lastWeek = week;
  } else if (adjacentWeek(next.streak.lastWeek, week)) {
    next.streak.current += 1;
    next.streak.lastWeek = week;
  } else {
    const gapWeeks = weekDistance(next.streak.lastWeek, week) - 1;
    const recentGrace = (next.streak.graceWeeks ?? []).filter((w) => weekDistance(w, week) < 4);
    if (gapWeeks === 1 && recentGrace.length < 1) {
      next.streak.graceWeeks = [...recentGrace, next.streak.lastWeek];
      next.streak.current += 1;
    } else {
      next.streak.current = 1; // pause then restart; best is kept
    }
    next.streak.lastWeek = week;
  }
  if (next.streak.current > next.streak.best) next.streak.best = next.streak.current;

  next.events = compactGameEvents(next.events);
  return { state: next, events: ev };
}

function weekParts(w: string): [number, number] {
  const [y, n] = w.split('-W').map(Number);
  return [y, n];
}
/** Monday of an ISO week (YYYY-Www), in UTC. */
export function isoWeekMonday(week: string): string {
  const [year, wn] = weekParts(week);
  const jan4 = Date.UTC(year, 0, 4);
  const jan4Day = new Date(jan4).getUTCDay() || 7;
  const week1Mon = jan4 - (jan4Day - 1) * 86400000;
  const mon = week1Mon + (wn - 1) * 7 * 86400000;
  const d = new Date(mon);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** Whole weeks between two ISO week ids, from the days between their Mondays (not year*52 + week). */
export function weekDistance(a: string, b: string): number {
  return daysBetween(isoWeekMonday(a), isoWeekMonday(b)) / 7;
}
function adjacentWeek(prev: string, cur: string): boolean {
  return weekDistance(prev, cur) === 1;
}

export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const DAILY_POOL = ['relax_jaw', 'keep_the_beat', 'reach_the_count', 'hold_set', 'tower'] as const;

/** relax_jaw first and last, plus 2 middle blocks from the pool, seeded by date only. */
export function dailyTrainingBlocks(date: string, _level?: number): string[] {
  const seed = hashSeed(date);
  const pool = [...DAILY_POOL];
  const i = seed % pool.length;
  const a = pool.splice(i, 1)[0];
  const b = pool[Math.floor(seed / 7) % pool.length];
  return ['relax_jaw', a, b, 'relax_jaw'];
}

/** 7 levels via bpm.level_source: library category level, content-task phase map, or the paired session's level. */
export function bpmLevelFromSource(kind: 'user-library' | 'content' | 'pairing', opts: { categoryLevel?: number; entryProgression?: number; firstSession?: boolean; phase?: number; pairedLevel?: number }): number {
  const clamp7 = (n: number) => Math.max(1, Math.min(7, Math.round(n) || 1));
  if (kind === 'pairing') return clamp7(opts.pairedLevel ?? 1);
  if (kind === 'content') {
    const map: Record<number, number> = { 1: 1, 2: 3, 3: 5, 4: 7 };
    return clamp7(map[opts.phase ?? 1] ?? 1);
  }
  if (opts.firstSession && opts.entryProgression != null) return clamp7(opts.entryProgression);
  return clamp7(opts.categoryLevel ?? opts.entryProgression ?? 1);
}

export interface AchievementChip { id: string; text: string; at: string }

export function recentAchievementChips(state: GamesState, nowYear = new Date().getFullYear()): AchievementChip[] {
  const out: AchievementChip[] = [];
  const seen = new Set<string>();
  const fmt = (iso: string) => {
    const d = iso.slice(0, 10);
    const [y, m, day] = d.split('-').map(Number);
    const dt = new Date(y, m - 1, day);
    const mon = dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return y === nowYear ? mon : mon + ' ' + y;
  };
  for (const e of [...state.events].reverse()) {
    if (out.length >= 3) break;
    if (e.event === 'personal_best_set' && e.payload?.mode === GAME_CONTENT_IDS.z4 && !seen.has('pb')) {
      const s = Number(e.payload?.best_hold_s);
      out.push({ id: e.at + 'pb', text: `Max Hold best ${s} s · ${fmt(e.date)}`, at: e.at });
      seen.add('pb');
    } else if (e.event === 'game_mode_session_logged' && e.payload?.cleared && !seen.has('lvl')) {
      const cid = String(e.payload.mode ?? '');
      const tile = CONTENT_TO_TILE[cid];
      const name = GAME_MODES.find((m) => m.id === tile)?.name ?? 'Mode';
      out.push({ id: e.at + 'lv', text: `Level ${e.payload.level} · ${name} · ${fmt(e.date)}`, at: e.at });
      seen.add('lvl');
    }
  }
  if (out.length < 3 && state.streak.best >= 1 && !seen.has('st')) {
    const n = state.streak.current || state.streak.best;
    out.push({ id: 'streak', text: `Weekly streak · ${n} week${n === 1 ? '' : 's'}`, at: '0' });
  }
  return out.slice(0, 3);
}

export function modeDef(bundle: ContentBundle, id: GameModeId): any | null {
  const blocks = bundle.blocks['game-modes'] ?? [];
  const modes = blocks.find((b: any) => b.block === 'modes')?.modes ?? [];
  return modes.find((m: any) => m.id === GAME_CONTENT_IDS[id]) ?? null;
}

export function levelRow(def: any, level: number): any | null {
  return (def?.levels ?? []).find((l: any) => l.level === level) ?? null;
}

export function factLine(id: GameModeId, row: any, extras?: { best?: number | null; date?: string }): string {
  if (!row) return 'Off · not scheduled';
  if (id === 'z1') return `${row.bpm?.min_bpm}–${row.bpm?.max_bpm} BPM · ${row.rounds_target} rounds × ${row.beats_per_round} beats`;
  if (id === 'z2') return `Target total ${row.target_total_s} s · holds up to ${row.hold_cap_s} s`;
  if (id === 'z3') return `${row.target_reps} reps at ${row.bpm?.default_bpm} BPM`;
  if (id === 'z4') {
    const inc = row.max_pb_increment_s ?? 2;
    const target = maxHoldTarget(extras?.best ?? null, row.hold_cap_s, inc);
    const best = extras?.best;
    return best != null ? `Best ${best} s · target ${target} s · cap ${row.hold_cap_s} s` : `Cap ${row.hold_cap_s} s · 3 attempts`;
  }
  if (id === 'z5') return `${row.floors} floors · ${(row.floor_holds_s ?? []).join(', ')} s`;
  if (id === 'z6') return `4 blocks · hold budget ${row.hold_budget_s} s`;
  return 'Off · not scheduled';
}

export function achievementUnlocked(state: GamesState, spec: { type: string; event?: string; count?: number; where?: any; modes?: string[] }): boolean {
  if (spec.type === 'event_count') {
    const hits = state.events.filter((e) => e.event === spec.event && matchWhere(e.payload, spec.where));
    return hits.length >= (spec.count ?? 1);
  }
  if (spec.type === 'distinct_modes_logged') {
    const need = new Set(spec.modes ?? []);
    const got = new Set(state.events.filter((e) => e.event === 'game_mode_session_logged').map((e) => String(e.payload?.mode ?? '')));
    return [...need].filter((id) => got.has(id)).length >= (spec.count ?? need.size);
  }
  return false;
}

function matchWhere(payload: Record<string, unknown> | undefined, where: any): boolean {
  if (!where) return true;
  for (const [k, v] of Object.entries(where)) {
    if (k === 'min_gap_days') continue;
    if (payload?.[k] !== v) return false;
  }
  return true;
}

export interface SessionMeasures {
  roundsCompletedAtPace?: number;
  roundsTarget?: number;
  holdTotalS?: number;
  targetTotalS?: number;
  safetyStop?: boolean;
  reps?: number;
  targetReps?: number;
  attempts?: number[];
  targetHoldS?: number;
  newPb?: boolean;
  floorsCompleted?: number;
  floors?: number;
  blocksCompleted?: number;
  blocks?: number;
}

export function criteriaMetFor(mode: GameModeId, d: SessionMeasures): boolean {
  if (mode === 'z1') return (d.roundsCompletedAtPace ?? 0) >= (d.roundsTarget ?? Infinity);
  if (mode === 'z2') return !d.safetyStop && (d.holdTotalS ?? 0) >= (d.targetTotalS ?? Infinity);
  if (mode === 'z3') return (d.reps ?? 0) >= (d.targetReps ?? Infinity);
  if (mode === 'z4') {
    const reached = (d.attempts ?? []).some((s) => d.targetHoldS != null && s >= d.targetHoldS);
    return reached || !!d.newPb;
  }
  if (mode === 'z5') return (d.floorsCompleted ?? 0) >= (d.floors ?? Infinity);
  if (mode === 'z6') return (d.blocksCompleted ?? 0) >= (d.blocks ?? Infinity);
  return false;
}

export function bpmRangeForRow(row: any | null): { min_bpm: number; max_bpm: number } | null {
  const min = Number(row?.bpm?.min_bpm ?? row?.min_bpm);
  const max = Number(row?.bpm?.max_bpm ?? row?.max_bpm);
  if (!Number.isFinite(min) || !Number.isFinite(max)) return null;
  return { min_bpm: min, max_bpm: max };
}

export function sanitizeGameLevel(level: unknown): number {
  const n = typeof level === 'number' ? level : Number(level);
  if (!Number.isInteger(n) || n < 1 || n > 7) throw new Error('level must be an integer from 1 to 7');
  return n;
}

export function sanitizeGameDate(date: unknown, today: string): string {
  if (date == null || date === '') return today;
  if (!isIsoDate(date) || date > today) throw new Error('date must be a real YYYY-MM-DD on or before today');
  return date;
}

export function sanitizeHoldS(holdS: unknown, cap: number): number | undefined {
  if (holdS == null || holdS === '') return undefined;
  const n = typeof holdS === 'number' ? holdS : Number(holdS);
  const limit = Number.isFinite(cap) ? cap : 0;
  if (!Number.isFinite(n) || n < 0 || n > limit) throw new Error(`hold time must be a finite number from 0 to ${limit} seconds`);
  return n;
}

export function sanitizeLastBpm(bpm: unknown, range: { min_bpm: number; max_bpm: number } | null): number | null | undefined {
  if (bpm === undefined) return undefined;
  if (bpm === null || bpm === '') return null;
  const n = typeof bpm === 'number' ? bpm : Number(bpm);
  const bounds = range ? ` from ${range.min_bpm} to ${range.max_bpm}` : '';
  if (!Number.isFinite(n)) throw new Error(`last BPM must be a finite number${bounds}`);
  if (range && (n < range.min_bpm || n > range.max_bpm)) throw new Error(`last BPM must be a finite number${bounds}`);
  return n;
}

export interface GameRoundMeasuresInput extends SessionMeasures {
  fullRounds?: number;
  holdS?: number;
  safetyStop?: boolean;
  attempts?: number[];
  reps?: number;
  floorsCompleted?: number;
  blocksCompleted?: number;
  newPb?: boolean;
  measures?: SessionMeasures;
}

/** Build the measures used by criteriaMetFor from the saved round and the level row. The screen's criteriaMet flag is not used. */
export function measuresFromRound(mode: GameModeId, row: any | null, input: GameRoundMeasuresInput, bestHold: number | null): SessionMeasures {
  const src = input.measures ?? {};
  const safetyStop = !!input.safetyStop || !!src.safetyStop;
  const holdS = src.holdTotalS ?? input.holdS;
  const attempts = src.attempts ?? input.attempts;
  const computedPb = mode === 'z4' && holdS != null && !safetyStop && (bestHold == null || holdS > bestHold);
  const cap = Number(row?.hold_cap_s);
  const inc = row?.max_pb_increment_s ?? 2;
  return {
    roundsCompletedAtPace: src.roundsCompletedAtPace ?? input.fullRounds,
    roundsTarget: src.roundsTarget ?? row?.rounds_target,
    holdTotalS: holdS,
    targetTotalS: src.targetTotalS ?? row?.target_total_s,
    safetyStop,
    reps: src.reps ?? input.reps,
    targetReps: src.targetReps ?? row?.target_reps,
    attempts,
    targetHoldS: src.targetHoldS ?? (mode === 'z4' && Number.isFinite(cap) ? maxHoldTarget(bestHold, cap, inc) : undefined),
    newPb: src.newPb ?? input.newPb ?? computedPb,
    floorsCompleted: src.floorsCompleted ?? input.floorsCompleted,
    floors: src.floors ?? row?.floors ?? (Array.isArray(row?.floor_holds_s) ? row.floor_holds_s.length : undefined),
    blocksCompleted: src.blocksCompleted ?? input.blocksCompleted,
    blocks: src.blocks ?? 4,
  };
}


export interface GameModeSnap {
  id: GameModeId;
  contentId: string;
  badge: string;
  name: string;
  titleLines: string[];
  description: string;
  artClass: string;
  enabled: boolean;
  level: number;
  sessionLevel: number;
  stepBack: boolean;
  qualifying: number;
  fact: string;
  lastBpm: number | null;
  range: { min_bpm: number; max_bpm: number; default_bpm: number } | null;
  row: any;
  dailyBlocks?: string[];
  best: number | null;
}

export interface GamesSnapshot {
  modes: GameModeSnap[];
  muted: boolean;
  visualOnly: boolean;
  achievements: AchievementChip[];
  streak: GamesState['streak'] & { paused: boolean };
  today: string;
  safetyNotesAcknowledged: boolean;
  stopRule: string;
}


/** Keep the newest N events, plus anchors so personal bests, safety acknowledgement, and first-per-mode logs survive. */
export const GAME_EVENT_LOG_CAP = 80;
export const GAME_EVENT_ANCHORS = [
  'personal_best_set',
  'safety_notes_acknowledged',
  'returned_after_gap',
  'weekly_plan_completed',
  'sexual_rest_rule_met_week',
] as const;

export function compactGameEvents(events: GameEvent[], keepNewest = GAME_EVENT_LOG_CAP): GameEvent[] {
  if (events.length <= keepNewest) return events;
  const anchors = new Set<string>(GAME_EVENT_ANCHORS);
  const newest = events.slice(-keepNewest);
  const keep = new Set(newest);
  const seenMode = new Set<string>();
  for (const e of events) {
    if (anchors.has(e.event)) keep.add(e);
    if (e.event === 'game_mode_session_logged') {
      const m = String(e.payload?.mode ?? '');
      if (m && !seenMode.has(m)) { seenMode.add(m); keep.add(e); }
    }
  }
  return events.filter((e) => keep.has(e));
}

export function mergeGamesState(raw: any): GamesState {
  const base = defaultGamesState();
  if (!raw || typeof raw !== 'object') return base;
  const modes = { ...base.modes };
  for (const m of GAME_MODES) {
    const r = raw.modes?.[m.id];
    modes[m.id] = r && typeof r === 'object' ? { ...blankModeProgress(), ...r, enabled: r.enabled === true } : blankModeProgress();
  }
  return {
    modes,
    bests: raw.bests && typeof raw.bests === 'object' ? raw.bests : {},
    muted: !!raw.muted,
    visualOnly: !!raw.visualOnly,
    events: compactGameEvents(Array.isArray(raw.events) ? raw.events : []),
    streak: { current: 0, best: 0, lastWeek: null, graceWeeks: [], ...(raw.streak ?? {}) },
    lastSessionDate: raw.lastSessionDate ?? null,
    contributions: Array.isArray(raw.contributions) ? raw.contributions : [],
  };
}

export function buildGamesSnapshot(bundle: ContentBundle, state: GamesState, today: string, nowYear?: number): GamesSnapshot {
  const year = nowYear ?? Number(today.slice(0, 4));
  const modes: GameModeSnap[] = GAME_MODES.map((cat) => {
    const prog = state.modes[cat.id] ?? blankModeProgress();
    const def = modeDef(bundle, cat.id);
    const playLevel = sessionLevel(prog.level, prog.stepBackNext);
    const row = levelRow(def, playLevel);
    const best = state.bests[cat.id]?.best_hold_s ?? null;
    const blocks = cat.id === 'z6' ? dailyTrainingBlocks(today, playLevel) : undefined;
    const fact = factLine(cat.id, row, { best, date: today });
    const range = row?.bpm ? { min_bpm: row.bpm.min_bpm, max_bpm: row.bpm.max_bpm, default_bpm: row.bpm.default_bpm } : null;
    const lastBpm = prog.lastBpm != null && range ? clampBpm(prog.lastBpm, range) : range?.default_bpm ?? null;
    return {
      ...cat,
      enabled: prog.enabled === true,
      level: prog.level,
      sessionLevel: playLevel,
      stepBack: !!prog.stepBackNext,
      qualifying: prog.qualifyingDates.length,
      fact: prog.enabled ? fact : 'Off · not scheduled',
      lastBpm,
      range,
      row,
      dailyBlocks: blocks,
      best,
    };
  });
  const week = isoWeek(today);
  const paused = !!state.streak.lastWeek && state.streak.lastWeek !== week && state.streak.current > 0;
  return {
    modes,
    muted: state.muted,
    visualOnly: state.visualOnly,
    achievements: recentAchievementChips(state, year),
    streak: { ...state.streak, paused },
    today,
    safetyNotesAcknowledged: state.events.some((e) => e.event === 'safety_notes_acknowledged'),
    stopRule: gameStopRule(bundle),
  };
}

/** Caps from gm.progression_contribution: at most 2 optional phase days per ISO week, and never more than 1/3 of the current phase threshold. */
export const OPTIONAL_PHASE_DAYS_PER_WEEK = 2;
export function optionalPhaseDayCap(threshold: number): number {
  return Math.floor(Math.max(0, Number(threshold) || 0) / 3);
}

export interface OptionalContribution {
  date: string;
  category: string | null;
  phaseDay: boolean;
  categoryDay: boolean;
  notComfortable: boolean;
  safetyStop: boolean;
}

export function sessionCountsAsOptionalCompletion(s: { cleared?: boolean; allRounds?: boolean; criteriaMet?: boolean; fullRounds?: number }): boolean {
  return !!s.cleared || !!s.allRounds || !!s.criteriaMet || (s.fullRounds ?? 0) >= 1;
}

export function categoryKeyForMode(bundle: ContentBundle, id: GameModeId): string | null {
  const keys = modeDef(bundle, id)?.library_category_keys;
  if (!Array.isArray(keys) || !keys.length) return null;
  // Exact, case-sensitive category keys only.
  return typeof keys[0] === 'string' ? keys[0] : null;
}

export function planOptionalContribution(
  session: Pick<GameSession, 'date'> & Partial<GameSession>,
  ctx: {
    existingRealCompletion: boolean;
    existingCategoriesOnDay: string[];
    optionalPhaseDaysInWeek: number;
    optionalPhaseDaysInPhase: number;
    phaseThreshold: number;
    category: string | null;
  },
): OptionalContribution | null {
  if (session.practice) return null;
  const flags = !!session.safetyStop || !!session.notComfortable || (session.comfort ?? 5) <= 2;
  const completed = sessionCountsAsOptionalCompletion(session);
  if (!completed && !flags) return null;
  const category = ctx.category && ctx.category.length ? ctx.category : null;
  const alreadyCat = !!(category && ctx.existingCategoriesOnDay.some((c) => matchCategoryKey(c, category)));
  // Phase days: a clear or a stop after >= 1 full round, if this date is not already a real completion, within caps.
  let phaseDay = false;
  if (completed && !ctx.existingRealCompletion) {
    const weekOk = ctx.optionalPhaseDaysInWeek < OPTIONAL_PHASE_DAYS_PER_WEEK;
    const phaseOk = ctx.optionalPhaseDaysInPhase < optionalPhaseDayCap(ctx.phaseThreshold);
    phaseDay = weekOk && phaseOk;
  }
  const categoryDay = !!(category && completed && !alreadyCat);
  if (!phaseDay && !categoryDay && !flags) return null;
  return {
    date: session.date,
    category: categoryDay || flags ? category : null,
    phaseDay,
    categoryDay,
    notComfortable: flags,
    safetyStop: !!session.safetyStop,
  };
}

/** Sexual-track phase days from optional sessions (real completion days already counted separately). */
export function optionalPhaseLogs(contributions: OptionalContribution[]): { date: string; completed: boolean }[] {
  return contributions.filter((c) => c.phaseDay).map((c) => ({ date: c.date, completed: true }));
}

/** Category progress / recentFlags rows from optional sessions, at most one per category per day. */
export function optionalCategoryLogs(contributions: OptionalContribution[]): { date: string; category: string; completed: boolean; notComfortable: boolean }[] {
  const out: { date: string; category: string; completed: boolean; notComfortable: boolean }[] = [];
  const seen = new Set<string>();
  for (const c of contributions) {
    if (!c.category) continue;
    if (!c.categoryDay && !c.notComfortable) continue;
    const key = `${c.date}|${c.category}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ date: c.date, category: c.category, completed: true, notComfortable: c.notComfortable });
  }
  return out;
}
