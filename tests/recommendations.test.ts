// Pass 5: recommendations, "the one I use", offers, compare and low stock (spec recommendations-and-compare.md).
import { describe, it, expect } from 'vitest';
import { getContent } from '../src/core/content';
import { shortName, productItemName, customProductItemName, offerViews, priceLine, filterProducts, compareRows, lowStock } from '../src/core/products';
import { addDays } from '../src/core/dates';
import { makeService } from './helpers';

const b = getContent();
const D = '2026-11-23';
const P = (o: any) => ({ id: 'x', name: 'Thing 100ml', brand: 'B', category: 'cleanser', tier: 'budget', key_ingredients: [], actives: [], why: '', texture: 'gel', cautions: '', size_ml_or_g: 100, size_unit: 'ml', price_gbp_from: null, offers: [], fragrance_free: true, skin_types: ['oily'], programme: 'skincare-products', ...o });

describe('products: offers and prices', () => {
  it('short name drops the size', () => { expect(shortName({ name: 'CeraVe Hydrating Cleanser 236ml' })).toBe('CeraVe Hydrating Cleanser'); });
  it('item name does not repeat the brand when the product name already starts with it', () => {
    expect(productItemName({ brand: "L'Oréal Paris", name: "L'Oréal Paris True Match 30ml" })).toBe("L'Oréal Paris True Match");
    expect(productItemName({ brand: 'Fenty Beauty', name: 'Fenty Beauty Eaze Drop' })).toBe('Fenty Beauty Eaze Drop');
    expect(productItemName({ brand: 'CeraVe', name: 'Hydrating Cleanser 236ml' })).toBe('CeraVe Hydrating Cleanser');
    expect(customProductItemName({ brand: 'Own', name: 'My serum' })).toBe('Own My serum');
    expect(customProductItemName({ brand: 'Own', name: 'Own cream' })).toBe('Own cream');
    expect(productItemName({ brand: 'Bee', name: 'Beeswax Lip Balm' })).toBe('Bee Beeswax Lip Balm');
    expect(productItemName({ brand: 'The', name: 'Theory serum' })).toBe('The Theory serum');
    expect(customProductItemName({ brand: 'Bee', name: 'Beeswax Lip Balm' })).toBe('Bee Beeswax Lip Balm');
    // Punctuation after the brand is a word end, so the brand is not repeated.
    expect(productItemName({ brand: 'CeraVe', name: 'CeraVe, Moisturising Cream 454g' })).toBe('CeraVe, Moisturising Cream');
    expect(productItemName({ brand: 'CeraVe', name: 'CeraVe: Moisturising Cream' })).toBe('CeraVe: Moisturising Cream');
    expect(customProductItemName({ brand: 'CeraVe', name: 'CeraVe, Moisturising' })).toBe('CeraVe, Moisturising');
  });

  it('cheapest £/ml among priced, still-sold offers; verified first; per-ml computed when missing', () => {
    const p = P({ offers: [
      { retailer: 'A', url: 'https://a.example.com/', price_gbp: 10, price_per_ml: null, verified: true, price_verified: true, last_checked: D },
      { retailer: 'B', url: 'https://b.example.com/', price_gbp: 5, price_per_ml: 0.05, verified: true, price_verified: true, last_checked: D, availability: 'page says no longer available online' },
      { retailer: 'C', url: 'https://c.example.com/', price_gbp: null, price_per_ml: null, verified: false, price_verified: false, last_checked: D },
      { retailer: 'D', url: 'https://d.example.com/', price_gbp: 8, price_per_ml: 0.08, verified: false, price_verified: false, last_checked: D },
    ] });
    const v = offerViews(p as any, D);
    expect(v[0].perMl).toBe(0.1); expect(v[1].available).toBe(false); expect(v[0].cheapest).toBe(true); // D is cheaper but unverified
    const pl = priceLine(p as any, D);
    expect(pl.text).toBe('from ≈ £10.00 · 3 shops'); expect(pl.unverified).toBe(false); expect(pl.linkUnverified).toBe(true);
  });
  it('missing prices and unverified offers are shown as such, never guessed; stale after 60 days', () => {
    const p = P({ offers: [{ retailer: 'Boots', url: 'https://boots.example.com/', price_gbp: null, verified: false, price_verified: false, last_checked: D }] });
    expect(priceLine(p as any, D).text).toBe('Price not listed · 1 shop');
    const q = P({ offers: [{ retailer: 'A', url: 'https://a.example.com/', price_gbp: 12.5, price_per_ml: 0.053, verified: true, price_verified: false, last_checked: D }], size_ml_or_g: 236 });
    expect(priceLine(q as any, D).text).toBe('≈ £12.50 · 236 ml · 5.3p/ml'); expect(priceLine(q as any, D).unverified).toBe(true);
    expect(priceLine(q as any, addDays(D, 61)).stale).toBe(true); expect(priceLine(q as any, addDays(D, 59)).stale).toBe(false);
  });
  it('every bundled product renders a price line', () => {
    for (const p of b.products) expect(priceLine(p, D).text, p.id).toMatch(/£|not listed|Not currently sold/);
  });
});

