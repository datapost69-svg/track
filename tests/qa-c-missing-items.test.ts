// QA C: with nothing ticked in "What you have", Today says what's missing instead of "No session planned".
import { describe, it, expect } from 'vitest';
import { makeService, SAMPLE_LIBRARY } from './helpers';
import { addDays } from '../src/core/dates';

const D = '2026-11-23';
// Synthetic fixture: only the SAMPLE_LIBRARY entries that need gear.
const GEAR_ONLY = SAMPLE_LIBRARY.split('\nEntry: ').filter((b, i) => i > 0 && /Gear: Lube/.test(b)).map((b) => 'Entry: ' + b.split('\nEquipment Checklist')[0]).join('\n') + '\nEquipment Checklist Items\nLube, water-based\nFoam wedge cushion\n';
const SETUP = { 'q.tracks_on': ['fitness', 'sexual'], 'q.time_per_day': 90, 'q.eating_disorder': false };

describe('QA C: missing equipment is named', () => {
  it('fitness: no items ticked names the missing item on the days a session would be', async () => {
    const { svc } = await makeService(D, GEAR_ONLY);
    svc.applySetup(SETUP as any, { itemIds: [] });
    const fit = svc.listTracks().find((t: any) => t.kind === 'fitness')!;
    const msgs = Array.from({ length: 7 }, (_, k) => svc.getPlan(fit.id, addDays(D, k)).message);
    const needs = msgs.filter((m) => m && /^No session today: it needs .+\. Tick what you have in Items/.test(m));
    expect(needs.length).toBeGreaterThan(0);
    expect(msgs.some((m) => m === 'No session planned today.')).toBe(false);
    expect(needs.join(' ')).toMatch(/shoes/i);
  });
  it('fitness: ticking everything plans sessions again and the message goes', async () => {
    const { svc } = await makeService(D, GEAR_ONLY);
    const all = svc.listItems().map((i: any) => i.id);
    svc.applySetup(SETUP as any, { itemIds: all });
    const fit = svc.listTracks().find((t: any) => t.kind === 'fitness')!;
    const msgs = Array.from({ length: 7 }, (_, k) => svc.getPlan(fit.id, addDays(D, k)).message ?? '');
    expect(msgs.filter((m) => m.startsWith('No session today: it needs'))).toEqual([]);
  });
  it('sexual: library entries that all need gear name the gear', async () => {
    const { svc } = await makeService(D, GEAR_ONLY);
    svc.applySetup(SETUP as any, { itemIds: [] });
    const sex = svc.listTracks().find((t: any) => t.kind === 'sexual')!;
    const p = svc.getPlan(sex.id, D);
    expect(p.message ?? '').toMatch(/^No session today: your library entries need .*Lube/i);
    expect(p.meta.missingItems).toBeTruthy();
  });

  it('sexual: no library and only default items names what the built-in tasks need', async () => {
    const { svc } = await makeService(D, '');
    svc.applySetup({ ...SETUP, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare'], 'q.skin_type': 'dry', 'q.skin_concerns': ['none'], 'q.skin_conditions': false, 'q.fitness_level': 'mostly_inactive', 'q.fitness_limits': ['none'], 'q.diet': 'omnivore', 'q.cal_floor': 1500, targetMethod: 'manual', 'q.cal_target': 1700, 'q.pelvic_symptoms': false, 'q.gear_materials': ['none'] } as any, { itemIds: svc.listItems().filter((i: any) => i.available).map((i: any) => i.id) });
    const sex = svc.listTracks().find((t: any) => t.kind === 'sexual')!;
    const p = svc.getPlan(sex.id, D);
    expect(p.entryIds).toEqual([]);
    expect(p.message ?? '').toMatch(/^No session today: it needs .+\. Tick what you have in Items to plan them\.$/);
    expect(p.meta.missingItems).toBeTruthy();
    expect(p.message).not.toBe('Nothing planned today.');
  });
  it('sexual: ticking every item plans the built-in tasks and the missing-item message goes', async () => {
    const { svc } = await makeService(D, '');
    svc.applySetup({ ...SETUP, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare'], 'q.skin_type': 'dry', 'q.skin_concerns': ['none'], 'q.skin_conditions': false, 'q.fitness_level': 'mostly_inactive', 'q.fitness_limits': ['none'], 'q.diet': 'omnivore', 'q.cal_floor': 1500, targetMethod: 'manual', 'q.cal_target': 1700, 'q.pelvic_symptoms': false, 'q.gear_materials': ['none'] } as any, { itemIds: svc.listItems().map((i: any) => i.id) });
    const sex = svc.listTracks().find((t: any) => t.kind === 'sexual')!;
    const p = svc.getPlan(sex.id, D);
    expect(p.entryIds.length).toBeGreaterThan(0);
    expect(p.message ?? '').not.toMatch(/needs/);
    expect(p.meta.missingItems).toBeFalsy();
  });
});
