// Each look's makeup level decides which makeup steps and products appear; editable via overrides; Custom unset.
import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';

const D = '2026-11-23';
const base = { 'q.time_per_day': 0, 'q.tracks_on': ['lifestyle'], 'q.skin_type': 'oily', 'q.eating_disorder': false };
async function withLook(look: string) {
  const { svc: s0 } = await makeService(D, ''); const svc: any = s0;
  const fill = svc.presetSetupFill(look, 'oily');
  svc.applySetup({ ...base, ...(fill?.answers ?? { 'q.lifestyle_areas': ['makeup'] }), ...(fill ? {} : {}) }, { itemIds: svc.listItems().map((i: any) => i.id), hairPreset: fill?.hairPreset, goalTemplates: fill?.goalTemplates ?? [], aestheticPreset: look });
  if (!svc.getProgramme().programmes.includes('makeup')) svc.applySetup({ ...(svc.getSetting('questionnaire', {})), 'q.lifestyle_areas': [...(svc.getSetting('questionnaire', {})['q.lifestyle_areas'] ?? []), 'makeup'] }, { ...svc.getSetting('setupExtra', {}), itemIds: svc.listItems().map((i: any) => i.id) });
  svc.setLookToday(D, true);
  const life = svc.listTracks().find((t: any) => t.kind === 'lifestyle');
  const steps = () => svc.getDay(D).tracks.find((t: any) => t.track.id === life.id).plan.entries.filter((e: any) => e.programme === 'makeup').map((e: any) => e.data.contentId as string);
  const cats = () => svc.recommendations('makeup').rows.map((r: any) => r.category);
  return { svc, steps, cats };
}
const lv = (ids: string[]) => [...new Set(ids.map((x) => Number(x.match(/\.l(\d)\./)![1])))].sort();

describe('makeup level from the look', () => {
  it('Classic femboy (level 3): steps up to full looks plus removal and hygiene, at lifestyle phase 1', async () => {
    const { svc, steps, cats } = await withLook('aes.classic_femboy');
    expect(svc.makeupLevel()).toMatchObject({ level: 3, source: 'look' });
    expect(lv(steps())).toEqual([1, 2, 3, 4]);
    expect(cats()).toContain('eyeliner');
  });
  it('Twink (level 1): light steps and light products only (plus removal)', async () => {
    const { svc, steps, cats } = await withLook('aes.twink');
    expect(svc.makeupLevel().level).toBe(1);
    expect(lv(steps())).toEqual([1, 4]);
    expect(cats()).not.toContain('mascara'); expect(cats()).not.toContain('eyeliner'); expect(cats()).toContain('skin_tint');
  });
  it('editable as an override, counted on the Makeup chip; the look value removes it', async () => {
    const { svc, steps } = await withLook('aes.soft_femboy');
    expect(svc.makeupLevel().level).toBe(2);
    svc.setMakeupLevel(1);
    expect(svc.makeupLevel()).toMatchObject({ level: 1, source: 'override' });
    expect(lv(steps())).toEqual([1, 4]);
    expect(svc.aesthetic().chips.find((c: any) => c.section === 'makeup').label).toBe('Soft femboy · 1 change');
    svc.resetAestheticSection('makeup');
    expect(svc.makeupLevel().level).toBe(2);
    expect(() => svc.setMakeupLevel(7)).toThrow();
  });
  it('Custom stays unset (phase rules apply) until you choose a level', async () => {
    const { svc, steps } = await withLook('aes.custom');
    expect(svc.makeupLevel()).toMatchObject({ level: null, source: 'unset' });
    expect(lv(steps())).toEqual([1]);
    svc.setMakeupLevel(2);
    expect(svc.makeupLevel()).toMatchObject({ level: 2, source: 'custom' });
    expect(lv(steps())).toEqual([1, 2, 4]);
    expect(svc.aesthetic().overrides).toEqual([]);
  });
});
