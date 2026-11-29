/**
 * Structured allergens. Ids follow Research's meals.md (`allergen_classes`), extended to the UK 14 major allergens
 * (Food Information Regulations) plus coconut, which Research's file also tracks.
 * Allergen data is from typical recipes, not brand labels: users must check labels.
 */
export interface AllergenDef { id: string; label: string; words: string[] }
export const ALLERGENS: AllergenDef[] = [
  { id: 'gluten', label: 'Gluten (wheat, barley, rye, oats)', words: ['gluten', 'wheat', 'barley', 'rye', 'oat', 'oats', 'spelt', 'bread', 'pasta', 'couscous', 'flour', 'bagel', 'wrap', 'cracker', 'crackers', 'granola', 'noodle', 'noodles'] },
  { id: 'crustacean', label: 'Crustaceans (prawns, crab, lobster)', words: ['crustacean', 'crustaceans', 'prawn', 'prawns', 'shrimp', 'crab', 'lobster', 'crayfish', 'langoustine'] },
  { id: 'egg', label: 'Eggs', words: ['egg', 'eggs', 'mayonnaise', 'mayo'] },
  { id: 'fish', label: 'Fish', words: ['fish', 'salmon', 'tuna', 'cod', 'haddock', 'mackerel', 'sardine', 'sardines', 'anchovy', 'anchovies', 'trout'] },
  { id: 'peanut', label: 'Peanuts', words: ['peanut', 'peanuts', 'groundnut', 'groundnuts'] },
  { id: 'soy', label: 'Soya', words: ['soy', 'soya', 'tofu', 'edamame', 'tempeh', 'miso'] },
  { id: 'dairy', label: 'Milk (dairy)', words: ['milk', 'dairy', 'lactose', 'cheese', 'yogurt', 'yoghurt', 'butter', 'cream', 'skyr', 'feta', 'whey', 'kefir', 'ghee', 'quark', 'paneer', 'halloumi', 'mozzarella', 'parmesan'] },
  { id: 'tree_nut', label: 'Tree nuts (almonds, cashews, walnuts…)', words: ['tree nut', 'tree nuts', 'nut', 'nuts', 'almond', 'almonds', 'hazelnut', 'hazelnuts', 'walnut', 'walnuts', 'cashew', 'cashews', 'pecan', 'pecans', 'pistachio', 'pistachios', 'macadamia', 'brazil nut', 'brazil nuts', 'pesto', 'marzipan'] },
  { id: 'celery', label: 'Celery', words: ['celery', 'celeriac'] },
  { id: 'mustard', label: 'Mustard', words: ['mustard'] },
  { id: 'sesame', label: 'Sesame', words: ['sesame', 'tahini', 'hummus', 'houmous'] },
  { id: 'sulphites', label: 'Sulphites', words: ['sulphite', 'sulphites', 'sulfite', 'sulfites', 'sulphur dioxide', 'wine'] },
  { id: 'lupin', label: 'Lupin', words: ['lupin', 'lupine'] },
  { id: 'mollusc', label: 'Molluscs (mussels, squid, oysters)', words: ['mollusc', 'molluscs', 'mussel', 'mussels', 'oyster', 'oysters', 'squid', 'clam', 'clams', 'scallop', 'scallops', 'octopus', 'whelk', 'whelks'] },
  { id: 'coconut', label: 'Coconut', words: ['coconut'] },
];
export const ALLERGEN_IDS = ALLERGENS.map((a) => a.id);

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Whole-word, case-insensitive match: 'nut' does not match 'peanut', 'coconut', 'nutmeg' or 'nutrition'. */
export function wordIn(hay: string, word: string): boolean {
  const w = word.trim().toLowerCase(); if (!w) return false;
  return new RegExp(`(^|[^\\p{L}\\p{N}])${esc(w)}(?=$|[^\\p{L}\\p{N}])`, 'u').test(hay.toLowerCase());
}

/**
 * Typed words the user may enter for a structured allergen. Only unambiguous words map; anything else stays free text.
 * 'nut'/'nuts' on its own is ambiguous (earlier versions matched it inside 'peanut'): see parseAllergyText.
 */
