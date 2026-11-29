import { normalizeDirection } from './wardrobe';
import { ALLERGEN_IDS, mealAllergyOk, parseAllergyText } from './allergens';
/** Setup questionnaire (content questionnaire.md): validation and answer -> programme mapping. Pure. */
import { tableRows, type ContentBundle } from './content/parse';
import type { Answers, Locks } from './programme';

export interface Question { id: string; text: string; type: string; options?: string[]; required: boolean; maps_to: string; note?: string }
export const LIFESTYLE_AREAS = ['skincare', 'haircare', 'body-hair', 'posture-gait', 'voice', 'style', 'decor'];
/** The content's questions; 'makeup' is added to the lifestyle areas (makeup.md: optional module, option to add). */
export function questions(b: ContentBundle): Question[] {
  return tableRows(b.tables['questionnaire.questions']).map((q: any) => q.id === 'q.lifestyle_areas' && Array.isArray(q.options) && !q.options.includes('makeup') && b.programmes.some((p) => p.id === 'makeup') ? { ...q, options: [...q.options, 'makeup'] } : q);
}

/** Sections a question belongs to and whether it is shown for the current answers. */
export function questionVisible(q: Question, raw: Record<string, any>): boolean {
  const tracks: string[] = raw['q.tracks_on'] ?? []; const areas: string[] = raw['q.lifestyle_areas'] ?? [];
  const life = (a: string) => tracks.includes('lifestyle') && areas.includes(a);
  const by: Record<string, boolean> = {
    'q.lifestyle_areas': tracks.includes('lifestyle'),
    'q.skin_type': life('skincare'), 'q.skin_concerns': life('skincare'), 'q.skin_conditions': life('skincare'),
    'q.hair_type': life('haircare'), 'q.hair_length_cm': life('haircare'), 'q.length_goal': life('haircare'), 'q.scalp': life('haircare'),
    'q.bh_areas': life('body-hair'), 'q.skin_tone': life('body-hair'),
    'q.fitness_level': tracks.includes('fitness'), 'q.fitness_limits': tracks.includes('fitness'),
    'q.diet': tracks.includes('nutrition'), 'q.allergies': tracks.includes('nutrition'), 'q.eating_disorder': tracks.includes('nutrition'),
    'q.cal_floor': tracks.includes('nutrition'), 'q.cal_target': tracks.includes('nutrition'),
    'q.style_direction': life('style'), 'q.style_budget': life('style'),
    'q.decor_style': life('decor'), 'q.decor_budget': life('decor'), 'q.renting': life('decor'),
    'q.voice_goal': life('voice'), 'q.voice_issues': life('voice'),
    'q.pelvic_symptoms': tracks.includes('sexual'), 'q.gear_materials': tracks.includes('sexual'), 'q.privacy': false, // the sexual track is a core track; it is never hidden
  };
  return by[q.id] ?? true;
}

export function validateAnswers(qs: Question[], raw: Record<string, any>): string[] {
  const errs: string[] = [];
  for (const q of qs) {
    if (!questionVisible(q, raw)) continue;
    const v = raw[q.id];
    const empty = v == null || v === '' || (Array.isArray(v) && v.length === 0);
    if (q.required && empty) errs.push(`${q.text}: required`);
  }
  const floor = Number(raw['q.cal_floor']); const target = Number(raw['q.cal_target']);
  if ((raw['q.tracks_on'] ?? []).includes('nutrition')) {
    if (raw['q.cal_floor'] != null && raw['q.cal_floor'] !== '' && floor < 1200) errs.push('Calorie floor: this app does not go below 1200 kcal.');
    if (floor <= 1200 && floor >= 1200 && !raw.confirmLowFloor) errs.push('Intakes at this level need medical supervision (NHS). Tick to confirm.');
    if (target && floor && target < floor) errs.push('Starting calorie target must be at least the floor.');
  }
  return errs;
}

