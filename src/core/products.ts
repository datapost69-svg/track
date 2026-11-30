/**
 * Recommendations (spec recommendations-and-compare.md): bundled product data only (no images, no network).
 * Offers are per shop; unverified offers and missing prices are shown as such, never guessed.
 */
import type { Product, Offer } from './content/parse';
import { daysBetween } from './dates';

export const SKINCARE_ORDER = ['cleanser', 'toner', 'moisturiser', 'spf', 'exfoliant', 'retinoid', 'vitamin_c', 'serum', 'eye', 'lip', 'body', 'bodyhair_aftercare'];
export const ACTIVE_CATEGORIES = ['exfoliant', 'retinoid', 'vitamin_c', 'serum'];
export const STALE_DAYS_DEFAULT = 60;
/** Stale-price limit bounds (days): a price older than this shows "may have changed". */
export const STALE_DAYS_MIN = 7;
export const STALE_DAYS_MAX = 365;
const GONE = /no longer|sold out|out of stock|discontinued/i;

/** Name without the trailing size ("CeraVe Hydrating Cleanser … 236ml" → "CeraVe Hydrating Cleanser …"). */
export function shortName(p: Pick<Product, 'name'>): string { return p.name.replace(/\s*[,(]?\s*\d+(?:[.,]\d+)?\s?(?:ml|g|oz|x\s?\d+\s?ml)\)?\s*$/i, '').trim(); }
/** True when `name` already starts with `brand` as a whole word (followed by a non-alphanumeric character, or the end of the string). */
export function nameStartsWithBrand(name: string, brand: string): boolean {
  const n = name.toLowerCase(); const b = brand.toLowerCase();
  const next = n[b.length];
  return !!b && n.startsWith(b) && (next == null || !/[\p{L}\p{N}]/u.test(next));
}
/** Item label: brand plus short name, without repeating the brand when the name already starts with it as a whole word. */
export function productItemName(p: Pick<Product, 'name' | 'brand'>): string {
  const n = shortName(p); const b = String(p.brand ?? '').trim();
  if (!b) return n;
  return nameStartsWithBrand(n, b) ? n : `${b} ${n}`.trim();
}
export function customProductItemName(prod: { name?: string; brand?: string }): string {
  const n = String(prod?.name ?? '').trim(); const b = String(prod?.brand ?? '').trim();
  if (!b) return n;
  return nameStartsWithBrand(n, b) ? n : `${b} ${n}`.trim();
}
export function perMl(o: Offer, p: Product): number | null {
  if (o.price_per_ml != null) return o.price_per_ml;
  if (o.price_gbp != null && p.size_ml_or_g) return Math.round((o.price_gbp / p.size_ml_or_g) * 1000) / 1000;
  return null;
}
export interface OfferView { index: number; retailer: string; price: number | null; perMl: number | null; size: string | null; lastChecked: string | null; verified: boolean; priceVerified: boolean; available: boolean; availability: string | null; stale: boolean; cheapest: boolean }
/** Offers with their state; the cheapest £/ml among priced, still-sold offers is marked. */
export function offerViews(p: Product, today: string, staleDays = STALE_DAYS_DEFAULT): OfferView[] {
  const v = (p.offers ?? []).map((o, index) => ({ index, retailer: o.retailer, price: o.price_gbp ?? null, perMl: perMl(o, p), size: o.size ?? null, lastChecked: o.last_checked ?? p.last_checked ?? null,
    verified: !!o.verified, priceVerified: !!o.price_verified && o.price_gbp != null, available: !GONE.test(o.availability ?? ''), availability: o.availability ?? null,
    stale: !!(o.last_checked ?? p.last_checked) && daysBetween(String(o.last_checked ?? p.last_checked), today) > staleDays, cheapest: false }));
  const priced = v.filter((o) => o.available && o.price != null);
  const key = (o: OfferView) => o.perMl ?? (o.price ?? Infinity) / 1000;
  const best = [...priced].sort((a, b) => Number(b.priceVerified) - Number(a.priceVerified) || key(a) - key(b))[0];
  if (best) best.cheapest = true;
  return v;
}
const gbp = (n: number) => `£${n.toFixed(2)}`;
/** Card price line: one shop "≈ £12.50 · 236 ml · 5.3p/ml"; several "from ≈ £11.00 · 3 shops"; none "Price not listed". */
export function priceLine(p: Product, today: string, staleDays = STALE_DAYS_DEFAULT) {
  const offers = offerViews(p, today, staleDays); const live = offers.filter((o) => o.available);
  const best = offers.find((o) => o.cheapest) ?? null;
  const size = p.size_ml_or_g ? `${p.size_ml_or_g} ${p.size_unit ?? ''}`.trim() : null;
  let text: string;
  if (!best) text = live.length ? `Price not listed · ${live.length} shop${live.length === 1 ? '' : 's'}` : 'Not currently sold online';
  else if (live.length <= 1) text = [`≈ ${gbp(best.price!)}`, size, best.perMl != null ? `${(best.perMl * 100).toFixed(1)}p/${p.size_unit === 'g' ? 'g' : 'ml'}` : null].filter(Boolean).join(' · ');
  else text = `from ≈ ${gbp(best.price!)} · ${live.length} shops`;
  return { text, unverified: !!best && !best.priceVerified, linkUnverified: offers.some((o) => !o.verified), stale: !!best?.stale, checked: best?.lastChecked ?? p.last_checked ?? null, best };
}
export interface Filters { skinType?: string | null; tiers?: string[]; fragranceFree?: boolean; textures?: string[] }
const passes = (p: Product, f: Filters) => {
  const fails: string[] = [];
  if (f.skinType && f.skinType !== 'not_sure' && p.skin_types?.length && !p.skin_types.includes(f.skinType)) fails.push(`not listed for ${f.skinType} skin`);
  if (f.tiers?.length && !f.tiers.includes(p.tier)) fails.push(`${p.tier} price tier`);
  if (f.fragranceFree && p.fragrance_free !== true) fails.push(p.fragrance_free === false ? 'has fragrance' : 'fragrance not confirmed');
  if (f.textures?.length && !f.textures.includes(p.texture)) fails.push(`${p.texture || 'other'} texture`);
  return fails;
};
/** Filters combine with AND. With no match, the nearest product (fewest mismatches) is named with its mismatch. */
export function filterProducts(list: Product[], f: Filters) {
  const scored = list.map((p) => ({ p, fails: passes(p, f) }));
  const items = scored.filter((x) => !x.fails.length).map((x) => x.p);
  const sortKey = (p: Product) => [f.skinType && p.skin_types?.includes(f.skinType) ? 0 : 1, f.tiers?.length && f.tiers.includes(p.tier) ? 0 : 1, p.price_per_ml_from ?? 99];
  const sorted = [...items].sort((a, b) => { const x = sortKey(a), y = sortKey(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return (x[i] as number) - (y[i] as number); return 0; });
  const near = !items.length && scored.length ? [...scored].sort((a, b) => a.fails.length - b.fails.length)[0] : null;
  return { items: sorted, closest: near ? { product: near.p, mismatch: near.fails.join(', ') } : null };
}
export const COMPARE_FIELDS: [string, string][] = [['price', 'Price'], ['perMl', '£/ml'], ['size', 'Size'], ['actives', 'Actives'], ['key_ingredients', 'Key ingredients'], ['texture', 'Texture'], ['fragrance_free', 'Fragrance-free'], ['spf', 'SPF / PA'], ['non_comedogenic', 'Non-comedogenic'], ['skin_types', 'Skin types'], ['cautions', 'Cautions'], ['retailer', 'Shops'], ['last_checked', 'Last checked']];
/** Compare 2–3 products of one category: rows (fields), equal rows flagged hidden in Differences (cautions always shown), best cell tinted. */
export function compareRows(ps: Product[], today: string, prefTexture?: string | null, staleDays = STALE_DAYS_DEFAULT) {
  if (ps.length < 2 || ps.length > 3) throw new Error('Compare up to 3');
  if (new Set(ps.map((p) => p.category)).size > 1) throw new Error('Compare products from one category.');
  const yn = (v: any) => (v === true ? 'yes' : v === false ? 'no' : 'not stated');
  const val = (p: Product, k: string): { text: string; num?: number | null } => {
    const pl = priceLine(p, today, staleDays);
    switch (k) {
      case 'price': return { text: pl.best ? `≈ £${pl.best.price!.toFixed(2)}${pl.unverified ? ' (not verified)' : ''}` : 'not listed', num: pl.best?.price ?? null };
      case 'perMl': return { text: pl.best?.perMl != null ? `${(pl.best.perMl * 100).toFixed(1)}p` : '—', num: pl.best?.perMl ?? null };
      case 'size': return { text: p.size_ml_or_g ? `${p.size_ml_or_g} ${p.size_unit ?? ''}`.trim() : '—' };
      case 'actives': return { text: (p.actives ?? []).map((a: any) => (a.pct != null ? `${a.name} ${a.pct}%` : a.name)).join(', ') || 'none' };
      case 'key_ingredients': return { text: (p.key_ingredients ?? []).join(', ') || '—' };
      case 'texture': return { text: p.texture || '—' };
      case 'fragrance_free': return { text: yn(p.fragrance_free) };
      case 'spf': return { text: p.spf ? `SPF ${p.spf}${p.pa_rating ? ` ${p.pa_rating}` : ''}` : '—', num: p.spf ?? null };
      case 'non_comedogenic': return { text: yn(p.non_comedogenic) };
      case 'skin_types': return { text: (p.skin_types ?? []).join(', ') || '—' };
      case 'cautions': return { text: p.cautions || '—' };
      case 'retailer': return { text: offerViews(p, today, staleDays).map((o) => `${o.retailer}${o.price != null ? ` £${o.price.toFixed(2)}` : ' (no price)'}${o.available ? '' : ' (not listed)'}${o.priceVerified ? '' : ' •'}`).join('; ') };
      case 'last_checked': return { text: pl.checked ?? '—' };
      default: return { text: '—' };
    }
  };
  const rows = COMPARE_FIELDS.map(([k, label]) => {
    const cells = ps.map((p) => val(p, k));
    const equal = cells.every((c) => c.text === cells[0].text);
    let best: number | null = null;
    if (!equal && k !== 'cautions') {
      if (k === 'perMl' || k === 'price') { const n = cells.map((c) => c.num ?? Infinity); const m = Math.min(...n); if (m !== Infinity && n.filter((x) => x === m).length === 1) best = n.indexOf(m); }
      if (k === 'spf') { const n = cells.map((c) => c.num ?? -1); const m = Math.max(...n); if (m > 0 && n.filter((x) => x === m).length === 1) best = n.indexOf(m); }
      if (k === 'fragrance_free') { const i = cells.map((c) => c.text === 'yes'); if (i.filter(Boolean).length === 1) best = i.indexOf(true); }
      if (k === 'texture' && prefTexture) { const i = ps.map((p) => p.texture === prefTexture); if (i.filter(Boolean).length === 1) best = i.indexOf(true); }
    }
    return { field: k, label, cells: cells.map((c) => c.text), equal, hiddenInDifferences: equal && k !== 'cautions', best };
  });
  return { rows, total: rows.length, shown: rows.filter((r) => !r.hiddenInDifferences).length };
}
/** "One I use" low-stock line: due when replace_after_days have passed since the pick. Inline only, never a popup. */
export function lowStock(sel: { since: string; replace_after_days?: number | null } | null | undefined, name: string, category: string, today: string): string | null {
  if (!sel?.replace_after_days || !sel.since) return null;
  if (daysBetween(sel.since, today) < sel.replace_after_days) return null;
  if (category === 'mascara') return `${name} open ${Math.round(sel.replace_after_days / 30)} months: replace`;
  return `${category.charAt(0).toUpperCase() + category.slice(1).replace(/_/g, ' ')} likely running low`;
}
