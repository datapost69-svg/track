/**
 * Imports the bundled programme content, the pairing exercises and the user's own library into
 * the database. Idempotent (upsert by content_id); safe to run at every start. User edits to an
 * imported entry (user_authored=1) are never overwritten.
 */
import type { Db } from './db';
import { getContent } from './content';
import { tableRows } from './content/parse';
import { PAIR_EXERCISES, pairingKeys, pairingKeyFor, isHipGated } from './pairing';
import { parseUserLibrary, mapGear, needsSafetyNotes } from './userLibrary';
import { defaultBurn } from './body';

const j = (s: any, d: any) => { try { return s == null ? d : JSON.parse(s); } catch { return d; } };
/** Default per-phase thresholds from the content README (cumulative 0/14/42/84/140 logged days). */
export function contentThresholds(maxPhase: number): number[] { return Array.from({ length: Math.max(1, maxPhase - 1) }, (_, i) => 14 * (i + 1)); }
export const TRACK_MAX_PHASE: Record<string, number> = { nutrition: 3, fitness: 4, lifestyle: 5, sexual: 7 };
const HIP_RE = /hip|pigeon|frog|straddle|squat|butterfly|90\/90|lunge/i;

function trackIds(db: Db): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of db.all<any>("SELECT id, kind FROM tracks WHERE kind IN ('nutrition','fitness','sexual','lifestyle') ORDER BY id")) out[r.kind] ??= r.id;
  return out;
}
function upsertItem(db: Db, cid: string, name: string, category: string, minPhase: number, notes: string, available: boolean): number {
  const ex = db.get<any>('SELECT id, custom FROM items WHERE content_id=?', [cid]);
  if (ex) { if (!ex.custom) db.run('UPDATE items SET name=?, category=?, min_phase=?, notes=? WHERE id=?', [name, category, minPhase, notes, ex.id]); return ex.id; }
  return db.run('INSERT INTO items (name, category, min_phase, available, notes, content_id) VALUES (?,?,?,?,?,?)', [name, category, minPhase, available ? 1 : 0, notes, cid]);
}
function upsertEntry(db: Db, cid: string, trackId: number, name: string, desc: string, minPhase: number, itemIds: number[], data: any): number {
  const ex = db.get<any>('SELECT id, user_authored, data FROM library_entries WHERE content_id=?', [cid]);
  if (ex) {
    if (!ex.user_authored) {
      const keep = j(ex.data, {}); // keep user-set overrides (burn, minutes override)
      const merged = { ...data, ...(keep.minutesOverride != null ? { minutes: keep.minutesOverride, minutesOverride: keep.minutesOverride } : {}), ...(keep.burnKcalUser != null ? { burnKcal: keep.burnKcalUser, burnKcalUser: keep.burnKcalUser } : {}) };
      db.run('UPDATE library_entries SET track_id=?, name=?, description=?, min_phase=?, required_item_ids=?, data=? WHERE id=?', [trackId, name, desc, minPhase, JSON.stringify(itemIds), JSON.stringify(merged), ex.id]);
    }
    return ex.id;
  }
  return db.run('INSERT INTO library_entries (track_id, name, description, min_phase, required_item_ids, data, content_id) VALUES (?,?,?,?,?,?,?)', [trackId, name, desc, minPhase, JSON.stringify(itemIds), JSON.stringify(data), cid]);
}

