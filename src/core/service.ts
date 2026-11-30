import type { Db } from './db';
import type { CompletionLog, FoodEntry, Item, LibraryEntry, NutritionSettings, Track, TrackKind } from './types';
import { migrate } from './schema';
import { seed, inferTimeOfDay, extraMealAllergens } from './seed';
import { ALLERGENS, ALLERGEN_IDS, parseAllergyText } from './allergens';
export { HAIR_PRESETS };
import { toISODate, addDays, daysBetween, isIsoDate } from './dates';
import { evaluatePhase, defaultThresholds, thresholdFor, type PhaseEvaluation } from './phase';
import { eligibleEntries, entryIneligibleReason } from './eligibility';
import { seededRng } from './rng';
import { DEFAULT_NUTRITION, clampFloor, computeBalancedTarget, dayStatus, evaluateReduction, type IntakeDay } from './nutrition';
import { DEFAULT_PROGRESSION, computeCategoryLevels, sanitizeProgression, scaledMinutes, type ProgressionSettings } from './progression';
import { buildFitnessSession, buildGenericSession, buildLifestyleChecklist, buildMealPlan, findReplacement, subCategoryOf, subCategoryLabel, MAX_SERVINGS, sumMacros, type GenResult } from './generators';
import { SAFETY_TASK } from './programme';
import { DEFAULT_SCHEDULE, parseTime, blocksForDate, scheduleUnits, findSlot, sanitizeSchedule, toMin, isoWeekday, type ScheduleSettings, type Unit } from './scheduler';
import { defaultBurn, netCalories, projectGoal, setupTarget, stepsToKcal, streaks, type Sex, bodyInputErrors, goalWeightError, profileWeightError, roundKg, minGoalWeight, weightUnitFactor, WEIGHT_GOAL_MAX_KG, WEIGHT_LOG_MIN_KG, WEIGHT_LOG_MAX_KG, normalizeWeightUnit, parseWeightKg } from './body';
import { seedContent, importUserLibrary } from './contentSeed';
import { getContent, DATA_PROGRAMMES } from './content';
import { explainEntry, explainTarget, explainMilestone } from './why';
import { tableRows } from './content/parse';
import { formatTimerTemplate, migrateTimerTemplate } from './timer';
import { GAME_MODES, applySession, buildGamesSnapshot, mergeGamesState, sessionLevel, categoryKeyForMode, planOptionalContribution, optionalPhaseLogs, optionalCategoryLogs, isoWeek, modeDef, levelRow, savedHoldCap, bpmRangeForRow, sanitizeGameLevel, sanitizeGameDate, sanitizeHoldS, sanitizeLastBpm, measuresFromRound, criteriaMetFor, compactGameEvents, type GameModeId, type Comfort, type GamesState, type GameSession, type OptionalContribution, type SessionMeasures } from './games';
import { weekSpan, weekPlanIsComplete, isPacedSexualEntry, isPacedSexualCategory, restDaysInWeek, weekEventAlreadyEmitted, MIN_REST_DAYS_PER_WEEK, WEEKLY_PLAN_COMPLETED, SEXUAL_REST_RULE_MET_WEEK, type PlannedWeekItem } from './weekEvents';
import { adaptExercises, activeTasks, dueTasks, applyBudget, taskPriority, resolveFrequency, lockReason, planWeek, type ProgTask, type Answers, type Locks } from './programme';
import { questions as contentQuestions, mapAnswers, validateAnswers, mealAllowed, type SetupPlan } from './questionnaire';
import { applyLimits, PAIR_EXERCISES, isHipGated } from './pairing';
import { SAFETY_NOTES } from './userLibrary';
import { evaluateGoal, hairEtaFromLogs, type Milestone } from './goals';
import { normalizeDirection, suggestOutfit, nextBuys, distinctOutfits, CATEGORIES as WARDROBE_CATEGORIES, type Piece } from './wardrobe';
import { HAIR_PRESETS, hairPreset, presetPlan, hairStage, hairEta } from './hair';
import { seededRng as rngFor } from './rng';
import { SKINCARE_ORDER, ACTIVE_CATEGORIES, STALE_DAYS_DEFAULT, STALE_DAYS_MIN, STALE_DAYS_MAX, shortName, productItemName, customProductItemName, offerViews, priceLine, filterProducts, compareRows, lowStock, type Filters } from './products';
import { BH_AREAS, CREAM, bhMethods, bhPresets, configFromPreset, configFromOldAnswer, matchingPreset, methodsFor, matrixRow, nextDue, dueGroups, stepInterval, summaryLines, methodTitle, areaLabel, type BhConfig, type BhGoal } from './bodyHair';
import { MAKEUP_LEVELS, MAKEUP_ALWAYS, MAKEUP_CATEGORY_LEVEL } from './aesthetic';
import { CUSTOM, SECTIONS as AES_SECTIONS, PRESET_FIELDS, appHairPreset as appHairPresetId, lookHairSuggest, aestheticBundles, aestheticBundle, migratePresetId, effectiveBundle, presetFill, sectionChips, planSwitch, withOverride, type Override } from './aesthetic';
import { pickRotation } from './rotation';

const hashText = (t: string) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return `${t.length}:${h >>> 0}`; };
const ALL_PROGRAMMES = ['nutrition', 'fitness', 'sexual-wellness', 'skincare', 'haircare', 'body-hair', 'posture-gait', 'voice', 'style', 'decor'];
const CONTENT_SOURCES = ['content', 'pairing', 'hair-preset', 'body-hair'];
/** Content body-hair session tasks the body-hair routine replaces once it is set up (aftercare moves into the card). */
const BH_ROUTINE_REPLACES = ['bh.l1.trim', 'bh.l1.shave', 'bh.l1.aftercare', 'bh.l3.patch', 'bh.l3.depilatory', 'bh.l3.wax', 'bh.l3.epilate'];
const j = (s: any, d: any) => { try { return s == null ? d : JSON.parse(s); } catch { return d; } };

function rowToTrack(r: any): Track {
  return { id: r.id, key: r.key, name: r.name, kind: r.kind, phase: r.phase, maxPhase: r.max_phase, thresholds: j(r.thresholds, []), confirmAdvance: !!r.confirm_advance, hold: !!r.hold, sessionSize: r.session_size, phaseStartedOn: r.phase_started_on, archived: !!r.archived, sortOrder: r.sort_order };
}
function rowToItem(r: any): Item & { size: number | null; sizeUnit: string } { return { id: r.id, name: r.name, category: r.category, minPhase: r.min_phase, available: !!r.available, custom: !!r.custom, notes: r.notes, size: r.size ?? null, sizeUnit: r.size_unit ?? '' }; }
function rowToEntry(r: any): LibraryEntry {
  return { id: r.id, trackId: r.track_id, name: r.name, description: r.description, minPhase: r.min_phase, maxPhase: r.max_phase ?? null, requiredItemIds: j(r.required_item_ids, []), data: j(r.data, {}), userAuthored: !!r.user_authored, active: !!r.active };
}
function rowToLog(r: any): CompletionLog & { size: number | null } { return { id: r.id, trackId: r.track_id, date: r.date, completed: !!r.completed, durationMin: r.duration_min ?? null, rating: r.rating ?? null, notes: r.notes, notComfortable: !!r.not_comfortable, category: r.category ?? null, size: r.size ?? null }; }

export interface Profile { name: string; heightCm: number | null; weightKg: number | null; age: number | null; sex: Sex | null; activity: number | null; deficit: number | null; goalWeight: number | null; method: 'manual' | 'calculated' | null }
const DEFAULT_PROFILE: Profile = { name: '', heightCm: null, weightKg: null, age: null, sex: null, activity: null, deficit: null, goalWeight: null, method: null };

/** Burn estimate for a fitness entry (explicit value wins). */
export function entryBurn(e: LibraryEntry): number { return e.data?.burnKcal != null ? Number(e.data.burnKcal) : defaultBurn(e.data?.category, e.data?.minutes); }

function weeklyTimes(e: LibraryEntry, svc: any): number { return resolveFrequency(e.data.frequency, { bundle: getContent(), answers: svc.getProgramme().answers }).times ?? 1; }

const ROUTINE_CHUNK = 30;
/** A paired warm-up ends 15–60 minutes before its session; otherwise the pair moves together or both go to Unscheduled. */
export const PAIR_MIN_GAP = 15, PAIR_MAX_GAP = 60;
/** Meal time windows around the preferred time, inside the waking day. */
function MEAL_WINDOW(slot: string, pref: number, W: number, S: number) {
  const span: Record<string, [number, number]> = { breakfast: [60, 150], lunch: [90, 120], snack: [120, 120], dinner: [90, 150] };
  const [b, a] = span[slot] ?? [120, 120];
  return { earliest: Math.max(W, pref - b), latestEnd: Math.min(S, pref + a + 30), widen: 60 };
}
/** Plan note when meals allowed by the diet and allergy settings can't reach the calorie floor. */
export function belowFloorNote(planned: number, floor: number, suggestion: FloorSuggestion | null = null) {
  return { planned, floor, suggestion, text: `Planned meals: ${planned} kcal, below your ${floor} kcal floor. No more meals fit your diet and allergy settings; add one of your own or change those settings.` };
}
/** The allowed meal, or extra serving of a planned meal, that brings the day closest to the floor. */
export interface FloorSuggestion { entryId: number; name: string; kind: 'meal' | 'serving'; kcal: number; total: number }
/** Selection key: body-hair categories that share a skincare category name get their own key. */
const SKINCARE_PRODUCT_CATS = new Set(['cleanser', 'toner', 'moisturiser', 'spf', 'exfoliant', 'vitamin_c', 'serum', 'retinoid', 'eye', 'lip', 'body']);
export function selKeyFor(p: { programme?: string; category: string }) { return p.programme === 'body-hair-maintenance' && SKINCARE_PRODUCT_CATS.has(p.category) ? `bodyhair_${p.category}` : p.category; }
/** Selection key → the Items entry (content id) a pick ticks; unmapped keys get their own "pick:<key>" item. */
export const PICK_ITEM: Record<string, string> = {
  cleanser: 'skin.cleanser_gentle', moisturiser: 'skin.moisturiser', spf: 'skin.spf30', body: 'skin.body_moisturiser', lip: 'skin.lip_spf',
  exfoliant: 'skin.bha_aha', vitamin_c: 'skin.vitc_serum', retinoid: 'skin.retinoid_low',
  heat_protect: 'hair.heat_protect', hair_texture_spray: 'hair.styling_light', hair_clay: 'hair.styling_light', curl_definer: 'hair.styling_light', smoothing_cream: 'hair.styling_light',
  razor: 'bh.razor', shaving_gel: 'bh.shave_gel', trimmer: 'bh.trimmer', body_groomer: 'bh.trimmer', depilatory_cream: 'bh.depilatory', aftercare: 'bh.moisturiser', bodyhair_exfoliant: 'bh.exfoliant',
};
function pickItemCategory(programme?: string) { return programme === 'hair-presets' ? 'haircare' : programme === 'makeup' ? 'makeup' : programme === 'body-hair-maintenance' ? 'body-hair' : 'skincare'; }

function sessionPlayLevel(s: GamesState, id: GameModeId): number {
  const m = s.modes[id];
  return sessionLevel(m?.level ?? 1, !!m?.stepBackNext);
}

export class PhaseService {
  constructor(public db: Db, private clock: () => Date = () => new Date(), private onChange: () => void = () => {}) {}

