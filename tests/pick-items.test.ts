// "The one I use" ticks the matching Items entry, un-ticks or swaps it on a change, and never duplicates items.
import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';
import { getContent } from '../src/core/content';

const D = '2026-11-23';
const prods = (prog: string, cat: string) => getContent().products.filter((p: any) => p.programme === prog && p.category === cat);
async function fresh(ticked: string[] = []) {
  const { svc: s0 } = await makeService(D, ''); const svc: any = s0;
  const idOf = (cid: string) => svc.db.get('SELECT id FROM items WHERE content_id=?', [cid])?.id;
  const ids = ticked.map(idOf);
  svc.applySetup({ 'q.time_per_day': 0, 'q.tracks_on': ['lifestyle'], 'q.skin_type': 'oily', 'q.eating_disorder': false, 'q.lifestyle_areas': ['skincare', 'hair', 'body_hair'] }, { itemIds: ids });
  const item = (cid: string) => svc.listItems().find((i: any) => i.id === idOf(cid));
  return { svc, item };
}

describe('product pick ↔ Items', () => {
  it('picking a cleanser ticks the cleanser item; clearing it un-ticks; picking again does not duplicate', async () => {
    const { svc, item } = await fresh();
    const [a, b] = prods('skincare-products', 'cleanser');
    const n0 = svc.listItems().length;
    expect(item('skin.cleanser_gentle').available).toBe(false);
    svc.selectProduct('cleanser', a.id);
    expect(item('skin.cleanser_gentle').available).toBe(true);
    svc.selectProduct('cleanser', b.id);
    expect(item('skin.cleanser_gentle').available).toBe(true);
    svc.selectProduct('cleanser', null);
    expect(item('skin.cleanser_gentle').available).toBe(false);
    svc.selectProduct('cleanser', a.id);
    expect(svc.listItems().length).toBe(n0);
  });
  it('an item you already had stays ticked when the pick is cleared', async () => {
    const { svc, item } = await fresh(['skin.cleanser_gentle']);
    svc.selectProduct('cleanser', prods('skincare-products', 'cleanser')[0].id);
    svc.selectProduct('cleanser', null);
    expect(item('skin.cleanser_gentle').available).toBe(true);
  });
  it('a product with its own item uses it (lip → lip balm with SPF)', async () => {
    const { svc, item } = await fresh();
    const lip = prods('skincare-products', 'lip')[0];
    svc.selectProduct('lip', lip.id);
    expect(item(lip.item).available).toBe(true);
  });
  it('a category with no item gets one "pick" item, renamed on a swap, removed from Items only by un-ticking', async () => {
    const { svc, item } = await fresh();
    const [a, b] = prods('skincare-products', 'serum');
    const n0 = svc.listItems().length;
    svc.selectProduct('serum', a.id);
    expect(svc.listItems().length).toBe(n0 + 1);
    expect(item('pick:serum')).toMatchObject({ available: true });
    expect(item('pick:serum').name).toContain(a.brand);
    expect(item('pick:serum').name.toLowerCase().split(a.brand.toLowerCase()).length - 1).toBe(1);
    svc.selectProduct('serum', b.id);
    expect(svc.listItems().length).toBe(n0 + 1);
    expect(item('pick:serum').name).toContain(b.brand);
    expect(item('pick:serum').name.toLowerCase().split(b.brand.toLowerCase()).length - 1).toBe(1);
    svc.selectProduct('serum', null);
    expect(item('pick:serum').available).toBe(false);
    svc.addCustomProduct('serum', { name: 'My serum', brand: 'Own' });
    expect(svc.listItems().length).toBe(n0 + 1);
    expect(item('pick:serum')).toMatchObject({ name: 'Own My serum', available: true });
  });
  it('a shared item stays ticked while another pick still uses it; undo restores the previous state', async () => {
    const { svc, item } = await fresh();
    svc.selectProduct('hair_clay', prods('hair-presets', 'hair_clay')[0].id);
    svc.selectProduct('curl_definer', prods('hair-presets', 'curl_definer')[0].id);
    svc.selectProduct('hair_clay', null);
    expect(item('hair.styling_light').available).toBe(true);
    svc.selectProduct('curl_definer', null);
    expect(item('hair.styling_light').available).toBe(false);
    const r = svc.selectProduct('spf', prods('skincare-products', 'spf')[0].id);
    expect(item('skin.spf30').available).toBe(true);
    svc.restoreSelection(r.undo.category, r.undo.prev);
    expect(item('skin.spf30').available).toBe(false);
  });
  it('body-hair exfoliant has its own key and ticks the body-hair exfoliant, not the face acid', async () => {
    const { svc, item } = await fresh();
    const rows = svc.recommendations('body_hair').rows;
    expect(rows.map((r: any) => r.category)).toContain('bodyhair_exfoliant');
    expect(rows.find((r: any) => r.category === 'bodyhair_exfoliant').label).toBe('Exfoliant');
    svc.selectProduct('bodyhair_exfoliant', prods('body-hair-maintenance', 'exfoliant')[0].id);
    expect(item('bh.exfoliant').available).toBe(true);
    expect(item('skin.bha_aha').available).toBe(false);
    expect(() => svc.selectProduct('exfoliant', prods('body-hair-maintenance', 'exfoliant')[0].id)).toThrow();
    const bhx = prods('body-hair-maintenance', 'exfoliant');
    if (bhx.length >= 2) expect(svc.compareProducts(bhx.slice(0, 2).map((p: any) => p.id)).category).toBe('bodyhair_exfoliant');
    expect(svc.compareProducts(prods('body-hair-maintenance', 'razor').slice(0, 2).map((p: any) => p.id)).category).toBe('razor');
  });
  it('setup re-run leaves pick items alone; look defaults do not tick items', async () => {
    const { svc, item } = await fresh();
    svc.selectProduct('serum', prods('skincare-products', 'serum')[0].id);
    svc.applySetup(svc.getSetting('questionnaire', {}), { ...svc.getSetting('setupExtra', {}), itemIds: [] });
    expect(item('pick:serum').available).toBe(true);
    const { svc: s2, item: item2 } = await fresh(); // eslint-disable-line
    const fill = s2.presetSetupFill('aes.classic_femboy', 'oily');
    s2.applySetup({ ...s2.getSetting('questionnaire', {}), ...fill.answers }, { itemIds: [], aestheticPreset: 'aes.classic_femboy' });
    expect(Object.keys(s2.getSetting('user_selection', {})).length).toBeGreaterThan(0);
    expect(item2('skin.cleanser_gentle').available).toBe(false);
  });
});