export function seedContent(db: Db, today: string): void {
  const b = getContent();
  const T = trackIds(db);
  if (!T.lifestyle) return;
  db.tx(() => {
    // Phases: content levels map 1:1 to track phases.
    if (!db.get("SELECT 1 FROM flags WHERE key='content.phases.v1'")) {
      for (const [kind, id] of Object.entries(T)) {
        const t = db.get<any>('SELECT max_phase, thresholds FROM tracks WHERE id=?', [id]);
        const max = Math.max(t.max_phase, TRACK_MAX_PHASE[kind] ?? t.max_phase);
        const old = j(t.thresholds, []);
        const untouched = JSON.stringify(old) === JSON.stringify([7, 14, 21]);
        const th = untouched ? contentThresholds(max) : [...old, ...contentThresholds(max).slice(old.length)];
        db.run('UPDATE tracks SET max_phase=?, thresholds=? WHERE id=?', [max, JSON.stringify(th), id]);
      }
      db.run("INSERT INTO flags (key, set_on) VALUES ('content.phases.v1', ?)", [today]);
    }
    // Items
    const itemId: Record<string, number> = {};
    for (const it of b.items) itemId[it.id] = upsertItem(db, it.id, it.name, it.category, it.min_phase, [it.optional ? 'optional' : '', it.notes ?? ''].filter(Boolean).join(' · '), /in-app/i.test(it.name));
    // Tasks
    const trackFor = (track: string) => T[track] ?? T.lifestyle;
    // Swap groups (swap-alternatives.md): a task swaps within its group (data.swapGroup); `category` stays the programme
    // so progression and library views are unchanged. Remove-only tasks carry their reason (data.noSwap).
    const groupOf = new Map<string, string>(tableRows(b.tables['swap.task_groups']).map((r: any) => [r.task, r.swap_group]));
    for (const g of b.swapGroups) for (const m of g.members) if (!groupOf.has(m)) groupOf.set(m, g.id);
    const noSwap = new Map<string, string>(tableRows(b.tables['swap.no_swap']).map((r: any) => [r.task, r.reason]));
    for (const t of b.tasks) {
      const hip = (t.exercises ?? []).some((e) => HIP_RE.test(e.name));
      upsertEntry(db, t.id, trackFor(t.track), t.title, t.why, t.level, t.items.map((i) => itemId[i]).filter(Boolean), {
        source: 'content', contentId: t.id, programme: t.programme, category: t.programme, levelName: t.levelName, swapGroup: groupOf.get(t.id) ?? null, noSwap: noSwap.get(t.id) ?? null,
        frequency: t.frequency, slot: t.frequency.slot ?? 'any', minutes: t.minutes, applies_to: t.applies_to, requires: t.requires ?? [], replaces: t.replaces ?? null,
        itemsContent: t.items, itemsAny: (t.items_any ?? []).map((i) => itemId[i]).filter(Boolean),
        how_to: t.how_to, why: t.why, mistakes: t.mistakes, safety: t.safety ?? null, sources: t.sources, exercises: t.exercises ?? null,
        rule: t.frequency.type === 'rule', hip,
        ...(t.track === 'fitness' ? { burnKcal: defaultBurn(/walk|cardio/.test(t.id) ? 'circuit' : 'flow', t.minutes) } : {}),
      });
    }
    // Swap-only alternates: library entries in their group, never scheduled (frequency swap_only), offered only by Change.
    for (const g of b.swapGroups) for (const a of g.alternates) {
      upsertEntry(db, a.id, trackFor(g.track), a.title, a.why ?? '', a.level ?? 1, [], {
        source: 'content', contentId: a.id, programme: a.programme ?? g.programme, category: a.programme ?? g.programme, levelName: '', swapGroup: a.swap_group ?? g.id, swapOnly: true, noSwap: null,
        frequency: { type: 'swap_only' }, slot: 'any', minutes: a.minutes ?? 0, applies_to: { all: ['all'] }, requires: [], replaces: null, itemsContent: [], itemsAny: [],
        how_to: a.how_to ?? [], why: a.why ?? '', mistakes: a.mistakes ?? [], safety: a.safety ?? null, sources: [], exercises: null, rule: false, hip: false,
      });
    }
    // Meals (meals.library)
    for (const m of tableRows(b.tables['meals.library'])) {
      upsertEntry(db, m.id, T.nutrition, m.name, m.ingredients.map((i: any) => `${i.grams} g ${i.food}`).join(', '), m.min_phase, [], {
        source: 'content', contentId: m.id, programme: 'nutrition', slot: m.slot, kcal: m.kcal, protein: m.protein_g, carbs: m.carb_g, fat: m.fat_g,
        estimate: true, diet_tags: m.diet_tags, allergens: Array.isArray(m.allergens) ? m.allergens : null, ingredients: m.ingredients, how_to: m.steps ?? [], prep_minutes: m.prep_minutes, sources: [],
      });
    }
    // Pairing exercises (non-explicit, simple) in the Fitness library.
    // Keys renamed by the generic vocabulary: an older pairing entry whose key is no longer known moves to the key the
    // vocabulary gives its old key's words (logs keep the same entry id); a duplicate is retired. Stored user-library
    // entries get their pairing keys recomputed from their own Fitness Pairing text.
    const known = new Set(PAIR_EXERCISES.map((e) => e.key));
    for (const r of db.all<any>("SELECT id, content_id, data FROM library_entries WHERE content_id LIKE 'pair.%'")) {
      const d = JSON.parse(r.data || '{}'); if (d.source !== 'pairing' || known.has(d.pairKey)) continue;
      const nk = pairingKeyFor(String(d.pairKey ?? '').replace(/_/g, ' '));
      if (nk && !db.get('SELECT 1 FROM library_entries WHERE content_id=?', [`pair.${nk}`])) db.run('UPDATE library_entries SET content_id=?, data=? WHERE id=?', [`pair.${nk}`, JSON.stringify({ ...d, pairKey: nk }), r.id]);
      else db.run('UPDATE library_entries SET active=0 WHERE id=?', [r.id]);
    }
    for (const r of db.all<any>("SELECT id, data FROM library_entries WHERE data LIKE '%\"source\":\"user-library\"%'")) {
      const d = JSON.parse(r.data || '{}'); if (d.source !== 'user-library') continue;
      const keys = pairingKeys(String(d.fitnessPairing ?? '')).keys;
      if (JSON.stringify(keys) !== JSON.stringify(d.pairKeys ?? [])) db.run('UPDATE library_entries SET data=? WHERE id=?', [JSON.stringify({ ...d, pairKeys: keys }), r.id]);
    }
    for (const e of PAIR_EXERCISES) {
      upsertEntry(db, `pair.${e.key}`, T.fitness, e.name, 'Warm-up / pairing exercise.', 1, [], {
        source: 'pairing', pairKey: e.key, category: 'warm-up', minutes: e.minutes, reps: e.dose, hip: e.hip, how_to: e.howTo, limits: e.limits ?? [],
        burnKcal: defaultBurn('mobility', e.minutes),
      });
    }
    // One-time cleanup of pass-1/2 starter seeds that the imported content replaces (logs are kept).
    if (!db.get("SELECT 1 FROM flags WHERE key='content.legacy.cleanup'")) {
      db.run(`UPDATE library_entries SET active=0 WHERE content_id IS NULL AND user_authored=0 AND track_id IN (?,?,?)`, [T.lifestyle, T.fitness, T.sexual]);
      const used = new Set<number>();
      for (const r of db.all<any>('SELECT required_item_ids FROM library_entries WHERE active=1')) for (const id of j(r.required_item_ids, [])) used.add(id);
      for (const r of db.all<any>('SELECT id FROM items WHERE content_id IS NULL AND custom=0')) if (!used.has(r.id)) db.run('DELETE FROM items WHERE id=?', [r.id]);
      db.run("INSERT INTO flags (key, set_on) VALUES ('content.legacy.cleanup', ?)", [today]);
    }
  });
}

