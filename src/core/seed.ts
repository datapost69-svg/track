import type { Db } from './db';
import { defaultThresholds } from './phase';
import { DEFAULT_NUTRITION } from './nutrition';

/** Fresh-install base: tracks, nutrition settings and the extra meals. Programme content is imported by contentSeed.ts. */

type ItemSeed = [key: string, name: string, category: string, minPhase: number, available: boolean];
// Kitchen items used by the extra meals; everything else comes from the programme content.
const ITEMS: ItemSeed[] = [
  ['blender', 'Blender', 'kitchen', 1, true],
  ['protein', 'Protein powder', 'kitchen', 1, false],
];

// allergens: structured ids (src/core/allergens.ts), conservative, from typical recipes (unspecified seeds count as sesame,
// protein powder as dairy + soya, granola as gluten + tree nuts, trail mix as tree nuts + peanuts + sesame + sulphites).
type MealSeed = [name: string, slot: string, p: number, c: number, f: number, items: string[], minPhase: number, desc: string, allergens: string[]];
export const MEALS: MealSeed[] = [
  ['Overnight oats with berries', 'breakfast', 15, 55, 9, [], 1, '50 g oats, 150 ml milk, 80 g berries, 1 tsp seeds', ['gluten', 'dairy', 'sesame']],
  ['Greek yogurt, granola, banana', 'breakfast', 20, 52, 8, [], 1, '170 g 2% Greek yogurt, 30 g granola, 1 small banana', ['dairy', 'gluten', 'tree_nut']],
  ['Scrambled eggs on toast', 'breakfast', 21, 30, 16, [], 1, '2 eggs, 1 slice wholegrain toast, spinach', ['egg', 'gluten']],
  ['Protein smoothie', 'breakfast', 30, 40, 7, ['blender', 'protein'], 1, '1 scoop protein, banana, 200 ml milk, oats', ['dairy', 'gluten', 'soy']],
  ['Peanut butter toast + apple', 'breakfast', 12, 50, 17, [], 1, '2 slices toast, 1 tbsp peanut butter, 1 apple', ['peanut', 'gluten']],
  ['Veggie omelette', 'breakfast', 20, 8, 15, [], 1, '2 eggs + 1 white, peppers, onion, herbs', ['egg']],
  ['Chicken salad wrap', 'lunch', 32, 40, 12, [], 1, 'Wholewheat wrap, 100 g chicken, salad, light dressing', ['gluten', 'egg', 'mustard']],
  ['Lentil soup + bread', 'lunch', 20, 60, 8, [], 1, '400 ml lentil soup, 1 slice bread', ['gluten', 'celery']],
  ['Tuna rice bowl', 'lunch', 30, 55, 10, [], 1, '1 can tuna, 150 g cooked rice, cucumber, edamame', ['fish', 'soy']],
  ['Quinoa & chickpea salad', 'lunch', 18, 55, 14, [], 1, '150 g cooked quinoa, 80 g chickpeas, veg, feta', ['dairy']],
  ['Turkey & hummus sandwich', 'lunch', 28, 45, 12, [], 1, 'Wholegrain bread, 80 g turkey, 2 tbsp hummus', ['gluten', 'sesame']],
  ['Egg fried rice (light)', 'lunch', 18, 60, 12, [], 1, '150 g rice, 2 eggs, mixed veg, 1 tsp oil', ['egg', 'soy']],
  ['Salmon, potatoes, greens', 'dinner', 32, 40, 18, [], 1, '120 g salmon, 200 g potatoes, broccoli', ['fish']],
  ['Chicken stir-fry with noodles', 'dinner', 35, 55, 12, [], 1, '120 g chicken, 75 g dry noodles, veg, soy', ['gluten', 'soy', 'egg']],
  ['Turkey chilli + rice', 'dinner', 33, 60, 12, [], 1, '120 g lean turkey mince, beans, tomato, 120 g rice', []],
  ['Tofu curry + rice', 'dinner', 22, 65, 15, [], 1, '150 g tofu, curry sauce (light), 120 g rice', ['soy']],
  ['Pasta with lean beef ragu', 'dinner', 32, 70, 14, [], 1, '80 g dry pasta, 100 g 5% beef, tomato sauce', ['gluten', 'celery']],
  ['Baked cod, couscous, veg', 'dinner', 30, 50, 8, [], 1, '150 g cod, 60 g dry couscous, roasted veg', ['fish', 'gluten']],
  ['Breakfast burrito', 'breakfast', 30, 45, 22, [], 1, 'Wrap, 2 eggs, black beans, cheese, salsa', ['gluten', 'egg', 'dairy']],
  ['Bagel, cream cheese, smoked salmon', 'breakfast', 28, 55, 15, [], 1, '1 bagel, 30 g light cream cheese, 60 g salmon', ['gluten', 'dairy', 'fish', 'sesame']],
  ['Chicken burrito bowl', 'lunch', 40, 80, 20, [], 1, '120 g chicken, 150 g rice, beans, corn, salsa, avocado', []],
  ['Salmon poke bowl', 'lunch', 35, 75, 20, [], 1, '110 g salmon, 150 g sushi rice, edamame, veg', ['fish', 'soy', 'sesame']],
  ['Steak, sweet potato, salad', 'dinner', 42, 55, 22, [], 1, '150 g lean steak, 250 g sweet potato, salad', []],
  ['Chicken, rice & veg tray bake', 'dinner', 45, 75, 16, [], 1, '150 g chicken thigh (skinless), 150 g rice, roasted veg', []],
  ['Trail mix (40 g)', 'snack', 6, 18, 14, [], 1, 'Nuts, seeds, dried fruit', ['tree_nut', 'peanut', 'sesame', 'sulphites']],
  ['Cheese & crackers', 'snack', 10, 20, 12, [], 1, '30 g cheese, 4 crackers', ['dairy', 'gluten']],
  ['Apple + almonds', 'snack', 5, 25, 12, [], 1, '1 apple, 15 g almonds', ['tree_nut']],
  ['Cottage cheese + pineapple', 'snack', 14, 15, 3, [], 1, '120 g cottage cheese, 80 g pineapple', ['dairy']],
  ['Rice cakes + peanut butter', 'snack', 6, 22, 9, [], 1, '2 rice cakes, 1 tbsp peanut butter', ['peanut']],
  ['Protein shake', 'snack', 24, 6, 2, ['protein'], 1, '1 scoop in water', ['dairy', 'soy']],
  ['Hummus + carrots', 'snack', 5, 18, 8, [], 1, '50 g hummus, carrot sticks', ['sesame']],
  ['Boiled eggs (2)', 'snack', 12, 1, 10, [], 1, '2 medium eggs', ['egg']],
  ['Dark chocolate + berries', 'snack', 2, 20, 9, [], 1, '15 g dark chocolate, 80 g berries', ['dairy', 'soy']],
];

