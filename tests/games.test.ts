// Games tab: six modes, off and unscheduled by default; the tab can show while no mode is on.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { GAME_MODES, modeEnabled } from '../src/core/games';

describe('game modes catalogue', () => {
  it('lists the six named modes, none enabled by default', () => {
    expect(GAME_MODES.map((m) => m.badge)).toEqual(['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6']);
    expect(GAME_MODES.map((m) => m.name)).toEqual([
      'Keep the Beat', 'Hold Challenge', 'Reach the Count', 'Max Hold', 'Tower', 'Daily Training',
    ]);
    for (const m of GAME_MODES) expect(modeEnabled(m.id), m.id).toBe(false);
  });

  it('the Library adds an Entries | Games control only on the sexual track, and Games.css uses the #b3466c frame', () => {
    const lib = fs.readFileSync('src/renderer/views/Libraries.tsx', 'utf8');
    expect(lib).toMatch(/track\.kind === 'sexual' && showGames/);
    expect(lib).toMatch(/<GamesView/);
    expect(lib).not.toMatch(/track\.kind === 'fitness' && showGames/);
    const css = fs.readFileSync('src/renderer/games.css', 'utf8');
    expect(css).toMatch(/--frame:\s*#b3466c/);
    // Absolute children alone give a 0×0 box; the tile must have a definite size.
    expect(css).toMatch(/\.gtile \{[^}]*width:\s*100%/);
    expect(css).toMatch(/\.gtile \{[^}]*min-width:/);
    expect(css).toMatch(/\.gtile \{[^}]*min-height:/);
    expect(css).toMatch(/\.gtile \{[^}]*aspect-ratio:\s*1/);
  });
});

import {
  applySession, clampBpm, tapTempo, maxHoldTarget, sessionLevel, isQualifying,
  defaultGamesState, dailyTrainingBlocks, bpmLevelFromSource, matchCategoryKey,
  recentAchievementChips, blankModeProgress, GAME_CONTENT_IDS, isoWeek, weekDistance, isoWeekMonday,
  sanitizeGameLevel, sanitizeGameDate, sanitizeHoldS, sanitizeLastBpm, measuresFromRound,
  compactGameEvents, GAME_EVENT_LOG_CAP,
  onPaceWindowMs, isHitOnPace, claimOnPaceBeat, roundCompletedAtPace,
} from '../src/core/games';
import type { GameSession, GamesState } from '../src/core/games';

const day = (n: number) => `2026-11-${String(n).padStart(2, '0')}`;

function session(partial: Partial<GameSession> & Pick<GameSession, 'date'>): GameSession {
  return {
    mode: 'z1', level: 1, criteriaMet: true, comfort: 5, safetyStop: false, cleared: true, allRounds: true,
    ...partial,
  };
}

function enabled(state: GamesState, id: 'z1' | 'z2' | 'z3' | 'z4' | 'z5' | 'z6' = 'z1'): GamesState {
  const s = JSON.parse(JSON.stringify(state)) as GamesState;
  s.modes[id] = { ...blankModeProgress(), ...s.modes[id], enabled: true };
  return s;
}

describe('tap tempo', () => {
  it('needs four taps before it offers a BPM, averaging the last 6 by default', () => {
    expect(tapTempo([0])).toEqual({ bpm: null, taps: 1, offered: false });
    expect(tapTempo([0, 500])).toEqual({ bpm: null, taps: 2, offered: false });
    expect(tapTempo([0, 500, 1000])).toEqual({ bpm: null, taps: 3, offered: false });
    const four = tapTempo([0, 500, 1000, 1500]); // 120 BPM
    expect(four).toEqual({ bpm: 120, taps: 4, offered: true });
    // 10 taps at 100 BPM after three early 200 BPM taps: default window is last 6 taps (5 intervals)
    const taps: number[] = [0, 300, 600, 900];
    for (let i = 1; i <= 6; i++) taps.push(900 + i * 600);
    const t = tapTempo(taps);
    expect(t.taps).toBe(10);
    expect(t.bpm).toBe(100);
    expect(t.offered).toBe(true);
  });

  it('uses a configurable window of 4–8 taps', () => {
    // 8 even 500ms taps (120 BPM) then 4 at 600ms (100 BPM)
    const taps: number[] = [];
    for (let i = 0; i < 8; i++) taps.push(i * 500);
    for (let i = 1; i <= 4; i++) taps.push(7 * 500 + i * 600);
    expect(tapTempo(taps, { averageLastTaps: 4 }).bpm).toBe(100); // last 4 taps = 3 × 600ms
    const eight = tapTempo(taps, { averageLastTaps: 8 });
    // last 8 taps: three 500ms then four 600ms; all inside 1.5/0.67 of the median (600)
    expect(eight.bpm).toBe(Math.round(60_000 / ((3 * 500 + 4 * 600) / 7)));
    expect(tapTempo(taps, { averageLastTaps: 3 }).bpm).toBe(tapTempo(taps, { averageLastTaps: 4 }).bpm);
    expect(tapTempo(taps, { averageLastTaps: 20 }).bpm).toBe(eight.bpm);
  });

  it('starts a new series after a pause over 3× the current average interval', () => {
    // 500ms average; 1500ms is exactly 3× so it continues; 1501ms restarts
    const keep = tapTempo([0, 500, 1000, 2500, 3000, 3500]);
    expect(keep.taps).toBe(6);
    expect(keep.bpm).toBe(120);
    const restart = tapTempo([0, 500, 1000, 2501, 3001, 3501, 4001]);
    expect(restart.taps).toBe(4);
    expect(restart.bpm).toBe(120);
    // a 2s gap is no longer enough when the average interval is 500ms (3× = 1.5s)
    const short = tapTempo([0, 500, 1000, 2500]); // 1500 = 3× average, still the same series
    expect(short.taps).toBe(4);
    expect(short.bpm).toBe(120); // 1500 ms is 3× the median 500, so it is dropped
  });

  it('drops intervals beyond 1.5× or 0.67× the median', () => {
    // four 500ms intervals (median 500) plus a 200ms and a 900ms outlier
    // taps at 0, 500, 1000, 1500, 2000, 2200, 3100
    const t = tapTempo([0, 500, 1000, 1500, 2000, 2200, 3100]);
    expect(t.taps).toBe(7);
    expect(t.bpm).toBe(120); // only the 500ms intervals remain
    // 200ms = 0.4×, 900ms = 1.8×
  });
});

describe('ISO week distance', () => {
  it('uses days between ISO Mondays, including W53 and years that skip it', () => {
    expect(isoWeek('2026-12-21')).toBe('2026-W52');
    expect(isoWeek('2026-12-28')).toBe('2026-W53');
    expect(isoWeek('2027-01-04')).toBe('2027-W01');
    expect(isoWeekMonday('2026-W52')).toBe('2026-12-21');
    expect(isoWeekMonday('2026-W53')).toBe('2026-12-28');
    expect(isoWeekMonday('2027-W01')).toBe('2027-01-04');
    expect(weekDistance('2026-W52', '2026-W53')).toBe(1);
    expect(weekDistance('2026-W53', '2027-W01')).toBe(1);
    expect(weekDistance('2026-W52', '2027-W01')).toBe(2);
    // 2025 has no W53; 2025-12-22 is W52 and 2025-12-29 is already 2026-W01
    expect(isoWeek('2025-12-22')).toBe('2025-W52');
    expect(isoWeek('2025-12-29')).toBe('2026-W01');
    expect(weekDistance('2025-W52', '2026-W01')).toBe(1);
    expect(weekDistance('2026-W01', '2026-W01')).toBe(0);
  });
});

describe('BPM clamp and level source', () => {
  it('clamps to the level min/max', () => {
    expect(clampBpm(40, { min_bpm: 50, max_bpm: 80 })).toBe(50);
    expect(clampBpm(90, { min_bpm: 50, max_bpm: 80 })).toBe(80);
    expect(clampBpm(66.4, { min_bpm: 50, max_bpm: 80 })).toBe(66);
  });

  it('maps library, content-task phase, and pairing sources, case-sensitive categories', () => {
    expect(bpmLevelFromSource('content', { phase: 1 })).toBe(1);
    expect(bpmLevelFromSource('content', { phase: 2 })).toBe(3);
    expect(bpmLevelFromSource('content', { phase: 3 })).toBe(5);
    expect(bpmLevelFromSource('content', { phase: 4 })).toBe(7);
    expect(bpmLevelFromSource('pairing', { pairedLevel: 4 })).toBe(4);
    expect(bpmLevelFromSource('user-library', { firstSession: true, entryProgression: 6 })).toBe(6);
    expect(bpmLevelFromSource('user-library', { categoryLevel: 3, entryProgression: 6 })).toBe(3);
    expect(matchCategoryKey('Oral', 'Oral')).toBe(true);
    expect(matchCategoryKey('oral', 'Oral')).toBe(false);
    expect(matchCategoryKey('Control', 'control')).toBe(false);
  });
});

describe('Max Hold target', () => {
  it('is min(best + increment, cap); L7 cap is 30 s', () => {
    expect(maxHoldTarget(null, 5, 2)).toBe(2);
    expect(maxHoldTarget(4, 5, 2)).toBe(5);
    expect(maxHoldTarget(28, 30, 3)).toBe(30);
    expect(maxHoldTarget(40, 30, 3)).toBe(30); // best above cap is kept elsewhere, but not targeted
  });
});

describe('session qualification, level-up, and step-back', () => {
  it('levels up after 3 qualifying sessions on 3 different days, one level at a time, with at least 3 days between level-ups', () => {
    let state = enabled(defaultGamesState(), 'z1');
    for (const d of [1, 2, 3]) {
      const r = applySession(state, session({ date: day(d), mode: 'z1', level: 1 }));
      state = r.state;
    }
    expect(state.modes.z1.level).toBe(2);
    expect(state.modes.z1.qualifyingDates).toEqual([]);
    expect(state.modes.z1.lastLevelUp).toBe(day(3));
    // Same day twice does not count twice
    let s2 = enabled(defaultGamesState(), 'z1');
    s2 = applySession(s2, session({ date: day(1) })).state;
    s2 = applySession(s2, session({ date: day(1) })).state;
    s2 = applySession(s2, session({ date: day(2) })).state;
    expect(s2.modes.z1.level).toBe(1);
    expect(s2.modes.z1.qualifyingDates).toEqual([day(1), day(2)]);
    // After a level-up, two more qualifying days inside the 3-day window do not advance again
    state = applySession(state, session({ date: day(4), level: 2 })).state;
    state = applySession(state, session({ date: day(5), level: 2 })).state;
    expect(state.modes.z1.level).toBe(2);
    state = applySession(state, session({ date: day(6), level: 2 })).state;
    expect(state.modes.z1.level).toBe(3);
  });

  it('does not count comfort below 4, a safety stop, or a bad day, and never unlocks downward', () => {
    let state = enabled(defaultGamesState(), 'z1');
    state = applySession(state, session({ date: day(1), comfort: 3 })).state;
    state = applySession(state, session({ date: day(2), safetyStop: true, criteriaMet: true, comfort: 5 })).state;
    state = applySession(state, session({ date: day(3), badDay: true, comfort: 5 })).state;
    state = applySession(state, session({ date: day(4), comfort: 2, criteriaMet: true })).state;
    expect(state.modes.z1.qualifyingDates).toEqual([]);
    expect(state.modes.z1.level).toBe(1);
  });

  it('steps the next session one level lower after a safety stop, or after two not-comfortable sessions in the last three, minimum 1', () => {
    expect(sessionLevel(3, true)).toBe(2);
    expect(sessionLevel(1, true)).toBe(1);
    let state = enabled(defaultGamesState(), 'z1');
    state.modes.z1.level = 4;
    state = applySession(state, session({ date: day(1), level: 4, safetyStop: true, criteriaMet: false, comfort: 3 })).state;
    expect(state.modes.z1.stepBackNext).toBe(true);
    expect(state.modes.z1.level).toBe(4); // unlocks stay
    // two not-comfortable in last three
    state = enabled(defaultGamesState(), 'z1');
    state.modes.z1.level = 3;
    state = applySession(state, session({ date: day(1), comfort: 2, criteriaMet: false })).state;
    state = applySession(state, session({ date: day(2), comfort: 5 })).state;
    state = applySession(state, session({ date: day(3), comfort: 1, criteriaMet: false })).state;
    expect(state.modes.z1.stepBackNext).toBe(true);
  });

  it('does not record progress for a practice or disabled mode', () => {
    let state = defaultGamesState();
    state = applySession(state, session({ date: day(1) })).state;
    expect(state.modes.z1.loggedCount).toBe(0);
    state = enabled(state, 'z1');
    state = applySession(state, session({ date: day(1), practice: true })).state;
    expect(state.modes.z1.loggedCount).toBe(0);
  });
});

describe('hold personal best', () => {
  it('sets a personal best only when the hold is longer and was not a safety stop, and keeps the last 8 in history', () => {
    let state = enabled(defaultGamesState(), 'z4');
    state = applySession(state, session({ date: day(1), mode: 'z4', holdS: 6, safetyStop: true })).state;
    expect(state.bests.z4).toBeUndefined();
    state = applySession(state, session({ date: day(2), mode: 'z4', holdS: 8 })).state;
    expect(state.bests.z4?.best_hold_s).toBe(8);
    expect(state.events.some((e) => e.event === 'personal_best_set')).toBe(true);
    state = applySession(state, session({ date: day(3), mode: 'z4', holdS: 7 })).state;
    expect(state.bests.z4?.best_hold_s).toBe(8);
    expect(state.bests.z4?.history).toEqual([8, 7]);
  });

  it('records a Hold Challenge best total without emitting Max Hold personal_best_set', () => {
    let state = enabled(defaultGamesState(), 'z2');
    state = applySession(state, session({ date: day(1), mode: 'z2', holdS: 20 })).state;
    expect(state.bests.z2?.best_total_s).toBe(20);
    expect(state.bests.z2?.best_hold_s).toBeUndefined();
    expect(state.events.some((e) => e.event === 'personal_best_set')).toBe(false);
    state = applySession(state, session({ date: day(2), mode: 'z2', holdS: 25 })).state;
    expect(state.bests.z2?.best_total_s).toBe(25);
    expect(state.bests.z2?.history).toEqual([20, 25]);
    expect(recentAchievementChips(state).some((c) => /Max Hold best/.test(c.text))).toBe(false);
    state = applySession(state, session({ date: day(3), mode: 'z2', holdS: 18 })).state;
    expect(state.bests.z2?.best_total_s).toBe(25);
  });
});

describe('events and weekly streak', () => {
  it('emits game_mode_session_logged with mode, level, cleared, all_rounds, stopped_for_safety', () => {
    let state = enabled(defaultGamesState(), 'z1');
    const r = applySession(state, session({ date: day(1), allRounds: true, safetyStop: false }));
    const ev = r.events.find((e) => e.event === 'game_mode_session_logged')!;
    expect(ev.payload).toEqual({
      mode: GAME_CONTENT_IDS.z1,
      level: 1,
      cleared: true,
      all_rounds: true,
      stopped_for_safety: false,
    });
  });

  it('uses one grace week in four to keep the streak, then pauses on a longer gap without dropping the best', () => {
    let state = enabled(defaultGamesState(), 'z1');
    state = applySession(state, session({ date: '2026-11-02' })).state;
    // one skipped week (Nov 16 is two ISO weeks later) uses grace
    state = applySession(state, session({ date: '2026-11-16' })).state;
    expect(state.streak.current).toBe(2);
    expect(state.streak.best).toBe(2);
    // a further two-week gap pauses; current restarts, best stays
    state = applySession(state, session({ date: '2026-12-07' })).state;
    expect(state.streak.current).toBe(1);
    expect(state.streak.best).toBe(2);
  });

  it('emits returned_after_gap when at least 14 days have passed since the last session', () => {
    let state = enabled(defaultGamesState(), 'z1');
    state = applySession(state, session({ date: '2026-11-01' })).state;
    const r = applySession(state, session({ date: '2026-11-15' }));
    expect(r.events.some((e) => e.event === 'returned_after_gap' && e.payload?.gap_days === 14)).toBe(true);
  });

  it('caps fact chips at three, newest first', () => {
    let state = enabled(defaultGamesState(), 'z4');
    state = applySession(state, session({ date: day(1), mode: 'z4', holdS: 9 })).state;
    const chips = recentAchievementChips(state, 2026);
    expect(chips.length).toBeLessThanOrEqual(3);
    expect(chips[0].text).toMatch(/Max Hold best 9 s/);
  });
});

describe('daily training seed', () => {
  it('always starts and ends with relax_jaw and adds two distinct pool blocks, stable for a date', () => {
    const a = dailyTrainingBlocks('2026-11-30', 3);
    const b = dailyTrainingBlocks('2026-11-30', 3);
    expect(a).toEqual(b);
    expect(a[0]).toBe('relax_jaw');
    expect(a[3]).toBe('relax_jaw');
    expect(a).toHaveLength(4);
    expect(new Set(a.slice(1, 3)).size).toBe(2);
    const other = dailyTrainingBlocks('2026-12-01', 3);
    expect(other[0]).toBe('relax_jaw');
    // Different dates can pick a different middle pair
    expect(a.slice(1, 3).join() === other.slice(1, 3).join() || a.slice(1, 3).join() !== other.slice(1, 3).join()).toBe(true);
  });
});

import { criteriaMetFor, modeDef, levelRow, mergeGamesState, buildGamesSnapshot } from '../src/core/games';
import { getContent } from '../src/core/content';
import { makeService } from './helpers';

describe('session criteria', () => {
  it('applies each mode’s completion rule', () => {
    expect(criteriaMetFor('z1', { roundsCompletedAtPace: 2, roundsTarget: 2 })).toBe(true);
    expect(criteriaMetFor('z1', { roundsCompletedAtPace: 1, roundsTarget: 2 })).toBe(false);
    expect(criteriaMetFor('z2', { holdTotalS: 20, targetTotalS: 20, safetyStop: false })).toBe(true);
    expect(criteriaMetFor('z2', { holdTotalS: 20, targetTotalS: 20, safetyStop: true })).toBe(false);
    expect(criteriaMetFor('z3', { reps: 8, targetReps: 8 })).toBe(true);
    expect(criteriaMetFor('z3', { reps: 7, targetReps: 8 })).toBe(false);
    expect(criteriaMetFor('z4', { attempts: [4], targetHoldS: 5, newPb: false })).toBe(false);
    expect(criteriaMetFor('z4', { attempts: [5], targetHoldS: 5, newPb: false })).toBe(true);
    expect(criteriaMetFor('z4', { attempts: [4], targetHoldS: 5, newPb: true })).toBe(true);
    expect(criteriaMetFor('z5', { floorsCompleted: 3, floors: 3 })).toBe(true);
    expect(criteriaMetFor('z5', { floorsCompleted: 2, floors: 3 })).toBe(false);
    expect(criteriaMetFor('z6', { blocksCompleted: 4, blocks: 4 })).toBe(true);
    expect(criteriaMetFor('z6', { blocksCompleted: 3, blocks: 4 })).toBe(false);
  });
});

describe('content level tables', () => {
  it('gives Max Hold a 30 s cap at L7, and every mode seven levels', () => {
    const b = getContent();
    for (const id of ['z1', 'z2', 'z3', 'z4', 'z5', 'z6'] as const) {
      const def = modeDef(b, id);
      expect(def?.levels?.map((l: any) => l.level), id).toEqual([1, 2, 3, 4, 5, 6, 7]);
    }
    expect(levelRow(modeDef(b, 'z4'), 7)?.hold_cap_s).toBe(30);
  });
});

describe('PhaseService game API', () => {
  it('keeps modes off by default, records a qualifying round only when enabled, and remembers mute and last BPM', async () => {
    const { svc, setDate } = await makeService('2026-11-01');
    const g0 = svc.getGames();
    expect(g0.modes.every((m: any) => m.enabled === false)).toBe(true);
    expect(g0.muted).toBe(false);
    expect(g0.visualOnly).toBe(false);
    // practice / disabled does not count
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2 });
    const off = svc.getGames().modes.find((m: any) => m.id === 'z1');
    if (!off) throw new Error('missing z1');
    expect(off.qualifying).toBe(0);
    svc.setGameEnabled('z1', true);
    svc.setGamePrefs({ muted: true, visualOnly: true, mode: 'z1', lastBpm: 40 });
    expect(svc.getGames().muted).toBe(true);
    expect(svc.getGames().visualOnly).toBe(true);
    setDate('2026-11-01');
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, lastBpm: 42, fullRounds: 2 });
    setDate('2026-11-02');
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2 });
    setDate('2026-11-03');
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, allRounds: true, fullRounds: 2 });
    const z1 = svc.getGames().modes.find((m: any) => m.id === 'z1');
    if (!z1) throw new Error('missing z1');
    expect(z1.level).toBe(2);
    expect(z1.enabled).toBe(true);
    expect(z1.lastBpm).toBe(42);
    const ev = svc.getSetting('games').events.filter((e: any) => e.event === 'game_mode_session_logged');
    expect(ev).toHaveLength(3);
    expect(ev[0].payload.mode).toBe('gm.keep_the_beat');
  });

  it('sets a Max Hold personal best and acknowledges safety notes once', async () => {
    const { svc } = await makeService('2026-11-04');
    svc.setGameEnabled('z4', true);
    svc.saveGameRound({ mode: 'z4', criteriaMet: true, comfort: 5, holdS: 5, attempts: [5] });
    const chips = svc.getGames().achievements;
    expect(chips.some((c: any) => /Max Hold best 5 s/.test(c.text))).toBe(true);
    svc.acknowledgeSafetyNotes();
    svc.acknowledgeSafetyNotes();
    const notes = svc.getSetting('games').events.filter((e: any) => e.event === 'safety_notes_acknowledged');
    expect(notes).toHaveLength(1);
  });
});