/** Imports the user's own library text verbatim. Entries missing from a re-import are deactivated, not deleted. */
export function importUserLibrary(db: Db, text: string, today: string) {
  const lib = parseUserLibrary(text);
  const T = trackIds(db);
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const unmappedGear: string[] = []; const unmappedPairing: string[] = [];
  db.tx(() => {
    const eqId: Record<string, number> = {};
    for (const name of lib.equipment) eqId[name] = upsertItem(db, `ul.${slug(name)}`, name, 'sexual gear', 1, 'from your library file', false);
    const seen: string[] = [];
    for (const e of lib.entries) {
      const gear = mapGear(e.gear, lib.equipment);
      for (const g of gear) if (!g.equipment && !g.optional) unmappedGear.push(`${e.name}: ${g.token}`);
      const pk = pairingKeys(e.fitnessPairing);
      unmappedPairing.push(...pk.unmapped.map((u) => `${e.name}: ${u}`));
      const required = gear.filter((g) => g.equipment && !g.optional).map((g) => eqId[g.equipment!]);
      const cid = `ul:${slug(e.name)}`; seen.push(cid);
      upsertEntry(db, cid, T.sexual, e.name, e.description, e.progression, required, {
        source: 'user-library', category: e.category, gear: e.gear, gearRefs: gear.map((g) => ({ ...g, itemId: g.equipment ? eqId[g.equipment] : null })),
        intensity: e.intensity, duration: e.duration, minutes: e.minutes ?? 10, bodyAreas: e.bodyAreas, progression: e.progression,
        fitnessPairing: e.fitnessPairing, pairKeys: pk.keys, description: e.description, safetyNotes: needsSafetyNotes(e), hipGate: isHipGated(e), hipGateExplicit: e.hipGate ?? null,
      });
      db.run('UPDATE library_entries SET active=1 WHERE content_id=? AND user_authored=0', [cid]);
    }
    for (const r of db.all<any>("SELECT id, content_id FROM library_entries WHERE content_id LIKE 'ul:%'")) if (!seen.includes(r.content_id)) db.run('UPDATE library_entries SET active=0 WHERE id=?', [r.id]);
    db.run("INSERT INTO flags (key, set_on) VALUES ('userlib.imported', ?) ON CONFLICT(key) DO UPDATE SET set_on=excluded.set_on", [today]);
  });
  return { entries: lib.entries.length, equipment: lib.equipment.length, warnings: lib.warnings, unmappedGear, unmappedPairing };
}
