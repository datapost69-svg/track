import { describe, it, expect } from 'vitest';
import initSqlJs from 'sql.js';
import { Db } from '../src/core/db';
import { PhaseService } from '../src/core/service';
import { makeService } from './helpers';
import { ALLERGEN_IDS, mealAllergyOk, parseAllergyText, wordIn } from '../src/core/allergens';
import { mealAllowed, mapAnswers } from '../src/core/questionnaire';
import { MEALS } from '../src/core/seed';
import { getContent } from '../src/core/content';
import { tableRows } from '../src/core/content/parse';

const base = { 'q.time_per_day': 0, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare'], 'q.cal_floor': 1500, 'q.cal_target': 1900, 'q.skin_type': 'normal' };
const D = '2026-03-04';
const meals = (svc: any) => { const tr = svc.listTracks().find((t: any) => t.kind === 'nutrition'); return { tr, all: svc.listEntries(tr.id).filter((e: any) => e.data?.kcal != null) }; };

describe('structured allergens', () => {
  it('every content meal and all 33 extra meals carry a structured allergens list from the shared vocabulary', async () => {
    expect(MEALS.length).toBe(33);
    for (const m of MEALS) for (const a of m[8]) expect(ALLERGEN_IDS).toContain(a);
    const rows = tableRows(getContent().tables['meals.library']);
    expect(rows.length).toBe(38);
    for (const r of rows) { expect(Array.isArray(r.allergens)).toBe(true); for (const a of r.allergens) expect(ALLERGEN_IDS).toContain(a); }
    const { svc } = await makeService(D);
    const { all } = meals(svc);
    expect(all.length).toBe(38 + 33);
    expect(all.every((e: any) => Array.isArray(e.data.allergens))).toBe(true);
  });
  it("'nut' (tree nuts) never matches peanut, and peanut never matches tree nuts", () => {
    expect(wordIn('Peanut butter toast', 'nut')).toBe(false);
    expect(wordIn('coconut yogurt, nutmeg', 'nut')).toBe(false);
    const pb = { name: 'Peanut butter toast', allergens: ['peanut', 'gluten'] };
    const almonds = { name: 'Apple + almonds', allergens: ['tree_nut'] };
    expect(mealAllergyOk(pb, ['tree_nut'])).toBe(true);
    expect(mealAllergyOk(pb, ['peanut'])).toBe(false);
    expect(mealAllergyOk(almonds, ['peanut'])).toBe(true);
    expect(mealAllergyOk(almonds, ['tree_nut'])).toBe(false);
    // Your own meals (no structured list) use whole-word matching.
    expect(mealAllergyOk({ name: 'Rice cakes + peanut butter' }, ['tree_nut'])).toBe(true);
    expect(mealAllergyOk({ name: 'Rice cakes + peanut butter' }, ['peanut'])).toBe(false);
    expect(mealAllergyOk({ name: 'Cashew stir-fry' }, ['peanut'])).toBe(true);
    expect(mealAllergyOk({ name: 'Cashew stir-fry' }, ['tree_nut'])).toBe(false);
    expect(mealAllergyOk({ name: 'Coconut curry' }, ['tree_nut'])).toBe(true);
    // Free-text extras are whole words (singular/plural), not substrings.
    expect(mealAllergyOk({ name: 'Mushroom risotto', ingredients: [{ food: 'mushrooms' }] }, [], ['mushroom'])).toBe(false);
    expect(mealAllergyOk({ name: 'Peanut butter toast', allergens: ['peanut'] }, [], ['pea'])).toBe(true);
    expect(mealAllergyOk({ name: 'Pea soup', allergens: [] }, [], ['peas'])).toBe(false);
  });
  it('typed text maps to structured options only where unambiguous; ambiguous words cover every meaning and are flagged', () => {
    expect(parseAllergyText('peanut, milk, Gluten, kiwi')).toEqual({ allergens: ['gluten', 'peanut', 'dairy'], extra: ['kiwi'], ambiguous: [] });
    expect(parseAllergyText('tree nuts').allergens).toEqual(['tree_nut']);
    expect(parseAllergyText('almonds').allergens).toEqual(['tree_nut']);
    const n = parseAllergyText('nuts');
    expect(n.allergens.sort()).toEqual(['peanut', 'tree_nut']); expect(n.ambiguous).toEqual([{ word: 'nuts', mappedTo: ['tree_nut', 'peanut'] }]);
    expect(parseAllergyText('shellfish').allergens.sort()).toEqual(['crustacean', 'mollusc']);
    const p = mapAnswers({ ...base, 'q.allergens': ['sesame', 'bogus'], 'q.allergies': 'peanut; strawberries' });
    expect(p.allergies).toEqual(['peanut', 'sesame']); expect(p.allergyText).toEqual(['strawberries']);
  });
  it('setup with tree nuts keeps peanut meals and drops tree-nut meals; peanut allergy does the reverse', async () => {
    for (const [pick, keep, drop] of [['tree_nut', 'peanut', 'tree_nut'], ['peanut', 'tree_nut', 'peanut']]) {
      const { svc } = await makeService(D);
      svc.applySetup({ ...base, 'q.allergens': [pick] }, {});
      const { all } = meals(svc);
      const prog = svc.getProgramme();
      expect(prog.allergies).toEqual([pick]);
      const ok = (e: any) => mealAllowed({ name: e.name, description: e.description, diet_tags: e.data.diet_tags, allergens: e.data.allergens, ingredients: e.data.ingredients }, prog.diet, prog.allergies, prog.allergyText);
      const kept = all.filter((e: any) => e.data.allergens.includes(keep) && !e.data.allergens.includes(drop));
      expect(kept.length).toBeGreaterThan(0);
      expect(kept.every(ok)).toBe(true);
      expect(all.filter((e: any) => e.data.allergens.includes(drop)).some(ok)).toBe(false);
      for (let k = 0; k < 7; k++) { const d = `2026-03-${String(4 + k).padStart(2, '0')}`; const plan = svc.getPlan(meals(svc).tr.id, d); for (const id of plan.entryIds) { const e = all.find((x: any) => x.id === id); if (e) expect(e.data.allergens).not.toContain(drop); } }
    }
  });
  it('migrates old free-text allergy settings and old extra meals once; nothing excluded before is let through', async () => {
    const SQL = await initSqlJs(); const now = new Date(2026, 2, 4, 12);
    const db = new Db(new SQL.Database());
    const svc = new PhaseService(db, () => now).init('');
    svc.applySetup({ ...base, 'q.allergies': 'peanut' }, {});
    // Simulate an older install: free-text tokens, no structured fields, no allergens on extra meals.
    const prog = svc.getSetting('programme', {}) as any;
    const { allergyText: _t, allergyReview: _r, ...old } = prog;
    svc.setSetting('programme', { ...old, allergies: ['nuts', 'milk', 'kiwi'] });
    for (const r of db.all<any>("SELECT id, data FROM library_entries WHERE content_id LIKE 'extra.meal.%'")) { const d = JSON.parse(r.data); delete d.allergens; db.run('UPDATE library_entries SET data=? WHERE id=?', [JSON.stringify(d), r.id]); }
    db.run("DELETE FROM flags WHERE key='allergies.structured.v1'");
    const again = new PhaseService(db, () => now).init('');
    const p = again.getProgramme();
    expect(p.allergies.sort()).toEqual(['dairy', 'peanut', 'tree_nut']);
    expect(p.allergyText).toEqual(['kiwi']);
    expect(p.allergyReview).toEqual([{ word: 'nuts', mappedTo: ['tree_nut', 'peanut'] }]);
    expect((again.getSetting('questionnaire', {}) as any)['q.allergens'].sort()).toEqual(['dairy', 'peanut', 'tree_nut']);
    const extras = db.all<any>("SELECT data FROM library_entries WHERE content_id LIKE 'extra.meal.%'").map((r) => JSON.parse(r.data));
    expect(extras.length).toBe(33); expect(extras.every((d) => Array.isArray(d.allergens))).toBe(true);
    // Settings change: untick peanut after the review.
    const r = again.setAllergies(['dairy', 'tree_nut'], 'kiwi');
    expect(r.allergies).toEqual(['dairy', 'tree_nut']); expect(again.getProgramme().allergyReview).toEqual([]);
  });
});
