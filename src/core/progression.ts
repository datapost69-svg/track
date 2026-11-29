/**
 * Sexual-track per-category progression with comfort hold.
 * - A normal completion counts toward the next level (every `advanceEvery` completions).
 * - A completion ticked "Completed, not comfortable" still counts as a completed day for the
 *   phase engine, but does NOT increase this category's level, and holds the next
 *   `holdSessions` normal completions as well.
 * - If `stepBackCount` of the last `stepBackWindow` sessions in a category were ticked,
 *   the category steps back one level (min 1) and that window is cleared.
 */
export interface ProgressionSettings {
  advanceEvery: number;   // normal completions per level increase
  levelStepPct: number;   // duration increase per level, % of base
  maxLevel: number;
  holdSessions: number;   // extra sessions held after a tick (0 = only the ticked one)
  stepBackCount: number;  // ticks within window that trigger a step back
  stepBackWindow: number; // sessions considered
  hipMobilitySessions: number; // logged hip-mobility fitness days before hip-gated library entries unlock
}
export const DEFAULT_PROGRESSION: ProgressionSettings = { advanceEvery: 2, levelStepPct: 10, maxLevel: 10, holdSessions: 0, stepBackCount: 2, stepBackWindow: 3, hipMobilitySessions: 10 };

export interface SessionLog { date: string; category: string; completed: boolean; notComfortable: boolean; }
export interface CategoryState { category: string; level: number; progress: number; holdRemaining: number; held: boolean; steppedBack: boolean; recentFlags: boolean[]; notComfortableCount: number; }

export function sanitizeProgression(p: Partial<ProgressionSettings>): ProgressionSettings {
  const s = { ...DEFAULT_PROGRESSION, ...p };
  const int = (v: number, min: number) => Math.max(min, Math.round(Number(v) || 0));
  s.advanceEvery = int(s.advanceEvery, 1); s.maxLevel = int(s.maxLevel, 1); s.holdSessions = int(s.holdSessions, 0);
  s.stepBackWindow = int(s.stepBackWindow, 1); s.stepBackCount = Math.min(s.stepBackWindow, int(s.stepBackCount, 1));
  s.levelStepPct = Math.max(0, Number(s.levelStepPct) || 0);
  s.hipMobilitySessions = int(s.hipMobilitySessions, 0);
  return s;
}

export function computeCategoryLevels(logs: SessionLog[], settings: Partial<ProgressionSettings> = {}): Map<string, CategoryState> {
  const s = sanitizeProgression(settings);
  const out = new Map<string, CategoryState>();
  const sorted = logs.filter((l) => l.completed && l.category).sort((a, b) => a.date.localeCompare(b.date));
  for (const l of sorted) {
    const st = out.get(l.category) ?? { category: l.category, level: 1, progress: 0, holdRemaining: 0, held: false, steppedBack: false, recentFlags: [], notComfortableCount: 0 };
    st.steppedBack = false;
    st.recentFlags = [...st.recentFlags, l.notComfortable].slice(-s.stepBackWindow);
    if (l.notComfortable) {
      st.notComfortableCount++;
      st.held = true;
      st.progress = 0;
      st.holdRemaining = s.holdSessions;
      if (st.recentFlags.filter(Boolean).length >= s.stepBackCount) {
        st.level = Math.max(1, st.level - 1);
        st.steppedBack = true;
        st.recentFlags = [];
      }
    } else if (st.holdRemaining > 0) {
      st.holdRemaining--;
      st.held = true;
    } else {
      st.held = false;
      st.progress++;
      if (st.progress >= s.advanceEvery) { st.progress = 0; st.level = Math.min(s.maxLevel, st.level + 1); }
    }
    out.set(l.category, st);
  }
  return out;
}

/** Duration for a session at a level. Level 1 = base. */
export function scaledMinutes(base: number, level: number, s: Partial<ProgressionSettings> = {}): number {
  const p = sanitizeProgression(s);
  return Math.round(base * (1 + (p.levelStepPct / 100) * (level - 1)));
}