export type TimeOfDay = 'morning' | 'midday' | 'evening';
/** Default time of day for a lifestyle entry without an explicit value. */
export function inferTimeOfDay(name: string, category: string): TimeOfDay {
  const n = name.toLowerCase();
  if (/\bam\b|spf|morning|warm-up/.test(n)) return 'morning';
  if (/\bpm\b|bed|lights|night|tomorrow|mask|exfol|serum|epilat|body hair/.test(n) || category === 'sleep') return 'evening';
  if (category === 'skincare') return 'morning';
  return 'midday';
}
/** Structured allergens for extra meal N (content_id extra.meal.N), for databases created before the field existed. */
export function extraMealAllergens(contentId: string): string[] | null { const m = /^extra\.meal\.(\d+)$/.exec(contentId); const row = m ? MEALS[Number(m[1]) - 1] : undefined; return row ? row[8] : null; }
/** Diet tag for the extra meals (approximate, from the name and description). */
export function inferDietTags(name: string, desc: string): string[] {
  const t = `${name} ${desc}`.toLowerCase();
  if (/chicken|turkey|beef|steak|ragu/.test(t)) return ['omnivore'];
  if (/salmon|tuna|cod|fish|prawn/.test(t)) return ['pescatarian'];
  if (/egg|yogurt|cheese|milk|feta|skyr|cottage|protein|granola|chocolate|cream|burrito/.test(t)) return ['vegetarian'];
  return ['vegan', 'vegetarian'];
}

export function seed(db: Db, today: string): void {
  if (db.get('SELECT 1 FROM tracks LIMIT 1')) return;
  db.tx(() => {
    db.run("INSERT INTO settings (key, value) VALUES ('nutrition', ?)", [JSON.stringify(DEFAULT_NUTRITION)]);
    const trackIds: Record<string, number> = {};
    const tracks: [string, string, string][] = [['nutrition', 'Nutrition', 'nutrition'], ['fitness', 'Fitness', 'fitness'], ['sexual', 'Sexual', 'sexual'], ['lifestyle', 'Lifestyle', 'lifestyle']];
    tracks.forEach(([key, name, kind], i) => {
      const size = kind === 'sexual' ? 1 : 0;
      trackIds[key] = db.run('INSERT INTO tracks (key, name, kind, phase, max_phase, thresholds, session_size, phase_started_on, sort_order) VALUES (?,?,?,?,?,?,?,?,?)',
        [key, name, kind, 1, 4, JSON.stringify(defaultThresholds(4)), size, today, i]);
      db.run('INSERT INTO phase_history (track_id, changed_on, from_phase, to_phase, reason) VALUES (?,?,?,?,?)', [trackIds[key], today, null, 1, 'created']);
    });
    const itemIds: Record<string, number> = {};
    for (const [key, name, cat, mp, avail] of ITEMS) itemIds[key] = db.run('INSERT INTO items (name, category, min_phase, available, content_id) VALUES (?,?,?,?,?)', [name, cat, mp, avail ? 1 : 0, `extra.${key}`]);
    const req = (keys: string[] = []) => JSON.stringify(keys.map((k) => itemIds[k]));
    MEALS.forEach(([name, slot, p, c, f, items, mp, desc, allergens], i) => {
      db.run('INSERT INTO library_entries (track_id, name, description, min_phase, required_item_ids, data, content_id) VALUES (?,?,?,?,?,?,?)', [trackIds.nutrition, name, desc ?? '', mp ?? 1, req(items),
        JSON.stringify({ slot, protein: p, carbs: c, fat: f, kcal: Math.round(4 * p + 4 * c + 9 * f), estimate: true, diet_tags: inferDietTags(name, desc ?? ''), allergens, source: 'extra-meals' }), `extra.meal.${i + 1}`]);
    });
    // Fresh install: nothing legacy to clean up.
    db.run("INSERT OR IGNORE INTO flags (key, set_on) VALUES ('content.legacy.cleanup', ?)", [today]);
  });
}
