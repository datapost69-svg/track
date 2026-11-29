import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';
import { toMin } from '../src/core/scheduler';

const base = { 'q.time_per_day': 0, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare', 'haircare', 'voice', 'style'], 'q.cal_floor': 1500, 'q.cal_target': 1900, 'q.skin_type': 'normal', 'q.hair_type': 'wavy', 'q.scalp': 'normal', 'q.length_goal': 'shoulder', 'q.style_direction': ['femboy'] };
const kinds = (svc: any) => Object.fromEntries(svc.listTracks(true).map((t: any) => [t.kind, t]));
const contentIds = (svc: any, trackId: number, date: string) => { const p = svc.getPlan(trackId, date); const es = svc.listEntries(trackId); return p.entryIds.map((id: number) => es.find((e: any) => e.id === id)!); };
const ownAll = (svc: any) => svc.listItems().map((i: any) => i.id);

describe('content import via service', () => {
  it('imports items, tasks and meals idempotently; content levels map to phases', async () => {
    const { svc } = await makeService('2026-03-02');
    const n = svc.db.get<any>("SELECT COUNT(*) AS n FROM library_entries WHERE json_extract(data,'$.source')='content'").n;
    expect(n).toBe(139 + 38 + 39); // tasks + meals + swap-only alternates
    expect(svc.db.get<any>("SELECT COUNT(*) AS n FROM items WHERE content_id LIKE '%.%' AND content_id NOT LIKE 'extra.%' AND content_id NOT LIKE 'ul.%'").n).toBe(85);
    svc.init(); // re-run: no duplicates
    expect(svc.db.get<any>("SELECT COUNT(*) AS n FROM library_entries WHERE json_extract(data,'$.source')='content'").n).toBe(139 + 38 + 39); // tasks + meals + swap-only alternates
    const T = kinds(svc);
    expect(T.lifestyle.maxPhase).toBe(5); expect(T.sexual.maxPhase).toBe(7); expect(T.lifestyle.thresholds).toEqual([14, 28, 42, 56]);
  });
});

describe('setup questionnaire via service', () => {
  it('rejects a missing floor, then applies answers to programmes, locks, nutrition and tracks', async () => {
    const { svc } = await makeService('2026-03-02');
    expect(svc.applySetup({ ...base, 'q.cal_floor': '' }).ok).toBe(false);
    const r = svc.applySetup({ ...base, 'q.tracks_on': ['nutrition', 'sexual', 'lifestyle'], 'q.pelvic_symptoms': true, 'q.eating_disorder': true }, { name: 'Alex', itemIds: ownAll(svc) });
    expect(r.ok).toBe(true);
    const T = kinds(svc);
    expect(T.fitness.archived).toBe(true);
    expect(svc.getNutritionSettings()).toMatchObject({ calorieFloor: 1500, calorieTarget: 1900, reductionStep: 0 });
    const life = contentIds(svc, T.lifestyle.id, '2026-03-02');
    expect(new Set(life.map((e: any) => e.data.programme))).toEqual(new Set(['skincare', 'haircare', 'voice', 'style'].filter((p) => life.some((e: any) => e.data.programme === p))));
    expect(life.every((e: any) => ['skincare', 'haircare', 'voice', 'style', 'posture-gait'].includes(e.data.programme) || e.data.source === 'hair-preset')).toBe(true);
    expect(life.some((e: any) => e.data.contentId === 'skin.l1.spf')).toBe(true);
    const sex = contentIds(svc, T.sexual.id, '2026-03-02').map((e: any) => e.data.contentId);
    expect(sex).not.toContain('sw.l1.pf_long');
    expect(svc.getDay('2026-03-02').lines).toContain('See a GP or pelvic health physiotherapist first.');
  });
  it('time budget overflows lower-priority tasks to tomorrow', async () => {
    const { svc } = await makeService('2026-03-02');
    svc.applySetup({ ...base, 'q.time_per_day': 20, 'q.lifestyle_areas': ['skincare', 'haircare', 'voice', 'style', 'posture-gait', 'decor'] }, { itemIds: ownAll(svc) });
    const T = kinds(svc);
    const p = svc.getPlan(T.lifestyle.id, '2026-03-02');
    expect(p.message).toMatch(/moved to tomorrow/);
    const over = p.meta.overflow as string[]; expect(over.length).toBeGreaterThan(0);
    const next = contentIds(svc, T.lifestyle.id, '2026-03-03');
    expect(svc.getPlan(T.lifestyle.id, '2026-03-03').meta.reasons).toBeTruthy();
    expect(next.length).toBeGreaterThan(0);
  });
  it('every planned item has an openable how-to', async () => {
    const { svc } = await makeService('2026-03-02');
    svc.applySetup(base, { itemIds: ownAll(svc) });
    const day = svc.getDay('2026-03-02');
    for (const t of day.tracks) for (const e of t.plan.entries as any[]) expect(e.howTo.steps.length > 0 || !!e.howTo.description, e.name).toBe(true);
    const spf = day.tracks.flatMap((t: any) => t.plan.entries).find((e: any) => e.data.contentId === 'skin.l1.spf');
    expect(spf.howTo.why).toBeTruthy(); expect(spf.howTo.mistakes.length).toBeGreaterThan(0); expect(spf.howTo.sources[0].title).toMatch(/AAD/);
  });
});

describe('user library, gear and fitness pairing', () => {
  it('gear gates entries; optional gear does not', async () => {
    const { svc } = await makeService('2026-03-02');
    const T = kinds(svc);
    const pillow = svc.listEntries(T.sexual.id).find((e: any) => e.name === 'Pillow Practice')!;
    expect(pillow.eligibleReason).toBe('phase');
    const lube = svc.listItems().find((i: any) => i.name === 'Lube, water-based')!;
    const wedge = svc.listItems().find((i: any) => i.name === 'Foam wedge cushion')!;
    expect(pillow.requiredItemIds).toEqual([lube.id]);
    expect(pillow.requiredItemIds).not.toContain(wedge.id);
  });
  it('paired fitness warm-up is added on session days and scheduled before the session', async () => {
    const { svc } = await makeService('2026-03-02');
    svc.applySetup(base, { itemIds: ownAll(svc) });
    const T = kinds(svc);
    const day = svc.getDay('2026-03-02');
    const sexPlan = day.tracks.find((t: any) => t.track.kind === 'sexual')!.plan;
    const session = sexPlan.entries.find((e: any) => e.data.source === 'user-library');
    expect(session).toBeTruthy();
    const fit = day.tracks.find((t: any) => t.track.kind === 'fitness')!.plan;
    const pair = fit.entries.filter((e: any) => e.data.source === 'pairing');
    expect(pair.length).toBeGreaterThan(0);
    expect(pair.map((e: any) => e.data.pairKey).sort()).toEqual([...session.data.pairKeys].sort());
    const units = day.timeline.units;
    const warm = units.find((u: any) => u.key === `f:${T.fitness.id}:warmup`)!; const sess = units.find((u: any) => u.key === `s:${T.sexual.id}:session`)!;
    expect(warm.start + warm.durationMin).toBeLessThanOrEqual(sess.start);
    // swapping the session re-syncs the warm-up
    const r = svc.regenerate(T.sexual.id, '2026-03-02');
    const s2 = svc.listEntries(T.sexual.id).find((e: any) => r.entryIds.includes(e.id) && e.data.source === 'user-library');
    const f2 = contentIds(svc, T.fitness.id, '2026-03-02').filter((e: any) => e.data.source === 'pairing').map((e: any) => e.data.pairKey).sort();
    expect(f2).toEqual([...(s2?.data.pairKeys ?? [])].sort());
  });
  it('a hip-gated entry needs N logged hip-mobility sessions (setting)', async () => {
    const { svc, setDate } = await makeService('2026-03-02');
    svc.applySetup(base, { itemIds: ownAll(svc) });
    const T = kinds(svc);
    const deep = svc.listEntries(T.sexual.id).find((e: any) => e.name === 'Supported Low Lunge Hold')!;
    for (const o of svc.listEntries(T.sexual.id)) if (o.data.source === 'user-library' && o.id !== deep.id) svc.saveEntry({ ...o, active: false });
    svc.updateProgressionSettings({ hipMobilitySessions: 1 });
    expect(svc.getPlan(T.sexual.id, '2026-03-02').entryIds).not.toContain(deep.id);
    const hipEx = svc.listEntries(T.fitness.id).find((e: any) => e.data.pairKey === 'pigeon')!;
    svc.db.run('UPDATE day_plans SET entry_ids=?, checked=? WHERE track_id=? AND date=?', [JSON.stringify([hipEx.id]), JSON.stringify([hipEx.id]), T.fitness.id, '2026-03-02']);
    svc.getPlan(T.fitness.id, '2026-03-02');
    svc.db.run('UPDATE day_plans SET entry_ids=?, checked=? WHERE track_id=? AND date=?', [JSON.stringify([hipEx.id]), JSON.stringify([hipEx.id]), T.fitness.id, '2026-03-02']);
    expect(svc.hipMobilitySessions('2026-03-02')).toBe(1);
    setDate('2026-03-03');
    expect(svc.getPlan(T.sexual.id, '2026-03-03').entryIds).toContain(deep.id);
    const h = svc.howToFor(deep, '2026-03-03');
    expect(h.description).toBe('Only when hips allow.'); expect(h.notes.join()).toMatch(/hip-mobility/);
  });
  it('safety notes on Anal/Prostate/toy entries; library text kept verbatim', async () => {
    const txt = 'Entry: Sample Card\nCategory: Prostate\nGear: Lube\nIntensity: 2\nDuration: 8-12 min\nBody Areas: Deep core\nProgression: 1\nFitness Pairing: Pelvic tilt\nDescription: Placeholder text,  kept   as written.\nEquipment Checklist Items\nLube, water-based\n';
    const { svc } = await makeService('2026-03-02', txt);
    const T = kinds(svc);
    const e = svc.listEntries(T.sexual.id).find((x: any) => x.name === 'Sample Card')!;
    expect(e.description).toBe('Placeholder text,  kept   as written.');
    const h = svc.howToFor(e, '2026-03-02');
    expect(h.safetyNotes.map((n: any) => n.text).join(' ')).toMatch(/flared base.*|stop at any pain/i);
    expect(h.safetyNotes.length).toBe(4);
  });
});

describe('hair preset, goals, wardrobe, photos', () => {
  it('hair preset feeds the plan and creates the hair goal', async () => {
    const { svc } = await makeService('2026-03-02');
    svc.applySetup({ ...base, 'q.hair_length_cm': 9 }, { itemIds: ownAll(svc), hairPreset: 'wolf' });
    expect(svc.getProgramme().answers.length_goal).toBe('shoulder');
    const T = kinds(svc);
    const life = contentIds(svc, T.lifestyle.id, '2026-03-02');
    expect(life.some((e: any) => e.name === 'Style: Shaggy wolf cut / shag mullet')).toBe(true);
    expect(life.some((e: any) => e.data.contentId === 'hair.l3.trim')).toBe(false);
    const g = svc.goalsOverview().find((x: any) => x.templateId === 'hair:wolf')!;
    expect(g.hair!.stage).toBe('Short shag start'); expect(g.next!.label).toBe('Fringe to the eyes');
    svc.addGoalValue(g.id, '2026-03-02', 11);
    expect(svc.goalsOverview().find((x: any) => x.id === g.id)!.next!.label).toBe('Mullet phase');
    svc.setHairPreset('soft_bob');
    expect(svc.goalsOverview().filter((x: any) => (x.templateId ?? '').startsWith('hair:')).map((x: any) => x.templateId)).toEqual(['hair:soft_bob']);
  });
  it('goal templates pull their tasks into the daily plan', async () => {
    const { svc } = await makeService('2026-03-02');
    svc.applySetup(base, { itemIds: ownAll(svc) }); // posture-gait not enabled
    const T = kinds(svc);
    expect(contentIds(svc, T.lifestyle.id, '2026-03-02').some((e: any) => e.data.programme === 'posture-gait')).toBe(false);
    svc.addGoal({ templateId: 'goal.posture_walk' });
    const life = contentIds(svc, T.lifestyle.id, '2026-03-02');
    expect(life.some((e: any) => e.data.contentId === 'pg.l1.wall_stand')).toBe(true);
    expect(svc.getPlan(T.lifestyle.id, '2026-03-02').meta.reasons[life.find((e: any) => e.data.contentId === 'pg.l1.wall_stand').id]).toMatch(/goal/);
    const custom = svc.addGoal({ title: 'Splits', progressType: 'number', unit: 'cm', target: 0, direction: 'down', milestones: [{ label: 'Within 20 cm', value: null }] });
    expect(svc.goalsOverview().find((g: any) => g.id === custom)!.total).toBe(2);
  });
  it('wardrobe: deterministic saved outfit from available pieces, looks, next buys', async () => {
    const { svc } = await makeService('2026-01-15');
    svc.applySetup({ ...base, 'q.style_direction': ['androgynous'] }, { itemIds: ownAll(svc) });
    for (const [n, t] of [['Cream knit', 'knitwear'], ['Grey straight trousers', 'bottoms_trousers'], ['Long camel coat', 'outerwear'], ['Old jeans', 'bottoms_trousers']]) svc.savePiece({ name: n, type: t });
    const a = svc.outfitFor('2026-01-15'); const b = svc.outfitFor('2026-01-15');
    expect(a).toEqual(b); expect(a!.formulaId).toBe('f3');
    const look = svc.saveLook('Winter base', a!.pieces.map((p: any) => p.piece.id));
    expect(svc.wearLook(look, '2026-01-16')!.lookId).toBe(look);
    const ov = svc.wardrobeOverview('2026-01-15');
    expect(ov.nextBuys[0].priority).toBe(1); expect(ov.looks.length).toBe(1);
  });
  it('photo comparisons group by area and goal, then vs now', async () => {
    const { svc } = await makeService('2026-03-02');
    const g = svc.addGoal({ templateId: 'goal.waist_appearance' });
    svc.addPhoto({ date: '2026-01-01', filePath: 'a.png', area: 'waist', goalId: g });
    svc.addPhoto({ date: '2026-02-01', filePath: 'b.png', area: 'waist', goalId: g });
    svc.addPhoto({ date: '2026-03-01', filePath: 'c.png', area: 'waist' });
    const c = svc.photoComparisons();
    const area = c.find((x: any) => x.key === 'area:waist')!; const goal = c.find((x: any) => x.key === `goal:${g}`)!;
    expect([area.then.filePath, area.now.filePath]).toEqual(['a.png', 'c.png']);
    expect([goal.then.filePath, goal.now.filePath]).toEqual(['a.png', 'b.png']);
  });
  it('ticking a nutrition habit task (no kcal) adds nothing to the food log', async () => {
    const { svc } = await makeService('2026-01-05');
    svc.applySetup(base, {});
    const nut = svc.listTracks().find((t: any) => t.kind === 'nutrition')!;
    const plan = svc.getDay('2026-01-05').tracks.find((t: any) => t.track.id === nut.id)!.plan;
    const habit = plan.entries.find((e: any) => e.data.kcal == null);
    expect(habit).toBeTruthy();
    const before = svc.getDay('2026-01-05').nutrition.eaten;
    svc.toggleCheck(nut.id, '2026-01-05', habit.id);
    expect(svc.getDay('2026-01-05').nutrition.eaten).toBe(before);
  });
});