  /**
   * The user's own library is never bundled: it is imported at runtime (setup or Settings → Import library file)
   * into the local DB. `userLibraryText` is only for tests and the screenshot run's demo library.
   */
  init(userLibraryText = '') {
    migrate(this.db); seed(this.db, this.today()); seedContent(this.db, this.today());
    // Settings migration: blocked times without a type become 'standard' (meals allowed inside).
    const sch = (this.getSetting('schedule', null) as any);
    if (sch && Array.isArray(sch.blocks) && sch.blocks.some((b: any) => b && !b.type)) this.setSetting('schedule', { ...sch, blocks: sch.blocks.map((b: any) => ({ ...b, type: b?.type === 'hard' ? 'hard' : 'standard' })) });
    // Data migration: the hip gate is decided from each imported entry's own fields (body areas, intensity), not its name.
    if (!this.db.get("SELECT 1 FROM flags WHERE key='userlib.hipgate.fields'")) this.db.tx(() => {
      for (const r of this.db.all<any>("SELECT id, data FROM library_entries WHERE content_id LIKE 'ul:%'")) {
        const d = j(r.data, {} as any); const g = isHipGated({ bodyAreas: d.bodyAreas, intensity: d.intensity, hipGate: d.hipGateExplicit ?? null });
        if (!!d.hipGate !== g) this.db.run('UPDATE library_entries SET data=? WHERE id=?', [JSON.stringify({ ...d, hipGate: g }), r.id]);
      }
      this.db.run("INSERT INTO flags (key, set_on) VALUES ('userlib.hipgate.fields', ?)", [this.today()]);
    });
    // #15: weights saved in lb/st by earlier versions were read as kg; convert them once.
    if (!this.db.get("SELECT 1 FROM flags WHERE key='weights.kg.v1'")) this.db.tx(() => {
      for (const r of this.db.all<any>("SELECT id, value, unit, notes FROM measurements WHERE kind='Weight'")) {
        const f = weightUnitFactor(r.unit); if (f == null || f === 1) continue;
        this.db.run("UPDATE measurements SET value=?, unit='kg', notes=? WHERE id=?", [Math.round(r.value * f * 10) / 10, [r.notes, `entered as ${r.value} ${r.unit}`].filter(Boolean).join(' · '), r.id]);
      }
      this.db.run("INSERT INTO flags (key, set_on) VALUES ('weights.kg.v1', ?)", [this.today()]);
    });
    // After the kg conversion: legacy goal directions compare the target with the current weight in kg.
    this.migrateGoalDirections();
    // N7: setups saved before balancerNoCut existed: an eating-disorder "yes" turns off reductions and balancer cuts, as setup does now.
    if (!this.db.get("SELECT 1 FROM flags WHERE key='nutrition.ed.v1'")) this.db.tx(() => {
      const q = this.getSetting('questionnaire', null) as any;
      if (q && q['q.eating_disorder'] && q['q.eating_disorder'] !== 'no') {
        const s = this.getNutritionSettings();
        if (!s.balancerNoCut || s.reductionStep !== 0) this.db.run("INSERT INTO settings (key, value) VALUES ('nutrition', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [JSON.stringify({ ...s, balancerNoCut: true, reductionStep: 0 })]);
      }
      this.db.run("INSERT INTO flags (key, set_on) VALUES ('nutrition.ed.v1', ?)", [this.today()]);
    });
    this.migrateAllergies();
    this.migrateSelectionKeys();
    this.migrateStyleDirections();
    this.migrateAestheticIds();
    if (userLibraryText && this.getSetting('userLibraryHash', null) !== hashText(userLibraryText)) this.importUserLibraryText(userLibraryText);
    return this;
  }
  today() { return toISODate(this.clock()); }
  private changed() { this.onChange(); }

  // ---------------- settings ----------------
  getNutritionSettings(): NutritionSettings {
    const r = this.db.get<{ value: string }>("SELECT value FROM settings WHERE key='nutrition'");
    return { ...DEFAULT_NUTRITION, ...j(r?.value, {}) };
  }
  updateNutritionSettings(patch: Partial<NutritionSettings>): NutritionSettings {
    const s = { ...this.getNutritionSettings(), ...patch };
    s.calorieFloor = clampFloor(s.calorieFloor);
    s.calorieTarget = Math.max(s.calorieFloor, Math.round(s.calorieTarget));
    s.tolerance = Math.max(0, s.tolerance); s.sustainedDays = Math.max(1, Math.round(s.sustainedDays));
    s.reductionStep = Math.max(0, s.reductionStep); s.overWindow = Math.max(1, Math.round(s.overWindow));
    s.overDays = Math.max(1, Math.min(s.overWindow, Math.round(s.overDays))); s.balancerMaxAdjust = Math.max(0, s.balancerMaxAdjust);
    this.db.run("INSERT INTO settings (key, value) VALUES ('nutrition', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [JSON.stringify(s)]);
    this.db.run('UPDATE calorie_targets SET target=MAX(target, ?) WHERE date >= ?', [s.calorieFloor, this.today()]);
    if (patch.calorieTarget != null) this.db.run('UPDATE calorie_targets SET target=? WHERE date >= ?', [s.calorieTarget, this.today()]);
    this.changed();
    return s;
  }
  getSetting(key: string, def: any = null) { return j(this.db.get<{ value: string }>('SELECT value FROM settings WHERE key=?', [key])?.value, def); }
  setSetting(key: string, value: any) { this.db.run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', [key, JSON.stringify(value)]); this.changed(); }
  getAppearance(): { theme: string; showWhy: boolean; showGames: boolean; crimsonMigrated?: boolean } {
    const stored = this.getSetting('appearance', {}) ?? {};
    // One-time move of existing installs to Crimson (decision 1). A later choice of Rose, Lilac or Night sticks.
    if (!stored.crimsonMigrated) {
      const next = { showWhy: true, showGames: true, ...stored, theme: 'crimson', crimsonMigrated: true };
      this.setSetting('appearance', next);
      return { theme: 'crimson', showWhy: next.showWhy !== false, showGames: next.showGames !== false, crimsonMigrated: true };
    }
    return { theme: 'crimson', showWhy: true, showGames: true, ...stored };
  }
  setAppearance(a: { theme?: string; showWhy?: boolean; showGames?: boolean }) { this.setSetting('appearance', { ...this.getAppearance(), ...a }); return this.getAppearance(); }

  private gamesState(): GamesState { return mergeGamesState(this.getSetting('games', null)); }
  private setGamesState(s: GamesState) { this.setSetting('games', s); this.changed(); }
  getGames() { return buildGamesSnapshot(getContent(), this.gamesState(), this.today()); }
  setGameEnabled(id: GameModeId, enabled: boolean) {
    if (!GAME_MODES.some((m) => m.id === id)) throw new Error('unknown mode');
    const s = this.gamesState();
    s.modes[id] = { ...s.modes[id], enabled: !!enabled };
    this.setGamesState(s);
    return this.getGames();
  }
  setGamePrefs(p: { muted?: boolean; visualOnly?: boolean; mode?: GameModeId; lastBpm?: number | null }) {
    const s = this.gamesState();
    if (p.muted != null) s.muted = !!p.muted;
    if (p.visualOnly != null) s.visualOnly = !!p.visualOnly;
    if (p.mode && GAME_MODES.some((m) => m.id === p.mode) && p.lastBpm !== undefined) {
      const row = levelRow(modeDef(getContent(), p.mode), s.modes[p.mode]?.level ?? 1);
      const bpm = sanitizeLastBpm(p.lastBpm, bpmRangeForRow(row));
      s.modes[p.mode].lastBpm = bpm === undefined ? s.modes[p.mode].lastBpm : bpm;
    }
    this.setGamesState(s);
    return this.getGames();
  }
  saveGameRound(input: {
    mode: GameModeId; level?: number; criteriaMet?: boolean; comfort: Comfort; safetyStop?: boolean;
    badDay?: boolean; notComfortable?: boolean; allRounds?: boolean; cleared?: boolean; holdS?: number; fullRounds?: number; practice?: boolean; date?: string;
    lastBpm?: number | null;
    attempts?: number[]; reps?: number; floorsCompleted?: number; blocksCompleted?: number; newPb?: boolean;
    measures?: SessionMeasures;
  }) {
    if (!GAME_MODES.some((m) => m.id === input.mode)) throw new Error('unknown mode');
    const comfort = Number(input.comfort);
    if (!Number.isInteger(comfort) || comfort < 1 || comfort > 5) throw new Error('comfort must be 1 to 5');
    const s = this.gamesState();
    const date = sanitizeGameDate(input.date, this.today());
    const level = input.level != null ? sanitizeGameLevel(input.level) : sessionPlayLevel(s, input.mode);
    const row = levelRow(modeDef(getContent(), input.mode), level);
    const cap = savedHoldCap(input.mode, row);
    const holdS = sanitizeHoldS(input.holdS, cap);
    const range = bpmRangeForRow(row);
    const lastBpm = sanitizeLastBpm(input.lastBpm, range);
    if (lastBpm !== undefined) s.modes[input.mode].lastBpm = lastBpm;
    const safetyStop = !!input.safetyStop;
    const measures = measuresFromRound(input.mode, row, { ...input, holdS, safetyStop }, s.bests[input.mode]?.best_hold_s ?? null);
    const criteriaMet = criteriaMetFor(input.mode, measures);
    const session: GameSession = {
      date,
      mode: input.mode,
      level,
      criteriaMet,
      comfort: comfort as Comfort,
      safetyStop,
      badDay: !!input.badDay,
      notComfortable: !!input.notComfortable,
      allRounds: !!input.allRounds,
      cleared: input.cleared ?? criteriaMet,
      holdS,
      fullRounds: input.fullRounds,
      practice: !!input.practice,
    };
    const r = applySession(s, session, this.nowIso());
    const contributed = r.events.length > 0 && this.applyOptionalProgression(r.state, session);
    this.setGamesState(r.state);
    if (contributed) {
      const sex = this.listTracks().find((tr) => tr.kind === 'sexual');
      if (sex) this.evaluateTrack(sex.id);
    }
    this.syncWeekAchievementEvents(session.date, 0);
    return { ...this.getGames(), logged: r.events.length > 0, events: r.events };
  }

  /** Optional game sessions may add a sexual-track completion day and category progress, within caps; they never become required plan items. */
  private applyOptionalProgression(state: GamesState, session: GameSession): boolean {
    const sex = this.listTracks().find((t) => t.kind === 'sexual');
    if (!sex) return false;
    const date = session.date;
    const existing = this.getLog(sex.id, date);
    const real = !!(existing && existing.completed);
    const existingCats = real && existing?.category ? [existing.category] : [];
    const prior = (state.contributions ?? []).filter((c) => c.date === date);
    for (const c of prior) if (c.category && !existingCats.includes(c.category)) existingCats.push(c.category);
    const week = isoWeek(date);
    const optionalPhaseDaysInWeek = (state.contributions ?? []).filter((c) => c.phaseDay && isoWeek(c.date) === week && c.date !== date).length;
    const optionalPhaseDaysInPhase = (state.contributions ?? []).filter((c) => c.phaseDay && c.date >= sex.phaseStartedOn && c.date !== date).length;
    const contrib = planOptionalContribution(session, {
      existingRealCompletion: real || prior.some((c) => c.phaseDay),
      existingCategoriesOnDay: existingCats,
      optionalPhaseDaysInWeek,
      optionalPhaseDaysInPhase,
      phaseThreshold: thresholdFor(sex),
      category: categoryKeyForMode(getContent(), session.mode),
    });
    if (!contrib) return false;
    state.contributions = [...(state.contributions ?? []).filter((c) => !(c.date === date && c.category === contrib.category)), contrib];
    return contrib.phaseDay;
  }
  acknowledgeSafetyNotes() {
    const s = this.gamesState();
    if (s.events.some((e) => e.event === 'safety_notes_acknowledged')) return this.getGames();
    const ev = { event: 'safety_notes_acknowledged', at: this.nowIso(), date: this.today(), payload: {} };
    s.events.push(ev);
    s.events = compactGameEvents(s.events);
    this.setGamesState(s);
    return this.getGames();
  }

  getProgressionSettings(): ProgressionSettings { return sanitizeProgression(this.getSetting('progression', DEFAULT_PROGRESSION)); }
  updateProgressionSettings(patch: Partial<ProgressionSettings>): ProgressionSettings { const p = sanitizeProgression({ ...this.getProgressionSettings(), ...patch }); this.setSetting('progression', p); return p; }
  categoryLevels(trackId: number) {
    return [...computeCategoryLevels(this.categorySessionLogs(trackId), this.getProgressionSettings()).values()];
  }

  getScheduleSettings(): ScheduleSettings {
    const s = this.getSetting('schedule', {});
    return sanitizeSchedule({ ...DEFAULT_SCHEDULE, ...s, prefs: { ...DEFAULT_SCHEDULE.prefs, ...(s.prefs ?? {}) }, blocks: s.blocks ?? [] });
  }
  updateScheduleSettings(patch: Partial<ScheduleSettings>): ScheduleSettings {
    // Blocked times need a readable start and end, different from each other, and at least one day; refused at save.
    if (patch.blocks) {
      const errs: string[] = [];
      patch.blocks.forEach((b, i) => {
        const name = `Blocked time ${i + 1}${b?.label ? ` (${b.label})` : ''}`;
        const st = parseTime(b?.start, -1), en = parseTime(b?.end, -1);
        if (st < 0 || en < 0) errs.push(`${name}: enter both a start and an end time.`);
        else if (st === en) errs.push(`${name}: start and end can't be the same time.`);
        if (!Array.isArray(b?.days) || !b.days.some((d) => d >= 1 && d <= 7)) errs.push(`${name}: pick at least one day.`);
      });
      if (errs.length) throw new Error(errs.join(' '));
    }
    const cur = this.getScheduleSettings();
    const s: ScheduleSettings = { ...cur, ...patch, prefs: { ...cur.prefs, ...(patch.prefs ?? {}) }, blocks: (patch.blocks ?? cur.blocks).map((b, i) => ({ id: b.id || `b${Date.now()}${i}`, label: b.label || 'Blocked', days: (b.days ?? []).filter((d) => d >= 1 && d <= 7), start: b.start, end: b.end, type: b.type === 'hard' ? 'hard' as const : 'standard' as const })), mealsAnytime: patch.mealsAnytime ?? cur.mealsAnytime ?? false };
    this.setSetting('schedule', s);
    // Re-flow auto-placed items from today on; manual moves are kept.
    this.db.run('DELETE FROM timeline WHERE date >= ? AND manual = 0', [this.today()]);
    this.changed();
    return s;
  }

  // ---------------- profile / setup ----------------
  getProfile(): Profile { return { ...DEFAULT_PROFILE, ...this.getSetting('profile', {}) }; }
  isSetupDone(): boolean { return !!this.getSetting('setupDone', false); }
  previewSetup(p: { weightKg: number; heightCm: number; age: number; sex: Sex; activity: number; deficit: number; floor?: number }) {
    return setupTarget(p, clampFloor(p.floor ?? this.getNutritionSettings().calorieFloor));
  }
  /** First-run setup: manual target, or Mifflin–St Jeor TDEE − deficit, clamped to the floor. */
  completeSetup(input: Partial<Profile> & { method: 'manual' | 'calculated'; manualTarget?: number; floor?: number }) {
    const floor = clampFloor(input.floor ?? this.getNutritionSettings().calorieFloor);
    let target: number;
    if (input.method === 'manual') target = Math.max(floor, Math.round(Number(input.manualTarget) || 0));
    else { const errs = bodyInputErrors(input); if (errs.length) throw new Error(errs.join(' ')); target = setupTarget({ weightKg: +input.weightKg!, heightCm: +input.heightCm!, age: +input.age!, sex: input.sex as Sex, activity: +input.activity!, deficit: +(input.deficit ?? 0) }, floor).target; }
    const gw = goalWeightError(input.goalWeight ?? null, input.heightCm ?? this.getProfile().heightCm); if (gw) throw new Error(gw);
    const profile: Profile = { ...this.getProfile(), ...input, method: input.method } as Profile;
    delete (profile as any).manualTarget; delete (profile as any).floor;
    this.setSetting('profile', profile);
    this.updateNutritionSettings({ calorieFloor: floor, calorieTarget: target });
    if (profile.weightKg) {
      const today = this.today();
      if (!this.db.get("SELECT 1 FROM measurements WHERE kind='Weight' AND date=?", [today])) this.addMeasurement({ date: today, kind: 'Weight', value: profile.weightKg, unit: 'kg' });
    }
    this.setSetting('setupDone', true);
    return { target, floor };
  }
  saveProfile(patch: Partial<Profile>) {
    const next = { ...this.getProfile(), ...patch };
    const gw = goalWeightError(next.goalWeight, next.heightCm); if (gw) throw new Error(gw);
    if (Object.prototype.hasOwnProperty.call(patch, 'weightKg')) {
      const we = profileWeightError(next.weightKg); if (we) throw new Error(we);
      if (next.weightKg != null && (next.weightKg as any) !== '') next.weightKg = roundKg(Number(next.weightKg));
    }
    this.setSetting('profile', next); return this.getProfile(); }
  latestWeight(): number | null { return this.db.get<any>("SELECT value FROM measurements WHERE kind='Weight' ORDER BY date DESC, id DESC LIMIT 1")?.value ?? this.getProfile().weightKg; }
  goalProjection(): { goal: number; date: string } | null {
    const goal = this.getProfile().goalWeight;
    if (goal == null) return null;
    const pts = this.db.all<any>("SELECT date, value FROM measurements WHERE kind='Weight'");
    const d = projectGoal(pts, goal, this.today());
    return d ? { goal, date: d } : null;
  }

  // ---------------- tracks & phases (background only) ----------------
  listTracks(includeArchived = false): Track[] {
    return this.db.all(`SELECT * FROM tracks ${includeArchived ? '' : 'WHERE archived=0'} ORDER BY sort_order, id`).map(rowToTrack);
  }
  getTrack(id: number): Track { const r = this.db.get('SELECT * FROM tracks WHERE id=?', [id]); if (!r) throw new Error(`track ${id} not found`); return rowToTrack(r); }
  addTrack(name: string, maxPhase = 4, kind: TrackKind = 'custom'): Track {
    const key = `custom-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4)}`;
    const order = (this.db.get<{ m: number }>('SELECT MAX(sort_order) AS m FROM tracks')?.m ?? 0) + 1;
    const id = this.db.run('INSERT INTO tracks (key, name, kind, max_phase, thresholds, session_size, phase_started_on, sort_order) VALUES (?,?,?,?,?,?,?,?)',
      [key, name.trim() || 'Track', kind, maxPhase, JSON.stringify(defaultThresholds(maxPhase)), 3, this.today(), order]);
    this.db.run('INSERT INTO phase_history (track_id, changed_on, from_phase, to_phase, reason) VALUES (?,?,?,?,?)', [id, this.today(), null, 1, 'created']);
    this.changed();
    return this.getTrack(id);
  }
  updateTrack(id: number, patch: Partial<Pick<Track, 'name' | 'maxPhase' | 'thresholds' | 'confirmAdvance' | 'hold' | 'sessionSize' | 'archived' | 'sortOrder'>>): Track {
    const t = { ...this.getTrack(id), ...patch };
    t.maxPhase = Math.max(1, Math.round(t.maxPhase));
    t.thresholds = Array.from({ length: Math.max(1, t.maxPhase - 1) }, (_, i) => Math.max(1, Math.round(t.thresholds[i] ?? t.thresholds[t.thresholds.length - 1] ?? 7)));
    this.db.run('UPDATE tracks SET name=?, max_phase=?, thresholds=?, confirm_advance=?, hold=?, session_size=?, archived=?, sort_order=?, phase=MIN(phase, ?) WHERE id=?',
      [t.name, t.maxPhase, JSON.stringify(t.thresholds), t.confirmAdvance ? 1 : 0, t.hold ? 1 : 0, Math.max(0, t.sessionSize), t.archived ? 1 : 0, t.sortOrder, t.maxPhase, id]);
    this.evaluateTrack(id);
    this.changed();
    return this.getTrack(id);
  }
  private isSexualTrack(trackId: number): boolean { return this.getTrack(trackId).kind === 'sexual'; }
  private sexualContributions(): OptionalContribution[] { return this.gamesState().contributions ?? []; }
  private trackLogs(trackId: number) {
    const rows = this.db.all<any>('SELECT date, completed FROM completion_logs WHERE track_id=?', [trackId]).map((r) => ({ date: r.date, completed: !!r.completed }));
    if (!this.isSexualTrack(trackId)) return rows;
    return [...rows, ...optionalPhaseLogs(this.sexualContributions())];
  }
  private categorySessionLogs(trackId: number, before?: string) {
    const rows = this.db.all<any>('SELECT date, category, completed, not_comfortable FROM completion_logs WHERE track_id=?' + (before ? ' AND date<?' : ''), before ? [trackId, before] : [trackId])
      .map((r) => ({ date: r.date, category: r.category ?? '', completed: !!r.completed, notComfortable: !!r.not_comfortable }));
    if (!this.isSexualTrack(trackId)) return rows;
    const extra = optionalCategoryLogs(this.sexualContributions()).filter((l) => !before || l.date < before);
    const seen = new Set(rows.filter((r) => r.completed && r.category).map((r) => `${r.date}|${r.category}`));
    for (const l of extra) {
      const key = `${l.date}|${l.category}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push(l);
    }
    return rows;
  }

  evaluateTrack(trackId: number): PhaseEvaluation {
    const t = this.getTrack(trackId);
    const ev = evaluatePhase(t, this.trackLogs(trackId));
    if (ev.action === 'advance') { this.setPhase(trackId, t.phase + 1, 'auto', addDays(this.today(), 1)); return this.evaluateTrack(trackId); }
    return ev;
  }
  private setPhase(trackId: number, to: number, reason: string, countFrom = this.today()) {
    const t = this.getTrack(trackId);
    to = Math.max(1, Math.min(t.maxPhase, to));
    if (to === t.phase) return;
    this.db.run('UPDATE tracks SET phase=?, phase_started_on=? WHERE id=?', [to, countFrom, trackId]);
    this.db.run('INSERT INTO phase_history (track_id, changed_on, from_phase, to_phase, reason) VALUES (?,?,?,?,?)', [trackId, this.today(), t.phase, to, reason]);
  }
  advancePhase(trackId: number) { const t = this.getTrack(trackId); const ev = evaluatePhase(t, this.trackLogs(trackId)); this.setPhase(trackId, t.phase + 1, ev.ready ? 'confirmed' : 'manual', ev.ready ? addDays(this.today(), 1) : this.today()); this.changed(); return this.phaseStatus(); }
  stepBack(trackId: number) { const t = this.getTrack(trackId); this.setPhase(trackId, t.phase - 1, 'step back'); this.changed(); return this.phaseStatus(); }
  setHold(trackId: number, hold: boolean) { return this.updateTrack(trackId, { hold }); }
  phaseStatus() {
    return this.listTracks().map((t) => ({
      track: t,
      evaluation: this.evaluateTrack(t.id),
      history: this.db.all('SELECT changed_on AS date, from_phase AS fromPhase, to_phase AS toPhase, reason FROM phase_history WHERE track_id=? ORDER BY id DESC', [t.id]),
    }));
  }

  // ---------------- items ----------------
  listItems() { return this.db.all('SELECT * FROM items ORDER BY category, name').map(rowToItem); }
  private itemMap() { return new Map(this.listItems().map((i) => [i.id, i])); }
  saveItem(it: Partial<Item & { size: number | null; sizeUnit: string }> & { name: string }) {
    const size = it.size === undefined || it.size === null || (it.size as any) === '' ? null : Number(it.size);
    const id = it.id
      ? (this.db.run('UPDATE items SET name=?, category=?, min_phase=?, available=?, notes=?, size=?, size_unit=? WHERE id=?', [it.name, it.category ?? 'general', it.minPhase ?? 1, it.available ? 1 : 0, it.notes ?? '', size, it.sizeUnit ?? '', it.id]), it.id)
      : this.db.run('INSERT INTO items (name, category, min_phase, available, custom, notes, size, size_unit) VALUES (?,?,?,?,1,?,?,?)', [it.name, it.category ?? 'general', it.minPhase ?? 1, it.available ? 1 : 0, it.notes ?? '', size, it.sizeUnit ?? '']);
    this.changed();
    return rowToItem(this.db.get('SELECT * FROM items WHERE id=?', [id]));
  }
  setItemAvailable(id: number, available: boolean) { this.db.run('UPDATE items SET available=? WHERE id=?', [available ? 1 : 0, id]); this.changed(); }
  deleteItem(id: number) { this.db.run('DELETE FROM items WHERE id=?', [id]); this.changed(); }

  // ---------------- library ----------------
  listEntries(trackId?: number): (LibraryEntry & { eligibleReason: string | null })[] {
    const items = this.itemMap();
    const tracks = new Map(this.listTracks(true).map((t) => [t.id, t]));
    const rows = trackId ? this.db.all('SELECT * FROM library_entries WHERE track_id=? ORDER BY name', [trackId]) : this.db.all('SELECT * FROM library_entries ORDER BY track_id, name');
    return rows.map(rowToEntry).map((e) => ({ ...e, eligibleReason: entryIneligibleReason(e, tracks.get(e.trackId)?.phase ?? 1, items) }));
  }
  saveEntry(e: Partial<LibraryEntry> & { trackId: number; name: string }): LibraryEntry {
    const vals = [e.name, e.description ?? '', e.minPhase ?? 1, e.maxPhase ?? null, JSON.stringify(e.requiredItemIds ?? []), JSON.stringify(e.data ?? {}), e.active === false ? 0 : 1];
    const id = e.id
      ? (this.db.run('UPDATE library_entries SET name=?, description=?, min_phase=?, max_phase=?, required_item_ids=?, data=?, active=?, user_authored=1 WHERE id=?', [...vals, e.id]), e.id)
      : this.db.run('INSERT INTO library_entries (name, description, min_phase, max_phase, required_item_ids, data, active, track_id, user_authored) VALUES (?,?,?,?,?,?,?,?,1)', [...vals, e.trackId]);
    this.changed();
    return rowToEntry(this.db.get('SELECT * FROM library_entries WHERE id=?', [id]));
  }
  deleteEntry(id: number) { this.db.run('DELETE FROM library_entries WHERE id=?', [id]); this.changed(); }

  // ---------------- calories (net = eaten − burned) ----------------
  eatenFor(date: string) { return sumMacros(this.foodFor(date)); }
  burnedFor(date: string): number { return Math.round(this.db.get<any>('SELECT COALESCE(SUM(kcal),0) AS k FROM burn_entries WHERE date=?', [date])?.k ?? 0); }
  /** Days with food logged only; intake is NET. Days with nothing logged are ignored. */
  intakeDays(): IntakeDay[] {
    const cur = this.getNutritionSettings().calorieTarget;
    return this.db.all<any>(`SELECT f.date AS date, SUM(f.kcal) AS eaten,
        (SELECT COALESCE(SUM(b.kcal),0) FROM burn_entries b WHERE b.date=f.date) AS burned,
        (SELECT target FROM calorie_targets t WHERE t.date<=f.date ORDER BY t.date DESC LIMIT 1) AS target
      FROM food_entries f GROUP BY f.date ORDER BY f.date`)
      .map((r) => ({ date: r.date, intake: netCalories(r.eaten, r.burned), target: r.target ?? cur }));
  }
  targetFor(date: string): number {
    const row = this.db.get<{ target: number }>('SELECT target FROM calorie_targets WHERE date=?', [date]);
    const s = this.getNutritionSettings();
    if (row) return Math.max(clampFloor(s.calorieFloor), row.target);
    if (date < this.today()) return this.db.get<any>('SELECT target FROM calorie_targets WHERE date<? ORDER BY date DESC LIMIT 1', [date])?.target ?? s.calorieTarget;
    const last = this.db.get<{ d: string }>('SELECT MAX(date) AS d FROM calorie_targets WHERE reduced=1')?.d ?? null;
    const r = evaluateReduction(this.intakeDays(), s, date, last);
    this.db.run('INSERT INTO calorie_targets (date, target, reduced, paused, reason) VALUES (?,?,?,?,?)', [date, r.target, r.reduced ? 1 : 0, r.paused ? 1 : 0, r.reason]);
    if (r.target !== s.calorieTarget) this.db.run("UPDATE settings SET value=? WHERE key='nutrition'", [JSON.stringify({ ...s, calorieTarget: r.target })]);
    return r.target;
  }
  targetStatus(date: string) { return this.db.get('SELECT date, target, reduced, paused, reason FROM calorie_targets WHERE date=?', [date]) ?? null; }
  balancerLog(limit = 30) { return this.db.all('SELECT * FROM balancer_log ORDER BY date DESC LIMIT ?', [limit]); }

  // ---------------- plans ----------------
  private previousPlan(trackId: number, date: string): number[] {
    const r = this.db.get<any>('SELECT entry_ids FROM day_plans WHERE track_id=? AND date<? ORDER BY date DESC LIMIT 1', [trackId, date]);
    return j(r?.entry_ids, []);
  }
  private lastUsed(trackId: number, date: string): Map<number, string> {
    const m = new Map<number, string>();
    for (const r of this.db.all<any>('SELECT date, entry_ids FROM day_plans WHERE track_id=? AND date<? ORDER BY date', [trackId, date])) for (const id of j(r.entry_ids, [])) m.set(id, r.date);
    return m;
  }
  /** Fitness size drops by one when few recent planned days were completed. */
  private recentCompletionAdjust(trackId: number, date: string): number {
    const from = addDays(date, -7);
    const planned = this.db.get<any>('SELECT COUNT(*) AS n FROM day_plans WHERE track_id=? AND date>=? AND date<?', [trackId, from, date])?.n ?? 0;
    const done = this.db.get<any>('SELECT COUNT(*) AS n FROM completion_logs WHERE track_id=? AND completed=1 AND date>=? AND date<?', [trackId, from, date])?.n ?? 0;
    return planned >= 3 && done / planned < 0.3 ? -1 : 0;
  }
  // ---------------- programme (imported content) ----------------
  getProgramme(): { programmes: string[]; answers: Answers; locks: Locks; lines: string[]; dailyMinutes: number | null; diet: string | null; allergies: string[]; allergyText: string[]; allergyReview: { word: string; mappedTo: string[] }[]; renting: boolean; gearMaterials: string[]; hairPreset: string | null; skinRecheckOn: string | null } {
    return { programmes: ALL_PROGRAMMES, answers: {}, locks: { actives: false, ipl: false, voice: false, pelvicFloor: false }, lines: [], dailyMinutes: null, diet: null, allergies: [], allergyText: [], allergyReview: [], renting: false, gearMaterials: [], hairPreset: null, skinRecheckOn: null, ...this.getSetting('programme', {}) };
  }
  setFlag(key: string, date = this.today()) { this.db.run('INSERT INTO flags (key, set_on) VALUES (?,?) ON CONFLICT(key) DO NOTHING', [key, date]); }
  clearFlag(key: string) { this.db.run('DELETE FROM flags WHERE key=?', [key]); }
  private flagsFor(date: string): Set<string> {
    const f = new Set(this.db.all<any>('SELECT key FROM flags WHERE set_on<=?', [date]).map((r) => r.key as string));
    // Derived skincare gates: one new active at a time; "stable" after 30 days.
    const life = this.listTracks(true).find((t) => t.kind === 'lifestyle');
    if (life) {
      const firsts = ['skin.l3.vitc', 'skin.l3.retinoid_start', 'skin.l3.barrier', 'skin.l3.acid_weekly'].map((c) => this.contentDates(life.id, c, date)[0]).filter(Boolean) as string[];
      if (firsts.some((d) => daysBetween(d, date) < 30)) f.add('active_started_within:30');
      if (firsts.some((d) => daysBetween(d, date) >= 30)) f.add('active_stable:30');
    }
    return f;
  }
  /** Dates (< date unless inclusive) on which the entry with this content id was ticked on its track. */
  private contentDates(trackId: number, contentId: string, before: string, inclusive = false): string[] {
    const e = this.db.get<any>('SELECT id FROM library_entries WHERE content_id=?', [contentId]);
    if (!e) return [];
    return this.db.all<any>(`SELECT date, checked FROM day_plans WHERE track_id=? AND date ${inclusive ? '<=' : '<'} ? ORDER BY date`, [trackId, before])
      .filter((r) => (j(r.checked, []) as number[]).includes(e.id)).map((r) => r.date);
  }
  /** All dates an entry was ticked, any track. */
  entryDates(entryId: number, upTo = this.today()): string[] {
    return this.db.all<any>('SELECT date, checked FROM day_plans WHERE date<=? ORDER BY date', [upTo]).filter((r) => (j(r.checked, []) as number[]).includes(entryId)).map((r) => r.date);
  }
  private toProgTask(e: LibraryEntry): ProgTask & { entry: LibraryEntry } {
    return { id: e.data.contentId, programme: e.data.programme, level: e.minPhase, title: e.name, frequency: e.data.frequency, minutes: e.data.minutes ?? 0, applies_to: e.data.applies_to, requires: e.data.requires, replaces: e.data.replaces ?? undefined, safety: e.data.safety ?? undefined, items: e.data.itemsContent ?? [], entry: e };
  }
  /** Plain list of the equipment an entry is missing: required items not ticked, or 'one of' a set. */
  private missingItemsText(e: LibraryEntry, items: Map<number, any>): string {
    const req = e.requiredItemIds.map((id) => items.get(id)).filter((it) => !it || !it.available || it.minPhase > this.getTrack(e.trackId).phase).map((it) => it?.name ?? 'an item no longer in your list');
    const any: number[] = e.data?.itemsAny ?? [];
    const anyTxt = any.length && !any.some((id) => items.get(id)?.available) ? [`one of ${any.map((id) => items.get(id)?.name).filter(Boolean).join(' / ')}`] : [];
    return [...new Set([...req, ...anyTxt])].join(', ');
  }
  private itemsAnyOk(e: LibraryEntry, items: Map<number, any>) { const any: number[] = e.data?.itemsAny ?? []; return !any.length || any.some((id) => items.get(id)?.available); }
  private goalPulled(): Set<string> { const out = new Set<string>(); for (const g of this.db.all<any>("SELECT pulls FROM goals WHERE status='active'")) for (const id of j(g.pulls, [])) out.add(id); return out; }
  /** Due imported tasks for a track/date (levels, answers, locks, goals, frequencies, gates). */
  /** Active imported tasks for a track (levels, answers, locks, goal pulls); frequency not applied. */
  private activeContent(t: Track, entries: LibraryEntry[]) {
    const prog = this.getProgramme(); const pulled = this.goalPulled();
    const content = entries.filter((e) => e.data?.source === 'content' && e.data.frequency);
    let tasks = content.map((e) => this.toProgTask(e));
    if (prog.hairPreset) tasks = tasks.filter((x) => x.id !== 'hair.l3.trim'); // the preset's own trim task replaces it
    const mkl = this.makeupLevel().level;
    const cfg = { programmes: [...new Set([...prog.programmes, ...tasks.filter((x) => pulled.has(x.id)).map((x) => x.programme)])], answers: prog.answers, locks: prog.locks, ...(mkl ? { levels: { makeup: { level: mkl, always: MAKEUP_ALWAYS } } } : {}) };
    const act = activeTasks(tasks, t.phase, cfg, getContent()).filter((x) => prog.programmes.includes(x.programme) || pulled.has(x.id));
    return { act, prog, pulled };
  }
  private dueContent(t: Track, entries: LibraryEntry[], date: string, sessionToday: (k: 'fitness' | 'sexual') => boolean) {
    const { act, prog, pulled } = this.activeContent(t, entries);
    const ctx = { date, lookToday: this.lookDays().includes(date), lastDone: (id: string) => this.contentDates(t.id, id, date).at(-1) ?? null, firstDone: (id: string) => this.contentDates(t.id, id, date)[0] ?? null, flags: this.flagsFor(date), sessionToday, bundle: getContent(), answers: prog.answers, goalPulled: pulled };
    const due = dueTasks(act, ctx);
    // Overflow from yesterday's time budget is carried over.
    const prevMeta = j(this.db.get<any>('SELECT meta FROM day_plans WHERE track_id=? AND date=?', [t.id, addDays(date, -1)])?.meta, {});
    for (const cid of prevMeta.overflow ?? []) { const x = act.find((a) => a.id === cid); if (x && !due.some((d) => d.task.id === cid)) due.push({ task: x, reason: 'carried over from yesterday' }); }
    return due.map((d) => ({ entry: d.task.entry, reason: d.reason, priority: taskPriority(d.task, resolveFrequency(d.task.frequency, { bundle: getContent(), answers: prog.answers })), minutes: d.task.minutes }));
  }
  private eligibleFor(t: Track) {
    const items = this.itemMap();
    // Makeup with a level set: its own level decides (activeTasks filters by it), not the lifestyle phase.
    const mk = t.kind === 'lifestyle' && this.makeupLevel().level ? 4 : null;
    return this.listEntries(t.id).filter((e) => entryIneligibleReason(e, mk && e.data?.programme === 'makeup' ? Math.max(t.phase, mk) : t.phase, items) === null).filter((e) => this.itemsAnyOk(e, items));
  }
  private isWeekly(e: LibraryEntry) { return resolveFrequency(e.data?.frequency ?? { type: 'daily' }, { bundle: getContent(), answers: this.getProgramme().answers }).type === 'times_per_week'; }
  /** Minutes of today's safety/daily lifestyle tasks plus the daily hair-goal styling. */
  private lifeDailyMinutes(date: string) {
    const t = this.listTracks().find((x) => x.kind === 'lifestyle'); if (!t) return 0;
    const el = this.eligibleFor(t);
    return this.dueContent(t, el, date, () => false).filter((d) => d.priority <= 1).reduce((a, d) => a + (d.minutes ?? 0), 0)
      + el.filter((e) => e.data?.source === 'hair-preset' && !e.data.everyDays).reduce((a, e) => a + (e.data.minutes ?? 0), 0);
  }
  /**
   * Daily-minutes budget left for the fitness and sexual sessions once the daily basics are counted:
   * safety and daily lifestyle tasks, the daily sexual-wellness basics and the hair-goal styling. null = no budget set.
   */
  sessionBudget(date: string): number | null {
    const B = this.getProgramme().dailyMinutes; if (!B) return null;
    let base = 0;
    for (const t of this.listTracks().filter((x) => x.kind === 'lifestyle' || x.kind === 'sexual')) {
      const el = this.eligibleFor(t);
      base += this.dueContent(t, el, date, () => false).filter((d) => d.priority <= 1).reduce((a, d) => a + (d.minutes ?? 0), 0);
      if (t.kind === 'lifestyle') base += el.filter((e) => e.data?.source === 'hair-preset' && !e.data.everyDays).reduce((a, e) => a + (e.data.minutes ?? 0), 0);
    }
    return Math.max(0, B - base);
  }
  /**
   * The fitness session for a date: one per day from the weekly plan (planWeek), swapped for a shorter
   * session or skipped when it doesn't fit the session budget. Read-only.
   */
  fitnessSessionFor(date: string): { entry: LibraryEntry | null; planned: LibraryEntry | null; reason: string; week: (string | null)[]; budget: number | null } {
    const fit = this.listTracks().find((x) => x.kind === 'fitness');
    if (!fit) return { entry: null, planned: null, reason: 'no fitness track', week: Array(7).fill(null), budget: null };
    const el = this.eligibleFor(fit);
    const { act } = this.activeContent(fit, el);
    const weekly = act.filter((x) => this.isWeekly(x.entry) && el.some((e) => e.id === x.entry.id));
    const week = planWeek(weekly.map((x) => ({ id: x.id, times: resolveFrequency(x.frequency, { bundle: getContent(), answers: this.getProgramme().answers }).times ?? 1, rank: -x.level, rest: x.minutes === 0 || /\.rest$/.test(x.id) })));
    const id = week[isoWeekday(date) - 1];
    const planned = weekly.find((x) => x.id === id)?.entry ?? null;
    const budget = this.sessionBudget(date);
    if (!planned) {
      // QA C: would a session be planned today if you had the equipment? Then say what's missing.
      const items = this.itemMap();
      const blocked = this.listEntries(fit.id).filter((e) => { const r = entryIneligibleReason(e, fit.phase, items); return (r === 'item-unavailable' || r === 'item-missing' || r === 'item-phase') || (r === null && !this.itemsAnyOk(e, items)); });
      if (blocked.length) {
        const all = this.activeContent(fit, [...el, ...blocked]).act.filter((x) => this.isWeekly(x.entry));
        const w2 = planWeek(all.map((x) => ({ id: x.id, times: resolveFrequency(x.frequency, { bundle: getContent(), answers: this.getProgramme().answers }).times ?? 1, rank: -x.level, rest: x.minutes === 0 || /\.rest$/.test(x.id) })));
        const would = all.find((x) => x.id === w2[isoWeekday(date) - 1])?.entry;
        if (would && blocked.some((b) => b.id === would.id)) return { entry: null, planned: null, reason: `needs ${this.missingItemsText(would, items)}`, week, budget };
      }
    }
    if (!planned || (planned.data.minutes ?? 0) === 0) return { entry: planned && (planned.data.minutes ?? 0) === 0 ? planned : null, planned, reason: planned ? 'rest day' : 'no session this weekday', week, budget };
    const mins = (e: LibraryEntry) => e.data.minutes ?? 0;
    if (budget == null || mins(planned) <= budget) return { entry: planned, planned, reason: `${weeklyTimes(planned, this)}x a week, spread over the week`, week, budget };
    const alt = weekly.map((x) => x.entry).filter((e) => mins(e) > 0 && mins(e) <= budget).sort((a, b) => mins(b) - mins(a))[0] ?? null;
    return { entry: alt, planned, reason: alt ? `shorter session today to fit your daily time (instead of ${planned.name})` : 'skipped today: not enough daily time', week, budget };
  }

  /** Auto-emit weekly_plan_completed and sexual_rest_rule_met_week from saved Today/Week data. Never calls getPlan. */
  private syncWeekAchievementEvents(around = this.today(), weeksBack = 0) {
    const { week: thisWeek, mon: thisMon } = weekSpan(around);
    const startMon = addDays(thisMon, -7 * Math.max(0, weeksBack));
    const today = this.today();
    const games = this.gamesState();
    let events = games.events ?? [];
    let added = false;
    const push = (event: string, week: string) => {
      if (weekEventAlreadyEmitted(events, event, week)) return;
      events = compactGameEvents([...events, { event, at: this.nowIso(), date: today, payload: { iso_week: week } }]);
      added = true;
    };
    let mon = startMon;
    while (mon <= thisMon) {
      const { sun, week } = weekSpan(mon);
      const items = this.plannedItemsInWeek(mon, sun);
      if (weekPlanIsComplete(items)) push(WEEKLY_PLAN_COMPLETED, week);
      const last = today < sun ? today : sun;
      if (last >= mon) {
        const rest = restDaysInWeek((d) => this.dateHasPacedSexualSession(d), mon, last);
        if (rest >= MIN_REST_DAYS_PER_WEEK) push(SEXUAL_REST_RULE_MET_WEEK, week);
      }
      mon = addDays(mon, 7);
    }
    if (added) {
      games.events = events;
      this.setGamesState(games);
    }
  }

  /** Saved day-plan entries in Mon..Sun, plus unsaved computed fitness sessions (read-only). */
  private plannedItemsInWeek(mon: string, sun: string): PlannedWeekItem[] {
    const rows = this.db.all<any>('SELECT track_id, date, entry_ids, checked FROM day_plans WHERE date>=? AND date<=?', [mon, sun]);
    const items: PlannedWeekItem[] = [];
    const savedFit = new Set<string>();
    const fit = this.listTracks().find((t) => t.kind === 'fitness');
    for (const r of rows) {
      const ids = j(r.entry_ids, []) as number[];
      const checked = new Set(j(r.checked, []) as number[]);
      for (const id of ids) items.push({ date: r.date, trackId: r.track_id, entryId: id, checked: checked.has(id) });
      if (fit && r.track_id === fit.id) savedFit.add(r.date);
    }
    if (fit) {
      for (let i = 0; i < 7; i++) {
        const d = addDays(mon, i);
        if (d > sun || savedFit.has(d)) continue;
        const fs = this.fitnessSessionFor(d);
        const mins = fs.entry?.data?.minutes ?? 0;
        if (fs.entry && mins > 0) items.push({ date: d, trackId: fit.id, entryId: fs.entry.id, checked: false });
      }
    }
    return items;
  }

  /** A paced sexual or game session on this date. Pelvic-floor-only (and other non-paced) days may still be rest. */
  private dateHasPacedSexualSession(date: string): boolean {
    const games = this.gamesState();
    if ((games.events ?? []).some((e) => e.event === 'game_mode_session_logged' && e.date === date)) return true;
    if ((games.contributions ?? []).some((c) => c.date === date)) return true;
    const sex = this.listTracks().find((t) => t.kind === 'sexual');
    if (!sex) return false;
    const plan = this.db.get<any>('SELECT entry_ids, checked FROM day_plans WHERE track_id=? AND date=?', [sex.id, date]);
    const log = this.db.get<any>('SELECT completed, category FROM completion_logs WHERE track_id=? AND date=?', [sex.id, date]);
    const checked = j(plan?.checked, []) as number[];
    const ids = checked.length ? checked : (log?.completed ? (j(plan?.entry_ids, []) as number[]) : []);
    for (const id of ids) {
      const data = j(this.db.get<any>('SELECT data FROM library_entries WHERE id=?', [id])?.data, {});
      if (isPacedSexualEntry(data)) return true;
    }
    if (log?.completed && ids.length === 0) return isPacedSexualCategory(log.category);
    return false;
  }

    /** Fitness plan for Mon..Sun of the week containing `date` (saved plans for past days, the weekly plan otherwise). */
  weekPlan(date = this.today()) {
    this.syncWeekAchievementEvents(date, 0);
    const mon = addDays(date, -(isoWeekday(date) - 1));
    const fit = this.listTracks().find((x) => x.kind === 'fitness'); const sex = this.listTracks().find((x) => x.kind === 'sexual');
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(mon, i);
      const saved = (tr: Track | undefined) => tr ? this.db.get<any>('SELECT entry_ids, meta FROM day_plans WHERE track_id=? AND date=?', [tr.id, d]) : null;
      const fs = saved(fit); const ss = saved(sex);
      let fitness: { name: string; minutes: number } | null = null; let warmup = 0;
      if (fit && fs) {
        const meta = j(fs.meta, {}); const pair: number[] = meta.pairing?.ids ?? []; const es = this.listEntries(fit.id);
        const main = (j(fs.entry_ids, []) as number[]).filter((x) => !pair.includes(x)).map((x) => es.find((e) => e.id === x)).filter((e) => e && this.isWeekly(e)) as LibraryEntry[];
        fitness = main[0] ? { name: main[0].name, minutes: main[0].data.minutes ?? 0 } : null; warmup = pair.length;
      } else if (fit) { const f = this.fitnessSessionFor(d); fitness = f.entry ? { name: f.entry.name, minutes: f.entry.data.minutes ?? 0 } : null; }
      let sexual: string | null = null;
      if (sex && ss) { const es = this.listEntries(sex.id); const meta = j(ss.meta, {}); sexual = (meta.session ?? []).map((x: number) => es.find((e) => e.id === x)?.name).filter(Boolean).join(', ') || null; }
      return { date: d, fitness, warmup, sexual, planned: !!fs };
    });
  }
  /** Distinct days with a ticked hip-mobility fitness entry (pairing exercises or sessions with hip work). */
  hipMobilitySessions(upTo = this.today()): number {
    const fit = this.listTracks(true).find((t) => t.kind === 'fitness'); if (!fit) return 0;
    const hip = new Set(this.db.all<any>('SELECT id, data FROM library_entries WHERE track_id=?', [fit.id]).filter((r) => j(r.data, {}).hip).map((r) => r.id as number));
    return new Set(this.db.all<any>('SELECT date, checked FROM day_plans WHERE track_id=? AND date<=?', [fit.id, upTo]).filter((r) => (j(r.checked, []) as number[]).some((id) => hip.has(id))).map((r) => r.date)).size;
  }
  /** Fitness pairing: warm-up exercises for today's sexual-library session, from its "Fitness Pairing" text. */
  private pairingFor(date: string, eligible: LibraryEntry[], all: LibraryEntry[], exclude: number[] = []) {
    const prog = this.getProgramme();
    const ids: number[] = []; const reasons: Record<number, string> = {}; let forEntry: string | null = null;
    const sex = this.listTracks().find((x) => x.kind === 'sexual');
    if (!sex) return { ids, reasons, forEntry };
    const sp = this.getPlan(sex.id, date);
    const sEntries = this.listEntries(sex.id).filter((e) => sp.entryIds.includes(e.id) && e.data?.source === 'user-library');
    // #16: a pairing exercise is only used when it is eligible on the fitness track (active, phase, items); no fallback around that.
    const fit = this.listTracks().find((x) => x.kind === 'fitness'); const items = this.itemMap();
    const ok = (e: LibraryEntry) => eligible.includes(e) || (!!fit && entryIneligibleReason(e, fit.phase, items) === null);
    for (const se of sEntries) {
      forEntry = se.name;
      for (const key of applyLimits(se.data.pairKeys ?? [], prog.answers.fitness_limits ?? [])) {
        const pe = eligible.find((e) => e.data?.source === 'pairing' && e.data.pairKey === key) ?? all.find((e) => e.data?.source === 'pairing' && e.data.pairKey === key && ok(e));
        if (pe && !exclude.includes(pe.id) && !ids.includes(pe.id)) { ids.push(pe.id); reasons[pe.id] = 'warm-up, paired with the evening session'; }
      }
    }
    return { ids, reasons, forEntry };
  }
  /** Re-sync the fitness warm-up block after the sexual plan for a date changed. */
  private syncPairing(date: string) {
    const fit = this.listTracks().find((x) => x.kind === 'fitness');
    if (!fit || !this.db.get('SELECT 1 FROM day_plans WHERE track_id=? AND date=?', [fit.id, date])) return;
    const p = this.getPlan(fit.id, date);
    const old: number[] = p.meta.pairing?.ids ?? [];
    const base = p.entryIds.filter((id) => !old.includes(id));
    const all = this.listEntries(fit.id); const t = this.getTrack(fit.id);
    const pr = this.pairingFor(date, eligibleEntries(all, t.phase, this.itemMap()), all, base);
    for (const id of old) if (!pr.ids.includes(id) && p.checked.includes(id)) this.dropPlanCalories(fit.id, date, id);
    const meta = { ...p.meta, pairing: { ids: pr.ids, forEntry: pr.forEntry }, reasons: { ...(p.meta.reasons ?? {}), ...pr.reasons } };
    this.writePlan(fit.id, date, [...base, ...pr.ids], p.checked.filter((id) => base.includes(id) || pr.ids.includes(id)), meta);
    this.db.run("DELETE FROM timeline WHERE date=? AND unit_key=? AND manual=0", [date, `f:${fit.id}:warmup`]);
  }
  generate(trackId: number, date: string, seedSalt = ''): GenResult {
    const t = this.getTrack(trackId);
    const all = this.listEntries(trackId);
    const items = this.itemMap();
    const eligible = this.eligibleFor(t);
    const prev = this.previousPlan(trackId, date);
    const used = this.lastUsed(trackId, date);
    const rng = seededRng(`${t.key}|${date}|${t.phase}|${seedSalt}`);
    const prog = this.getProgramme();
    const own = eligible.filter((e) => !CONTENT_SOURCES.includes(e.data?.source) && e.data?.source !== 'user-library' && e.data?.source !== 'extra-meals');
    const reasons: Record<number, string> = {};
    const take = (list: { entry: LibraryEntry; reason: string }[]) => { for (const d of list) reasons[d.entry.id] = d.reason; return list.map((d) => d.entry.id); };
    switch (t.kind) {
      case 'nutrition': {
        const s = this.getNutritionSettings();
        const base = this.targetFor(date);
        const bal = computeBalancedTarget(base, this.intakeDays(), s, date);
        this.db.run('INSERT INTO balancer_log (date, planned_target, adjusted_target, surplus7, created_at) VALUES (?,?,?,?,?) ON CONFLICT(date) DO UPDATE SET planned_target=excluded.planned_target, adjusted_target=excluded.adjusted_target, surplus7=excluded.surplus7, created_at=excluded.created_at',
          [date, bal.planned, bal.adjusted, Math.round(bal.surplus7), new Date().toISOString()]);
        const meals = eligible.filter((e) => e.data?.slot && this.mealOk(e, prog));
        const g = buildMealPlan(meals, bal.adjusted, clampFloor(s.calorieFloor), prev, rng);
        if ((g.meta?.planKcal ?? 0) < clampFloor(s.calorieFloor)) g.meta = { ...(g.meta ?? {}), belowFloor: belowFloorNote(g.meta?.planKcal ?? 0, clampFloor(s.calorieFloor)) };
        const habits = this.dueContent(t, eligible, date, () => false);
        g.entryIds.push(...take(habits));
        g.meta = { ...(g.meta ?? {}), reasons: { ...(g.meta?.reasons ?? {}), ...reasons } };
        return g;
      }
      case 'fitness': {
        // One session a day from the weekly plan (fits the daily budget), the paired warm-up, then short checks and own entries if time is left.
        const fs = this.fitnessSessionFor(date);
        const ids: number[] = [];
        if (fs.entry && (fs.entry.data.minutes ?? 0) > 0) { ids.push(fs.entry.id); reasons[fs.entry.id] = fs.reason; }
        const pr = this.pairingFor(date, eligible, all, ids);
        Object.assign(reasons, pr.reasons); const pairing = pr.ids; const forEntry = pr.forEntry;
        const minOf = (id: number) => all.find((e) => e.id === id)?.data.minutes ?? 0;
        let room = Infinity;
        const B = prog.dailyMinutes;
        if (B) {
          const sex = this.listTracks().find((x) => x.kind === 'sexual'); const lifeT = this.listTracks().find((x) => x.kind === 'lifestyle');
          const sexMin = sex ? (() => { const p = this.getPlan(sex.id, date); const es = this.listEntries(sex.id); return p.entryIds.reduce((a, id) => a + (es.find((e) => e.id === id)?.data.minutes ?? 0), 0); })() : 0;
          const lifeDaily = lifeT ? this.lifeDailyMinutes(date) : 0;
          room = B - [...ids, ...pairing].reduce((a, id) => a + minOf(id), 0) - sexMin - lifeDaily;
        }
        const checks = this.dueContent(t, eligible, date, () => false).filter((d) => d.entry.data.source === 'content' && !this.isWeekly(d.entry)).filter((d) => { const m = d.minutes ?? 0; if (d.priority === 0 || m <= room) { room -= m; return true; } return false; });
        ids.push(...take(checks));
        if (own.length && fs.entry) {
          const fits = own.filter((e) => (e.data.minutes ?? 0) <= room);
          if (fits.length) { const r = pickRotation(fits.map((e) => e.id), 1, prev, used, rng).ids; r.forEach((id) => (reasons[id] = 'your entry, rotation')); ids.push(...r); }
        }
        const minutes = [...ids, ...pairing].reduce((a, id) => a + minOf(id), 0);
        const message = ids.length || pairing.length ? null : fs.reason === 'rest day' ? 'Rest day.' : fs.reason.startsWith('skipped') ? 'Skipped today: not enough daily time.'
          : fs.reason.startsWith('needs ') ? `No session today: it ${fs.reason}. Tick what you have in Items to plan it.` : 'No session planned today.';
        return { entryIds: [...ids, ...pairing], message, meta: { minutes, reasons, pairing: { ids: pairing, forEntry }, session: fs.entry ? [fs.entry.id] : [], planned: fs.planned?.id ?? null } };
      }
      case 'sexual': {
        const ps = this.getProgressionSettings();
        const hipDone = this.hipMobilitySessions(addDays(date, -1));
        const restRule = t.phase >= 3 && [3, 7].includes(isoWeekday(date));
        const lib = eligible.filter((e) => e.data?.source === 'user-library' || (!CONTENT_SOURCES.includes(e.data?.source) && e.data?.source !== 'content'))
          .filter((e) => !e.data?.hipGate || hipDone >= ps.hipMobilitySessions);
        // Daily budget: the session plus its paired warm-up and after-session care must fit what the fitness session leaves.
        const sb = this.sessionBudget(date);
        const fsess = this.fitnessSessionFor(date).entry;
        const room = sb == null ? Infinity : sb - (fsess?.data.minutes ?? 0);
        const care = eligible.filter((e) => e.data?.source === 'content' && e.data.frequency?.type === 'event').reduce((a, e) => a + (e.data.minutes ?? 0), 0);
        const fitAll = this.listTracks().find((x) => x.kind === 'fitness'); const fitEntries = fitAll ? this.listEntries(fitAll.id) : [];
        const warmMin = (e: LibraryEntry) => (e.data?.pairKeys ?? []).reduce((a: number, k: string) => a + (fitEntries.find((f) => f.data?.source === 'pairing' && f.data.pairKey === k)?.data.minutes ?? 0), 0);
        const cost = (e: LibraryEntry) => (e.data?.minutes ?? 0) + warmMin(e) + care;
        const fitting = lib.filter((e) => cost(e) <= room);
        const session = restRule || !fitting.length ? [] : pickRotation(fitting.map((e) => e.id), Math.max(1, t.sessionSize || 1), prev, used, rng).ids;
        const skippedForTime = !restRule && lib.length > 0 && !fitting.length;
        session.forEach((id) => (reasons[id] = lib.find((e) => e.id === id)?.data?.source === 'user-library' ? `your library, rotation` : 'your entry, rotation'));
        let basics = this.dueContent(t, eligible, date, (k) => k === 'sexual' && session.length > 0);
        if (sb != null) {
          // Basics get what's left after the sessions and the daily lifestyle basics; safety items always stay.
          const lifeT = this.listTracks().find((x) => x.kind === 'lifestyle');
          const lifeDaily = lifeT ? this.lifeDailyMinutes(date) : 0;
          const used = (fsess?.data.minutes ?? 0) + session.reduce((a, id) => a + cost(lib.find((e) => e.id === id)!) - care, 0);
          const left = Math.max(0, (this.getProgramme().dailyMinutes ?? 0) - used - lifeDaily);
          basics = applyBudget(basics.map((d) => ({ ...d, id: d.entry.id, rank: d.entry.data.frequency?.type === 'event' ? 0 : 1 })), left).kept;
        }
        const timer: Record<number, any> = {};
        for (const d of basics) if (d.entry.data.frequency?.type === 'generator') {
          const rows = tableRows(getContent().tables['sexualwellness.timer_templates']).filter((r) => r.min_level <= t.phase);
          if (rows.length) timer[d.entry.id] = migrateTimerTemplate(rows[Math.floor(rng() * rows.length)]);
        }
        const ids = [...session, ...take(basics)];
        if (restRule) reasons[-1] = 'rest day';
        // QA C: no session because library entries or built-in tasks need equipment you haven't ticked: say which.
        let missing: string | null = null;
        let missingKind: 'library' | 'items' | null = null;
        if (!restRule && !skippedForTime && !ids.length) {
          const items = this.itemMap();
          const blockedBy = (e: LibraryEntry) => { const r = entryIneligibleReason(e, t.phase, items); return r === 'item-unavailable' || r === 'item-missing' || r === 'item-phase' || (r === null && !this.itemsAnyOk(e, items)); };
          const blocked = this.listEntries(t.id).filter(blockedBy);
          const libBlocked = blocked.filter((e) => e.data?.source === 'user-library');
          if (libBlocked.length && !lib.length) {
            missing = [...new Set(libBlocked.flatMap((e) => this.missingItemsText(e, items).split(', ')))].filter(Boolean).join(', ');
            if (missing) missingKind = 'library';
          } else if (blocked.length) {
            const would = this.dueContent(t, [...eligible, ...blocked], date, () => false);
            const dueBlocked = would.filter((d) => blocked.some((b) => b.id === d.entry.id));
            if (dueBlocked.length) {
              missing = [...new Set(dueBlocked.flatMap((d) => this.missingItemsText(d.entry, items).split(', ')))].filter(Boolean).join(', ');
              if (missing) missingKind = 'items';
            }
          }
        }
        const sexMsg = restRule ? 'Rest day for sessions.' : skippedForTime ? 'Session skipped today: not enough daily time.' : missingKind === 'library' ? `No session today: your library entries need ${missing}. Tick what you have in Items to plan them.` : missing ? `No session today: it needs ${missing}. Tick what you have in Items to plan them.` : ids.length ? null : 'Nothing planned today.';
        return { entryIds: ids, message: sexMsg, meta: { reasons, timer, session, ...(missing ? { missingItems: missing } : {}) } };
      }
      case 'lifestyle': {
        const fit = this.listTracks().find((x) => x.kind === 'fitness');
        const fitPlan = fit ? this.getPlan(fit.id, date) : null;
        const fitSession = !!fitPlan && fitPlan.entryIds.some((id) => !(fitPlan.meta.pairing?.ids ?? []).includes(id));
        const due = this.dueContent(t, eligible, date, (k) => k === 'fitness' && fitSession);
        // Hair preset: styling + trim tasks (synthetic entries kept in the library).
        for (const e of eligible.filter((x) => x.data?.source === 'hair-preset')) {
          const every = e.data.everyDays ?? 0; const last = this.entryDates(e.id, addDays(date, -1)).at(-1);
          if (!every || !last || daysBetween(last, date) >= every) due.push({ entry: e, reason: every ? (last ? `every ${every} days` : 'book when ready') : 'daily, hair goal', priority: every ? 2 : 1, minutes: e.data.minutes ?? 5 });
        }
        // Body hair as a routine: one task per method for the areas due (merged), replacing the content session tasks.
        const bhLabels: Record<number, any> = {};
        const bh = prog.programmes.includes('body-hair') ? this.bodyHairConfig() : null;
        if (bh && Object.values(bh.areas).some((x) => x.goal !== 'left_alone' && x.method)) {
          for (let i = due.length - 1; i >= 0; i--) if (BH_ROUTINE_REPLACES.includes(due[i].entry.data?.contentId)) due.splice(i, 1);
          for (const g of dueGroups(bh, date)) {
            const e = this.bodyHairEntry(t.id, g.method);
            const label = g.method === 'patch_test' ? `${methodTitle(g.method)} · ${g.areas.join(', ')}` : `${methodTitle(g.method)} · ${g.areas.join(', ')}`;
            bhLabels[e.id] = { method: g.method, areas: g.areas, label, aftercare: g.method === 'patch_test' ? null : 'Fragrance-free moisturiser after', reminder: g.method === 'depilatory_cream' ? 'Follow the label and patch-test before every use.' : null };
            due.push({ entry: e, reason: g.method === 'patch_test' ? 'once, 48 h before the first cream session' : g.areas.map((ar) => `${ar} every ${bh.areas[ar].interval_days} d`).join(' · '), priority: 2, minutes: e.data.minutes ?? 10 });
          }
        }
        for (const e of own) if (e.data?.frequency !== 'rotate') due.push({ entry: e, reason: 'daily, your entry', priority: 1, minutes: e.data?.minutes ?? 5 });
        const rot = own.filter((e) => e.data?.frequency === 'rotate');
        if (rot.length) for (const id of pickRotation(rot.map((e) => e.id), 1, prev, used, rng).ids) due.push({ entry: rot.find((e) => e.id === id)!, reason: 'your entry, rotation', priority: 3, minutes: 5 });
        // Daily minutes budget across tracks: lifestyle gets what fitness + sexual leave.
        let budget: number | null = prog.dailyMinutes || null;
        if (budget != null) {
          for (const tr of this.listTracks().filter((x) => x.kind === 'fitness' || x.kind === 'sexual')) {
            const p = this.getPlan(tr.id, date); const es = this.listEntries(tr.id);
            budget -= p.entryIds.reduce((a, id) => a + (es.find((e) => e.id === id)?.data.minutes ?? 0), 0);
          }
          budget = Math.max(0, budget);
        }
        // Within a priority: carried-over tasks first (no starvation), then programme order, then lower level.
        const ORDER = ['skincare', 'haircare', 'body-hair', 'posture-gait', 'voice', 'style', 'decor'];
        const rankOf = (d: any) => (/carried over/.test(d.reason) ? 0 : 1000) + (ORDER.indexOf(d.entry.data?.programme ?? '') + 1 || 9) * 10 + (Number(String(d.entry.data?.contentId ?? '').match(/\.l(\d)\./)?.[1]) || 0);
        const { kept, overflow } = applyBudget(due.map((d) => ({ ...d, id: d.entry.id, rank: rankOf(d) })), budget);
        for (const d of kept) reasons[d.entry.id] = d.reason;
        const message = overflow.length ? `${overflow.length} task${overflow.length > 1 ? 's' : ''} moved to tomorrow (daily time).` : kept.length ? null : 'Nothing due today.';
        const bhKept = Object.fromEntries(Object.entries(bhLabels).filter(([id]) => kept.some((d) => d.entry.id === Number(id))));
        return { entryIds: kept.map((d) => d.entry.id), message, meta: { reasons, overflow: overflow.map((d) => d.entry.data.contentId).filter(Boolean), ...(Object.keys(bhKept).length ? { bodyHair: bhKept } : {}) } };
      }
      default: return buildGenericSession(eligible, t.sessionSize || 3, prev, used, rng, t.name);
    }
  }
  getPlan(trackId: number, date: string) {
    let r = this.db.get<any>('SELECT * FROM day_plans WHERE track_id=? AND date=?', [trackId, date]);
    if (!r) {
      const g = this.generate(trackId, date);
      this.db.run('INSERT INTO day_plans (track_id, date, entry_ids, meta, message, phase, generated_at) VALUES (?,?,?,?,?,?,?)', [trackId, date, JSON.stringify(g.entryIds), JSON.stringify(g.meta ?? {}), g.message, this.getTrack(trackId).phase, new Date().toISOString()]);
      this.changed();
      r = this.db.get<any>('SELECT * FROM day_plans WHERE track_id=? AND date=?', [trackId, date]);
    }
    const meta = this.migratePlanTimer(j(r.meta, {}), trackId, date);
    return { trackId, date, entryIds: j(r.entry_ids, []) as number[], checked: j(r.checked, []) as number[], meta, message: r.message as string | null, phase: r.phase as number };
  }
  private migratePlanTimer(meta: any, trackId: number, date: string) {
    if (!meta?.timer || typeof meta.timer !== 'object') return meta;
    let changed = false;
    const timer: Record<string, any> = {};
    for (const [k, v] of Object.entries(meta.timer)) {
      const next = migrateTimerTemplate(v);
      timer[k] = next;
      if (JSON.stringify(next) !== JSON.stringify(v)) changed = true;
    }
    if (!changed) return meta;
    const out = { ...meta, timer };
    this.db.run('UPDATE day_plans SET meta=? WHERE track_id=? AND date=?', [JSON.stringify(out), trackId, date]);
    return out;
  }
  regenerate(trackId: number, date: string) {
    const g = this.generate(trackId, date, String(Date.now()));
    const old = this.getPlan(trackId, date);
    for (const id of old.checked) this.dropPlanCalories(trackId, date, id);
    this.db.run('UPDATE day_plans SET entry_ids=?, meta=?, message=?, checked=?, phase=?, generated_at=? WHERE track_id=? AND date=?', [JSON.stringify(g.entryIds), JSON.stringify(g.meta ?? {}), g.message, '[]', this.getTrack(trackId).phase, new Date().toISOString(), trackId, date]);
    this.db.run("DELETE FROM timeline WHERE date=? AND manual=0 AND unit_key LIKE ?", [date, `%:${trackId}:%`]);
    if (this.getTrack(trackId).kind === 'sexual') this.syncPairing(date);
    this.changed();
    return this.getPlan(trackId, date);
  }
  private writePlan(trackId: number, date: string, entryIds: number[], checked: number[], meta?: any) {
    this.db.run('UPDATE day_plans SET entry_ids=?, checked=? WHERE track_id=? AND date=?', [JSON.stringify(entryIds), JSON.stringify(checked), trackId, date]);
    // Servings belong to a planned entry: once it leaves the plan they are dropped, so a re-added meal starts at 1 serving.
    const m = meta ?? j(this.db.get<any>('SELECT meta FROM day_plans WHERE track_id=? AND date=?', [trackId, date])?.meta, {});
    const sv = m?.servings;
    const pruned = sv ? Object.fromEntries(Object.entries(sv).filter(([id]) => entryIds.includes(Number(id)))) : undefined;
    const changed = sv && Object.keys(pruned!).length !== Object.keys(sv).length;
    if (meta || changed) {
      const { servings: _s, ...rest } = m ?? {};
      this.db.run('UPDATE day_plans SET meta=? WHERE track_id=? AND date=?', [JSON.stringify(pruned && Object.keys(pruned).length ? { ...rest, servings: pruned } : rest), trackId, date]);
    }
  }
  /** Meals you removed or swapped out today: floor top-ups and suggestions never put them back. */
  private removedToday(trackId: number, date: string): number[] { return (this.getPlan(trackId, date).meta?.removed ?? []) as number[]; }
  private markRemoved(trackId: number, date: string, id: number) {
    const p = this.getPlan(trackId, date); const removed = [...new Set([...(p.meta?.removed ?? []), id])];
    this.writePlan(trackId, date, p.entryIds, p.checked, { ...p.meta, removed });
  }
  private addPlanCalories(trackId: number, date: string, e: LibraryEntry, servings = 1) {
    const kind = this.getTrack(trackId).kind;
    const n = Math.max(1, servings || 1);
    // Habit tasks (no kcal) add nothing to the food log.
    if (kind === 'nutrition' && e.data.kcal != null) this.db.run("INSERT INTO food_entries (date, name, kcal, protein, carbs, fat, source, entry_id) VALUES (?,?,?,?,?,?,'plan',?)", [date, n > 1 ? `${e.name} × ${n}` : e.name, e.data.kcal * n, (e.data.protein ?? 0) * n, (e.data.carbs ?? 0) * n, (e.data.fat ?? 0) * n, e.id]);
    if (kind === 'fitness' && Number.isFinite(entryBurn(e))) this.db.run("INSERT INTO burn_entries (date, name, kcal, source, entry_id) VALUES (?,?,?,'exercise',?)", [date, e.name, entryBurn(e), e.id]);
  }
  private dropPlanCalories(trackId: number, date: string, entryId: number) {
    const kind = this.getTrack(trackId).kind;
    if (kind === 'nutrition') this.db.run("DELETE FROM food_entries WHERE id = (SELECT id FROM food_entries WHERE date=? AND source='plan' AND entry_id=? LIMIT 1)", [date, entryId]);
    if (kind === 'fitness') this.db.run("DELETE FROM burn_entries WHERE id = (SELECT id FROM burn_entries WHERE date=? AND source='exercise' AND entry_id=? LIMIT 1)", [date, entryId]);
  }

  /** Snapshot of one track's day, used for undo. */
  snapshotTrackDay(trackId: number, date: string) {
    const p = this.getPlan(trackId, date);
    return {
      trackId, date, entryIds: p.entryIds, checked: p.checked, meta: p.meta,
      foods: this.db.all<any>("SELECT * FROM food_entries WHERE date=? AND source='plan'", [date]).filter((f) => p.entryIds.includes(f.entry_id)),
      burns: this.db.all<any>("SELECT * FROM burn_entries WHERE date=? AND source='exercise'", [date]).filter((b) => p.entryIds.includes(b.entry_id)),
      timeline: this.db.all<any>('SELECT * FROM timeline WHERE date=? AND unit_key LIKE ?', [date, `%:${trackId}:%`]),
    };
  }
  undoTrackDay(snap: ReturnType<PhaseService['snapshotTrackDay']>) {
    const cur = this.getPlan(snap.trackId, snap.date);
    const ids = [...new Set([...cur.entryIds, ...snap.entryIds])];
    const kind = this.getTrack(snap.trackId).kind;
    this.db.tx(() => {
      for (const id of ids) {
        if (kind === 'nutrition') this.db.run("DELETE FROM food_entries WHERE date=? AND source='plan' AND entry_id=?", [snap.date, id]);
        if (kind === 'fitness') this.db.run("DELETE FROM burn_entries WHERE date=? AND source='exercise' AND entry_id=?", [snap.date, id]);
      }
      for (const f of snap.foods) this.db.run('INSERT INTO food_entries (date, name, kcal, protein, carbs, fat, source, entry_id) VALUES (?,?,?,?,?,?,?,?)', [f.date, f.name, f.kcal, f.protein, f.carbs, f.fat, f.source, f.entry_id]);
      for (const b of snap.burns) this.db.run('INSERT INTO burn_entries (date, name, kcal, steps, source, entry_id) VALUES (?,?,?,?,?,?)', [b.date, b.name, b.kcal, b.steps, b.source, b.entry_id]);
      this.db.run('DELETE FROM timeline WHERE date=? AND unit_key LIKE ?', [snap.date, `%:${snap.trackId}:%`]);
      for (const t of snap.timeline) this.db.run('INSERT INTO timeline (date, unit_key, start_min, manual) VALUES (?,?,?,?)', [t.date, t.unit_key, t.start_min, t.manual]);
      this.writePlan(snap.trackId, snap.date, snap.entryIds, snap.checked, snap.meta);
    });
    if (kind === 'sexual') this.syncPairing(snap.date);
    this.changed();
    return this.getPlan(snap.trackId, snap.date);
  }
  /** Planned meal kcal for a nutrition plan. */
  plannedKcal(trackId: number, date: string) {
    const es = this.listEntries(trackId); const p = this.getPlan(trackId, date);
    return p.entryIds.reduce((a, id) => a + (es.find((e) => e.id === id)?.data.kcal ?? 0) * Number(p.meta?.servings?.[id] ?? 1), 0);
  }
  /** After a meal swap or removal: add snacks/meals until the plan reaches the calorie floor again (never the removed ones). */
  private topUpToFloor(trackId: number, date: string, avoid: number[]) {
    const floor = clampFloor(this.getNutritionSettings().calorieFloor);
    const t = this.getTrack(trackId);
    const prog = this.getProgramme();
    avoid = [...new Set([...avoid, ...this.removedToday(trackId, date)])];
    for (let i = 0; i < 4; i++) {
      const total = this.plannedKcal(trackId, date); const gap = floor - total; if (gap <= 0) break;
      const p = this.getPlan(trackId, date);
      // Same diet and allergy filter as the generator.
      const pool = this.eligibleFor(t).filter((e) => e.data?.kcal != null && e.data.slot && !p.entryIds.includes(e.id) && !avoid.includes(e.id) && this.mealOk(e, prog));
      if (!pool.length) break;
      // Smallest meal that closes the gap, else the largest one available; snacks first.
      const closes = pool.filter((e) => e.data.kcal >= gap).sort((a, b) => (a.data.slot === 'snack' ? 0 : 1) - (b.data.slot === 'snack' ? 0 : 1) || a.data.kcal - b.data.kcal);
      const pick = closes[0] ?? pool.sort((a, b) => b.data.kcal - a.data.kcal)[0];
      const meta = { ...p.meta, reasons: { ...(p.meta.reasons ?? {}), [pick.id]: 'added to keep today at your calorie floor' } };
      this.writePlan(trackId, date, [...p.entryIds, pick.id], p.checked, meta);
    }
    // Still under the floor (nothing allowed left to add): say so on the plan, and clear it once the floor is met.
    const total = this.plannedKcal(trackId, date); const p = this.getPlan(trackId, date);
    const { belowFloor: _old, ...rest } = p.meta ?? {};
    this.writePlan(trackId, date, p.entryIds, p.checked, total < floor ? { ...rest, belowFloor: belowFloorNote(total, floor, this.floorSuggestion(trackId, date, floor, total, avoid)) } : rest);
  }
  /**
   * Closest allowed option to the floor: any meal that passes the diet/allergy filter, not already planned and not
   * the one just removed or swapped out, or one more serving of a planned allowed meal. Prefers reaching the floor with the least
   * overshoot, else the biggest step towards it.
   */
  private floorSuggestion(trackId: number, date: string, floor: number, total: number, avoid: number[] = []): FloorSuggestion | null {
    const t = this.getTrack(trackId); const prog = this.getProgramme(); const p = this.getPlan(trackId, date);
    const avoidAll = [...avoid, ...this.removedToday(trackId, date)];
    const allowed = this.eligibleFor(t).filter((e) => e.data?.kcal != null && e.data.slot && e.data.kcal > 0 && !avoidAll.includes(e.id) && this.mealOk(e, prog));
    const sv = (id: number) => Number(p.meta?.servings?.[id] ?? 1);
    const opts: FloorSuggestion[] = allowed.filter((e) => !p.entryIds.includes(e.id) || sv(e.id) < MAX_SERVINGS)
      .map((e) => ({ entryId: e.id, name: e.name, kind: p.entryIds.includes(e.id) ? 'serving' as const : 'meal' as const, kcal: e.data.kcal, total: total + e.data.kcal }));
    if (!opts.length) return null;
    const reach = opts.filter((o) => o.total >= floor).sort((a, b) => a.total - b.total || a.entryId - b.entryId);
    return reach[0] ?? opts.sort((a, b) => b.total - a.total || a.entryId - b.entryId)[0];
  }
  /** Adds the plan's below-floor suggestion (a meal, or one more serving), then re-checks the floor. */
  applyFloorSuggestion(trackId: number, date: string) {
    const p = this.getPlan(trackId, date); const s: FloorSuggestion | undefined = p.meta?.belowFloor?.suggestion;
    if (!s) return { plan: p, undo: null };
    const undo = this.snapshotTrackDay(trackId, date);
    const e = this.listEntries(trackId).find((x) => x.id === s.entryId); if (!e) return { plan: p, undo: null };
    if (s.kind === 'serving' && p.entryIds.includes(e.id)) {
      const n = Math.min(MAX_SERVINGS, Number(p.meta?.servings?.[e.id] ?? 1) + 1);
      this.writePlan(trackId, date, p.entryIds, p.checked, { ...p.meta, servings: { ...(p.meta?.servings ?? {}), [e.id]: n } });
      if (p.checked.includes(e.id)) { this.dropPlanCalories(trackId, date, e.id); this.addPlanCalories(trackId, date, e, n); }
    } else {
      const { [e.id]: _old, ...servings } = p.meta?.servings ?? {};
      this.writePlan(trackId, date, [...p.entryIds, e.id], p.checked, { ...p.meta, servings, reasons: { ...(p.meta?.reasons ?? {}), [e.id]: 'added to get closer to your calorie floor' } });
    }
    this.topUpToFloor(trackId, date, this.removedToday(trackId, date));
    this.changed();
    return { plan: this.getPlan(trackId, date), undo };
  }
  removeFromPlan(trackId: number, date: string, entryId: number) {
    const undo = this.snapshotTrackDay(trackId, date);
    const p = this.getPlan(trackId, date);
    if (p.checked.includes(entryId)) this.dropPlanCalories(trackId, date, entryId);
    this.writePlan(trackId, date, p.entryIds.filter((x) => x !== entryId), p.checked.filter((x) => x !== entryId));
    if (this.getTrack(trackId).kind === 'sexual') this.syncPairing(date);
    if (this.getTrack(trackId).kind === 'nutrition') { this.markRemoved(trackId, date, entryId); this.topUpToFloor(trackId, date, [entryId]); }
    this.syncWeekAchievementEvents(date, 0);
    this.changed();
    return { plan: this.getPlan(trackId, date), undo };
  }
  replaceInPlan(trackId: number, date: string, entryId: number): { replacedWith: number | null; message: string | null; undo: any } {
    const undo = this.snapshotTrackDay(trackId, date);
    const t = this.getTrack(trackId);
    const p = this.getPlan(trackId, date);
    const all = this.listEntries(trackId);
    const target = all.find((e) => e.id === entryId);
    if (!target || !p.entryIds.includes(entryId)) return { replacedWith: null, message: 'No alternative available.', undo: null };
    // Same track, same sub-category (swap group); content tasks only from programmes in use; safety checks and remove-only tasks stay.
    const why = this.swapBlockReason(target, t.kind);
    if (why) return { replacedWith: null, message: why, undo: null };
    const prog = this.getProgramme();
    const el = this.eligibleFor(t); const inUse = new Set(this.activeContent(t, el).act.map((x) => x.entry.id));
    // Content tasks: only those in use; swap-only alternates of programmes in use (eligibleFor already keeps level <= phase).
    let eligible = el.filter((e) => e.data?.source !== 'content' || inUse.has(e.id) || (e.data?.swapOnly && prog.programmes.includes(e.data.programme)));
    // Meals: same diet and allergy filter as the generator; meals already removed or swapped out today stay out of Change.
    if (t.kind === 'nutrition') {
      const removed = this.removedToday(trackId, date);
      eligible = eligible.filter((e) => e.data?.kcal == null || (this.mealOk(e, prog) && !removed.includes(e.id)));
    }
    // Your library entries stay in their own library category, at the same level, else a lower one (never above).
    if (target.data?.source === 'user-library') {
      const same = eligible.filter((e) => e.data?.source === 'user-library' && e.data?.category === target.data.category);
      const lvl = same.filter((e) => e.minPhase === target.minPhase);
      eligible = lvl.some((e) => e.id !== target.id && !p.entryIds.includes(e.id)) ? lvl : same.filter((e) => e.minPhase <= target.minPhase);
    }
    const rng = seededRng(`${t.key}|${date}|swap|${entryId}|${Date.now()}`);
    const id = findReplacement(target, eligible, t.kind, p.entryIds, this.previousPlan(trackId, date), this.lastUsed(trackId, date), rng);
    if (id == null) return { replacedWith: null, message: `No alternative available in ${subCategoryLabel(subCategoryOf(target, t.kind))}.`, undo: null };
    if (p.checked.includes(entryId)) this.dropPlanCalories(trackId, date, entryId);
    const meta = { ...p.meta, reasons: { ...(p.meta.reasons ?? {}), [id]: `swapped in, same ${subCategoryLabel(subCategoryOf(target, t.kind))}` } };
    this.writePlan(trackId, date, p.entryIds.map((x) => (x === entryId ? id : x)), p.checked.filter((x) => x !== entryId), meta);
    if (t.kind === 'sexual') this.syncPairing(date);
    if (t.kind === 'nutrition') { this.markRemoved(trackId, date, entryId); this.topUpToFloor(trackId, date, [entryId]); }
    this.syncWeekAchievementEvents(date, 0);
    this.changed();
    return { replacedWith: id, message: null, undo };
  }
  /** Why an entry can't be swapped (remove-only), or null when it can. */
  private swapBlockReason(e: LibraryEntry, kind: string): string | null {
    const cid = e.data?.contentId ?? '';
    if (e.data?.source === 'content' && SAFETY_TASK.test(cid)) return 'Safety check: it can be removed for today but not swapped.';
    if (e.data?.noSwap) return `Remove only (${e.data.noSwap}): it can be removed for today but not swapped.`;
    if (kind === 'nutrition' && e.data?.source === 'content' && e.data?.kcal == null) return 'Food habit, not a meal: it can be removed for today but not swapped.';
    return null;
  }
  /** The generator's diet and allergy filter for one meal entry. */
  private mealOk(e: LibraryEntry, prog = this.getProgramme()) { return mealAllowed({ name: e.name, description: e.description, diet_tags: e.data?.diet_tags, allergens: e.data?.allergens, ingredients: e.data?.ingredients }, prog.diet, prog.allergies, prog.allergyText ?? []); }
  toggleCheck(trackId: number, date: string, entryId: number) {
    const p = this.getPlan(trackId, date);
    const on = !p.checked.includes(entryId);
    const checked = on ? [...p.checked, entryId] : p.checked.filter((x) => x !== entryId);
    this.db.run('UPDATE day_plans SET checked=? WHERE track_id=? AND date=?', [JSON.stringify(checked), trackId, date]);
    const t = this.getTrack(trackId);
    const e = this.listEntries(trackId).find((x) => x.id === entryId);
    if (on && e) this.addPlanCalories(trackId, date, e, Number(p.meta?.servings?.[entryId] ?? 1));
    if (!on) this.dropPlanCalories(trackId, date, entryId);
    if (e?.data?.contentId) this.updateGateFlags(e, date, on);
    if (e?.data?.source === 'body-hair' && p.meta?.bodyHair?.[entryId]) this.bodyHairTicked(trackId, date, entryId, p.meta.bodyHair[entryId].areas, on);
    if (on && p.entryIds.every((id) => checked.includes(id))) this.logCompletion(trackId, date, { completed: true });
    this.syncWeekAchievementEvents(date, 0);
    this.changed();
    return this.getPlan(trackId, date);
  }

  /** Gate flags set by logging (patch tests, IPL checks). A tick sets them; un-ticking the same day clears them. */
  private updateGateFlags(e: LibraryEntry, date: string, on: boolean) {
    const cid: string = e.data.contentId; const keys: string[] = [];
    if (/\.patch(_test)?$/.test(cid)) {
      for (const t of getContent().tasks.filter((x) => x.programme === e.data.programme)) for (const r of t.requires ?? []) if (r.startsWith('patch_test_passed:')) {
        const item = this.db.get<any>('SELECT available FROM items WHERE content_id=?', [r.split(':')[1]]);
        if (item?.available) keys.push(r);
      }
    }
    if (cid === 'bh.l4.ipl_suitability') keys.push('ipl_suitable');
    if (cid === 'bh.l4.ipl_test') keys.push('ipl_test_passed');
    for (const k of keys) { if (on) this.setFlag(k, date); else this.db.run('DELETE FROM flags WHERE key=? AND set_on=?', [k, date]); }
  }

  // ---------------- food & activity ----------------
  addFood(date: string, f: { name: string; kcal: number; protein?: number; carbs?: number; fat?: number }) {
    this.db.run("INSERT INTO food_entries (date, name, kcal, protein, carbs, fat, source) VALUES (?,?,?,?,?,?,'extra')", [date, f.name || 'Food', +f.kcal || 0, +(f.protein ?? 0) || 0, +(f.carbs ?? 0) || 0, +(f.fat ?? 0) || 0]);
    this.changed();
    return this.foodFor(date);
  }
  deleteFood(id: number) { this.db.run('DELETE FROM food_entries WHERE id=?', [id]); this.changed(); }
  foodFor(date: string): FoodEntry[] {
    return this.db.all<any>('SELECT * FROM food_entries WHERE date=? ORDER BY id', [date]).map((r) => ({ id: r.id, date: r.date, name: r.name, kcal: r.kcal, protein: r.protein, carbs: r.carbs, fat: r.fat, source: r.source, entryId: r.entry_id }));
  }
  /** Search source for the extra-food field: library meals + previously entered foods. */
  foodSuggestions() {
    const nut = this.listTracks(true).find((t) => t.kind === 'nutrition');
    const lib = nut ? this.listEntries(nut.id).map((e) => ({ name: e.name, kcal: e.data.kcal, protein: e.data.protein, carbs: e.data.carbs, fat: e.data.fat })) : [];
    const past = this.db.all<any>("SELECT name, kcal, protein, carbs, fat FROM food_entries WHERE source='extra' GROUP BY name ORDER BY MAX(id) DESC LIMIT 200");
    const seen = new Set<string>(); const out: any[] = [];
    for (const f of [...past, ...lib]) if (!seen.has(f.name)) { seen.add(f.name); out.push(f); }
    return out;
  }
  addActivity(date: string, a: { name?: string; steps?: number | null; kcal?: number | null }) {
    const steps = a.steps ? Math.round(+a.steps) : null;
    const kcal = a.kcal != null && (a.kcal as any) !== '' ? Math.round(+a.kcal) : steps ? stepsToKcal(steps, this.latestWeight()) : 0;
    this.db.run("INSERT INTO burn_entries (date, name, kcal, steps, source) VALUES (?,?,?,?,'activity')", [date, a.name || (steps ? `${steps} steps` : 'Activity'), kcal, steps]);
    this.changed();
  }
  burnsFor(date: string) { return this.db.all<any>('SELECT id, name, kcal, steps, source, entry_id AS entryId FROM burn_entries WHERE date=? ORDER BY id', [date]); }
  deleteBurn(id: number) { this.db.run("DELETE FROM burn_entries WHERE id=? AND source='activity'", [id]); this.changed(); }

  // ---------------- per-entry numbers (reps) ----------------
  setEntryLog(date: string, trackId: number, entryId: number, v: { reps: number | null }) {
    this.db.run('INSERT INTO entry_logs (date, track_id, entry_id, reps) VALUES (?,?,?,?) ON CONFLICT(date, entry_id) DO UPDATE SET reps=excluded.reps', [date, trackId, entryId, v.reps == null || (v.reps as any) === '' ? null : +v.reps]);
    this.changed();
  }

  // ---------------- completion logs ----------------
  getLog(trackId: number, date: string) { const r = this.db.get('SELECT * FROM completion_logs WHERE track_id=? AND date=?', [trackId, date]); return r ? rowToLog(r) : null; }
  logCompletion(trackId: number, date: string, patch: Partial<Pick<CompletionLog, 'completed' | 'durationMin' | 'rating' | 'notes' | 'notComfortable'> & { size: number | null }>) {
    const cur = this.getLog(trackId, date);
    const v = { completed: false, durationMin: null as number | null, rating: null as number | null, notes: '', notComfortable: false, size: null as number | null, ...(cur ?? {}), ...patch };
    if (patch.notComfortable) v.completed = true;
    const plan = this.db.get<any>('SELECT entry_ids, checked FROM day_plans WHERE track_id=? AND date=?', [trackId, date]);
    const planIds: number[] = j(plan?.entry_ids, []);
    const datas = planIds.map((id) => j(this.db.get<any>('SELECT data FROM library_entries WHERE id=?', [id])?.data, {}));
    const category = (datas.find((d) => d.source === 'user-library') ?? datas[0])?.category ?? null;
    this.db.run(`INSERT INTO completion_logs (track_id, date, completed, duration_min, rating, notes, not_comfortable, category, size) VALUES (?,?,?,?,?,?,?,?,?)
      ON CONFLICT(track_id, date) DO UPDATE SET completed=excluded.completed, duration_min=excluded.duration_min, rating=excluded.rating, notes=excluded.notes, not_comfortable=excluded.not_comfortable, category=excluded.category, size=excluded.size`,
      [trackId, date, v.completed ? 1 : 0, v.durationMin, v.rating, v.notes, v.notComfortable ? 1 : 0, category, v.size]);
    // Completing a fitness session with nothing ticked counts every exercise (burn included).
    if (patch.completed && this.getTrack(trackId).kind === 'fitness' && plan && j(plan.checked, []).length === 0) {
      for (const id of j(plan.entry_ids, []) as number[]) this.toggleCheck(trackId, date, id);
    }
    const evaluation = this.evaluateTrack(trackId);
    this.syncWeekAchievementEvents(date, 0);
    this.changed();
    return { log: this.getLog(trackId, date), evaluation };
  }

  // ---------------- timeline ----------------
  private buildUnits(date: string, tracks: any[], sched: ScheduleSettings): (Unit & { trackId: number; kind: string; label: string; entryIds: number[]; anchor?: string; sub?: string })[] {
    const P = sched.prefs;
    const W = toMin(sched.wake, 420); let S = toMin(sched.sleep, 1380); if (S <= W) S += 1440;
    const units: any[] = [];
    const mins = (list: any[], min = 5) => Math.max(min, list.reduce((a, e) => a + (e.progression?.minutes ?? e.data.minutes ?? 0), 0));
    const TOD: Record<string, 'morning' | 'midday' | 'evening'> = { am: 'morning', pm: 'evening', any: 'midday' };
    for (const t of tracks) {
      const tr = t.track as Track; const ents = t.plan.entries as any[];
      if (!ents.length) continue;
      if (tr.kind === 'nutrition') {
        const count: Record<string, number> = {};
        for (const e of ents.filter((x) => x.data.slot && x.data.kcal != null)) {
          const slot = e.data.slot as string; const k = count[slot] = (count[slot] ?? -1) + 1;
          const prefKey = slot === 'snack' ? (k === 0 ? 'snack' : 'snack2') : slot;
          const pm = toMin((P as any)[prefKey] ?? P.snack) + (k > 1 ? 60 * (k - 1) : 0);
          units.push({ key: `n:${tr.id}:${slot}${k}`, trackId: tr.id, kind: tr.kind, label: slot, entryIds: [e.id], durationMin: 30, preferredMin: pm, ...MEAL_WINDOW(slot, pm, W, S), mealOk: true, anytime: !!sched.mealsAnytime || !!e.data.anytime });
        }
        const habits = ents.filter((x) => !(x.data.slot && x.data.kcal != null));
        if (habits.length) units.push({ key: `n:${tr.id}:habits`, trackId: tr.id, kind: tr.kind, label: 'Food habits', entryIds: habits.map((e) => e.id), durationMin: mins(habits, 10), preferredMin: toMin(P.lunch) + 45 });
      } else if (tr.kind === 'lifestyle') {
        for (const tod of ['morning', 'midday', 'evening'] as const) {
          const list = ents.filter((e) => (e.data.slot ? TOD[e.data.slot] ?? 'midday' : e.data.timeOfDay ?? inferTimeOfDay(e.name, e.data.category ?? '')) === tod);
          if (!list.length) continue;
          // Long routines are split into chunks of at most ROUTINE_CHUNK minutes so they fit between blocked times.
          const chunks: any[][] = []; let cur: any[] = []; let curMin = 0;
          for (const e of list) { const m = e.progression?.minutes ?? e.data.minutes ?? 0; if (cur.length && curMin + m > ROUTINE_CHUNK) { chunks.push(cur); cur = []; curMin = 0; } cur.push(e); curMin += m; }
          if (cur.length) chunks.push(cur);
          const label = `${tod[0].toUpperCase()}${tod.slice(1)} routine`; const pref = toMin(P[tod]);
          const win = tod === 'morning' ? { earliest: W, latestEnd: Math.max(pref + 180, W + 240) } : tod === 'evening' ? { earliest: Math.min(pref - 180, S - 240), latestEnd: S } : { earliest: Math.min(pref - 180, toMin('11:00')), latestEnd: Math.max(pref + 360, toMin('20:00')) };
          chunks.forEach((c, i) => units.push({ key: `l:${tr.id}:${tod}${i ? `-${i + 1}` : ''}`, trackId: tr.id, kind: tr.kind, label: chunks.length > 1 ? `${label} (${i + 1}/${chunks.length})` : label, entryIds: c.map((e) => e.id), durationMin: Math.max(15, mins(c)), preferredMin: pref + (tod === 'evening' ? 0 : i * 5), ...win, widen: 60 }));
        }
      } else if (tr.kind === 'fitness') {
        const pairIds: number[] = t.plan.meta?.pairing?.ids ?? [];
        const main = ents.filter((e) => !pairIds.includes(e.id)); const warm = ents.filter((e) => pairIds.includes(e.id));
        if (main.length) units.push({ key: `f:${tr.id}:session`, trackId: tr.id, kind: tr.kind, label: tr.name, entryIds: main.map((e) => e.id), durationMin: mins(main, 10), preferredMin: toMin(P.fitness) });
        const sex = tracks.find((x: any) => x.track.kind === 'sexual');
        if (warm.length) units.push({ key: `f:${tr.id}:warmup`, trackId: tr.id, kind: tr.kind, label: 'Warm-up', sub: t.plan.meta?.pairing?.forEntry ? 'paired' : undefined, entryIds: warm.map((e) => e.id), durationMin: mins(warm, 10), preferredMin: toMin(P.sexual) - mins(warm, 10) - 90, anchor: sex && t.plan.meta?.pairing?.forEntry ? `s:${sex.track.id}:session` : undefined, widen: 0 });
      } else if (tr.kind === 'sexual') {
        const sessIds: number[] = t.plan.meta?.session ?? [];
        const session = ents.filter((e) => sessIds.includes(e.id) || e.data.frequency?.type === 'event' || e.data.frequency?.type === 'generator' || (e.data.source !== 'content'));
        const basics = ents.filter((e) => !session.includes(e));
        if (session.length) units.push({ key: `s:${tr.id}:session`, trackId: tr.id, kind: tr.kind, label: tr.name, entryIds: session.map((e) => e.id), durationMin: mins(session, 10), preferredMin: toMin(P.sexual), earliest: Math.min(toMin(P.sexual) - 240, toMin('17:00')), latestEnd: S, widen: 60 });
        if (basics.length) units.push({ key: `s:${tr.id}:basics`, trackId: tr.id, kind: tr.kind, label: 'Wellness basics', entryIds: basics.map((e) => e.id), durationMin: mins(basics, 10), preferredMin: toMin(P.midday) + 60 });
      } else {
        units.push({ key: `${tr.kind[0]}:${tr.id}:session`, trackId: tr.id, kind: tr.kind, label: tr.name, entryIds: ents.map((e) => e.id), durationMin: mins(ents, 10), preferredMin: toMin(P.custom) });
      }
    }
    return units;
  }
  private scheduleFor(date: string, tracks: any[]) {
    const sched = this.getScheduleSettings();
    const units = this.buildUnits(date, tracks, sched);
    // Rows saved by an earlier failed manual move (start null, manual 1) are not kept: those items re-flow.
    this.db.run('DELETE FROM timeline WHERE date=? AND manual=1 AND start_min IS NULL', [date]);
    const rows = new Map(this.db.all<any>('SELECT unit_key, start_min, manual FROM timeline WHERE date=?', [date]).map((r) => [r.unit_key, r]));
    const blocked = blocksForDate(sched.blocks, date);
    const startOf = (u: any) => rows.get(u.key)?.start_min ?? placed.get(u.key) ?? null;
    const fixed = units.filter((u) => rows.get(u.key)?.start_min != null).map((u) => ({ start: rows.get(u.key).start_min, end: rows.get(u.key).start_min + u.durationMin }));
    const todo = units.filter((u: any) => !rows.has(u.key) && !u.anytime);
    // Pass 1: everything without an anchor. Pass 2: warm-ups, which must end before their anchor session.
    const placed = scheduleUnits(todo.filter((u) => !u.anchor), blocked, fixed, sched.wake, sched.sleep);
    const busy = [...fixed, ...todo.filter((u) => !u.anchor && placed.get(u.key) != null).map((u) => ({ start: placed.get(u.key)!, end: placed.get(u.key)! + u.durationMin }))];
    const W = toMin(sched.wake, 420); let S = toMin(sched.sleep, 1380); if (S <= W) S += 1440;
    for (const u of todo.filter((x) => x.anchor)) {
      const a = units.find((x) => x.key === u.anchor); const as = a ? startOf(a) : null;
      const r = findSlot({ ...u, preferredMin: as != null ? as - u.durationMin - PAIR_MIN_GAP : u.preferredMin, earliest: as != null ? as - PAIR_MAX_GAP - u.durationMin : undefined, latestEnd: as != null ? as - PAIR_MIN_GAP : null, widen: 0 }, [...blocked, ...busy], W, S);
      if (r != null || !a) { placed.set(u.key, r); if (r != null) busy.push({ start: r, end: r + u.durationMin }); continue; }
      // No slot for the paired warm-up before its session: move the pair together (warm-up, 15 min, session)
      // within the session's window; if the user placed the session by hand or nothing fits, both go unscheduled.
      const manualAnchor = rows.get(a.key)?.start_min != null;
      if (!manualAnchor && as != null) {
        const others = busy.filter((b) => !(b.start === as && b.end === as + a.durationMin));
        const pair = { key: 'pair', durationMin: u.durationMin + PAIR_MIN_GAP + a.durationMin, preferredMin: as - u.durationMin - PAIR_MIN_GAP, earliest: a.earliest, latestEnd: a.latestEnd, widen: a.widen };
        const ps = findSlot(pair, [...blocked, ...others], W, S);
        busy.length = 0; busy.push(...others);
        if (ps != null) { placed.set(u.key, ps); placed.set(a.key, ps + u.durationMin + PAIR_MIN_GAP); busy.push({ start: ps, end: ps + u.durationMin }, { start: ps + u.durationMin + PAIR_MIN_GAP, end: ps + u.durationMin + PAIR_MIN_GAP + a.durationMin }); }
        else { placed.set(u.key, null); placed.set(a.key, null); }
      } else placed.set(u.key, null);
    }
    for (const u of todo) this.db.run('INSERT OR REPLACE INTO timeline (date, unit_key, start_min, manual) VALUES (?,?,?,0)', [date, u.key, placed.get(u.key) ?? null]);
    const final = units.map((u: any) => ({ ...u, anytime: !!u.anytime, start: u.anytime ? null : rows.has(u.key) ? rows.get(u.key).start_min : placed.get(u.key) ?? null, manual: !!rows.get(u.key)?.manual }))
      .sort((a, b) => (a.start ?? 1e9) - (b.start ?? 1e9));
    return { wake: toMin(sched.wake), sleep: toMin(sched.sleep) <= toMin(sched.wake) ? toMin(sched.sleep) + 1440 : toMin(sched.sleep), blocks: blocked, units: final };
  }
  /** Move a timeline unit to a new start (minutes from midnight). Kept on re-flow. */
  /**
   * Moves the unit to the free start nearest the requested time that respects blocked times (meals may sit in a
   * standard block; nothing goes in a hard block). Moving a sexual session moves its paired warm-up with it, keeping
   * it before the session. Returns the start used; when nothing fits that day the unit (and its warm-up) stays
   * exactly where it was and an error is returned instead.
   */
  moveUnit(date: string, unitKey: string, startMin: number): { start: number | null; error: string | null } {
    const set = (k: string, v: number | null) => this.db.run('INSERT INTO timeline (date, unit_key, start_min, manual) VALUES (?,?,?,1) ON CONFLICT(date, unit_key) DO UPDATE SET start_min=excluded.start_min, manual=1', [date, k, v]);
    const tl = this.getDay(date).timeline;
    const u: any = tl.units.find((x: any) => x.key === unitKey);
    const want = Math.max(0, Math.min(1439 + 600, Math.round(startMin)));
    const NO_FIT = 'No free time fits that move today, so it stays where it was.';
    if (!u) return { start: null, error: 'That item is not on this day\'s timeline.' };
    const warm: any = tl.units.find((x: any) => x.anchor === unitKey);
    const others = tl.units.filter((x: any) => x.key !== unitKey && x !== warm && x.start != null).map((x: any) => ({ start: x.start, end: x.start + x.durationMin }));
    const busy = [...tl.blocks, ...others];
    const slot = (x: any, pref: number, extra: any = {}) => findSlot({ key: x.key, durationMin: x.durationMin, preferredMin: pref, mealOk: x.mealOk, ...extra }, busy, tl.wake, tl.sleep);
    // A paired warm-up moved by hand stays before its session: it ends 15-60 min before the session's start.
    const anchor: any = u.anchor ? tl.units.find((x: any) => x.key === u.anchor) : null;
    if (anchor?.start != null) {
      const as = anchor.start;
      const at = slot(u, Math.min(want, as - PAIR_MIN_GAP - u.durationMin), { earliest: as - PAIR_MAX_GAP - u.durationMin, latestEnd: as - PAIR_MIN_GAP, widen: 0 });
      if (at == null || at + u.durationMin > as - PAIR_MIN_GAP) return { start: u.start ?? null, error: 'A warm-up has to end 15 to 60 minutes before its session, and no free time fits that.' };
      set(unitKey, at); this.changed(); return { start: at, error: null };
    }
    if (!warm) { const at = slot(u, want); if (at == null) return { start: u.start ?? null, error: NO_FIT }; set(unitKey, at); this.changed(); return { start: at, error: null }; }
    // Session + warm-up move as a pair: keep the warm-up's lead time if it had one (at least warm-up + 15 min).
    const lead = u.start != null && warm.start != null ? Math.min(warm.durationMin + PAIR_MAX_GAP, Math.max(warm.durationMin + PAIR_MIN_GAP, u.start - warm.start)) : warm.durationMin + PAIR_MIN_GAP;
    let at = slot({ ...u, key: 'pair', durationMin: lead + u.durationMin }, want - lead);
    let w = at; let sAt = at != null ? at + lead : null;
    if (at == null) { sAt = slot(u, want); w = sAt != null ? findSlot({ key: warm.key, durationMin: warm.durationMin, preferredMin: sAt - lead, earliest: sAt - PAIR_MAX_GAP - warm.durationMin, latestEnd: sAt - PAIR_MIN_GAP, widen: 0 }, [...busy, { start: sAt, end: sAt + u.durationMin }], tl.wake, tl.sleep) : null; }
    // The pair stays together: no slot for the session or its warm-up means neither moves.
    if (sAt == null || w == null) return { start: u.start ?? null, error: NO_FIT };
    set(unitKey, sAt); set(warm.key, w);
    this.changed();
    return { start: sAt, error: null };
  }

  // ---------------- reasons ----------------
  private reasonFor(e: LibraryEntry, kind: string, date: string, lastUsed: Map<number, string>, items: Map<number, any>, metaReasons: Record<number, string>): string {
    const parts: string[] = [];
    if (metaReasons[e.id]) parts.push(metaReasons[e.id]);
    const names = e.requiredItemIds.map((id) => items.get(id)?.name).filter(Boolean);
    if (names.length) parts.push(`uses ${names.join(', ').toLowerCase()}`);
    if (kind === 'nutrition' && e.data.kcal != null) parts.push(`${e.data.slot}, ${e.data.kcal} kcal`);
    if (CONTENT_SOURCES.includes(e.data?.source) || e.data?.source === 'user-library' || (metaReasons[e.id] ?? '').startsWith('your entry') || metaReasons[e.id] === 'daily') return parts.join(' · ');
    {
      const lu = lastUsed.get(e.id);
      parts.push(lu ? `rotation, last used ${daysBetween(lu, date)} d ago` : 'rotation, not used recently');
    }
    return parts.join(' · ');
  }

  // ---------------- how-to ----------------
  /** Openable how-to for any planned entry: steps, why, common mistakes, safety, sources, plus type-specific extras. */
  howToFor(e: LibraryEntry, date: string, meta: any = {}) {
    const d = e.data ?? {}; const prog = this.getProgramme();
    const h: any = { title: e.name, steps: d.how_to ?? d.steps ?? [], why: d.why ?? '', mistakes: d.mistakes ?? [], safety: d.safety ?? null, sources: d.sources ?? [], exercises: null, extra: [] as { label: string; value: string }[], notes: [] as string[], safetyNotes: [] as { text: string; source: string }[], description: null as string | null };
    if (d.exercises) h.exercises = adaptExercises(d.exercises, prog.answers.fitness_limits ?? []);
    if (d.levelName) h.extra.push({ label: 'Part of', value: `${({ 'posture-gait': 'Posture and gait', 'body-hair': 'Body hair', 'sexual-wellness': 'Sexual wellness' } as any)[d.programme] ?? (d.programme ?? '').replace(/^./, (c: string) => c.toUpperCase())} · ${d.levelName}` });
    if (d.minutes) h.extra.push({ label: 'Time', value: `about ${d.minutes} min` });
    if (d.source === 'user-library') {
      h.description = e.description; h.why = '';
      h.extra = [['Category', d.category], ['Gear', d.gear], ['Intensity', d.intensity != null ? String(d.intensity) : ''], ['Duration', d.duration], ['Body areas', d.bodyAreas], ['Fitness pairing', d.fitnessPairing]].filter(([, v]) => v).map(([label, value]) => ({ label, value }));
      if (d.safetyNotes) h.safetyNotes = SAFETY_NOTES;
      if (d.hipGate) h.notes.push(`Unlocks after ${this.getProgressionSettings().hipMobilitySessions} logged hip-mobility sessions (${this.hipMobilitySessions(date)} so far).`);
      h.notes.push('From your library file, imported as written.');
    }
    if (d.source === 'pairing') { h.extra.push({ label: 'Dose', value: d.reps }); if (meta?.pairing?.forEntry && (meta.pairing.ids ?? []).includes(e.id)) h.extra.push({ label: 'Warm-up for', value: meta.pairing.forEntry }); }
    if (d.source === 'user-library' && d.pairKeys?.length) {
      const fit = this.listTracks().find((x) => x.kind === 'fitness');
      const names = fit ? (d.pairKeys as string[]).map((k) => this.listEntries(fit.id).find((f) => f.data?.source === 'pairing' && f.data.pairKey === k)?.name).filter(Boolean) : [];
      if (names.length) h.extra.push({ label: 'Paired warm-up', value: names.join(', ') });
    }
    if (d.slot && d.kcal != null) {
      h.extra.push({ label: 'Estimate', value: `${d.kcal} kcal · P ${d.protein} g · C ${d.carbs} g · F ${d.fat} g` });
      if (d.ingredients) h.extra.push({ label: 'Ingredients', value: d.ingredients.map((i: any) => `${i.grams} g ${i.food}`).join(', ') });
      if (!h.steps.length && e.description) h.steps = [e.description];
    }
    const tmpl = meta?.timer?.[e.id];
    if (tmpl) { h.extra.push({ label: 'Template', value: formatTimerTemplate(tmpl) }); h.notes.push('There is no built-in timer; use any timer and type the duration you did.'); }
    if (d.contentId === 'style.l3.outfit') { const o = this.outfitFor(date); if (o) h.extra.push({ label: 'Today', value: o.pieces.map((p: any) => p.piece ? p.piece.name : `(${p.slot}: none yet)`).join(' + ') }); }
    if (d.contentId === 'decor.l3.project') {
      const rows = tableRows(getContent().tables['decor.projects']).filter((r) => (!prog.answers.decor_style || r.style === prog.answers.decor_style) && !(prog.renting && /paint/i.test(`${r.project} ${r.materials}`)));
      for (const r of rows.slice(0, 3)) h.extra.push({ label: r.project, value: r.steps.join(' → ') });
    }
    if (d.contentId === 'sw.l1.gear_care' && prog.gearMaterials.length) for (const r of tableRows(getContent().tables['sexualwellness.gear_care']).filter((x) => prog.gearMaterials.some((m) => x.material.includes(m.split('_')[0])))) h.extra.push({ label: r.material, value: `${r.clean}; ${r.sanitise}. ${r.notes ?? ''}` });
    if (d.source === 'hair-preset') { h.steps = d.how_to ?? []; if (d.ask) h.extra.push({ label: 'What to ask for', value: d.ask }); }
    if (d.source === 'body-hair') {
      const m = bhMethods(getContent()).find((x) => x.id === (d.method === 'patch_test' ? CREAM : d.method));
      if (d.method === 'patch_test') h.steps = (m?.prep ?? []).filter((x: string) => /patch/i.test(x)).concat(['Wait 48 hours before the first full session; skip it if the skin reacts.']);
      else if (m) { h.steps = [...(m.prep ?? []), ...(m.steps ?? [])]; if (m.aftercare) h.extra.push({ label: 'Aftercare', value: Array.isArray(m.aftercare) ? m.aftercare.join(' ') : String(m.aftercare) }); }
      if (d.method === 'depilatory_cream') h.notes.push('Follow the label and patch-test before every use.');
      for (const ar of meta?.bodyHair ? Object.values<any>(meta.bodyHair).find((x) => x.method === d.method)?.areas ?? [] : []) for (const n of matrixRow(getContent(), ar, d.method === 'patch_test' ? CREAM : d.method)?.notes ?? []) h.extra.push({ label: areaLabel(ar), value: n });
    }
    return h;
  }

  /** How-to for a library entry (Library view). */
  entryHowTo(entryId: number) {
    const e = this.listEntries().find((x) => x.id === entryId); if (!e) return null;
    return { ...this.howToFor(e, this.today()), trackKind: this.getTrack(e.trackId)?.kind ?? 'custom' };
  }

  /** Active goals with what they link to: pulled task ids / entry ids, template programmes, track. */
  private goalLinks() {
    const tpl = new Map(this.goalTemplates().map((t) => [t.id, t]));
    return this.db.all<any>("SELECT id, template_id, title, track, pulls FROM goals WHERE status='active'").map((g) => ({
      id: g.id as number, title: g.title as string, track: g.track as string, custom: !g.template_id, hair: (g.template_id ?? '').startsWith('hair:'),
      programmes: (tpl.get(g.template_id)?.programmes ?? []) as string[], pulls: new Set<string>(j(g.pulls, [])),
    }));
  }
  private linkedGoals(e: LibraryEntry, kind: string, links: ReturnType<PhaseService['goalLinks']>) {
    const cid = e.data?.contentId; const prog = e.data?.programme;
    return links.filter((g) => (cid && g.pulls.has(cid)) || g.pulls.has(`entry:${e.id}`) || (g.hair && e.data?.source === 'hair-preset')
      || (prog && g.programmes.includes(prog)) || (g.custom && g.track === kind && g.pulls.size === 0)
      || (kind === 'sexual' && e.data?.source === 'user-library' && (g.track === 'sexual' || g.programmes.includes('sexual-wellness')) && !g.custom)).map((g) => g.title);
  }
  /** Why an item is on today's plan (1–3 sentences). */
  whyFor(e: any, kind: string, plan: any, date: string, ctx: { links: ReturnType<PhaseService['goalLinks']>; target: number; hair: any; fitPairing: { names: string[]; forEntry: string | null } }) {
    const d = e.data ?? {};
    const paired = (plan.meta?.pairing?.ids ?? []).includes(e.id);
    return explainEntry({
      name: e.name, track: kind, source: d.source ?? 'own', purpose: d.why || (d.source === 'content' ? '' : e.description),
      goals: this.linkedGoals(e, kind, ctx.links), goalWeight: kind === 'nutrition' && d.kcal != null || (kind === 'fitness' && !paired) ? this.getProfile().goalWeight : null,
      schedule: d.source === 'user-library' || paired ? null : (e.reason ?? null), pairedWith: paired ? 'paired session' : null,
      warmup: kind === 'sexual' && d.source === 'user-library' && ctx.fitPairing.forEntry === e.name ? ctx.fitPairing.names : [],
      kcal: kind === 'nutrition' ? d.kcal ?? null : null, target: ctx.target, slot: d.slot && d.kcal != null ? d.slot : null, protein: d.protein ?? null,
      category: d.category ?? null, hairStage: ctx.hair?.plan?.stage?.stage?.name ?? null, hairStyle: ctx.hair?.preset?.name ?? null,
    });
  }
  /** Why the calorie target is what it is. */
  whyTarget(date: string): string {
    const s = this.getNutritionSettings(); const target = this.targetFor(date);
    const days = this.intakeDays().filter((x) => x.date < date).slice(-7);
    const st = this.db.get<any>('SELECT reduced, paused, reason FROM calorie_targets WHERE date=?', [date]);
    const last = this.db.get<any>('SELECT MAX(date) AS d FROM calorie_targets WHERE reduced=1 AND date<=?', [date])?.d ?? null;
    const adj = this.db.get<any>('SELECT adjusted_target FROM balancer_log WHERE date=?', [date])?.adjusted_target ?? null;
    return explainTarget({ target, floor: clampFloor(s.calorieFloor), netAvg7: days.length ? days.reduce((a, x) => a + x.intake, 0) / days.length : null, loggedDays7: days.length,
      reduced: !!st?.reduced && last === date, paused: !!st?.paused, reason: st?.reason ?? '', reductionStep: s.reductionStep, sustainedDays: s.sustainedDays, lastReduction: last, goalWeight: this.getProfile().goalWeight, adjusted: adj });
  }

  // ---------------- day view ----------------
  getDay(date = this.today()) {
    const tracks = this.listTracks();
    const items = this.itemMap();
    const showWhy = this.getAppearance().showWhy;
    const fitT = tracks.find((t) => t.kind === 'fitness');
    const fitPlan = fitT ? this.getPlan(fitT.id, date) : null;
    const fitEs = fitT ? this.listEntries(fitT.id) : [];
    const whyCtx = showWhy ? { links: this.goalLinks(), target: this.targetFor(date), hair: this.hairGoal(), fitPairing: { names: (fitPlan?.meta?.pairing?.ids ?? []).map((id: number) => fitEs.find((e) => e.id === id)?.name).filter(Boolean), forEntry: fitPlan?.meta?.pairing?.forEntry ?? null } } : null;
    const out = tracks.map((t) => {
      const evaluation = this.evaluateTrack(t.id);
      const plan = this.getPlan(t.id, date);
      const entries = this.listEntries(t.id);
      const byId = new Map(entries.map((e) => [e.id, e]));
      const used = this.lastUsed(t.id, date);
      const reps = new Map(this.db.all<any>('SELECT entry_id, reps FROM entry_logs WHERE date=? AND track_id=?', [date, t.id]).map((r) => [r.entry_id, r.reps]));
      let planEntries: any[] = plan.entryIds.map((id) => byId.get(id)).filter(Boolean).map((e: any) => ({
        ...e,
        tag: { trackId: t.id, trackKey: t.key, subCategory: subCategoryOf(e, t.kind) },
        reason: this.reasonFor(e, t.kind, date, used, items, plan.meta.reasons ?? {}),
        requiredItems: e.requiredItemIds.map((id: number) => items.get(id)).filter(Boolean).map((i: any) => ({ id: i.id, name: i.name, available: i.available, size: i.size, sizeUnit: i.sizeUnit })),
        burnKcal: t.kind === 'fitness' ? entryBurn(e) : undefined,
        reps: reps.get(e.id) ?? null,
        howTo: this.howToFor(e, date, plan.meta),
        programme: e.data?.programme ?? null,
        servings: Number(plan.meta?.servings?.[e.id] ?? 1),
        ...(plan.meta?.bodyHair?.[e.id] ? { name: plan.meta.bodyHair[e.id].label, bodyHair: plan.meta.bodyHair[e.id] } : {}),
        ...((): any => { const pr = t.kind === 'lifestyle' ? this.productForTask(e.data?.contentId) : null; return pr ? { name: `${e.name} (${pr.name})`, product: pr } : {}; })(),
      })).map((e: any) => (whyCtx ? { ...e, why: this.whyFor(e, t.kind, plan, date, whyCtx) } : e));
      if (t.kind === 'sexual') {
        const ps = this.getProgressionSettings();
        const lv = computeCategoryLevels(this.categorySessionLogs(t.id, date), ps);
        planEntries = planEntries.map((e) => { const st = lv.get(e.data.category); const level = st?.level ?? 1; return { ...e, progression: { minutes: scaledMinutes(e.data.minutes ?? 0, level, ps) } }; });
      }
      return { track: this.getTrack(t.id), evaluation, plan: { ...plan, entries: planEntries }, log: this.getLog(t.id, date) };
    });
    const foods = this.foodFor(date);
    const s = this.getNutritionSettings();
    const target = this.targetFor(date);
    const totals = sumMacros(foods);
    const burned = this.burnedFor(date);
    const net = netCalories(totals.kcal, burned);
    const inUse = new Map<number, any>();
    for (const t of out) for (const e of t.plan.entries as any[]) for (const i of e.requiredItems) inUse.set(i.id, i);
    this.syncWeekAchievementEvents(date, 0);
    return {
      date, today: this.today(), tracks: out, timeline: this.scheduleFor(date, out),
      itemsInUse: [...inUse.values()],
      nutrition: { target, floor: clampFloor(s.calorieFloor), tolerance: s.tolerance, foods, totals, eaten: Math.round(totals.kcal), burned, net, burns: this.burnsFor(date), status: dayStatus(net, target, s.tolerance) },
      goal: this.goalProjection(), profileName: this.getProfile().name, setupDone: this.isSetupDone(),
      look: { available: this.getProgramme().programmes.includes('makeup'), today: this.lookDays().includes(date) },
      sleep: this.metricValueOn('Sleep', date),
      lines: this.getProgramme().lines, showWhy, whyTarget: showWhy ? this.whyTarget(date) : null,
      skinRecheck: !!this.getProgramme().skinRecheckOn && this.getProgramme().skinRecheckOn! <= date,
      goals: this.goalsOverview().map((g) => ({ id: g.id, title: g.title, kind: g.kind, progress: g.progress, reached: g.reached, total: g.total, next: g.next?.label ?? null, nextDetail: g.next?.detail ?? null, stage: g.hair?.stage ?? null })),
    };
  }

  // ---------------- body log ----------------
  addMeasurement(m: { date: string; kind: string; value: number | string; unit?: string; notes?: string }) {
    let value: number; let unit = m.unit ?? ''; let notes = m.notes ?? '';
    // #15/N4: weights are stored in kg; lb, st and 'st lb' (any spelling) are converted, the entered value kept in the note.
    if (/^weight$/i.test(String(m.kind ?? '').trim())) {
      const r = parseWeightKg(m.value, unit);
      if ('error' in r) throw new Error(r.error);
      if (r.rawKg < WEIGHT_LOG_MIN_KG - 0.005 || r.rawKg > WEIGHT_LOG_MAX_KG + 0.005) throw new Error(`Weight must be between ${WEIGHT_LOG_MIN_KG} and ${WEIGHT_LOG_MAX_KG} kg${/ kg$/.test(r.entered) ? '' : ` (${r.entered} is ${(Math.round(r.rawKg * 100) / 100).toFixed(2)} kg)`}.`);
      value = r.kg; if (!/ kg$/.test(r.entered)) notes = [notes, `entered as ${r.entered}`].filter(Boolean).join(' · ');
      unit = 'kg';
    } else {
      value = Number(String(m.value ?? '').trim().replace(',', '.'));
      if (String(m.value ?? '').trim() === '' || !Number.isFinite(value)) throw new Error('Enter the value as a number.');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(m.date ?? ''))) throw new Error('Pick a date.');
    this.db.run('INSERT INTO measurements (date, kind, value, unit, notes) VALUES (?,?,?,?,?)', [m.date, m.kind, value, unit, notes]); this.changed();
  }
  listMeasurements() { return this.db.all('SELECT * FROM measurements ORDER BY date DESC, id DESC'); }
  deleteMeasurement(id: number) { this.db.run('DELETE FROM measurements WHERE id=?', [id]); this.changed(); }
  addPhoto(p: { date: string; filePath: string; notes?: string; area?: string; goalId?: number | null }) { if (!isIsoDate(p.date)) throw new Error('Photo date must be a date written YYYY-MM-DD.'); if (!p.filePath || /[\\/]|^\.\.?$/.test(p.filePath)) throw new Error('Photo file name is not valid.'); this.db.run('INSERT INTO photos (date, file_path, notes, area, goal_id) VALUES (?,?,?,?,?)', [p.date, p.filePath, p.notes ?? '', p.area ?? '', p.goalId ?? null]); this.changed(); }
  listPhotos() { return this.db.all<any>('SELECT id, date, file_path AS filePath, notes, area, goal_id AS goalId FROM photos ORDER BY date DESC, id DESC'); }
  deletePhoto(id: number) { const r = this.db.get<any>('SELECT file_path FROM photos WHERE id=?', [id]); this.db.run('DELETE FROM photos WHERE id=?', [id]); this.changed(); return r?.file_path ?? null; }

  // ---------------- custom metrics ----------------
  listMetrics() { return this.db.all<any>('SELECT id, name, unit, builtin FROM metrics ORDER BY builtin DESC, name'); }
  addMetric(name: string, unit = '') { const n = name.trim(); if (!n) throw new Error('name required'); this.db.run('INSERT OR IGNORE INTO metrics (name, unit) VALUES (?,?)', [n, unit]); this.changed(); return this.listMetrics(); }
  deleteMetric(id: number) { this.db.run('DELETE FROM metric_values WHERE metric_id=?', [id]); this.db.run('DELETE FROM metrics WHERE id=? AND builtin=0', [id]); this.changed(); }
  logMetric(metricId: number, date: string, value: number) {
    this.db.run('DELETE FROM metric_values WHERE metric_id=? AND date=?', [metricId, date]);
    if (value != null && !isNaN(+value) && (value as any) !== '') this.db.run('INSERT INTO metric_values (metric_id, date, value) VALUES (?,?,?)', [metricId, date, +value]);
    this.changed();
  }
  logMetricByName(name: string, date: string, value: number | null) { const m = this.db.get<any>('SELECT id FROM metrics WHERE name=?', [name]); if (m) this.logMetric(m.id, date, value as any); }
  metricValueOn(name: string, date: string): number | null { return this.db.get<any>('SELECT v.value FROM metric_values v JOIN metrics m ON m.id=v.metric_id WHERE m.name=? AND v.date=?', [name, date])?.value ?? null; }
  metricValues(metricId: number) { return this.db.all<any>('SELECT id, date, value FROM metric_values WHERE metric_id=? ORDER BY date', [metricId]); }

  // ---------------- insights ----------------
  insights(days = 90) {
    const to = this.today(); const from = addDays(to, -days + 1);
    const dates: string[] = []; for (let d = from; d <= to; d = addDays(d, 1)) dates.push(d);
    const tracks = this.listTracks(true);
    const byDate = <T,>(rows: any[], key = 'date', val = 'v') => new Map<string, T>(rows.map((r) => [r[key], r[val]]));
    const eaten = byDate<number>(this.db.all('SELECT date, SUM(kcal) AS v FROM food_entries WHERE date BETWEEN ? AND ? GROUP BY date', [from, to]));
    const burned = byDate<number>(this.db.all('SELECT date, SUM(kcal) AS v FROM burn_entries WHERE date BETWEEN ? AND ? GROUP BY date', [from, to]));
    const steps = byDate<number>(this.db.all("SELECT date, SUM(steps) AS v FROM burn_entries WHERE steps IS NOT NULL AND date BETWEEN ? AND ? GROUP BY date", [from, to]));
    const targets = this.db.all<any>('SELECT date, target FROM calorie_targets ORDER BY date');
    const targetOn = (d: string) => { let t: number | null = null; for (const r of targets) if (r.date <= d) t = r.target; return t ?? this.getNutritionSettings().calorieTarget; };
    const measurements = this.db.all<any>('SELECT date, kind, value, unit FROM measurements WHERE date BETWEEN ? AND ? ORDER BY date', [from, to]);
    const kinds = [...new Set(measurements.map((m) => m.kind))];
    const logs = this.db.all<any>('SELECT * FROM completion_logs WHERE date BETWEEN ? AND ?', [from, to]).map(rowToLog);
    const repRows = this.db.all<any>('SELECT l.date, l.entry_id, l.reps, e.name FROM entry_logs l LEFT JOIN library_entries e ON e.id=l.entry_id WHERE l.reps IS NOT NULL AND l.date BETWEEN ? AND ?', [from, to]);
    const repNames = [...new Set(repRows.map((r) => r.name ?? `#${r.entry_id}`))];
    const metrics = this.listMetrics().map((m) => ({ ...m, values: this.db.all<any>('SELECT date, value FROM metric_values WHERE metric_id=? AND date BETWEEN ? AND ? ORDER BY date', [m.id, from, to]) }));
    const sexual = tracks.filter((t) => t.kind === 'sexual').map((t) => t.id);
    const sexLogs = logs.filter((l) => sexual.includes(l.trackId) && l.completed);
    const sizeCats = [...new Set(sexLogs.filter((l) => l.size != null).map((l) => l.category ?? 'session'))];
    const roll7 = (trackId: number) => dates.map((d) => { let n = 0; for (let i = 0; i < 7; i++) { const dd = addDays(d, -i); if (logs.some((l) => l.trackId === trackId && l.date === dd && l.completed)) n++; } return Math.round((n / 7) * 100); });
    return {
      dates,
      calories: { eaten: dates.map((d) => eaten.get(d) ?? null), burned: dates.map((d) => burned.get(d) ?? null), net: dates.map((d) => eaten.has(d) ? netCalories(eaten.get(d)!, burned.get(d) ?? 0) : null), target: dates.map(targetOn) },
      steps: dates.map((d) => steps.get(d) ?? null),
      measurements: kinds.map((k) => ({ kind: k, unit: measurements.find((m) => m.kind === k)?.unit ?? '', values: dates.map((d) => { const r = measurements.filter((m) => m.kind === k && m.date === d); return r.length ? r[r.length - 1].value : null; }) })),
      goalWeight: this.getProfile().goalWeight,
      reps: repNames.map((n) => ({ name: n, values: dates.map((d) => repRows.find((r) => (r.name ?? `#${r.entry_id}`) === n && r.date === d)?.reps ?? null) })),
      durations: tracks.filter((t) => t.kind !== 'nutrition').map((t) => ({ track: t.name, kind: t.kind, values: dates.map((d) => logs.find((l) => l.trackId === t.id && l.date === d)?.durationMin ?? null) })).filter((s) => s.values.some((v) => v != null)),
      sizes: sizeCats.map((c) => ({ category: c, values: dates.map((d) => sexLogs.find((l) => (l.category ?? 'session') === c && l.date === d)?.size ?? null) })),
      completion: tracks.filter((t) => !t.archived).map((t) => ({ track: t.name, kind: t.kind, values: roll7(t.id) })),
      notComfortable: dates.map((d) => sexLogs.filter((l) => l.date === d && l.notComfortable).length || null),
      metrics: metrics.map((m) => ({ id: m.id, name: m.name, unit: m.unit, builtin: !!m.builtin, values: dates.map((d) => m.values.find((v: any) => v.date === d)?.value ?? null) })),
    };
  }

  // ---------------- weekly grid & streaks ----------------
  weekly(weeks = 8) {
    const today = this.today();
    this.syncWeekAchievementEvents(today, Math.max(0, weeks - 1));
    // Start on Monday `weeks-1` weeks ago.
    const [y, m, d] = today.split('-').map(Number);
    const wd = (new Date(y, m - 1, d).getDay() + 6) % 7;
    const start = addDays(today, -wd - 7 * (weeks - 1));
    return this.listTracks().map((t) => {
      const done = this.db.all<any>('SELECT date FROM completion_logs WHERE track_id=? AND completed=1', [t.id]).map((r) => r.date as string);
      if (t.kind === 'sexual') for (const l of optionalPhaseLogs(this.sexualContributions())) if (l.completed) done.push(l.date);
      const set = new Set(done);
      const grid: { date: string; done: boolean; future: boolean }[][] = [];
      for (let w = 0; w < weeks; w++) grid.push(Array.from({ length: 7 }, (_, i) => { const dd = addDays(start, w * 7 + i); return { date: dd, done: set.has(dd), future: dd > today }; }));
      return { track: { id: t.id, name: t.name, kind: t.kind }, grid, ...streaks(done, today) };
    });
  }

  // ---------------- setup questionnaire ----------------
  setupQuestions() {
    const b = getContent();
    const prog = this.getProgramme();
    const items = this.listItems().map((i: any) => ({ ...i, contentId: this.db.get<any>('SELECT content_id FROM items WHERE id=?', [i.id])?.content_id ?? null }));
    return {
      allergenOptions: this.allergenOptions(),
      questions: contentQuestions(b), mapping: tableRows(b.tables['questionnaire.mapping']),
      answers: this.getSetting('questionnaire', {}), extra: this.getSetting('setupExtra', {}),
      programmes: b.programmes.filter((p) => !DATA_PROGRAMMES.includes(p.id)).map((p) => ({ id: p.id, title: p.title, track: p.track })),
      items: items.filter((i: any) => i.contentId && !i.contentId.startsWith('extra.')).map((i: any) => ({ id: i.id, name: i.name, category: i.category, available: i.available, contentId: i.contentId, programme: (i.contentId as string).startsWith('ul.') ? 'sexual-library' : b.items.find((x) => x.id === i.contentId)?.programme ?? null, optional: b.items.find((x) => x.id === i.contentId)?.optional ?? false })),
      goalTemplates: this.goalTemplates(), hairPresets: HAIR_PRESETS, currentHairPreset: prog.hairPreset,
    };
  }
  validateSetup(raw: Record<string, any>) { return validateAnswers(contentQuestions(getContent()), raw); }
  previewQuestionnaire(raw: Record<string, any>): SetupPlan { return mapAnswers(raw); }
  /** Setup "Estimate": Mifflin–St Jeor TDEE × activity − deficit, clamped to the floor the user entered (required). */
  estimateTarget(p: { weightKg: number; heightCm: number; age: number; sex: Sex; activity: number; deficit: number }, floor: number | null | undefined) {
    if (floor == null || (floor as any) === '' || !(Number(floor) > 0)) throw new Error('Enter your calorie floor first.');
    const errs = bodyInputErrors(p); if (errs.length) throw new Error(errs.join(' '));
    return setupTarget({ weightKg: +p.weightKg, heightCm: +p.heightCm, age: +p.age, sex: p.sex, activity: +p.activity, deficit: +(p.deficit ?? 0) }, clampFloor(Number(floor)));
  }
  /**
   * Applies the 29-question setup: tracks, programmes, branches, locks, nutrition floor/target,
   * fitness start, items owned, goals, hair preset. Plans from today on are rebuilt.
   */
  applySetup(raw: Record<string, any>, extra: { name?: string; itemIds?: number[]; goalTemplates?: string[]; hairPreset?: string | null; body?: any; aestheticPreset?: string | null; bodyHairPreset?: string | null } = {}) {
    const errs: string[] = [...this.validateSetup(raw)];
    if (raw.targetMethod === 'estimate') for (const m of bodyInputErrors(raw.estimate ?? {})) errs.push(m);
    const b = extra.body ?? {};
    for (const [k, name] of [['heightCm', 'Height'], ['weightKg', 'Weight'], ['goalWeight', 'Goal weight']] as const) if (b[k] != null && b[k] !== '' && !Number.isFinite(Number(b[k]))) errs.push(`${name} must be a number.`);
    const we = profileWeightError(b.weightKg); if (we) errs.push(we);
    const gw = goalWeightError(b.goalWeight, b.heightCm ?? raw.estimate?.heightCm); if (gw) errs.push(gw);
    if (errs.length) return { ok: false, errors: errs };
    const plan = mapAnswers(raw);
    const today = this.today();
    const est = raw.targetMethod === 'estimate' && raw.estimate && plan.nutrition ? this.estimateTarget(raw.estimate, plan.nutrition.floor) : null;
    if (est && plan.nutrition) plan.nutrition.target = est.target;
    this.db.tx(() => {
      const { keepOverrides, bodyHair: _bh, bodyHairPreset: _bhp, ...extraToStore } = extra as any;
      if ((extra as any).aestheticPreset !== undefined) {
        const pid = (extra as any).aestheticPreset ? (aestheticBundle(getContent(), (extra as any).aestheticPreset)?.id ?? CUSTOM) : null;
        if (!keepOverrides) this.setSetting('aesthetic', { presetId: pid, overrides: this.overridesFromSetup(pid, raw, extra), idsVersion: 2 });
      }
      this.setSetting('questionnaire', raw); this.setSetting('setupExtra', extraToStore);
      if ((extra as any).bodyHairPreset && !(extra as any).bodyHair) { try { (extra as any).bodyHair = configFromPreset(getContent(), (extra as any).bodyHairPreset, this.bodyHairConfig(), today); } catch { /* unknown preset: ignored */ } }
      const bhIn = (extra as any).bodyHair;
      if (bhIn && typeof bhIn === 'object' && bhIn.areas) { this.setSetting('bodyhair.config', { ...bhIn, since: bhIn.since ?? today, patch: bhIn.patch ?? {} }); if (!keepOverrides) this.syncBodyHairOverrides(this.bodyHairConfig()!); }
      else if ((extra as any).aestheticPreset && !this.getSetting('bodyhair.config', null)) { const bb = aestheticBundle(getContent(), (extra as any).aestheticPreset); if (bb && bb.id !== CUSTOM) this.applyBodyHairFromLook(bb); }
      if ((extra as any).aestheticPreset) { const bb = aestheticBundle(getContent(), (extra as any).aestheticPreset); const ff = bb && bb.id !== CUSTOM ? presetFill(effectiveBundle(bb, this.aesState().overrides), raw['q.skin_type'] ?? null) : null; if (ff) this.applyProductDefaults(ff.products); }
      const prev = this.getProgramme();
      this.setSetting('programme', {
        programmes: plan.programmes, answers: plan.answers, locks: plan.locks, lines: plan.lines, dailyMinutes: plan.dailyMinutes,
        diet: plan.diet, allergies: plan.allergies, allergyText: plan.allergyText, allergyReview: plan.allergyAmbiguous, renting: plan.renting, gearMaterials: plan.gearMaterials,
        hairPreset: prev.hairPreset, skinRecheckOn: plan.skinRecheck ? addDays(today, 14) : null, styleBudget: plan.styleBudget, decorBudget: plan.decorBudget,
      });
      for (const t of this.listTracks(true).filter((x) => ['nutrition', 'fitness', 'sexual', 'lifestyle'].includes(x.kind))) this.db.run('UPDATE tracks SET archived=? WHERE id=?', [plan.enabledTracks.includes(t.kind) ? 0 : 1, t.id]);
      if (plan.nutrition) {
        this.updateNutritionSettings({ calorieFloor: plan.nutrition.floor, calorieTarget: plan.nutrition.target, ...(plan.nutrition.reductionOff ? { reductionStep: 0, balancerNoCut: true } : { balancerNoCut: false }) });
      }
      const fit = this.listTracks(true).find((t) => t.kind === 'fitness');
      if (fit && plan.fitnessStartPhase > fit.phase) this.setPhase(fit.id, plan.fitnessStartPhase, 'setup');
      const walk = this.db.get<any>("SELECT id, data FROM library_entries WHERE content_id='fit.l1.walk'");
      if (walk) { const d = j(walk.data, {}); if (plan.walkMinutes) { d.minutes = plan.walkMinutes; d.minutesOverride = plan.walkMinutes; } else if (d.minutesOverride) { delete d.minutesOverride; d.minutes = 20; } this.db.run('UPDATE library_entries SET data=? WHERE id=?', [JSON.stringify(d), walk.id]); }
      if (extra.itemIds) {
        const set = new Set(extra.itemIds.map(Number));
        for (const r of this.db.all<any>("SELECT id, name FROM items WHERE content_id IS NOT NULL AND content_id NOT LIKE 'extra.%' AND content_id NOT LIKE 'pick:%'")) this.db.run('UPDATE items SET available=? WHERE id=?', [set.has(r.id) || /in-app/i.test(r.name) ? 1 : 0, r.id]);
      }
      if (extra.name != null) this.saveProfile({ name: extra.name });
      if (est) this.saveProfile({ heightCm: +raw.estimate.heightCm, weightKg: +raw.estimate.weightKg, age: +raw.estimate.age, sex: raw.estimate.sex, activity: +raw.estimate.activity, deficit: +(raw.estimate.deficit ?? 0), method: 'calculated' });
      const hasBodyW = b.weightKg != null && b.weightKg !== '';
      if (hasBodyW) this.saveProfile({ heightCm: +extra.body.heightCm || null, weightKg: +extra.body.weightKg, age: +extra.body.age || null, sex: extra.body.sex ?? null, activity: +extra.body.activity || null, goalWeight: extra.body.goalWeight ? +extra.body.goalWeight : null, method: est ? 'calculated' : 'manual' });
      if (hasBodyW && !this.db.get("SELECT 1 FROM measurements WHERE kind='Weight' AND date=?", [today])) this.addMeasurement({ date: today, kind: 'Weight', value: +extra.body.weightKg, unit: 'kg' });
      if (plan.hairLengthCm && !this.db.get("SELECT 1 FROM measurements WHERE kind='Hair length' AND date=?", [today])) this.addMeasurement({ date: today, kind: 'Hair length', value: plan.hairLengthCm, unit: 'cm' });
      for (const id of extra.goalTemplates ?? []) if (!this.db.get("SELECT 1 FROM goals WHERE template_id=? AND status='active'", [id])) this.addGoal({ templateId: id });
      this.setSetting('setupDone', true);
    });
    if (extra.hairPreset !== undefined && extra.hairPreset !== null) this.setHairPreset(extra.hairPreset);
    this.resetPlansFrom(today);
    this.changed();
    return { ok: true, errors: [], plan };
  }
  /** Drops generated plans and auto-placed times from `date` on (keeps logs and manual moves). */
  resetPlansFrom(date: string) {
    for (const r of this.db.all<any>('SELECT track_id, date, checked FROM day_plans WHERE date>=?', [date])) if (j(r.checked, []).length === 0) this.db.run('DELETE FROM day_plans WHERE track_id=? AND date=?', [r.track_id, r.date]);
    this.db.run('DELETE FROM timeline WHERE date>=? AND manual=0', [date]);
  }

  // ---------------- user's own library ----------------
  importUserLibraryText(text: string) {
    const r = importUserLibrary(this.db, text, this.today());
    this.setSetting('userLibraryHash', hashText(text));
    this.resetPlansFrom(this.today());
    this.changed();
    return r;
  }
  userLibraryStatus() {
    const rows = this.db.all<any>("SELECT name, min_phase, active, data FROM library_entries WHERE content_id LIKE 'ul:%' ORDER BY min_phase, name");
    return { entries: rows.length, active: rows.filter((r) => r.active).length, importedOn: this.db.get<any>("SELECT set_on FROM flags WHERE key='userlib.imported'")?.set_on ?? null, hipSessions: this.hipMobilitySessions(), hipNeeded: this.getProgressionSettings().hipMobilitySessions };
  }

  // ---------------- recommendations ("the one I use") ----------------
  private selections(): Record<string, { product_id?: string | null; custom_product?: any; since: string; replace_after_days?: number | null; item?: { id: number; ticked: boolean } }> { return this.getSetting('user_selection', {}) as any; }
  private productCard(p: any, today: string, staleDays: number) {
    const pl = priceLine(p, today, staleDays);
    return { id: p.id, brand: p.brand, name: shortName(p), fullName: p.name, category: p.category, tier: p.tier, texture: p.texture, why: p.why, cautions: p.cautions,
      fragranceFree: p.fragrance_free, spf: p.spf ?? null, pa: p.pa_rating ?? null, price: pl, offers: offerViews(p, today, staleDays), actives: p.actives ?? [], skinTypes: p.skin_types ?? [] };
  }
  /** Product area → categories (routine order for skincare). */
  private productAreas() {
    const b = getContent(); const prog = this.getProgramme();
    const byProg = (id: string) => b.products.filter((p) => p.programme === id);
    const makeupOn = prog.programmes.includes('makeup') || !!this.db.get("SELECT 1 FROM goals WHERE status='active' AND template_id IN ('goal.makeup_natural','goal.makeup_soft_look')");
    return { skincare: byProg('skincare-products'), hair: byProg('hair-presets'), makeup: makeupOn ? byProg('makeup') : null, body_hair: byProg('body-hair-maintenance') };
  }
  /**
   * Recommendations for one area: category rows with the one you use first, then up to 3 alternatives passing the
   * filters (AND), or the closest match with the mismatch named. Actives stay locked by the normal gating.
   */
  recommendations(area: 'skincare' | 'hair' | 'makeup' | 'body_hair' = 'skincare', filters: Filters = {}) {
    const today = this.today(); const prog = this.getProgramme(); const staleDays = this.getRecommendationSettings().staleDays;
    const areas = this.productAreas(); const list = (areas as any)[area] as any[] | null;
    const tabs = Object.entries(areas).filter(([, v]) => v && v.length).map(([k]) => k);
    if (!list) return { area, tabs, rows: [], filters, banner: null, hair: null };
    const sel = this.selections();
    const f: Filters = { ...filters, skinType: filters.skinType !== undefined ? filters.skinType : (area === 'skincare' ? prog.answers?.skin_type ?? null : null) };
    const mkl = area === 'makeup' ? this.makeupLevel().level : null;
    const cats = area === 'skincare' ? SKINCARE_ORDER.filter((c) => list.some((p) => p.category === c)) : [...new Set(list.map((p) => p.category))].filter((c) => !mkl || (MAKEUP_CATEGORY_LEVEL[c] ?? 1) <= mkl);
    const life = this.listTracks().find((t) => t.kind === 'lifestyle'); const level = life?.phase ?? 1;
    const inUse = cats.map((c) => sel[area === 'body_hair' ? selKeyFor({ programme: 'body-hair-maintenance', category: c }) : c]).filter(Boolean).map((x) => (x.product_id ? getContent().products.find((p) => p.id === x.product_id) : null)).filter(Boolean) as any[];
    const strong = inUse.filter((p) => (p.actives ?? []).some((a: any) => /acid|retin|aha|bha/i.test(a.name ?? '')) || /acid|retin/i.test(p.cautions ?? ''));
    const rows = cats.map((c) => {
      const ps = list.filter((p) => p.category === c); const k = area === 'body_hair' ? selKeyFor({ programme: 'body-hair-maintenance', category: c }) : c;
      const need = Math.max(0, ...ps.flatMap((p) => (p.links_tasks ?? []).map((t: string) => Number(t.match(/\.l(\d)\./)?.[1] ?? 1))));
      const locked = area === 'skincare' && ACTIVE_CATEGORIES.includes(c) && (prog.locks?.actives || level < need);
      const s0 = sel[k]; const used = s0?.product_id ? ps.find((p) => p.id === s0.product_id) ?? getContent().products.find((p) => p.id === s0.product_id) : null;
      const r = filterProducts(ps.filter((p) => p.id !== used?.id), f);
      const name = used ? shortName(used) : s0?.custom_product?.name ?? null;
      return { category: k, label: c.replace(/_/g, ' ').replace(/^./, (x: string) => x.toUpperCase()), actives: ACTIVE_CATEGORIES.includes(c),
        locked, lockLine: locked ? (prog.locks?.actives ? 'See a dermatologist before adding actives.' : `Unlocks at Skincare level ${need} after a patch test`) : null,
        inUse: s0 ? { ...(used ? this.productCard(used, today, staleDays) : { id: null, name, brand: s0.custom_product?.brand ?? '', custom: true, notes: s0.custom_product?.notes ?? '' }), since: s0.since, replaceAfterDays: s0.replace_after_days ?? null,
          lowStock: name ? lowStock(s0, name, c, today) : null, conflict: used && strong.length > 1 && strong.includes(used) ? 'Not the same night' : null } : null,
        items: r.items.slice(0, 3).map((p) => this.productCard(p, today, staleDays)), more: Math.max(0, r.items.length - 3),
        closest: r.closest ? { ...this.productCard(r.closest.product, today, staleDays), line: `No match for these filters. Closest: ${shortName(r.closest.product)}, which is ${r.closest.mismatch}.` } : null };
    });
    let hair: any = null;
    if (area === 'hair') {
      const blk = (getContent().blocks['hair-presets'] ?? []).find((x: any) => x.block === 'presets');
      const mine = prog.hairPreset; const app = (id: string) => appHairPresetId(id);
      const group = (c: string) => (/grow/i.test(c) ? 'Grow-out' : /ask|cut|layer|guide/i.test(c) && !/styl/i.test(c) ? 'What to ask' : 'Styling');
      hair = (blk?.presets ?? []).map((p: any) => ({ id: p.id, name: p.name, mine: !!mine && app(p.id) === mine, askStylist: p.ask_stylist ?? [], styling: p.styling_steps ?? [], products: (p.products ?? []).map((id: string) => getContent().products.find((x) => x.id === id)).filter(Boolean).map((x: any) => this.productCard(x, today, staleDays)),
        tutorials: (p.tutorials ?? []).map((t: any, i: number) => ({ index: i, title: t.title, creator: t.creator, length: t.length, covers: t.covers, group: group(t.covers ?? ''), platform: t.platform, verified: !!t.url_verified })) }))
        .sort((a: any, b: any) => Number(b.mine) - Number(a.mine));
    }
    return { area, tabs, rows, filters: f, banner: area === 'skincare' && !prog.answers?.skin_type ? 'Set skin type for better picks' : null, hair, staleDays, makeup: area === 'makeup' ? this.makeupLevel() : null };
  }
  /** Stale-price limit (days, 7 to 365, default 60): prices checked longer ago show "may have changed". */
  getRecommendationSettings() {
    const n = Number((this.getSetting('recommendations', {}) as any).staleDays);
    return { staleDays: Number.isInteger(n) && n >= STALE_DAYS_MIN && n <= STALE_DAYS_MAX ? n : STALE_DAYS_DEFAULT, min: STALE_DAYS_MIN, max: STALE_DAYS_MAX, default: STALE_DAYS_DEFAULT };
  }
  updateRecommendationSettings(patch: { staleDays?: number | null }) {
    const cur = { ...(this.getSetting('recommendations', {}) as any) };
    if (patch.staleDays === null) delete cur.staleDays;
    else if (patch.staleDays !== undefined) {
      const n = Number(patch.staleDays);
      if (!Number.isInteger(n) || n < STALE_DAYS_MIN || n > STALE_DAYS_MAX) throw new Error(`Stale-price limit is ${STALE_DAYS_MIN} to ${STALE_DAYS_MAX} days.`);
      cur.staleDays = n;
    }
    this.setSetting('recommendations', cur); this.changed();
    return this.getRecommendationSettings();
  }
  /** Use this: one product per category; returns the previous pick for the undo toast. */
  selectProduct(category: string, productId: string | null, replaceAfterDays?: number | null) {
    const p = productId ? getContent().products.find((x) => x.id === productId) : null;
    if (productId && !p) throw new Error('Unknown product.');
    if (p && selKeyFor(p) !== category) throw new Error('That product is in another category.');
    const sel = { ...this.selections() }; const prev = sel[category] ?? null;
    if (p) sel[category] = { product_id: p.id, since: this.today(), replace_after_days: replaceAfterDays ?? null }; else delete sel[category];
    this.linkPickItem(sel, category, prev);
    this.setSetting('user_selection', sel);
    this.syncSkincareOverride(category, p?.id ?? null);
    this.changed();
    return { selection: sel[category] ?? null, undo: { category, prev } };
  }
  restoreSelection(category: string, prev: any) {
    const sel = { ...this.selections() }; const cur = sel[category] ?? null;
    if (prev && typeof prev === 'object') { const { item: _i, ...rest } = prev; sel[category] = rest; } else delete sel[category];
    this.linkPickItem(sel, category, cur);
    this.setSetting('user_selection', sel); this.syncSkincareOverride(category, sel[category]?.product_id ?? null); this.changed(); return sel[category] ?? null;
  }
  addCustomProduct(category: string, prod: { name: string; brand?: string; notes?: string }) {
    const name = String(prod?.name ?? '').trim(); if (!name) throw new Error('Name the product.');
    const sel = { ...this.selections() }; const prev = sel[category] ?? null;
    sel[category] = { custom_product: { name: name.slice(0, 120), brand: String(prod.brand ?? '').slice(0, 80), category, notes: String(prod.notes ?? '').slice(0, 300) }, since: this.today(), replace_after_days: null };
    this.linkPickItem(sel, category, prev);
    this.setSetting('user_selection', sel); this.changed(); return { selection: sel[category], undo: { category, prev } };
  }
  /** Optional replace reminder (blank = none). Due shows as an inline line only. */
  setReplaceAfter(category: string, days: number | null) {
    const sel = { ...this.selections() }; if (!sel[category]) throw new Error('Nothing selected in that category.');
    const n = days == null || (days as any) === '' ? null : Math.round(Number(days));
    if (n != null && (!Number.isFinite(n) || n < 1 || n > 1095)) throw new Error('Remind after 1 to 1095 days, or leave blank.');
    sel[category] = { ...sel[category], replace_after_days: n }; this.setSetting('user_selection', sel); this.changed(); return sel[category];
  }
  /** Same again (or dismiss): the low-stock line goes and the count restarts today. */
  restartSelection(category: string) { const sel = { ...this.selections() }; if (!sel[category]) return null; sel[category] = { ...sel[category], since: this.today() }; this.setSetting('user_selection', sel); this.changed(); return sel[category]; }
  compareProducts(ids: string[]) {
    if (!Array.isArray(ids) || ids.length > 3) throw new Error('Compare up to 3');
    const ps = ids.map((id) => getContent().products.find((p) => p.id === id)); if (ps.some((p) => !p)) throw new Error('Unknown product.');
    const sd = this.getRecommendationSettings().staleDays;
    return { category: selKeyFor(ps[0]!), products: ps.map((p) => this.productCard(p, this.today(), sd)), ...compareRows(ps as any[], this.today(), null, sd) };
  }
  /** Skincare pick vs the look's default for that category and skin type: recorded as an override (or removed when equal). */
  private syncSkincareOverride(category: string, productId: string | null) {
    const st = this.aesState(); const bundle = aestheticBundle(getContent(), st.presetId); if (!bundle || bundle.id === CUSTOM) return;
    const skin = this.getProgramme().answers?.skin_type; const k = skin && skin !== 'not_sure' ? skin : 'normal';
    const field = `product_defaults_by_skin_type.${k}.${category}.default`;
    if (bundle.skincare?.product_defaults_by_skin_type?.[k]?.[category] === undefined) return;
    this.setSetting('aesthetic', { ...st, overrides: withOverride(bundle, st.overrides, 'skincare', field, productId, this.nowIso()) });
  }
  /** The look's product defaults become "the one I use" where nothing is picked yet (a suggestion: Items stay as you ticked them). */
  private applyProductDefaults(products: Record<string, string>) {
    const sel = { ...this.selections() }; let n = 0;
    for (const [c, id] of Object.entries(products)) if (!sel[c] && getContent().products.some((p) => p.id === id)) { sel[c] = { product_id: id, since: this.today(), replace_after_days: null }; n++; }
    if (n) this.setSetting('user_selection', sel);
  }
  /**
   * "The one I use" ticks its Items entry: the product's own item, else the category's item, else one "pick:<key>" item
   * per category (created once, renamed on a swap). The previous pick's item is un-ticked when we ticked it and no other
   * pick still uses it. Mutates sel[key].item.
   */
  private linkPickItem(sel: Record<string, any>, key: string, prev: any) {
    const cur = sel[key];
    const p = cur?.product_id ? getContent().products.find((x) => x.id === cur.product_id) : null;
    const name = p ? productItemName(p) : cur?.custom_product ? customProductItemName(cur.custom_product) : null;
    let itemId: number | null = null;
    if (cur && name) {
      const cid = p ? p.item ?? PICK_ITEM[selKeyFor(p)] ?? null : PICK_ITEM[key] ?? null;
      const row = cid ? this.db.get<any>('SELECT id FROM items WHERE content_id=?', [cid]) : null;
      if (row) itemId = row.id;
      else {
        const pr = this.db.get<any>('SELECT id FROM items WHERE content_id=?', [`pick:${key}`]);
        if (pr) { this.db.run('UPDATE items SET name=? WHERE id=?', [name, pr.id]); itemId = pr.id; }
        else itemId = this.db.run('INSERT INTO items (name, category, min_phase, available, custom, notes, content_id) VALUES (?,?,1,0,0,?,?)', [name, pickItemCategory(p?.programme), 'Your pick in Recommendations', `pick:${key}`]);
      }
      const was = this.db.get<any>('SELECT available FROM items WHERE id=?', [itemId]);
      const inherited = prev?.item?.id === itemId ? !!prev.item.ticked : Object.entries(sel).some(([k, s]) => k !== key && s?.item?.id === itemId && s.item.ticked);
      cur.item = { id: itemId, ticked: was?.available ? inherited : true };
      if (!was?.available) this.db.run('UPDATE items SET available=1 WHERE id=?', [itemId]);
    }
    const old = prev?.item as { id: number; ticked: boolean } | undefined;
    if (old && old.id !== itemId && old.ticked && !Object.values(sel).some((s: any) => s?.item?.id === old.id)) this.db.run('UPDATE items SET available=0 WHERE id=?', [old.id]);
  }
  /** Linked daily tasks show the product in brackets, plus the low-stock line when due. */
  private productForTask(contentId: string | undefined) {
    if (!contentId) return null;
    const sel = this.selections(); const today = this.today();
    for (const [c, s0] of Object.entries(sel)) {
      const p = s0.product_id ? getContent().products.find((x) => x.id === s0.product_id) : null;
      if (p && (p.links_tasks ?? []).includes(contentId)) { const name = shortName(p); return { category: c, name, lowStock: lowStock(s0, name, c, today) }; }
    }
    return null;
  }

  // ---------------- makeup look days ----------------
  /**
   * Makeup level: the look's makeup.level (an override if you changed it); Custom stays unset unless you pick one.
   * Unset = makeup tasks follow the lifestyle phase like other programmes.
   */
  makeupLevel(): { level: number | null; source: 'look' | 'override' | 'custom' | 'unset'; options: typeof MAKEUP_LEVELS } {
    const st = this.aesState(); const bundle = aestheticBundle(getContent(), st.presetId);
    if (bundle && bundle.id !== CUSTOM) {
      const ov = st.overrides.find((o) => o.area === 'makeup' && o.field === 'level');
      const eff = effectiveBundle(bundle, st.overrides).makeup ?? {};
      const lv = ov ? ov.value : eff.enabled ? eff.level ?? eff.suggest_if_enabled?.level ?? null : eff.suggest_if_enabled?.level ?? null;
      return { level: Number.isInteger(lv) && lv >= 1 && lv <= 3 ? lv : null, source: ov ? 'override' : 'look', options: MAKEUP_LEVELS };
    }
    const c = this.getSetting('makeup.level', null) as any;
    return { level: Number.isInteger(c) ? c : null, source: c ? 'custom' : 'unset', options: MAKEUP_LEVELS };
  }
  /** Change the makeup level: an override on a look (the look's own value removes it), a plain setting on Custom; null = unset. */
  setMakeupLevel(level: number | null) {
    if (level != null && !(Number.isInteger(level) && level >= 1 && level <= 3)) throw new Error('Makeup level is 1, 2 or 3.');
    const st = this.aesState(); const bundle = aestheticBundle(getContent(), st.presetId);
    if (bundle && bundle.id !== CUSTOM) this.setSetting('aesthetic', { ...st, overrides: withOverride(bundle, st.overrides, 'makeup', 'level', level, this.nowIso()) });
    else this.setSetting('makeup.level', level);
    this.resetPlansFrom(this.today()); this.changed();
    return this.makeupLevel();
  }

  lookDays(): string[] { const v = this.getSetting('makeup.lookDays', []) as any; return Array.isArray(v) ? v : []; }
  /** "Doing a look today": makeup tasks reach Today only then, so they never add to the daily count by default. */
  setLookToday(date: string, on: boolean) {
    if (!isIsoDate(date)) throw new Error('Date must be YYYY-MM-DD.');
    const days = new Set(this.lookDays()); if (on) days.add(date); else days.delete(date);
    this.setSetting('makeup.lookDays', [...days].sort().slice(-120));
    const life = this.listTracks().find((t) => t.kind === 'lifestyle');
    if (life) {
      const row = this.db.get<any>('SELECT checked, entry_ids FROM day_plans WHERE track_id=? AND date=?', [life.id, date]);
      if (row && j(row.checked, []).length) {
        // Ticks kept: add or drop the look tasks in place.
        const look = this.listEntries(life.id).filter((e) => e.data?.frequency?.type === 'with_look' && e.data?.programme === 'makeup');
        const ids: number[] = j(row.entry_ids, []);
        const el = new Set(this.eligibleFor(life).map((e) => e.id));
        const next = on ? [...ids, ...look.filter((e) => el.has(e.id) && this.dueContent(life, this.eligibleFor(life), date, () => false).some((d) => d.entry.id === e.id) && !ids.includes(e.id)).map((e) => e.id)] : ids.filter((id) => !look.some((e) => e.id === id) || j(row.checked, []).includes(id));
        this.db.run('UPDATE day_plans SET entry_ids=? WHERE track_id=? AND date=?', [JSON.stringify(next), life.id, date]);
      } else this.db.run('DELETE FROM day_plans WHERE track_id=? AND date=?', [life.id, date]);
    }
    this.changed();
    return { date, on: this.lookDays().includes(date) };
  }

  // ---------------- body hair routine ----------------
  bodyHairConfig(): BhConfig | null {
    const c = this.getSetting('bodyhair.config', null) as BhConfig | null;
    if (c) return c;
    return configFromOldAnswer(getContent(), (this.getSetting('questionnaire', {}) as any)['q.bh_areas'], this.today());
  }
  /** One library entry per method (merged areas), plus the cream patch test. */
  private bodyHairEntry(trackId: number, method: string): LibraryEntry {
    const cid = `bodyhair:${method}`;
    let r = this.db.get<any>('SELECT id FROM library_entries WHERE content_id=?', [cid]);
    if (!r) {
      const mins: Record<string, number> = { razor: 15, electric_shaver: 10, trimmer: 10, depilatory_cream: 15, waxing: 30, epilation: 25, patch_test: 5 };
      this.db.run('INSERT INTO library_entries (track_id, name, description, min_phase, required_item_ids, data, content_id) VALUES (?,?,?,?,?,?,?)', [trackId, methodTitle(method), 'Body hair routine', 1, '[]', JSON.stringify({ source: 'body-hair', programme: 'body-hair', category: 'body-hair', method, minutes: mins[method] ?? 10, slot: 'pm' }), cid]);
      r = this.db.get<any>('SELECT id FROM library_entries WHERE content_id=?', [cid]);
    }
    return this.listEntries(trackId).find((e) => e.id === r.id)!;
  }
  /** A tick sets last_done for the areas in that card (the patch test records its date); un-ticking restores them. */
  private bodyHairTicked(trackId: number, date: string, entryId: number, areas: string[], on: boolean) {
    const c = this.bodyHairConfig(); if (!c) return;
    const p = this.getPlan(trackId, date); const g = p.meta.bodyHair[entryId];
    const prev: Record<string, string | null> = g.prev ?? {};
    const next = structuredClone(c);
    if (g.method === 'patch_test') { if (on) { g.prevPatch = c.patch?.[CREAM] ?? null; next.patch = { ...next.patch, [CREAM]: date }; } else { const pp = g.prevPatch; next.patch = { ...next.patch }; if (pp) next.patch[CREAM] = pp; else delete next.patch[CREAM]; } }
    else for (const ar of areas) { if (!next.areas[ar]) continue; if (on) { prev[ar] = c.areas[ar].last_done; next.areas[ar].last_done = date; } else next.areas[ar].last_done = prev[ar] ?? null; }
    g.prev = prev;
    this.db.run('UPDATE day_plans SET meta=? WHERE track_id=? AND date=?', [JSON.stringify(p.meta), trackId, date]);
    this.setSetting('bodyhair.config', next);
    this.resetPlansFrom(addDays(date, 1));
  }
  /** ⋯ menu: tick one area of a merged card. */
  tickBodyHairArea(date: string, area: string) {
    const life = this.listTracks().find((t) => t.kind === 'lifestyle'); if (!life) throw new Error('No lifestyle track.');
    const p = this.getPlan(life.id, date);
    const [id, g] = Object.entries<any>(p.meta.bodyHair ?? {}).find(([, x]) => x.areas.includes(area)) ?? [];
    if (!id) throw new Error('That area is not due today.');
    if (g.areas.length === 1) return this.toggleCheck(life.id, date, Number(id));
    const c = this.bodyHairConfig()!; const next = structuredClone(c); next.areas[area].last_done = date;
    g.areas = g.areas.filter((x: string) => x !== area); g.label = `${methodTitle(g.method)} · ${g.areas.join(', ')}`;
    this.db.run('UPDATE day_plans SET meta=? WHERE track_id=? AND date=?', [JSON.stringify(p.meta), life.id, date]);
    this.setSetting('bodyhair.config', next); this.resetPlansFrom(addDays(date, 1)); this.changed();
    return this.getPlan(life.id, date);
  }
  /** Body hair section: Simple (preset chips + summary) or Advanced (per-area grid); both edit the same data. */
  bodyHair() {
    const b = getContent(); const c = this.bodyHairConfig(); const today = this.today();
    const matched = c ? matchingPreset(b, c) : null;
    return {
      config: c, view: c?.view ?? 'simple', matched, presets: bhPresets(b).map((p) => ({ id: p.id, title: p.title })),
      summary: c ? summaryLines(c) : [],
      rows: BH_AREAS.map((ar) => { const a = c?.areas?.[ar] ?? { goal: 'left_alone' as BhGoal, method: null, interval_days: null, last_done: null }; const row = matrixRow(b, ar, a.method);
        return { area: ar, label: areaLabel(ar), ...a, methods: { removed: methodsFor(b, ar, 'removed'), trimmed_light: methodsFor(b, ar, 'trimmed_light') }, control: row?.interval_control ?? null,
          next: c ? nextDue(c, ar) : null, patchFirst: a.method === CREAM && !c?.patch?.[CREAM], hardToReach: ar === 'back', suitability: row && row.suitable !== true ? String(row.suitable).replace(/_/g, ' ') : null,
          notes: row?.notes ?? [] }; }),
      footer: 'Changes apply from the next task. Intervals only change when you change them.', today,
    };
  }
  private saveBodyHair(c: BhConfig) {
    this.setSetting('bodyhair.config', c);
    this.syncBodyHairOverrides(c);
    this.resetPlansFrom(this.today());
    this.changed();
    return this.bodyHair();
  }
  /** Aesthetic overrides for body hair: the preset if it differs from the look's, and each area that differs from that preset. */
  private syncBodyHairOverrides(c: BhConfig) {
    const st = this.aesState(); const bundle = aestheticBundle(getContent(), st.presetId);
    if (!bundle || bundle.id === CUSTOM) return;
    let ov = st.overrides.filter((o) => o.area !== 'body_hair'); const now = this.nowIso();
    const keep = (f: string, v: any) => st.overrides.find((o) => o.area === 'body_hair' && o.field === f && JSON.stringify(o.value) === JSON.stringify(v))?.set_at ?? now;
    if (c.preset && c.preset !== 'bhm.custom' && c.preset !== bundle.body_hair?.preset) ov = [...ov, { area: 'body_hair', field: 'preset', value: c.preset, set_at: keep('preset', c.preset) }];
    const base = configFromPreset(getContent(), c.preset && c.preset !== 'bhm.custom' ? c.preset : bundle.body_hair?.preset, null, c.since);
    for (const ar of BH_AREAS) { const a = c.areas[ar]; const o = base.areas[ar]; const v = { goal: a.goal, method: a.method, interval_days: a.interval_days };
      if (JSON.stringify(v) !== JSON.stringify({ goal: o.goal, method: o.method, interval_days: o.interval_days })) ov = [...ov, { area: 'body_hair', field: `areas.${ar}`, value: v, set_at: keep(`areas.${ar}`, v) }]; }
    this.setSetting('aesthetic', { ...st, overrides: ov });
  }
  setBodyHairPreset(id: string) { const c = configFromPreset(getContent(), id, this.bodyHairConfig(), this.today()); return this.saveBodyHair(c); }
  setBodyHairView(view: 'simple' | 'advanced') {
    const c = this.bodyHairConfig() ?? configFromPreset(getContent(), 'bhm.custom', null, this.today());
    this.setSetting('bodyhair.config', { ...c, view: view === 'advanced' ? 'advanced' : 'simple' }); this.changed(); return this.bodyHair(); // view only: values untouched
  }
  /** Advanced grid edit: goal or method for one area. A new method starts at that method's default interval. */
  setBodyHairArea(area: string, patch: { goal?: BhGoal; method?: string | null }) {
    if (!(BH_AREAS as readonly string[]).includes(area)) throw new Error('Unknown area.');
    const b = getContent(); const c = structuredClone(this.bodyHairConfig() ?? configFromPreset(b, 'bhm.custom', null, this.today()));
    const a = c.areas[area] ?? { goal: 'left_alone', method: null, interval_days: null, last_done: null };
    const goal: BhGoal = patch.goal && ['removed', 'trimmed_light', 'left_alone'].includes(patch.goal) ? patch.goal : a.goal;
    const ok = methodsFor(b, area, goal);
    let method = patch.method !== undefined ? patch.method : a.method;
    if (goal === 'left_alone') method = null; else if (!method || !ok.includes(method)) method = ok[0] ?? null;
    const interval = method === a.method && a.interval_days ? a.interval_days : method ? matrixRow(b, area, method)?.default_interval_days ?? 7 : null;
    c.areas[area] = { goal, method, interval_days: interval, last_done: a.last_done };
    c.preset = matchingPreset(b, c) === 'custom' ? 'bhm.custom' : matchingPreset(b, c);
    return this.saveBodyHair(c);
  }
  /** More often / Less often: one matrix step within min/max; the only way an interval changes. */
  stepBodyHairInterval(area: string, dir: 'more' | 'less') {
    const b = getContent(); const c = this.bodyHairConfig(); if (!c?.areas?.[area]) throw new Error('Unknown area.');
    const n = stepInterval(b, c.areas[area], area, dir === 'more' ? 'more' : 'less');
    const next = structuredClone(c); next.areas[area].interval_days = n;
    next.preset = matchingPreset(b, next) === 'custom' ? 'bhm.custom' : matchingPreset(b, next);
    const r = this.saveBodyHair(next);
    return { ...r, toast: `${areaLabel(area)} now every ${n} day${n === 1 ? '' : 's'}` };
  }

  // ---------------- aesthetic presets ----------------
  private aesState(): { presetId: string | null; overrides: Override[]; idsVersion: 2 } { const a = this.getSetting('aesthetic', null) as any; return { presetId: a?.presetId ?? null, overrides: Array.isArray(a?.overrides) ? a.overrides : [], idsVersion: 2 }; }
  private nowIso() { return this.clock().toISOString().slice(0, 19); }
  /** presetFill limited to goal templates this app has. */
  private fillFor(bundle: any, skinType: string | null | undefined) {
    const f = presetFill(bundle, skinType); if (!f) return null;
    const ids = new Set(this.goalTemplates().map((t: any) => t.id));
    return { ...f, goalTemplates: f.goalTemplates.filter((g) => ids.has(g)) };
  }
  /** Presets for the setup picker, the current one, its section chips and the list of changes. */
  aesthetic() {
    const b = getContent(); const st = this.aesState(); const bundle = aestheticBundle(b, st.presetId);
    const fill = this.fillFor(bundle, this.getProgramme().answers?.skin_type ?? null);
    return {
      presets: aestheticBundles(b).map((x) => { const h = lookHairSuggest(x); return { id: x.id, title: x.title, summary: x.summary, custom: x.id === CUSTOM, hairDefault: h?.default ?? null, hairAlternates: h?.alternates ?? [] }; }),
      presetId: st.presetId, title: bundle?.title ?? null, overrides: st.overrides, chips: st.presetId ? sectionChips(bundle, st.overrides) : [],
      hairSuggest: bundle && bundle.id !== CUSTOM ? { look: bundle.title, ...(lookHairSuggest(bundle) ?? { default: null, alternates: [] }) } : null,
      changes: st.overrides.map((o) => {
        const f = PRESET_FIELDS.find((x) => x.area === o.area && x.field === o.field);
        let from: any = f && fill ? f.fromPreset(fill) : undefined;
        let label = f?.label ?? `${o.area} ${o.field}`;
        if (o.area === 'body_hair' && o.field.startsWith('areas.')) {
          const ar = o.field.slice('areas.'.length);
          label = areaLabel(ar);
          const lookPreset = bundle?.body_hair?.preset;
          if (lookPreset) {
            const base = configFromPreset(b, lookPreset, null, this.today()).areas[ar];
            const ov = bundle.body_hair.areas?.[ar];
            const a = ov ? { ...base, ...ov } : base;
            from = a ? { goal: a.goal, method: a.method, interval_days: a.interval_days } : null;
          }
        } else if (o.area === 'body_hair' && o.field === 'preset') { label = 'Body hair preset'; from = bundle?.body_hair?.preset ?? null; }
        return { area: o.area, field: o.field, label, from: from ?? null, to: o.value, setAt: o.set_at };
      }),
    };
  }
  /** What a preset fills in setup (Custom: nothing). Safety, calorie floor, body stats and schedule are never filled. */
  presetSetupFill(id: string, skinType?: string | null) {
    const bundle = aestheticBundle(getContent(), id); if (!bundle) throw new Error('Unknown look.');
    return bundle.id === CUSTOM ? null : this.fillFor(bundle, skinType);
  }
  /** Overrides from what the user chose in setup: each preset field whose value differs from the preset's. */
  private overridesFromSetup(presetId: string | null, raw: Record<string, any>, extra: any): Override[] {
    const bundle = aestheticBundle(getContent(), presetId); if (!bundle || bundle.id === CUSTOM) return [];
    const fill = this.fillFor(bundle, raw['q.skin_type'] ?? null); if (!fill) return [];
    const prev = this.aesState(); const now = this.nowIso();
    const out: Override[] = prev.presetId === presetId ? prev.overrides.filter((o) => !PRESET_FIELDS.some((f) => f.area === o.area && f.field === o.field)) : [];
    for (const f of PRESET_FIELDS) {
      const v = f.fromApp(raw, extra);
      if (JSON.stringify(v) !== JSON.stringify(f.fromPreset(fill))) out.push({ area: f.area, field: f.field, value: v, set_at: prev.overrides.find((o) => o.area === f.area && o.field === f.field && JSON.stringify(o.value) === JSON.stringify(v))?.set_at ?? now });
    }
    return out;
  }
  /** Re-applies the effective preset (preset + overrides) to setup, keeping every non-preset answer as it is. */
  private applyAestheticToSetup() {
    const st = this.aesState(); const bundle = aestheticBundle(getContent(), st.presetId);
    if (!bundle || bundle.id === CUSTOM || !this.getSetting('setupDone', false)) return;
    const raw = { ...(this.getSetting('questionnaire', {}) as any) }; const extra = { ...(this.getSetting('setupExtra', {}) as any) };
    const fill = this.fillFor(effectiveBundle(bundle, st.overrides), raw['q.skin_type'] ?? null); if (!fill) return;
    this.applyBodyHairFromLook(effectiveBundle(bundle, st.overrides));
    const r = this.applySetup({ ...raw, ...fill.answers }, { ...extra, aestheticPreset: bundle.id, hairPreset: fill.hairPreset ?? extra.hairPreset ?? null, goalTemplates: fill.goalTemplates, keepOverrides: true } as any);
    if (!r.ok) throw new Error(r.errors.join(' '));
  }
  /** The look's body-hair preset plus its area overrides become bodyhair.config (last_done dates kept). */
  private applyBodyHairFromLook(eff: any) {
    const id = eff?.body_hair?.preset; if (!id) return;
    const b = getContent(); const c = configFromPreset(b, id, this.bodyHairConfig(), this.today());
    for (const [ar, v] of Object.entries<any>(eff.body_hair.areas ?? {})) if (c.areas[ar] && v) c.areas[ar] = { ...c.areas[ar], goal: v.goal, method: v.method, interval_days: v.interval_days };
    if (matchingPreset(b, c) === 'custom') c.preset = 'bhm.custom';
    this.setSetting('bodyhair.config', c);
  }
  /** Switch look sheet: what Keep or Start fresh would do. Never applied by this call. */
  previewAestheticSwitch(id: string, mode: 'keep' | 'fresh' = 'keep') {
    const b = getContent(); const st = this.aesState(); const to = aestheticBundle(b, id); if (!to) throw new Error('Unknown look.');
    const p = planSwitch(aestheticBundle(b, st.presetId), to, st.overrides, mode);
    return { title: `Switch to ${to.title}?`, summary: p.summary, changes: p.changes, kept: p.kept.length, dropped: p.dropped.map((o) => o.field) };
  }
  /** Switches look (only when the user confirms in the sheet): Keep keeps overrides that still apply, Start fresh clears them. */
  setAesthetic(id: string, mode: 'keep' | 'fresh' = 'keep') {
    const b = getContent(); const st = this.aesState(); const to = aestheticBundle(b, id); if (!to) throw new Error('Unknown look.');
    const p = planSwitch(aestheticBundle(b, st.presetId), to, st.overrides, mode);
    this.setSetting('aesthetic', { presetId: id, overrides: to.id === CUSTOM ? [] : p.kept, idsVersion: 2 });
    this.applyAestheticToSetup();
    this.changed();
    return this.aesthetic();
  }
  /** One override per (area, field); the preset's own value removes it. Not recorded for Custom (nothing to differ from). */
  setAestheticOverride(area: string, field: string, value: any) {
    const st = this.aesState(); const bundle = aestheticBundle(getContent(), st.presetId);
    if (!bundle || bundle.id === CUSTOM) return this.aesthetic();
    this.setSetting('aesthetic', { ...st, overrides: withOverride(bundle, st.overrides, area, field, value, this.nowIso()) });
    this.changed();
    return this.aesthetic();
  }
  /** Reset to preset for one section: clears that section's overrides only, then re-applies the preset. */
  resetAestheticSection(section: string) {
    const sec = AES_SECTIONS.find((x) => x.id === section); if (!sec) throw new Error('Unknown section.');
    const st = this.aesState(); const removed = st.overrides.filter((o) => sec.areas.includes(o.area));
    this.setSetting('aesthetic', { ...st, overrides: st.overrides.filter((o) => !sec.areas.includes(o.area)) });
    this.applyAestheticToSetup();
    this.changed();
    return { ...this.aesthetic(), undo: removed };
  }
  /** Undo for Reset to preset: puts the removed overrides back. */
  restoreAestheticOverrides(list: Override[]) {
    const st = this.aesState(); const keys = new Set(list.map((o) => `${o.area}|${o.field}`));
    this.setSetting('aesthetic', { ...st, overrides: [...st.overrides.filter((o) => !keys.has(`${o.area}|${o.field}`)), ...list.filter((o) => o && typeof o.area === 'string' && typeof o.field === 'string')] });
    this.applyAestheticToSetup();
    this.changed();
    return this.aesthetic();
  }

  // ---------------- hair goal presets ----------------
  hairPresets() { return HAIR_PRESETS; }
  latestHairLength(): number | null { return this.db.get<any>("SELECT value FROM measurements WHERE kind='Hair length' ORDER BY date DESC, id DESC LIMIT 1")?.value ?? null; }
  /** Pick one target hairstyle: sets the haircare length branch, the trim interval and the styling task, and creates/replaces the hair goal. */
  setHairPreset(id: string) {
    const p = hairPreset(id); if (!p) throw new Error('unknown preset');
    const prog = this.getProgramme();
    const owned = new Set(this.db.all<any>('SELECT content_id FROM items WHERE available=1 AND content_id IS NOT NULL').map((r) => r.content_id as string));
    const plan = presetPlan(p, this.latestHairLength(), owned);
    this.setSetting('programme', { ...prog, hairPreset: id, answers: { ...prog.answers, length_goal: plan.lengthGoal }, programmes: prog.programmes.includes('haircare') ? prog.programmes : [...prog.programmes, 'haircare'] });
    const life = this.listTracks(true).find((t) => t.kind === 'lifestyle')!;
    const up = (cid: string, name: string, data: any) => {
      const ex = this.db.get<any>('SELECT id FROM library_entries WHERE content_id=?', [cid]);
      if (ex) this.db.run('UPDATE library_entries SET name=?, data=?, active=1 WHERE id=?', [name, JSON.stringify(data), ex.id]);
      else this.db.run('INSERT INTO library_entries (track_id, name, description, min_phase, required_item_ids, data, content_id) VALUES (?,?,?,?,?,?,?)', [life.id, name, p.summary, 1, '[]', JSON.stringify(data), cid]);
    };
    up('hairpreset.style', plan.styleTask.title, { source: 'hair-preset', programme: 'haircare', category: 'haircare', slot: 'am', minutes: plan.styleTask.minutes, how_to: plan.styleTask.steps, why: `Current stage: ${plan.stage.stage.name}. ${plan.stage.stage.look}`, mistakes: [], sources: [] });
    up('hairpreset.trim', plan.trimTask.title, { source: 'hair-preset', programme: 'haircare', category: 'haircare', slot: 'any', minutes: 5, everyDays: plan.trimEveryDays, ask: plan.trimTask.ask, how_to: ['Book a trim and show the "what to ask for" text.', 'Take a photo before and after for the hair goal.'], why: `Trim every ${Math.round(plan.trimEveryDays / 7)} weeks keeps the shape while it grows.`, mistakes: ['Letting a trim take off the length you are growing.'], sources: [] });
    this.db.run("UPDATE goals SET status='replaced' WHERE template_id LIKE 'hair:%' AND status='active' AND template_id<>?", [`hair:${id}`]);
    if (!this.db.get("SELECT 1 FROM goals WHERE template_id=? AND status='active'", [`hair:${id}`])) this.addGoal({ templateId: `hair:${id}` });
    this.resetPlansFrom(this.today());
    this.changed();
    return this.hairGoal();
  }
  hairGoal() {
    const p = hairPreset(this.getProgramme().hairPreset); if (!p) return null;
    const cm = this.latestHairLength();
    const owned = new Set(this.db.all<any>('SELECT content_id FROM items WHERE available=1 AND content_id IS NOT NULL').map((r) => r.content_id as string));
    const vals = this.db.all<any>("SELECT date, value FROM measurements WHERE kind='Hair length' ORDER BY date");
    const eta = hairEtaFromLogs(vals, p.targetCm, this.today());
    return { preset: p, currentCm: cm, plan: presetPlan(p, cm, owned), eta: eta.date ?? hairEta(p, cm, this.today()), ownRate: eta.own ? eta.rate : null, history: vals };
  }

  // ---------------- goals ----------------
  goalTemplates() {
    const t = tableRows(getContent().tables['goals.templates']).map((g) => ({ id: g.id, title: g.title, track: g.track, programmes: g.programmes, inputs: g.inputs, milestones: g.milestones, note: g.note ?? null, pulls: g.pulls_tasks }));
    return t;
  }
  private hairMilestones(p: ReturnType<typeof hairPreset> & {}): Milestone[] {
    return [...p.stages.slice(1).map((s, i) => ({ id: `s${i + 1}`, label: s.name, kind: 'measure', rule: `length_cm >= ${p.stages[i].untilCm}` })), { id: 'target', label: p.name, kind: 'measure', rule: `length_cm >= ${p.targetCm}` }];
  }
  addGoal(g: { templateId?: string; title?: string; track?: string; progressType?: 'number' | 'checklist' | 'photo'; metric?: string; unit?: string; target?: number | null; milestones?: { label: string; value?: number | null }[]; pulls?: string[]; inputs?: Record<string, number>; trackDays?: number; entryIds?: number[]; entryTimes?: number; direction?: 'up' | 'down' | ''; start?: number | null }) {
    const today = this.today();
    let row: any;
    if (g.templateId?.startsWith('hair:')) {
      const p = hairPreset(g.templateId.slice(5))!;
      row = { template: g.templateId, title: `Hair: ${p.name}`, track: 'lifestyle', type: 'number', metric: 'length_cm', unit: 'cm', target: p.targetCm, milestones: this.hairMilestones(p), pulls: ['hair.l1.length_log', 'hair.l2.heat_protect', 'hair.l2.tension_check'], inputs: { current_cm: this.latestHairLength() ?? 5, target_cm: p.targetCm } };
    } else if (g.templateId) {
      const t = this.goalTemplates().find((x) => x.id === g.templateId); if (!t) throw new Error('unknown template');
      const measure = t.milestones.some((m: any) => m.kind === 'measure');
      const metric = t.id === 'goal.hair_shoulder' ? 'length_cm' : t.id === 'goal.waist_appearance' ? 'Waist' : null;
      const inputs: Record<string, number> = { ...(g.inputs ?? {}) };
      if (t.id === 'goal.hair_shoulder') { inputs.current_cm ??= this.latestHairLength() ?? 5; inputs.target_cm ??= 26; }
      if (t.id === 'goal.waist_appearance') { const w = this.db.get<any>("SELECT value FROM measurements WHERE kind='Waist' ORDER BY date DESC LIMIT 1")?.value; const h = this.db.get<any>("SELECT value FROM measurements WHERE kind='Hips' ORDER BY date DESC LIMIT 1")?.value; if (w) inputs.start_waist_cm ??= w; if (h) inputs.start_hip_cm ??= h; }
      row = { template: t.id, title: t.title, track: t.track, type: measure ? 'number' : 'checklist', metric, unit: metric ? 'cm' : '', target: inputs.target_cm ?? null, milestones: t.milestones, pulls: t.pulls, inputs };
    } else {
      // Direction: 'down' goals (e.g. waist 80 → 70 cm) are reached at or below the target, not straight away.
      // It is never assumed: given, or inferred from the current value vs the target, else the goal is refused.
      const wu = g.progressType === 'number' ? normalizeWeightUnit(g.unit) : null;
      if (wu && wu !== 'st_lb') g = { ...g, unit: wu };
      const chk = this.customGoalCheck({ ...g, weight: /\bweight\b/i.test(g.title ?? '') }); const dir = chk.dir;
      const down = dir === 'down';
      const ms: Milestone[] = (g.milestones ?? []).filter((m) => m.label?.trim()).map((m, i) => ({ id: `c${i + 1}`, label: m.label.trim(), kind: m.value != null && g.progressType === 'number' ? 'measure' : 'log', rule: m.value != null && g.progressType === 'number' ? `value ${down ? '<=' : '>='} ${m.value}` : 'manual' }));
      // Optional automatic milestones for any track (sexual included): completed days on the track, times a linked entry was done.
      if (g.trackDays) ms.push({ id: 'days', label: `${g.trackDays} completed ${g.track ?? 'lifestyle'} days`, kind: 'log', rule: `${g.track ?? 'lifestyle'} logged days >= ${g.trackDays} within 3650` });
      for (const id of g.entryIds ?? []) { const n = g.entryTimes ?? 10; const nm = this.db.get<any>('SELECT name FROM library_entries WHERE id=?', [id])?.name ?? 'entry'; ms.push({ id: `e${id}`, label: `${nm} × ${n}`, kind: 'log', rule: `${n} times entry:${id}` }); }
      if (g.progressType === 'number' && g.target != null) ms.push({ id: 'target', label: `${down ? 'Down to' : 'Reach'} ${g.target}${g.unit ? ' ' + g.unit : ''}`, kind: 'measure', rule: `value ${down ? '<=' : '>='} ${g.target}` });
      const inputs: Record<string, any> = { ...(g.inputs ?? {}), ...(dir ? { direction: dir } : {}), ...(chk.warning ? { warning: chk.warning } : {}), ...(g.start != null && (g.start as any) !== '' ? { start: +g.start } : {}) };
      row = { template: null, title: (g.title ?? '').trim() || 'Goal', track: g.track ?? 'lifestyle', type: g.progressType ?? 'checklist', metric: g.progressType === 'number' ? 'value' : null, unit: g.unit ?? '', target: g.target ?? null, milestones: ms, pulls: [...(g.pulls ?? []), ...(g.entryIds ?? []).map((id) => `entry:${id}`)], inputs };
    }
    const order = (this.db.get<any>('SELECT MAX(sort_order) AS m FROM goals')?.m ?? 0) + 1;
    const id = this.db.run('INSERT INTO goals (template_id, title, track, progress_type, metric, unit, target, inputs, milestones, pulls, created_on, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
      [row.template, row.title, row.track, row.type, row.metric, row.unit, row.target, JSON.stringify(row.inputs), JSON.stringify(row.milestones), JSON.stringify(row.pulls), today, order]);
    this.resetPlansFrom(today);
    this.changed();
    return id;
  }
  /**
   * Direction and limits for a custom number goal. Returns null when the goal has no numeric target or milestone.
   * Targets are capped (|value| ≤ 100000); weight goals (kg or lb) must be at least BMI 18.5 for the profile height
   * and at most 300 kg, the same check as the profile goal weight.
   */
  /**
   * Edits a custom number goal's target and/or direction (the fix for goals flagged as needing a direction or
   * below BMI 18.5). Same checks as a new goal; rewrites the value milestones and clears the flags.
   */
  updateGoalTarget(id: number, p: { target?: number | null; direction?: 'up' | 'down' | ''; start?: number | null }) {
    const row = this.db.get<any>('SELECT * FROM goals WHERE id=?', [id]); if (!row) throw new Error('unknown goal');
    if (row.template_id || row.progress_type !== 'number') throw new Error('Only custom number goals have an editable target.');
    const ms: Milestone[] = j(row.milestones, []); const inputs = j(row.inputs, {} as any);
    const target = p.target !== undefined ? p.target : row.target;
    const valueOf = (m: Milestone) => { const x = m.rule.match(/^value (?:<=|>=) (-?[\d.]+)$/); return x ? +x[1] : null; };
    const others = ms.filter((m) => m.id !== 'target' && m.kind === 'measure').map((m) => ({ value: valueOf(m) }));
    const chk = this.customGoalCheck({ weight: /\bweight\b/i.test(row.title ?? ''), progressType: 'number', unit: row.unit, target, milestones: others, direction: p.direction || undefined, start: p.start ?? inputs.start ?? null });
    const op = chk.dir === 'down' ? '<=' : '>=';
    const next = ms.filter((m) => m.id !== 'target').map((m) => (m.kind === 'measure' && valueOf(m) != null ? { ...m, rule: `value ${op} ${valueOf(m)}` } : m));
    if (target != null) next.push({ id: 'target', label: `${chk.dir === 'down' ? 'Down to' : 'Reach'} ${target}${row.unit ? ' ' + row.unit : ''}`, kind: 'measure', rule: `value ${op} ${target}` } as Milestone);
    const { needsDirection: _a, belowBmi: _b, warning: _c, ...rest } = inputs;
    const ni = { ...rest, ...(chk.dir ? { direction: chk.dir } : {}), ...(chk.warning ? { warning: chk.warning } : {}), ...(p.start != null ? { start: +p.start } : {}) };
    this.db.run('UPDATE goals SET target=?, milestones=?, inputs=? WHERE id=?', [target ?? null, JSON.stringify(next), JSON.stringify(ni), id]);
    this.changed();
    return chk;
  }
  /**
   * One-time migration for custom number goals made before goals had an explicit direction: infer it (a saved
   * "<=" rule means decrease; otherwise the first logged value, or the latest weight for weight units, vs the
   * target), else flag needsDirection. Weight goals below BMI 18.5 are flagged belowBmi. Flagged goals don't count
   * their value milestones as reached and show no target until edited (updateGoalTarget).
   */
  /**
   * One-time: free-text allergy settings become structured allergens where the word is unambiguous; other words stay
   * free text (matched as whole words). Ambiguous words ('nuts', 'shellfish') map to everything they could mean, so nothing
   * excluded before is let through, and are listed for review. Extra meals saved before the field existed get their allergens.
   */
  private migrateAllergies() {
    if (this.db.get("SELECT 1 FROM flags WHERE key='allergies.structured.v1'")) return;
    this.db.tx(() => {
      const raw = this.getSetting('programme', null) as any;
      if (raw && Array.isArray(raw.allergies) && raw.allergies.length && raw.allergyText === undefined) {
        const p = parseAllergyText(raw.allergies);
        this.setSetting('programme', { ...raw, allergies: p.allergens, allergyText: p.extra, allergyReview: p.ambiguous });
        const q = this.getSetting('questionnaire', null) as any;
        if (q) this.setSetting('questionnaire', { ...q, 'q.allergens': p.allergens, 'q.allergies': p.extra.join(', ') });
        this.resetNutritionPlansFrom(this.today());
      }
      for (const r of this.db.all<any>("SELECT id, data, content_id FROM library_entries WHERE content_id LIKE 'extra.meal.%'")) {
        const d = j(r.data, {} as any); const al = extraMealAllergens(r.content_id);
        if (al && !Array.isArray(d.allergens)) this.db.run('UPDATE library_entries SET data=? WHERE id=?', [JSON.stringify({ ...d, allergens: al }), r.id]);
      }
      this.db.run("INSERT INTO flags (key, set_on) VALUES ('allergies.structured.v1', ?)", [this.today()]);
    });
  }
  /** One-time: the style direction 'femboy' (earlier content) is 'classic_femboy' now (style.md), in saved answers too. */
  /** One-time: stored aesthetic ids from before the rework move to the new ids (bundles.preset_id_changes; Dancer becomes Custom). */
  /**
   * Selection keys v2 (1834715): body-hair categories that share a skincare name got their own key (bodyhair_<cat>).
   * A stored pick under the shared key that is a body-hair product moves there; a genuine face product stays.
   */
  private migrateSelectionKeys() {
    if (this.db.get("SELECT 1 FROM flags WHERE key='selection.keys.v2'")) return;
    this.db.tx(() => {
      const sel = { ...this.selections() }; let changed = false;
      for (const [k, v] of Object.entries(sel)) {
        const p = v?.product_id ? getContent().products.find((x) => x.id === v.product_id) : null;
        if (!p || selKeyFor(p) === k) continue;
        const nk = selKeyFor(p); if (nk !== `bodyhair_${k}`) continue;
        if (!sel[nk]) sel[nk] = v;
        delete sel[k]; changed = true;
      }
      if (changed) this.setSetting('user_selection', sel);
      this.db.run("INSERT INTO flags (key, set_on) VALUES ('selection.keys.v2', ?)", [this.today()]);
    });
  }
  private migrateAestheticIds() {
    if (this.db.get("SELECT 1 FROM flags WHERE key='aesthetic.ids.v2'")) return;
    this.db.tx(() => {
      const a = this.getSetting('aesthetic', null) as any;
      if (a && a.idsVersion !== 2) this.setSetting('aesthetic', { ...a, presetId: migratePresetId(getContent(), a.presetId), idsVersion: 2 });
      const ex = this.getSetting('setupExtra', null) as any;
      if (ex?.aestheticPreset) this.setSetting('setupExtra', { ...ex, aestheticPreset: migratePresetId(getContent(), ex.aestheticPreset) });
      this.db.run("INSERT INTO flags (key, set_on) VALUES ('aesthetic.ids.v2', ?)", [this.today()]);
    });
  }
  private migrateStyleDirections() {
    if (this.db.get("SELECT 1 FROM flags WHERE key='style.directions.v2'")) return;
    this.db.tx(() => {
      const fix = (v: any) => Array.isArray(v) ? [...new Set(v.map((d: string) => normalizeDirection(d)))] : v;
      const q = this.getSetting('questionnaire', null) as any;
      if (q && Array.isArray(q['q.style_direction']) && q['q.style_direction'].includes('femboy')) this.setSetting('questionnaire', { ...q, 'q.style_direction': fix(q['q.style_direction']) });
      const p = this.getSetting('programme', null) as any;
      if (p?.answers && Array.isArray(p.answers.style_direction) && p.answers.style_direction.includes('femboy')) this.setSetting('programme', { ...p, answers: { ...p.answers, style_direction: fix(p.answers.style_direction) } });
      this.db.run("INSERT INTO flags (key, set_on) VALUES ('style.directions.v2', ?)", [this.today()]);
    });
  }
  /** Settings: structured allergens plus free-text extra foods (typed words that name an allergen are mapped to it). */
  setAllergies(allergens: string[], text: string) {
    const p = parseAllergyText(text);
    const ids = ALLERGEN_IDS.filter((x) => (allergens ?? []).includes(x) || p.allergens.includes(x));
    this.setSetting('programme', { ...this.getSetting('programme', {}), allergies: ids, allergyText: p.extra, allergyReview: p.ambiguous });
    const q = this.getSetting('questionnaire', null) as any;
    if (q) this.setSetting('questionnaire', { ...q, 'q.allergens': ids, 'q.allergies': p.extra.join(', ') });
    this.resetNutritionPlansFrom(this.today());
    this.changed();
    return { allergies: ids, allergyText: p.extra, allergyReview: p.ambiguous };
  }
  /** Unticked nutrition plans from `date` on are rebuilt with the current diet and allergy settings. */
  private resetNutritionPlansFrom(date: string) {
    for (const t of this.listTracks(true).filter((x) => x.kind === 'nutrition'))
      for (const r of this.db.all<any>('SELECT date, checked FROM day_plans WHERE track_id=? AND date>=?', [t.id, date])) if (j(r.checked, []).length === 0) this.db.run('DELETE FROM day_plans WHERE track_id=? AND date=?', [t.id, r.date]);
  }
  allergenOptions() { return ALLERGENS.map((a) => ({ id: a.id, label: a.label })); }
  private migrateGoalDirections() {
    if (this.db.get("SELECT 1 FROM flags WHERE key='goals.direction.v1'")) return;
    this.db.tx(() => {
      for (const row of this.db.all<any>("SELECT * FROM goals WHERE template_id IS NULL AND progress_type='number'")) {
        const ms: Milestone[] = j(row.milestones, []); const inputs = j(row.inputs, {} as any);
        const measure = ms.filter((m) => m.kind === 'measure' && /^value (<=|>=) -?[\d.]+$/.test(m.rule));
        if (!measure.length) continue;
        let changed = false; let next = ms;
        if (!inputs.direction) {
          changed = true;
          if (measure.some((m) => m.rule.includes('<='))) inputs.direction = 'down';
          else {
            const f = weightUnitFactor(row.unit);
            const first = this.db.get<any>('SELECT value FROM goal_values WHERE goal_id=? ORDER BY date, id LIMIT 1', [row.id])?.value;
            const w = f != null ? this.latestWeight() : null;
            const start = first ?? (w != null && f ? Math.round((w / f) * 10) / 10 : null);
            const target = row.target ?? +measure[measure.length - 1].rule.split(' ').pop()!;
            if (start != null && start !== target) {
              inputs.direction = target < start ? 'down' : 'up';
              if (inputs.direction === 'down') next = ms.map((m) => (measure.includes(m) ? { ...m, rule: m.rule.replace('>=', '<='), label: m.id === 'target' ? m.label.replace(/^Reach /, 'Down to ') : m.label } : m));
            } else inputs.needsDirection = true;
          }
        }
        const vals = measure.map((m) => +m.rule.split(' ').pop()!);
        const bmi = this.weightTargetError(vals, row.unit ?? '');
        if (bmi) { inputs.belowBmi = bmi; changed = true; }
        if (changed) this.db.run('UPDATE goals SET milestones=?, inputs=? WHERE id=?', [JSON.stringify(next), JSON.stringify(inputs), row.id]);
      }
      this.db.run("INSERT INTO flags (key, set_on) VALUES ('goals.direction.v1', ?)", [this.today()]);
    });
  }
  /** Validates a custom number goal and works out its direction; `warning` when an explicit direction contradicts current vs target. */
  private customGoalCheck(g: { weight?: boolean; progressType?: string; unit?: string; target?: number | null; milestones?: { value?: number | null }[]; direction?: string; start?: number | null }): { dir: 'up' | 'down' | null; warning: string | null } {
    if (g.progressType !== 'number') return { dir: null, warning: null };
    const num = (v: unknown) => v != null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null;
    const target = num(g.target);
    if (g.target != null && (g.target as any) !== '' && target == null) throw new Error('Target must be a number.');
    const values = [target, ...(g.milestones ?? []).map((m) => num(m.value))].filter((v): v is number => v != null);
    if (!values.length) return { dir: null, warning: null };
    if (values.some((v) => Math.abs(v) > 100000)) throw new Error('Targets must be between -100000 and 100000.');
    const rawUnit = (g.unit ?? '').trim();
    const norm = normalizeWeightUnit(rawUnit);
    if (norm === 'st_lb') throw new Error('Weight goals take one unit: kg, lb or st (stones can be decimal, e.g. 10.3 st).');
    if (g.weight && !norm) throw new Error(`Weight goals need a unit of kg, lb or st${rawUnit ? ` ("${rawUnit}" isn't one)` : ''}.`);
    const unit = norm ?? rawUnit.toLowerCase();
    const toKg = weightUnitFactor(unit);
    if (toKg != null) { const err = this.weightTargetError(values, unit); if (err) throw new Error(err); }
    let start = num(g.start);
    if (start == null && toKg != null) { const w = this.latestWeight(); if (w != null) start = Math.round((w / toKg) * 10) / 10; }
    const ref = target ?? values[values.length - 1];
    const inferred = start != null && start !== ref ? (ref < start ? 'down' : 'up') : null;
    if (g.direction === 'up' || g.direction === 'down') {
      const warning = inferred && inferred !== g.direction ? `This goal is set to ${g.direction === 'up' ? 'increase' : 'decrease'}, but ${ref}${unit ? ' ' + unit : ''} is ${inferred === 'down' ? 'below' : 'above'} the current ${start}${unit ? ' ' + unit : ''}.` : null;
      return { dir: g.direction, warning };
    }
    if (inferred) return { dir: inferred, warning: null };
    throw new Error('Choose whether this goal is to increase or decrease, or enter your current value.');
  }
  /** BMI 18.5 minimum (profile height) and 300 kg maximum for weight-goal values in a weight unit; null when fine. */
  private weightTargetError(values: number[], unit: string): string | null {
    const toKg = weightUnitFactor(unit); if (toKg == null) return null;
    const h = this.getProfile().heightCm;
    for (const v of values) {
      const kg = Math.round(v * toKg * 10) / 10;
      if (!(v > 0)) return 'Weight goals must be more than 0.';
      if (kg > WEIGHT_GOAL_MAX_KG) return `Weight goals must be ${WEIGHT_GOAL_MAX_KG} kg or less${toKg === 1 ? '' : ` (${v} ${unit} is ${kg} kg)`}.`;
      const err = goalWeightError(kg, h); if (err) return toKg === 1 ? err : `${err} (${v} ${unit} is ${kg} kg)`;
    }
    return null;
  }

  deleteGoal(id: number) { this.db.run('DELETE FROM goals WHERE id=?', [id]); this.db.run('DELETE FROM goal_values WHERE goal_id=?', [id]); this.db.run('DELETE FROM goal_checks WHERE goal_id=?', [id]); this.db.run('UPDATE photos SET goal_id=NULL WHERE goal_id=?', [id]); this.resetPlansFrom(this.today()); this.changed(); }
  setGoalStatus(id: number, status: 'active' | 'done') { this.db.run('UPDATE goals SET status=?, completed_on=? WHERE id=?', [status, status === 'done' ? this.today() : null, id]); this.changed(); }
  addGoalValue(goalId: number, date: string, value: number, note = '') {
    const g = this.db.get<any>('SELECT metric FROM goals WHERE id=?', [goalId]);
    if (g?.metric === 'length_cm') return this.addMeasurement({ date, kind: 'Hair length', value: +value, unit: 'cm', notes: note });
    if (g?.metric && g.metric !== 'value') return this.addMeasurement({ date, kind: g.metric, value: +value, unit: 'cm', notes: note });
    this.db.run('INSERT INTO goal_values (goal_id, date, value, note) VALUES (?,?,?,?)', [goalId, date, +value, note]); this.changed();
  }
  toggleMilestone(goalId: number, milestoneId: string) {
    if (this.db.get('SELECT 1 FROM goal_checks WHERE goal_id=? AND milestone_id=?', [goalId, milestoneId])) this.db.run('DELETE FROM goal_checks WHERE goal_id=? AND milestone_id=?', [goalId, milestoneId]);
    else this.db.run('INSERT INTO goal_checks (goal_id, milestone_id, checked_on) VALUES (?,?,?)', [goalId, milestoneId, this.today()]);
    this.changed();
  }
  private weeklyFitnessMinutes(): number[] {
    const fit = this.listTracks(true).find((t) => t.kind === 'fitness'); if (!fit) return [];
    const ents = new Map(this.listEntries(fit.id).map((e) => [e.id, e]));
    const byWeek = new Map<string, number>();
    for (const r of this.db.all<any>('SELECT date, checked FROM day_plans WHERE track_id=? ORDER BY date', [fit.id])) {
      const wk = addDays(r.date, -(isoWeekday(r.date) - 1));
      const m = (j(r.checked, []) as number[]).reduce((a, id) => a + (ents.get(id)?.data.minutes ?? 0), 0);
      byWeek.set(wk, (byWeek.get(wk) ?? 0) + m);
    }
    return [...byWeek.entries()].sort().map(([, v]) => v);
  }
  goalsOverview() {
    const today = this.today();
    const prog = this.getProgramme();
    const cidDates = (cid: string) => { if (cid.startsWith('entry:')) return this.entryDates(+cid.slice(6), today); const e = this.db.get<any>('SELECT id FROM library_entries WHERE content_id=?', [cid]); return e ? this.entryDates(e.id, today) : []; };
    const trackDates = (kind: string) => { const t = this.listTracks(true).find((x) => x.kind === kind); return t ? this.db.all<any>('SELECT date FROM completion_logs WHERE track_id=? AND completed=1', [t.id]).map((r) => r.date) : []; };
    const pieces = this.listPieces();
    const wardrobe = { coreGapsFilled: nextBuys(getContent(), pieces, prog.answers.style_direction ?? [], today).coreGapsFilled, distinctOutfits: distinctOutfits(getContent(), pieces, prog.answers.style_direction ?? []) };
    return this.db.all<any>("SELECT * FROM goals WHERE status IN ('active','done') ORDER BY status, sort_order, id").map((g) => {
      const milestones: Milestone[] = j(g.milestones, []); const inputs = j(g.inputs, {}); const pulls: string[] = j(g.pulls, []);
      const values = (metric: string) => metric === 'length_cm' ? this.db.all<any>("SELECT date, value FROM measurements WHERE kind='Hair length' ORDER BY date, id")
        : metric === 'value' ? this.db.all<any>('SELECT date, value FROM goal_values WHERE goal_id=? ORDER BY date, id', [g.id])
        : this.db.all<any>('SELECT date, value FROM measurements WHERE kind=? ORDER BY date, id', [metric]);
      const manual = new Set(this.db.all<any>('SELECT milestone_id FROM goal_checks WHERE goal_id=?', [g.id]).map((r) => r.milestone_id as string));
      const ev0 = evaluateGoal(milestones, { today, start: g.created_on, inputs, pulled: pulls, taskDates: cidDates, trackDates, values, weeklyMinutes: () => this.weeklyFitnessMinutes(), wardrobe, manual });
      // Goals flagged by the direction migration: value milestones don't count and no target is shown until edited.
      const blocked = inputs.needsDirection ? 'Choose whether this goal is to increase or decrease.' : inputs.belowBmi ? `${inputs.belowBmi} Edit the target.` : null;
      const valueIds = new Set(milestones.filter((m) => m.kind === 'measure' && /^value (<=|>=)/.test(m.rule)).map((m) => m.id));
      const ev = blocked ? (() => { const st = ev0.milestones.map((m) => (valueIds.has(m.id) ? { ...m, reached: false, detail: 'edit the goal first' } : m)); const r = st.filter((m) => m.reached).length; return { milestones: st, reached: r, total: st.length, progress: st.length ? r / st.length : 0, next: st.find((m) => !m.reached) ?? null }; })() : ev0;
      const attention = blocked ?? inputs.warning ?? null;
      const isHair = (g.template_id ?? '').startsWith('hair:');
      const hair = isHair ? this.hairGoal() : null;
      return {
        id: g.id, templateId: g.template_id, title: g.title, track: g.track, kind: g.progress_type, metric: g.metric, unit: g.unit, target: blocked ? null : g.target, status: g.status, createdOn: g.created_on, inputs, attention, needsEdit: !!blocked,
        ...ev, milestones: ev.milestones.map((m) => ({ ...m, why: explainMilestone(g.title, m) })), values: g.metric ? values(g.metric) : [], pulls: pulls.map((cid) => ({ contentId: cid, title: (cid.startsWith('entry:') ? this.db.get<any>('SELECT name FROM library_entries WHERE id=?', [+cid.slice(6)])?.name : this.db.get<any>('SELECT name FROM library_entries WHERE content_id=?', [cid])?.name) ?? cid })),
        photos: this.db.all<any>('SELECT id, date, file_path AS filePath, notes, area FROM photos WHERE goal_id=? ORDER BY date', [g.id]),
        hair: hair ? { stage: hair.plan.stage.stage.name, eta: hair.eta } : null,
      };
    });
  }

  // ---------------- wardrobe ----------------
  wardrobeCategories() { return WARDROBE_CATEGORIES; }
  listPieces(): Piece[] { return this.db.all<any>('SELECT * FROM wardrobe ORDER BY type, name').map((r) => ({ id: r.id, name: r.name, type: r.type, colour: r.colour, fit: r.fit, occasion: r.occasion, available: !!r.available })); }
  savePiece(p: Partial<Piece> & { name: string; type: string }) {
    if (p.id) this.db.run('UPDATE wardrobe SET name=?, type=?, colour=?, fit=?, occasion=?, available=? WHERE id=?', [p.name, p.type, p.colour ?? '', p.fit ?? '', p.occasion ?? '', p.available === false ? 0 : 1, p.id]);
    else this.db.run('INSERT INTO wardrobe (name, type, colour, fit, occasion, available, created_on) VALUES (?,?,?,?,?,?,?)', [p.name, p.type, p.colour ?? '', p.fit ?? '', p.occasion ?? '', p.available === false ? 0 : 1, this.today()]);
    this.db.run('DELETE FROM outfit_days WHERE date>=? AND worn=0 AND look_id IS NULL', [this.today()]);
    this.changed(); return this.listPieces();
  }
  deletePiece(id: number) { this.db.run('DELETE FROM wardrobe WHERE id=?', [id]); this.db.run('DELETE FROM outfit_days WHERE date>=? AND worn=0', [this.today()]); this.changed(); }
  /** Today's outfit: saved per date (deterministic suggestion from available pieces, a saved look if chosen). */
  outfitFor(date = this.today(), occasion?: string): any {
    const pieces = this.listPieces(); const prog = this.getProgramme();
    const row = this.db.get<any>('SELECT * FROM outfit_days WHERE date=?', [date]);
    if (row) {
      const ids: number[] = j(row.piece_ids, []);
      const f = tableRows(getContent().tables['style.outfit_formulas']).find((x) => x.id === row.formula_id);
      const slots: any[] | null = j(row.slots, null);
      const list = slots ? slots.map((x) => ({ slot: x.slot, category: x.category, piece: pieces.find((p) => p.id === x.id) ?? null })) : ids.map((id) => ({ slot: pieces.find((p) => p.id === id)?.type ?? '', category: pieces.find((p) => p.id === id)?.type ?? null, piece: pieces.find((p) => p.id === id) ?? null }));
      return { date, formulaId: row.formula_id, formula: f?.formula ?? (row.look_id ? 'saved look' : ''), lookId: row.look_id, worn: !!row.worn, pieces: list, complete: list.every((x) => x.piece || !x.category) };
    }
    const recent = this.db.all<any>('SELECT piece_ids FROM outfit_days WHERE date<? ORDER BY date DESC LIMIT 2', [date]).flatMap((r) => j(r.piece_ids, []) as number[]);
    const o = suggestOutfit(getContent(), pieces, prog.answers.style_direction ?? [], date, recent, occasion);
    if (!o) return null;
    if (o.pieces.some((p) => p.piece)) this.db.run('INSERT OR REPLACE INTO outfit_days (date, piece_ids, formula_id, slots) VALUES (?,?,?,?)', [date, JSON.stringify(o.pieces.filter((p) => p.piece).map((p) => p.piece!.id)), o.formulaId, JSON.stringify(o.pieces.map((p) => ({ slot: p.slot, category: p.category, id: p.piece?.id ?? null })))]);
    else return { date, ...o, lookId: null, worn: false };
    return this.outfitFor(date, occasion);
  }
  reshuffleOutfit(date = this.today(), occasion?: string) {
    const cur = this.db.get<any>('SELECT piece_ids FROM outfit_days WHERE date=?', [date]);
    this.db.run('DELETE FROM outfit_days WHERE date=?', [date]);
    const pieces = this.listPieces(); const prog = this.getProgramme();
    const recent = [...j(cur?.piece_ids, []), ...this.db.all<any>('SELECT piece_ids FROM outfit_days WHERE date<? ORDER BY date DESC LIMIT 2', [date]).flatMap((r) => j(r.piece_ids, []))];
    const o = suggestOutfit(getContent(), pieces, prog.answers.style_direction ?? [], `${date}#${Date.now()}`, recent, occasion);
    if (o && o.pieces.some((p) => p.piece)) this.db.run('INSERT OR REPLACE INTO outfit_days (date, piece_ids, formula_id, slots) VALUES (?,?,?,?)', [date, JSON.stringify(o.pieces.filter((p) => p.piece).map((p) => p.piece!.id)), o.formulaId, JSON.stringify(o.pieces.map((p) => ({ slot: p.slot, category: p.category, id: p.piece?.id ?? null })))]);
    this.changed(); return this.outfitFor(date);
  }
  saveLook(name: string, pieceIds: number[], formula = '') { const id = this.db.run('INSERT INTO looks (name, piece_ids, formula, created_on) VALUES (?,?,?,?)', [name.trim() || 'Look', JSON.stringify(pieceIds), formula, this.today()]); this.changed(); return id; }
  listLooks() { const ps = this.listPieces(); return this.db.all<any>('SELECT * FROM looks ORDER BY id DESC').map((l) => ({ id: l.id, name: l.name, formula: l.formula, createdOn: l.created_on, pieces: (j(l.piece_ids, []) as number[]).map((id) => ps.find((p) => p.id === id)).filter(Boolean) })); }
  deleteLook(id: number) { this.db.run('DELETE FROM looks WHERE id=?', [id]); this.changed(); }
  wearLook(lookId: number, date = this.today()) { const l = this.db.get<any>('SELECT piece_ids FROM looks WHERE id=?', [lookId]); if (l) this.db.run('INSERT OR REPLACE INTO outfit_days (date, piece_ids, formula_id, look_id) VALUES (?,?,NULL,?)', [date, l.piece_ids, lookId]); this.changed(); return this.outfitFor(date); }
  wardrobeOverview(date = this.today()) {
    const prog = this.getProgramme(); const pieces = this.listPieces();
    const nb = nextBuys(getContent(), pieces, prog.answers.style_direction ?? [], date);
    const palettes = tableRows(getContent().tables['style.palettes']).filter((p) => !(prog.answers.style_direction ?? []).length || (prog.answers.style_direction ?? []).some((d: string) => p.suits.includes(d)));
    return { pieces, categories: WARDROBE_CATEGORIES, outfit: this.outfitFor(date), looks: this.listLooks(), nextBuys: nb.open.slice(0, 4), coreGapsFilled: nb.coreGapsFilled, distinctOutfits: distinctOutfits(getContent(), pieces, prog.answers.style_direction ?? []), directions: prog.answers.style_direction ?? [], palettes, budget: (prog as any).styleBudget ?? null };
  }

  // ---------------- progress photos ----------------
  setPhotoTags(id: number, tags: { area?: string; goalId?: number | null; notes?: string }) {
    const cur = this.db.get<any>('SELECT area, goal_id, notes FROM photos WHERE id=?', [id]); if (!cur) return;
    this.db.run('UPDATE photos SET area=?, goal_id=?, notes=? WHERE id=?', [tags.area ?? cur.area, tags.goalId === undefined ? cur.goal_id : tags.goalId, tags.notes ?? cur.notes, id]); this.changed();
  }
  photoAreas() { return ['face', 'hair', 'waist', 'legs', 'full body', 'outfit', 'room', 'other']; }
  /** Then/now pairs per body area and per goal (earliest vs latest; any two can be picked in the UI). */
  photoComparisons() {
    const photos = this.db.all<any>('SELECT id, date, file_path AS filePath, notes, area, goal_id AS goalId FROM photos ORDER BY date, id');
    const groups: { key: string; label: string; kind: 'area' | 'goal'; photos: any[] }[] = [];
    for (const a of [...new Set(photos.map((p) => p.area).filter(Boolean))]) groups.push({ key: `area:${a}`, label: a[0].toUpperCase() + a.slice(1), kind: 'area', photos: photos.filter((p) => p.area === a) });
    for (const g of this.db.all<any>('SELECT id, title FROM goals')) { const ps = photos.filter((p) => p.goalId === g.id); if (ps.length) groups.push({ key: `goal:${g.id}`, label: g.title, kind: 'goal', photos: ps }); }
    return groups.map((g) => ({ ...g, then: g.photos[0] ?? null, now: g.photos.length > 1 ? g.photos[g.photos.length - 1] : null }));
  }

  // ---------------- history ----------------
  history(days = 30) {
    const to = this.today(); const from = addDays(to, -days + 1);
    const tracks = this.listTracks(true);
    const logs = this.db.all<any>('SELECT * FROM completion_logs WHERE date BETWEEN ? AND ? ORDER BY date DESC', [from, to]).map(rowToLog);
    const intake = new Map(this.intakeDays().map((d) => [d.date, d]));
    const out: any[] = [];
    for (let d = to; d >= from; d = addDays(d, -1)) {
      const dayLogs = logs.filter((l) => l.date === d);
      const i = intake.get(d);
      out.push({ date: d, net: i?.intake ?? null, target: i?.target ?? null, logs: dayLogs.map((l) => ({ ...l, trackName: tracks.find((t) => t.id === l.trackId)?.name ?? '?' })) });
    }
    return { days: out };
  }
}
