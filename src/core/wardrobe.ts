/** Wardrobe: inventory pieces, formula-based daily outfit, next-buy rules (style.md). Local only; no shop links. Pure. */
import { tableRows, type ContentBundle } from './content/parse';
import { seededRng } from './rng';

export const CATEGORIES = ['tops_basic', 'tops_statement', 'bottoms_trousers', 'bottoms_shorts_skirts', 'knitwear', 'outerwear', 'shoes', 'socks_hosiery', 'accessories'] as const;
export interface Piece { id: number; name: string; type: string; colour: string; fit: string; occasion: string; available: boolean }

/** Formula slot text -> inventory category. */
const SLOT_RULES: [RegExp, string][] = [
  [/socks|hosiery|tights|thigh-high/i, 'socks_hosiery'], [/trainers|loafers|platforms|mary-janes|shoes?|boots/i, 'shoes'],
  [/coat|jacket/i, 'outerwear'], [/knit|cardigan|jumper|sweater|hoodie/i, 'knitwear'],
  [/skirt|shorts/i, 'bottoms_shorts_skirts'], [/trousers|jeans|pants/i, 'bottoms_trousers'],
  [/crop top|statement|accent/i, 'tops_statement'], [/tee|tank|shirt|top|piece/i, 'tops_basic'],
  [/jewellery|belt|clips|accessor/i, 'accessories'],
];
export function slotCategory(slot: string): string | null { return SLOT_RULES.find(([re]) => re.test(slot))?.[1] ?? null; }
export function formulaSlots(formula: string): { text: string; category: string | null }[] {
  return formula.replace(/\(.*?\)/g, '').split('+').map((s) => s.trim()).filter(Boolean).map((text) => ({ text, category: slotCategory(text) }));
}
/** Style directions (style.md). 'femboy' from earlier versions is now 'classic_femboy' (same content). */
export const STYLE_DIRECTIONS = ['androgynous', 'classic_femboy', 'soft_femboy', 'twink'];
export function normalizeDirection(d: string): string { return d === 'femboy' ? 'classic_femboy' : d; }
export function seasonOf(date: string): 'winter' | 'spring' | 'summer' | 'autumn' { const m = Number(date.slice(5, 7)); return m <= 2 || m === 12 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'; }
const WEATHER_OK: Record<string, string[]> = { winter: ['cold', 'cool', 'any'], spring: ['mild', 'cool', 'any'], summer: ['warm', 'mild', 'any'], autumn: ['mild', 'cool', 'cold', 'any'] };

export function formulasFor(b: ContentBundle, directions: string[], date: string) {
  const all = tableRows(b.tables['style.outfit_formulas']);
  const dir = directions.length ? directions.map(normalizeDirection) : STYLE_DIRECTIONS;
  return all.filter((f) => (f.direction === 'any' || dir.includes(f.direction)) && WEATHER_OK[seasonOf(date)].includes(f.weather));
}

export interface Outfit { formulaId: string; formula: string; pieces: { slot: string; category: string | null; piece: Piece | null }[]; complete: boolean }
/** Build an outfit: deterministic per date; skips pieces worn in the last 2 outfits when possible; optional occasion filter. */
export function suggestOutfit(b: ContentBundle, pieces: Piece[], directions: string[], date: string, recentPieceIds: number[] = [], occasion?: string): Outfit | null {
  const rng = seededRng(`outfit|${date}|${occasion ?? ''}`);
  const avail = pieces.filter((p) => p.available && (!occasion || !p.occasion || p.occasion.toLowerCase().includes(occasion.toLowerCase())));
  const fs = formulasFor(b, directions, date);
  const scored = fs.map((f) => { const slots = formulaSlots(f.formula); const fill = slots.filter((s) => s.category && avail.some((p) => p.type === s.category)).length; return { f, slots, fill, r: rng() }; })
    .sort((a, c) => c.fill / c.slots.length - a.fill / a.slots.length || a.r - c.r);
  const best = scored[0]; if (!best) return null;
  const used = new Set<number>(); const recent = new Set(recentPieceIds);
  const out = best.slots.map((s) => {
    const cands = avail.filter((p) => p.type === s.category && !used.has(p.id));
    const fresh = cands.filter((p) => !recent.has(p.id));
    const pool = fresh.length ? fresh : cands;
    const piece = pool.length ? pool[Math.floor(rng() * pool.length)] : null;
    if (piece) used.add(piece.id);
    return { slot: s.text, category: s.category, piece };
  });
  return { formulaId: best.f.id, formula: best.f.formula, pieces: out, complete: out.every((p) => p.piece || !p.category) };
}
/** Number of distinct complete outfits the inventory supports across the direction's formulas (capped). */
export function distinctOutfits(b: ContentBundle, pieces: Piece[], directions: string[], cap = 50): number {
  const avail = pieces.filter((p) => p.available);
  const dir = directions.length ? directions.map(normalizeDirection) : STYLE_DIRECTIONS;
  let n = 0;
  for (const f of tableRows(b.tables['style.outfit_formulas']).filter((f) => f.direction === 'any' || dir.includes(f.direction))) {
    let combos = 1;
    for (const s of formulaSlots(f.formula)) { if (!s.category) continue; combos *= avail.filter((p) => p.type === s.category).length; }
    n += combos; if (n >= cap) return cap;
  }
  return n;
}

export interface NextBuy { priority: number; suggest: string; tier: string; reason: string }
/** Evaluates style.next_buy_rules against inventory counts; returns satisfied flags and the open suggestions in priority order. */
export function nextBuys(b: ContentBundle, pieces: Piece[], directions: string[], date: string): { open: NextBuy[]; coreGapsFilled: boolean } {
  const c = (t: string) => pieces.filter((p) => p.type === t && p.available).length;
  const season = seasonOf(date); const dir = directions.map(normalizeDirection);
  const tests: Record<number, () => boolean> = {
    1: () => c('tops_basic') < 5, 2: () => c('bottoms_trousers') < 2, 3: () => c('shoes') < 2, 4: () => c('knitwear') < 2,
    5: () => c('outerwear') === 0 && ['autumn', 'winter'].includes(season), 6: () => c('bottoms_shorts_skirts') < 2 && dir.some((d) => ['classic_femboy', 'soft_femboy', 'twink'].includes(d)),
    7: () => c('socks_hosiery') < 3 && dir.some((d) => ['classic_femboy', 'soft_femboy'].includes(d)), 8: () => c('tops_statement') < 2, 9: () => c('accessories') < 3,
  };
  const rows = tableRows(b.tables['style.next_buy_rules']);
  const open: NextBuy[] = [];
  for (const r of rows) { const t = tests[r.priority]; if (t && t()) open.push({ priority: r.priority, suggest: r.suggest, tier: r.tier_default, reason: r.condition }); }
  const coreGapsFilled = [1, 2, 3, 4, 5].every((p) => !tests[p]());
  if (!open.length) { const last = rows.find((r) => r.priority === 10); if (last) open.push({ priority: 10, suggest: last.suggest, tier: last.tier_default, reason: last.condition }); }
  return { open, coreGapsFilled };
}