describe('products: filters and compare', () => {
  it('filters AND together; no result names the closest and its mismatch', () => {
    const list = [P({ id: 'a', fragrance_free: false, texture: 'gel' }), P({ id: 'b', texture: 'cream', skin_types: ['dry'] })] as any[];
    expect(filterProducts(list, { skinType: 'oily' }).items.map((p) => p.id)).toEqual(['a']);
    const r = filterProducts(list, { skinType: 'oily', fragranceFree: true });
    expect(r.items).toEqual([]); expect(r.closest!.product.id).toBe('a'); expect(r.closest!.mismatch).toBe('has fragrance');
  });
  it('Differences hides equal rows but keeps cautions; best cell tinted; 4 refused', () => {
    const a = P({ id: 'a', cautions: 'Patch test.', offers: [{ retailer: 'A', url: 'https://a.example.com/', price_gbp: 5, price_per_ml: 0.05, verified: true, price_verified: true, last_checked: D }] });
    const c = P({ id: 'c', cautions: 'Patch test.', fragrance_free: false, offers: [{ retailer: 'A', url: 'https://a.example.com/', price_gbp: 9, price_per_ml: 0.09, verified: true, price_verified: true, last_checked: D }] });
    const r = compareRows([a, c] as any[], D);
    const row = (k: string) => r.rows.find((x) => x.field === k)!;
    expect(row('texture').hiddenInDifferences).toBe(true);
    expect(row('cautions').equal).toBe(true); expect(row('cautions').hiddenInDifferences).toBe(false); expect(row('cautions').best).toBeNull();
    expect(row('perMl').best).toBe(0); expect(row('fragrance_free').best).toBe(0);
    expect(() => compareRows([a, c, a, c] as any[], D)).toThrow('Compare up to 3');
  });
  it('low-stock line is due after replace_after_days only', () => {
    expect(lowStock({ since: D, replace_after_days: 90 }, 'X', 'moisturiser', addDays(D, 89))).toBeNull();
    expect(lowStock({ since: D, replace_after_days: 90 }, 'X', 'moisturiser', addDays(D, 90))).toBe('Moisturiser likely running low');
    expect(lowStock({ since: D, replace_after_days: null }, 'X', 'moisturiser', addDays(D, 900))).toBeNull();
  });
});