export interface SetupPlan {
  enabledTracks: string[]; programmes: string[]; answers: Answers; locks: Locks; lines: string[];
  dailyMinutes: number | null; nutrition: { floor: number; target: number; reductionOff: boolean } | null;
  fitnessStartPhase: number; walkMinutes: number | null; hairLengthCm: number | null;
  diet: string | null; allergies: string[]; allergyText: string[]; allergyAmbiguous: { word: string; mappedTo: string[] }[]; renting: boolean; gearMaterials: string[]; skinRecheck: boolean;
  styleBudget: any; decorBudget: number | null;
}
const arr = (v: any): string[] => (Array.isArray(v) ? v : v ? [v] : []);
export function mapAnswers(raw: Record<string, any>): SetupPlan {
  const tracks = arr(raw['q.tracks_on']);
  const areas = tracks.includes('lifestyle') ? arr(raw['q.lifestyle_areas']) : [];
  const voiceSkip = raw['q.voice_goal'] === 'skip';
  const programmes = [
    ...(tracks.includes('nutrition') ? ['nutrition'] : []), ...(tracks.includes('fitness') ? ['fitness'] : []),
    ...(tracks.includes('sexual') ? ['sexual-wellness'] : []),
    ...areas.filter((a) => !(a === 'voice' && voiceSkip)),
  ];
  const lines: string[] = [];
  const locks: Locks = { actives: !!raw['q.skin_conditions'], ipl: ['dark_brown', 'dark'].includes(raw['q.skin_tone']), voice: !!raw['q.voice_issues'], pelvicFloor: !!raw['q.pelvic_symptoms'] };
  if (locks.actives) lines.push('See a dermatologist before adding actives.');
  if (locks.ipl) lines.push('Most at-home IPL devices are not suitable for this skin tone.');
  if (locks.voice) lines.push('See a doctor (ENT) or speech-language pathologist first.');
  if (locks.pelvicFloor) lines.push('See a GP or pelvic health physiotherapist first.');
  const limits = arr(raw['q.fitness_limits']).filter((x) => x !== 'none');
  if (limits.includes('lower_back')) lines.push('Check with a physio if pain persists.');
  const ed = !!raw['q.eating_disorder'];
  if (ed) lines.push('Speak to a healthcare professional before using calorie targets (NHS).');
  const floor = Number(raw['q.cal_floor']); const target = Number(raw['q.cal_target']);
  const fl = raw['q.fitness_level'];
  const answers: Answers = {
    skin_type: raw['q.skin_type'], skin_concerns: arr(raw['q.skin_concerns']).filter((x) => x !== 'none'),
    hair_type: raw['q.hair_type'], length_goal: raw['q.length_goal'], scalp: raw['q.scalp'],
    bh_areas: raw['q.bh_areas'] ?? {}, style_direction: [...new Set(arr(raw['q.style_direction']).map(normalizeDirection))], decor_style: raw['q.decor_style'] === 'undecided' ? undefined : raw['q.decor_style'],
    fitness_limits: limits,
  };
  return {
    enabledTracks: tracks, programmes, answers, locks, lines,
    dailyMinutes: Number(raw['q.time_per_day']) > 0 ? Number(raw['q.time_per_day']) : null,
    nutrition: tracks.includes('nutrition') && floor ? { floor, target: Math.max(floor, target || floor), reductionOff: ed } : null,
    fitnessStartPhase: fl === 'exercise_3_plus_per_week' && raw.acceptFitnessPhase2 ? 2 : 1,
    walkMinutes: fl === 'mostly_inactive' || fl === 'some_walking' ? 15 : null,
    hairLengthCm: Number(raw['q.hair_length_cm']) > 0 ? Number(raw['q.hair_length_cm']) : null,
    diet: raw['q.diet'] ?? null, ...allergyPlan(raw),
    renting: !!raw['q.renting'], gearMaterials: arr(raw['q.gear_materials']).filter((x) => x !== 'none'),
    skinRecheck: raw['q.skin_type'] === 'not_sure', styleBudget: raw['q.style_budget'] ?? null, decorBudget: Number(raw['q.decor_budget']) || null,
  };
}

/** Structured allergens from the fixed options (q.allergens) plus the typed text (q.allergies): mapped words join the options, the rest stay free text. */
export function allergyPlan(raw: Record<string, any>): { allergies: string[]; allergyText: string[]; allergyAmbiguous: { word: string; mappedTo: string[] }[] } {
  const typed = parseAllergyText(String(raw['q.allergies'] ?? ''));
  const picked = arr(raw['q.allergens']).filter((x) => ALLERGEN_IDS.includes(x));
  return { allergies: ALLERGEN_IDS.filter((x) => picked.includes(x) || typed.allergens.includes(x)), allergyText: typed.extra, allergyAmbiguous: typed.ambiguous };
}

/** Diet filter (meals.library diet_tags) + allergy exclusion: structured allergens, then extra foods matched as whole words. */
export function mealAllowed(m: { name: string; description?: string; diet_tags?: string[]; allergens?: string[] | null; ingredients?: { food: string }[] }, diet: string | null, allergies: string[], allergyText: string[] = []): boolean {
  const tags = m.diet_tags ?? [];
  const ok: Record<string, string[]> = { omnivore: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'], pescatarian: ['pescatarian', 'vegetarian', 'vegan'], vegetarian: ['vegetarian', 'vegan'], vegan: ['vegan'] };
  if (diet && ok[diet] && !tags.some((t) => ok[diet].includes(t))) return false;
  return mealAllergyOk(m, allergies, allergyText);
}
