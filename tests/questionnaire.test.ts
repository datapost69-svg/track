import { describe, it, expect } from 'vitest';
import { getContent } from '../src/core/content';
import { questions, mapAnswers, validateAnswers, questionVisible, mealAllowed } from '../src/core/questionnaire';
import { tableRows } from '../src/core/content/parse';
import { HAIR_PRESETS, hairStage, presetPlan, hairPreset } from '../src/core/hair';

const qs = questions(getContent());
const base = { 'q.time_per_day': 60, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare', 'haircare', 'voice'], 'q.cal_floor': 1500, 'q.cal_target': 1900 };

describe('questionnaire', () => {
  it('has 29 questions; floor and target required, the floor is never prefilled', () => {
    expect(qs.length).toBe(29);
    const errs = validateAnswers(qs, { ...base, 'q.cal_floor': '' });
    expect(errs.some((e) => /Calorie floor/.test(e))).toBe(true);
    expect(validateAnswers(qs, base)).toEqual([]);
    expect(validateAnswers(qs, { ...base, 'q.cal_target': 1400 })).toContain('Starting calorie target must be at least the floor.');
    expect(validateAnswers(qs, { ...base, 'q.cal_floor': 1200, 'q.cal_target': 1500 }).join()).toMatch(/medical supervision/);
    expect(validateAnswers(qs, { ...base, 'q.cal_floor': 1200, 'q.cal_target': 1500, confirmLowFloor: true })).toEqual([]);
  });
  it('hides questions for tracks/areas that are off', () => {
    const q = (id: string) => qs.find((x) => x.id === id)!;
    expect(questionVisible(q('q.skin_type'), base)).toBe(true);
    expect(questionVisible(q('q.decor_style'), base)).toBe(false);
    expect(questionVisible(q('q.pelvic_symptoms'), { ...base, 'q.tracks_on': ['nutrition'] })).toBe(false);
  });
  it('maps answers to programmes, branches, locks and lines', () => {
    const p = mapAnswers({ ...base, 'q.voice_goal': 'skip', 'q.voice_issues': true, 'q.pelvic_symptoms': true, 'q.eating_disorder': true, 'q.skin_conditions': true, 'q.skin_type': 'not_sure', 'q.fitness_level': 'mostly_inactive', 'q.fitness_limits': ['knee', 'none'], 'q.hair_length_cm': 6 });
    expect(p.programmes).toEqual(['nutrition', 'fitness', 'sexual-wellness', 'skincare', 'haircare']);
    expect(p.locks).toEqual({ actives: true, ipl: false, voice: true, pelvicFloor: true });
    expect(p.lines).toContain('Speak to a healthcare professional before using calorie targets (NHS).');
    expect(p.nutrition).toEqual({ floor: 1500, target: 1900, reductionOff: true });
    expect(p.walkMinutes).toBe(15); expect(p.fitnessStartPhase).toBe(1);
    expect(p.answers.fitness_limits).toEqual(['knee']); expect(p.skinRecheck).toBe(true);
    expect(mapAnswers({ ...base, 'q.fitness_level': 'exercise_3_plus_per_week', acceptFitnessPhase2: true }).fitnessStartPhase).toBe(2);
  });
  it('diet and allergy filters on the meal library', () => {
    const meals = tableRows(getContent().tables['meals.library']);
    const veg = meals.filter((m) => mealAllowed(m, 'vegan', []));
    expect(veg.length).toBeGreaterThan(0); expect(veg.every((m) => m.diet_tags.includes('vegan'))).toBe(true);
    expect(meals.filter((m) => mealAllowed(m, 'omnivore', ['egg'])).some((m) => m.ingredients.some((i: any) => i.food.includes('egg')))).toBe(false);
  });
});

describe('hair goal presets', () => {
  it('8 presets, wolf cut featured as the reference look, each with stages and suitability notes', () => {
    expect(HAIR_PRESETS.length).toBe(8);
    expect(HAIR_PRESETS[0].id).toBe('wolf'); expect(HAIR_PRESETS[0].featured).toBe(true);
    for (const p of HAIR_PRESETS) {
      expect(p.stages.length).toBeGreaterThan(0); expect(p.monthsFromShort).toBeGreaterThan(0);
      expect(Object.keys(p.minLengthCm).sort()).toEqual(['back', 'fringe', 'sides', 'top']);
      expect(p.suits.faceShapes.length).toBeGreaterThan(0); expect(p.suits.upkeep).toBeTruthy();
      for (const s of p.stages) expect(s.ask.length).toBeGreaterThan(10);
    }
  });
  it('selection -> plan: stage from current length, ETA months, length branch, trim interval, owned products', () => {
    const wolf = hairPreset('wolf')!;
    expect(hairStage(wolf, 6).stage.name).toBe('Short shag start');
    expect(hairStage(wolf, 15).stage.name).toBe('Mullet phase');
    expect(hairStage(wolf, 30).reached).toBe(true);
    expect(hairStage(wolf, 5).monthsToTarget).toBe(16);
    const plan = presetPlan(wolf, 12, new Set(['hair.heat_protect']));
    expect(plan.lengthGoal).toBe('shoulder'); expect(plan.trimEveryDays).toBe(49);
    expect(plan.trimTask.title).toBe('Trim: Fringe to the eyes'); expect(plan.trimTask.ask).toMatch(/curtain fringe/);
    expect(plan.products.find((p) => p.item === 'hair.heat_protect')!.owned).toBe(true);
    expect(presetPlan(hairPreset('textured_crop')!, 8, new Set()).lengthGoal).toBe('keep_short');
  });
});
