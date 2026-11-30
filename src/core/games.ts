/** Optional game modes inside the sexual track. Off and unscheduled by default; never shown on Today. */
import type { ContentBundle } from './content/parse';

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

/** Average the last 8 tap intervals. A gap over 2s starts a new series. Two taps produce a value; it is only offered once there are 3 or more taps. */
export function tapTempo(tapsMs: number[], gapMs = 2000): { bpm: number | null; taps: number; offered: boolean } {
  const t = [...tapsMs].sort((a, b) => a - b);
  let series = t;
  if (t.length >= 2) {
    let start = 0;
    for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] > gapMs) start = i;
    series = t.slice(start);
  }
  const taps = series.length;
  if (taps < 2) return { bpm: null, taps, offered: false };
  const last = series.slice(Math.max(0, series.length - 8));
  const intervals: number[] = [];
  for (let i = 1; i < last.length; i++) intervals.push(last[i] - last[i - 1]);
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const bpm = mean > 0 ? 60000 / mean : null;
  return { bpm: bpm == null ? null : Math.round(bpm), taps, offered: taps >= 3 && bpm != null };
}

export function maxHoldTarget(best: number | null, cap: number, increment: number): number {
  const raw = best == null ? increment : best + increment;
  return Math.min(cap, Math.round(raw * 10) / 10);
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
  bests: Partial<Record<GameModeId, { best_hold_s: number; set_at: string; history: number[] }>>;
  muted: boolean;
  visualOnly: boolean;
  events: GameEvent[];
  streak: { current: number; best: number; lastWeek: string | null; graceWeeks: string[] };
  lastSessionDate: string | null;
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

  const prevBest = next.bests[session.mode]?.best_hold_s;
  if (session.holdS != null && !session.safetyStop && (prevBest == null || session.holdS > prevBest)) {
    const rec = next.bests[session.mode] ?? { best_hold_s: session.holdS, set_at: nowIso, history: [] };
    rec.history = [...(rec.history ?? []), session.holdS].slice(-8);
    rec.best_hold_s = session.holdS;
    rec.set_at = nowIso;
    next.bests[session.mode] = rec;
    emit('personal_best_set', { mode: GAME_CONTENT_IDS[session.mode], best_hold_s: session.holdS });
  } else if (session.holdS != null && !session.safetyStop) {
    const rec = next.bests[session.mode] ?? { best_hold_s: prevBest ?? session.holdS, set_at: nowIso, history: [] };
    rec.history = [...(rec.history ?? []), session.holdS].slice(-8);
    next.bests[session.mode] = rec;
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

  return { state: next, events: ev };
}

function weekParts(w: string): [number, number] {
  const [y, n] = w.split('-W').map(Number);
  return [y, n];
}
function weekDistance(a: string, b: string): number {
  const [ay, aw] = weekParts(a);
  const [by, bw] = weekParts(b);
  return (by - ay) * 52 + (bw - aw);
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
    if (e.event === 'personal_best_set' && !seen.has('pb')) {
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
    events: Array.isArray(raw.events) ? raw.events : [],
    streak: { current: 0, best: 0, lastWeek: null, graceWeeks: [], ...(raw.streak ?? {}) },
    lastSessionDate: raw.lastSessionDate ?? null,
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
  };
}