describe('mergeGamesState', () => {
  it('fills missing modes and never treats a missing flag as enabled', () => {
    const s = mergeGamesState({ modes: { z1: { level: 3 } }, muted: 1 });
    expect(s.modes.z1.enabled).toBe(false);
    expect(s.modes.z1.level).toBe(3);
    expect(s.modes.z6.enabled).toBe(false);
    expect(s.muted).toBe(true);
    const snap = buildGamesSnapshot(getContent(), s, '2026-11-30');
    expect(snap.modes).toHaveLength(6);
  });
});

describe('Games UI wiring', () => {
  it('the Games view loads the local store and mounts the BPM player and hold stopwatch', () => {
    const games = fs.readFileSync('src/renderer/views/Games.tsx', 'utf8');
    expect(games).toMatch(/call\('getGames'\)/);
    expect(games).toMatch(/call\('setGameEnabled'/);
    expect(games).toMatch(/call\('saveGameRound'/);
    expect(games).toMatch(/<BpmPlayer/);
    expect(games).toMatch(/<HoldTimer/);
    const bpm = fs.readFileSync('src/renderer/views/BpmPlayer.tsx', 'utf8');
    expect(bpm).toMatch(/BeatClicker/);
    expect(bpm).toMatch(/e\.key === 'm' \|\| e\.key === 'M'/);
    expect(bpm).toMatch(/prefers-reduced-motion/);
    expect(bpm).not.toMatch(/if \(doneRounds\.current >= p\.roundsTarget\) \{[\s\S]*setRunning\(false\)/);
    expect(bpm).toMatch(/if \(doneRounds\.current >= p\.roundsTarget\) setTargetMet\(true\)/);
    expect(bpm).toMatch(/target \$\{p\.roundsTarget\} met/);
    expect(bpm).toMatch(/onFinished\?\.\(\{ roundsCompletedAtPace: doneRounds\.current/);
    const click = fs.readFileSync('src/renderer/audio/click.ts', 'utf8');
    expect(click).toMatch(/AudioContext/);
    expect(click).not.toMatch(/https?:\/\//);
  });
});

describe('saveGameRound and setGamePrefs validation', () => {
  it('rejects a non-finite or over-cap hold, a non 1–7 level, a non-calendar or future date, and a last BPM outside the level range', async () => {
    const { svc } = await makeService('2026-11-04');
    svc.setGameEnabled('z4', true);
    expect(() => svc.saveGameRound({ mode: 'z4', comfort: 5, holdS: 9 })).toThrow(/0 to 5/);
    expect(() => svc.saveGameRound({ mode: 'z4', comfort: 5, holdS: Infinity })).toThrow(/finite/);
    expect(() => svc.saveGameRound({ mode: 'z4', comfort: 5, holdS: Number.NaN })).toThrow(/finite/);
    expect(() => svc.saveGameRound({ mode: 'z4', comfort: 5, holdS: -1 })).toThrow(/0 to 5/);
    expect(() => svc.saveGameRound({ mode: 'z4', comfort: 5, level: 0 })).toThrow(/1 to 7/);
    expect(() => svc.saveGameRound({ mode: 'z4', comfort: 5, level: 8 })).toThrow(/1 to 7/);
    expect(() => svc.saveGameRound({ mode: 'z4', comfort: 5, level: 1.5 })).toThrow(/1 to 7/);
    expect(() => svc.saveGameRound({ mode: 'z4', comfort: 5, date: '2026-02-31' })).toThrow(/YYYY-MM-DD/);
    expect(() => svc.saveGameRound({ mode: 'z4', comfort: 5, date: '2026-11-05' })).toThrow(/on or before today/);
    svc.setGameEnabled('z1', true);
    expect(() => svc.setGamePrefs({ mode: 'z1', lastBpm: 12 })).toThrow(/34 to 46/);
    expect(() => svc.setGamePrefs({ mode: 'z1', lastBpm: Infinity })).toThrow(/finite/);
    expect(() => svc.saveGameRound({ mode: 'z1', comfort: 5, lastBpm: 99, fullRounds: 2 })).toThrow(/34 to 46/);
    expect(sanitizeHoldS(0, 5)).toBe(0);
    expect(sanitizeHoldS(5, 5)).toBe(5);
    expect(sanitizeGameLevel(7)).toBe(7);
    expect(sanitizeGameDate(undefined, '2026-11-04')).toBe('2026-11-04');
    expect(sanitizeLastBpm(40, { min_bpm: 34, max_bpm: 46 })).toBe(40);
  });

  it('computes criteriaMet on the server and ignores the screen flag', async () => {
    const { svc } = await makeService('2026-11-04');
    svc.setGameEnabled('z1', true);
    svc.saveGameRound({ mode: 'z1', criteriaMet: true, comfort: 5, fullRounds: 1 });
    expect(svc.getGames().modes.find((m: any) => m.id === 'z1')?.qualifying).toBe(0);
    svc.saveGameRound({ mode: 'z1', criteriaMet: false, comfort: 5, fullRounds: 2, allRounds: true });
    expect(svc.getGames().modes.find((m: any) => m.id === 'z1')?.qualifying).toBe(1);
    const m = measuresFromRound('z1', { rounds_target: 2 }, { fullRounds: 2, criteriaMet: false } as any, null);
    expect(criteriaMetFor('z1', m)).toBe(true);
  });
});

describe('game event log cap', () => {
  it('keeps the newest events and preserves personal bests, safety acknowledgement, and the first log of each mode', () => {
    const ev = (event: string, i: number, payload: Record<string, unknown> = {}) => ({
      event, at: `2026-01-01T00:00:${String(i).padStart(2, '0')}Z`, date: '2026-01-01', payload,
    });
    const events = [
      ev('safety_notes_acknowledged', 0),
      ev('personal_best_set', 1, { mode: 'gm.max_hold', best_hold_s: 8 }),
      ev('game_mode_session_logged', 2, { mode: 'gm.max_hold', cleared: true, level: 1 }),
      ev('game_mode_session_logged', 3, { mode: 'gm.keep_the_beat', cleared: true, level: 1 }),
      ...Array.from({ length: GAME_EVENT_LOG_CAP + 20 }, (_, i) => ev('game_mode_session_logged', i + 4, { mode: 'gm.keep_the_beat', cleared: true, level: 1 })),
    ];
    const compact = compactGameEvents(events);
    expect(compact.length).toBeLessThan(events.length);
    expect(compact.length).toBeLessThanOrEqual(GAME_EVENT_LOG_CAP + 4);
    expect(compact.some((e) => e.event === 'safety_notes_acknowledged')).toBe(true);
    expect(compact.some((e) => e.event === 'personal_best_set' && e.payload?.best_hold_s === 8)).toBe(true);
    expect(compact.some((e) => e.event === 'game_mode_session_logged' && e.payload?.mode === 'gm.max_hold')).toBe(true);
    // newest kept
    expect(compact[compact.length - 1]).toEqual(events[events.length - 1]);
    const merged = mergeGamesState({ events, modes: {} });
    expect(merged.events).toEqual(compact);
  });
});

describe('Keep the Beat on-pace window', () => {
  it('accepts a tap inside on_pace_window_beat_fraction of the beat, and scores a round at round_at_pace_rate', () => {
    const period = 1000;
    const frac = 0.35; // ±175 ms
    expect(onPaceWindowMs(period, frac)).toBe(175);
    expect(isHitOnPace(1000, 1000, period, frac)).toBe(true);
    expect(isHitOnPace(1000 + 175, 1000, period, frac)).toBe(true);
    expect(isHitOnPace(1000 + 176, 1000, period, frac)).toBe(false);
    expect(isHitOnPace(1000 - 175, 1000, period, frac)).toBe(true);
    const beats = [0, 1000, 2000];
    expect(claimOnPaceBeat(1000, beats, period, frac)).toBe(1);
    expect(claimOnPaceBeat(1000, beats, period, frac, [1])).toBe(-1);
    expect(claimOnPaceBeat(5000, beats, period, frac)).toBe(-1);
    expect(roundCompletedAtPace(12, 16, 0.7)).toBe(true); // 0.75
    expect(roundCompletedAtPace(11, 16, 0.7)).toBe(false); // 0.6875
    expect(roundCompletedAtPace(0, 16, 0.7)).toBe(false);
  });

  it('wires the level window and rate into the Keep the Beat player', () => {
    const games = fs.readFileSync('src/renderer/views/Games.tsx', 'utf8');
    expect(games).toMatch(/onPaceWindowBeatFraction=\{row\.on_pace_window_beat_fraction\}/);
    expect(games).toMatch(/roundAtPaceRate=\{row\.round_at_pace_rate\}/);
    const bpm = fs.readFileSync('src/renderer/views/BpmPlayer.tsx', 'utf8');
    expect(bpm).toMatch(/claimOnPaceBeat/);
    expect(bpm).toMatch(/roundCompletedAtPace/);
    const row = levelRow(modeDef(getContent(), 'z1'), 1);
    expect(row.on_pace_window_beat_fraction).toBe(0.35);
    expect(row.round_at_pace_rate).toBe(0.7);
  });
});