describe('recommendations: service', () => {
  const base = { 'q.time_per_day': 0, 'q.tracks_on': ['lifestyle'], 'q.lifestyle_areas': ['skincare', 'haircare'], 'q.skin_type': 'oily', 'q.eating_disorder': false };
  it('Use this feeds the linked Today task name; undo restores; low stock shows inline on the task', async () => {
    const { svc: s0, setDate } = await makeService(D, ''); const svc: any = s0;
    svc.applySetup(base, { itemIds: svc.listItems().map((i: any) => i.id) });
    const rec = svc.recommendations('skincare');
    expect(rec.rows.map((r: any) => r.category).slice(0, 4)).toEqual(['cleanser', 'toner', 'moisturiser', 'spf']);
    const pick = rec.rows.find((r: any) => r.category === 'cleanser').items[0];
    const r = svc.selectProduct('cleanser', pick.id, 30);
    const life = svc.listTracks().find((t: any) => t.kind === 'lifestyle')!;
    const task = () => svc.getDay(D).tracks.find((t: any) => t.track.id === life.id).plan.entries.find((e: any) => /^skin\.l1\.cleanse/.test(e.data.contentId));
    expect(task().name).toContain(`(${pick.name})`);
    expect(svc.recommendations('skincare').rows.find((x: any) => x.category === 'cleanser').inUse.id).toBe(pick.id);
    setDate(addDays(D, 30));
    const later = svc.getDay(addDays(D, 30)).tracks.find((t: any) => t.track.id === life.id).plan.entries.find((e: any) => /^skin\.l1\.cleanse/.test(e.data.contentId));
    expect(later.product.lowStock).toBe('Cleanser likely running low');
    svc.restartSelection('cleanser');
    expect(svc.recommendations('skincare').rows.find((x: any) => x.category === 'cleanser').inUse.lowStock).toBeNull();
    svc.restoreSelection('cleanser', r.undo.prev);
    expect(svc.recommendations('skincare').rows.find((x: any) => x.category === 'cleanser').inUse).toBeNull();
  });
  it('actives are locked at level 1; a look pre-selects its products; a different pick counts as a skincare change', async () => {
    const { svc: s0 } = await makeService(D, ''); const svc: any = s0;
    const fill = svc.presetSetupFill('aes.classic_femboy', 'oily')!;
    svc.applySetup({ ...base, ...fill.answers }, { itemIds: [], hairPreset: fill.hairPreset, goalTemplates: fill.goalTemplates, aestheticPreset: 'aes.classic_femboy' });
    const rec = svc.recommendations('skincare');
    expect(rec.rows.find((r: any) => r.category === 'retinoid').locked).toBe(true);
    expect(rec.rows.find((r: any) => r.category === 'retinoid').lockLine).toMatch(/^Unlocks at Skincare level \d after a patch test$/);
    const cl = rec.rows.find((r: any) => r.category === 'cleanser');
    expect(cl.inUse.id).toBe(fill.products.cleanser);
    svc.selectProduct('cleanser', cl.items[0].id);
    expect(svc.aesthetic().chips.find((c: any) => c.section === 'skincare')!.label).toBe('Classic femboy · 1 change');
    svc.selectProduct('cleanser', fill.products.cleanser);
    expect(svc.aesthetic().chips.find((c: any) => c.section === 'skincare')!.label).toBe('Classic femboy');
  });
  it('compare refuses a 4th product and mixed categories; hair tab groups tutorials with your haircut first', async () => {
    const { svc: s0 } = await makeService(D, ''); const svc: any = s0;
    svc.applySetup(base, { itemIds: [], hairPreset: 'soft_bob' });
    const ids = b.products.filter((p) => p.category === 'cleanser').map((p) => p.id);
    expect(svc.compareProducts(ids.slice(0, 2)).rows.length).toBe(13);
    expect(() => svc.compareProducts(ids.slice(0, 4))).toThrow('Compare up to 3');
    expect(() => svc.compareProducts([ids[0], b.products.find((p) => p.category === 'spf')!.id])).toThrow(/one category/);
    const hair = svc.recommendations('hair').hair;
    expect(hair[0].mine).toBe(true); expect(hair[0].id).toBe('hair.preset.soft_bob');
    expect(new Set(hair.flatMap((h: any) => h.tutorials.map((t: any) => t.group)))).toEqual(new Set(['Styling', 'What to ask', 'Grow-out']));
    expect(svc.recommendations('skincare').tabs).not.toContain('makeup');
  });
});