const ALIASES: Record<string, string[]> = {
  gluten: ['gluten', 'wheat', 'barley', 'rye', 'oats', 'oat', 'spelt', 'coeliac', 'celiac'],
  crustacean: ['crustacean', 'crustaceans', 'prawn', 'prawns', 'shrimp', 'crab', 'lobster'],
  egg: ['egg', 'eggs'], fish: ['fish'], peanut: ['peanut', 'peanuts', 'groundnut', 'groundnuts', 'peanut butter'],
  soy: ['soy', 'soya', 'soy bean', 'soya bean', 'soybeans'], dairy: ['milk', 'dairy', 'lactose', 'cow milk', 'cows milk'],
  tree_nut: ['tree nut', 'tree nuts', 'treenut', 'treenuts', 'almond', 'almonds', 'hazelnut', 'hazelnuts', 'walnut', 'walnuts', 'cashew', 'cashews', 'pecan', 'pecans', 'pistachio', 'pistachios', 'macadamia', 'brazil nut', 'brazil nuts'],
  celery: ['celery', 'celeriac'], mustard: ['mustard'], sesame: ['sesame', 'sesame seed', 'sesame seeds', 'tahini'],
  sulphites: ['sulphite', 'sulphites', 'sulfite', 'sulfites'], lupin: ['lupin', 'lupine'],
  mollusc: ['mollusc', 'molluscs', 'mollusk', 'mollusks', 'mussel', 'mussels', 'oyster', 'oysters', 'squid', 'clam', 'clams', 'scallop', 'scallops'],
  coconut: ['coconut'],
};
const AMBIGUOUS: Record<string, string[]> = { nut: ['tree_nut', 'peanut'], nuts: ['tree_nut', 'peanut'], 'all nuts': ['tree_nut', 'peanut'], shellfish: ['crustacean', 'mollusc'], seafood: ['fish', 'crustacean', 'mollusc'] };

export interface ParsedAllergies { allergens: string[]; extra: string[]; ambiguous: { word: string; mappedTo: string[] }[] }
/**
 * Split typed allergy text into structured ids and free-text extras.
 * Ambiguous words ('nuts', 'shellfish', 'seafood') map to every allergen they could mean, so nothing that was excluded
 * before is let through, and are listed in `ambiguous` so the user can untick what doesn't apply.
 */
export function parseAllergyText(input: string | string[]): ParsedAllergies {
  const words = (Array.isArray(input) ? input : String(input ?? '').split(/[,;\n]/)).map((s) => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/^(no |allergic to )/, '')).filter(Boolean);
  const out = new Set<string>(); const extra: string[] = []; const ambiguous: ParsedAllergies['ambiguous'] = [];
  for (const w of words) {
    if (ALLERGEN_IDS.includes(w) || ALLERGEN_IDS.includes(w.replace(/ /g, '_'))) { out.add(ALLERGEN_IDS.includes(w) ? w : w.replace(/ /g, '_')); continue; }
    const id = Object.keys(ALIASES).find((k) => ALIASES[k].includes(w));
    if (id) { out.add(id); continue; }
    if (AMBIGUOUS[w]) { AMBIGUOUS[w].forEach((x) => out.add(x)); ambiguous.push({ word: w, mappedTo: AMBIGUOUS[w] }); continue; }
    if (!extra.includes(w)) extra.push(w);
  }
  return { allergens: ALLERGEN_IDS.filter((x) => out.has(x)), extra, ambiguous };
}

export interface MealForAllergy { name: string; description?: string; allergens?: string[] | null; ingredients?: { food: string }[] }
const hayOf = (m: MealForAllergy) => [m.name, m.description ?? '', ...(m.ingredients ?? []).map((i) => i.food)].join(' | ');
/**
 * True when the meal contains none of the selected allergens and none of the extra foods.
 * Meals with a structured `allergens` list are judged on it; meals without one (your own entries) fall back to
 * whole-word matching of each allergen's typical ingredient words. Extra foods are always matched as whole words
 * (singular or plural) on the name, description and ingredients.
 */
export function mealAllergyOk(m: MealForAllergy, allergens: string[], extra: string[] = []): boolean {
  const hay = hayOf(m);
  if (Array.isArray(m.allergens)) { if (allergens.some((a) => m.allergens!.includes(a))) return false; }
  else for (const a of allergens) { const def = ALLERGENS.find((x) => x.id === a); if (def && def.words.some((w) => wordIn(hay, w))) return false; }
  return !extra.some((w) => { const s = w.trim().toLowerCase(); return s && (wordIn(hay, s) || wordIn(hay, `${s}s`) || wordIn(hay, `${s}es`) || (s.endsWith('s') && wordIn(hay, s.slice(0, -1)))); });
}
