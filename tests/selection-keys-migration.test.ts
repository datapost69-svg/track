// Pre-split databases: a body-hair exfoliant stored under user_selection.exfoliant moves to bodyhair_exfoliant once.
import { describe, it, expect } from 'vitest';
import initSqlJs from 'sql.js';
import { Db } from '../src/core/db';
import { PhaseService } from '../src/core/service';
import { getContent } from '../src/core/content';

const now = () => new Date(2026, 10, 23, 12);
const of = (prog: string, cat: string) => getContent().products.filter((p: any) => p.programme === prog && p.category === cat);
async function preSplit(sel: Record<string, any>) {
  const SQL = await initSqlJs();
  const a = new PhaseService(new Db(new SQL.Database()), now).init('') as any;
  a.setSetting('user_selection', sel);
  a.db.run("DELETE FROM flags WHERE key='selection.keys.v2'"); // as written before the split
  const bytes = a.db.raw.export();
  return new PhaseService(new Db(new SQL.Database(bytes)), now).init('') as any;
}

describe('selection keys migration', () => {
  it('moves a body-hair exfoliant from exfoliant to bodyhair_exfoliant; Skincare no longer shows it, Body hair does, re-select works', async () => {
    const bh = of('body-hair-maintenance', 'exfoliant')[0];
    const svc = await preSplit({ exfoliant: { product_id: bh.id, since: '2026-11-01', replace_after_days: 90 } });
    const sel = svc.getSetting('user_selection', {});
    expect(sel.exfoliant).toBeUndefined();
    expect(sel.bodyhair_exfoliant).toMatchObject({ product_id: bh.id, since: '2026-11-01', replace_after_days: 90 });
    expect(svc.recommendations('skincare').rows.find((r: any) => r.category === 'exfoliant')?.inUse ?? null).toBeNull();
    expect(svc.recommendations('body_hair').rows.find((r: any) => r.category === 'bodyhair_exfoliant').inUse.id).toBe(bh.id);
    expect(() => svc.selectProduct('bodyhair_exfoliant', bh.id)).not.toThrow();
  });
  it('leaves a genuine face exfoliant where it is', async () => {
    const face = of('skincare-products', 'exfoliant')[0];
    const svc = await preSplit({ exfoliant: { product_id: face.id, since: '2026-11-01' }, cleanser: { product_id: of('skincare-products', 'cleanser')[0].id, since: '2026-11-01' } });
    const sel = svc.getSetting('user_selection', {});
    expect(sel.exfoliant.product_id).toBe(face.id);
    expect(sel.bodyhair_exfoliant).toBeUndefined();
    expect(Object.keys(sel).sort()).toEqual(['cleanser', 'exfoliant']);
  });
  it('an existing bodyhair_exfoliant pick wins; the misplaced one is cleared; runs once', async () => {
    const [b1, b2] = [of('body-hair-maintenance', 'exfoliant')[0], of('body-hair-maintenance', 'exfoliant')[1] ?? of('body-hair-maintenance', 'exfoliant')[0]];
    const svc = await preSplit({ exfoliant: { product_id: b1.id, since: '2026-11-01' }, bodyhair_exfoliant: { product_id: b2.id, since: '2026-11-05' } });
    const sel = svc.getSetting('user_selection', {});
    expect(sel.exfoliant).toBeUndefined(); expect(sel.bodyhair_exfoliant).toMatchObject({ product_id: b2.id, since: '2026-11-05' });
    expect(svc.db.get("SELECT 1 AS x FROM flags WHERE key='selection.keys.v2'")).toBeTruthy();
  });
});
