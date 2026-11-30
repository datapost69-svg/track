// Pass 5: aesthetic presets (spec aesthetic-presets.md, content aesthetic-presets.md).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { getContent } from '../src/core/content';
import { aestheticBundles, aestheticBundle, migratePresetId, presetFill, planSwitch, withOverride, effectiveBundle, sectionChips, appHairPreset, lookHairSuggest, formatChangeValue, CUSTOM } from '../src/core/aesthetic';
import { makeService } from './helpers';

const b = getContent();
const D = '2026-11-23';
const base = { 'q.time_per_day': 120, 'q.tracks_on': ['fitness', 'sexual', 'lifestyle'], 'q.skin_type': 'oily', 'q.eating_disorder': false };

describe('aesthetic presets: content and model', () => {
  it('has exactly the five looks, Custom last, and no Dancer', () => {
    expect(aestheticBundles(b).map((x) => x.id)).toEqual(['aes.classic_femboy', 'aes.soft_femboy', 'aes.twink', 'aes.androgynous_bisexual', CUSTOM]);
  });
  it('migrates old ids with preset_id_changes; Dancer and unknown ids become Custom', () => {
    expect(migratePresetId(b, 'aes.slim_twink')).toBe('aes.twink');
    expect(migratePresetId(b, 'aes.lean_androgynous')).toBe('aes.androgynous_bisexual');
    expect(migratePresetId(b, 'aes.soft_femboy')).toBe('aes.classic_femboy');
    expect(migratePresetId(b, 'aes.dancer')).toBe(CUSTOM);
    expect(migratePresetId(b, 'aes.nonsense')).toBe(CUSTOM);
    expect(migratePresetId(b, 'aes.twink')).toBe('aes.twink');
  });
  it('every preset fills every area; Custom fills nothing', () => {
    for (const x of aestheticBundles(b).filter((x) => x.id !== CUSTOM)) {
      const f = presetFill(x, 'oily')!;
      expect(f.answers['q.lifestyle_areas'].length, x.id).toBeGreaterThan(3);
      expect(f.answers['q.style_direction']?.[0], x.id).toBeTruthy();
      expect(f.answers['q.decor_style'], x.id).toBeTruthy();
      expect(f.hairPreset, x.id).toBeTruthy();
      expect(f.bodyHairPreset, x.id).toMatch(/^bhm\./);
      expect(f.goalTemplates.length, x.id).toBeGreaterThan(0);
      expect(Object.keys(f.products).length, x.id).toBeGreaterThan(0);
      for (const k of Object.keys(f.answers)) expect(k).not.toMatch(/cal_floor|cal_target|eating_disorder|pelvic|voice_issues|skin_conditions|time_per_day/);
    }
    expect(presetFill(aestheticBundle(b, CUSTOM), 'oily')).toBeNull();
  });
  it('content hair ids map to the app hair goals', () => {
    for (const x of aestheticBundles(b).filter((x) => x.id !== CUSTOM)) expect(appHairPreset(x.hair.default), x.hair.default).toBeTruthy();
  });
  it('each look (except Custom) has a default and two alternate hairstyles that map to app hair goals', () => {
    for (const x of aestheticBundles(b).filter((x) => x.id !== CUSTOM)) {
      const h = lookHairSuggest(x)!;
      expect(h.default, x.id).toBeTruthy();
      expect(h.alternates, x.id).toHaveLength(2);
      expect(h.alternates, x.id).not.toContain(h.default);
    }
    expect(lookHairSuggest(aestheticBundle(b, CUSTOM))).toBeNull();
  });
  it('overrides: one per field, newest wins, the preset value removes it; switch keep vs fresh', () => {
    const cf = aestheticBundle(b, 'aes.classic_femboy')!; const tw = aestheticBundle(b, 'aes.twink')!;
    let o = withOverride(cf, [], 'style', 'direction', 'androgynous', '2026-11-20T10:00:00');
    o = withOverride(cf, o, 'style', 'direction', 'twink', '2026-11-20T11:00:00');
    expect(o).toHaveLength(1); expect(effectiveBundle(cf, o).style.direction).toBe('twink');
    expect(withOverride(cf, o, 'style', 'direction', 'classic_femboy', '2026-11-20T12:00:00')).toHaveLength(0);
    const keep = planSwitch(cf, tw, o, 'keep'); const fresh = planSwitch(cf, tw, o, 'fresh');
    expect(keep.kept).toHaveLength(1); expect(fresh.kept).toHaveLength(0);
    expect(keep.summary).toMatch(/^Changes \d+ settings?, keeps 1 of yours$/); expect(fresh.changes).toBeGreaterThan(0);
    expect(sectionChips(cf, o).find((c) => c.section === 'style')!.label).toBe('Classic femboy · 1 change');
    expect(sectionChips(cf, o).find((c) => c.section === 'hair')!.label).toBe('Classic femboy');
    expect(sectionChips(aestheticBundle(b, CUSTOM), []).every((c) => c.label === 'Custom')).toBe(true);
  });
});

describe('aesthetic presets: service', () => {
  it('setup with a preset stores it; edits become overrides and show on the chip', async () => {
    const { svc } = await makeService(D, '');
    const fill = svc.presetSetupFill('aes.soft_femboy', 'oily')!;
    const r = svc.applySetup({ ...base, ...fill.answers, 'q.decor_style': 'japandi' }, { itemIds: [], hairPreset: fill.hairPreset, goalTemplates: fill.goalTemplates, aestheticPreset: 'aes.soft_femboy' });
    expect(r.ok).toBe(true);
    const a = svc.aesthetic();
    expect(a.presetId).toBe('aes.soft_femboy');
    expect(a.overrides.map((o: any) => `${o.area}.${o.field}`)).toEqual(['decor.style.key']);
    expect(a.chips.find((c: any) => c.section === 'style')!.label).toBe('Soft femboy · 1 change');
    expect(a.changes[0]).toMatchObject({ label: 'Room style', from: 'cosy_cottage', to: 'japandi' });
    expect(svc.getProgramme().hairPreset).toBe('soft_bob');
    expect(svc.getProgramme().programmes).toEqual(expect.arrayContaining(['skincare', 'haircare', 'style', 'makeup']));
  });
  it('reset to preset clears that section only and re-applies it; undo restores', async () => {
    const { svc } = await makeService(D, '');
    const fill = svc.presetSetupFill('aes.twink', 'oily')!;
    svc.applySetup({ ...base, ...fill.answers, 'q.decor_style': 'japandi', 'q.style_direction': ['androgynous'] }, { itemIds: [], hairPreset: 'soft_bob', goalTemplates: fill.goalTemplates, aestheticPreset: 'aes.twink' });
    expect(svc.aesthetic().overrides).toHaveLength(3);
    const r = svc.resetAestheticSection('hair');
    expect(r.overrides.map((o: any) => o.area).sort()).toEqual(['decor', 'style']);
    expect(svc.getProgramme().hairPreset).toBe('fluffy_fringe');
    svc.restoreAestheticOverrides(r.undo);
    expect(svc.aesthetic().overrides).toHaveLength(3);
    expect(svc.getProgramme().hairPreset).toBe('soft_bob');
  });
  it('switching look: preview first; Keep keeps overrides, Start fresh clears them; never silent', async () => {
    const { svc } = await makeService(D, '');
    const fill = svc.presetSetupFill('aes.classic_femboy', 'oily')!;
    svc.applySetup({ ...base, ...fill.answers, 'q.decor_style': 'japandi' }, { itemIds: [], hairPreset: fill.hairPreset, goalTemplates: fill.goalTemplates, aestheticPreset: 'aes.classic_femboy' });
    const p = svc.previewAestheticSwitch('aes.twink', 'keep');
    expect(p.title).toBe('Switch to Twink?'); expect(p.summary).toMatch(/keeps 1 of yours/);
    expect(svc.aesthetic().presetId).toBe('aes.classic_femboy'); // preview changes nothing
    svc.setAesthetic('aes.twink', 'keep');
    expect(svc.aesthetic().overrides).toHaveLength(1);
    expect((svc.getSetting('questionnaire', {}) as any)['q.decor_style']).toBe('japandi');
    expect((svc.getSetting('questionnaire', {}) as any)['q.style_direction']).toEqual(['twink']);
    svc.setAesthetic('aes.androgynous_bisexual', 'fresh');
    expect(svc.aesthetic().overrides).toHaveLength(0);
    expect((svc.getSetting('questionnaire', {}) as any)['q.decor_style']).toBe('japandi'); // the androgynous look's own room style
    expect(svc.getProgramme().hairPreset).toBe('wolf');
  });
  it('Custom fills nothing and records no overrides; old stored ids migrate once', async () => {
    const { svc } = await makeService(D, '');
    expect(svc.presetSetupFill(CUSTOM)).toBeNull();
    svc.applySetup({ ...base, 'q.lifestyle_areas': ['skincare'] }, { itemIds: [], aestheticPreset: CUSTOM });
    expect(svc.aesthetic().overrides).toEqual([]); expect(svc.aesthetic().chips.every((c: any) => c.label === 'Custom')).toBe(true);
    svc.setSetting('aesthetic', { presetId: 'aes.dancer', overrides: [] });
    (svc as any).db.run("DELETE FROM flags WHERE key='aesthetic.ids.v2'");
    (svc as any).migrateAestheticIds();
    expect(svc.aesthetic().presetId).toBe(CUSTOM);
    svc.setSetting('aesthetic', { presetId: 'aes.soft_femboy', overrides: [], idsVersion: 2 });
    (svc as any).migrateAestheticIds();
    expect(svc.aesthetic().presetId).toBe('aes.soft_femboy'); // the new soft femboy is not migrated again
  });
  it('makeup is a lifestyle area option', async () => {
    const { svc } = await makeService(D, '');
    expect(svc.setupQuestions().questions.find((q: any) => q.id === 'q.lifestyle_areas')!.options).toContain('makeup');
  });

  it('aesthetic and setup fill expose each look\'s two alternate hairstyles', async () => {
    const { svc } = await makeService(D, '');
    const a = svc.aesthetic();
    for (const p of a.presets.filter((x: any) => !x.custom)) {
      expect(p.hairDefault, p.id).toBeTruthy();
      expect(p.hairAlternates, p.id).toHaveLength(2);
    }
    const fill = svc.presetSetupFill('aes.classic_femboy', 'oily')!;
    expect(fill.hairPreset).toBeTruthy();
    expect(fill.hairAlternates).toHaveLength(2);
    expect(fill.hairAlternates).not.toContain(fill.hairPreset);
    svc.applySetup({ ...base, ...fill.answers }, { itemIds: [], hairPreset: fill.hairPreset, goalTemplates: fill.goalTemplates, aestheticPreset: 'aes.classic_femboy' });
    expect(svc.aesthetic().hairSuggest).toMatchObject({ look: 'Classic femboy', default: fill.hairPreset, alternates: fill.hairAlternates });
  });

  it('adding another style in setup is recorded as an override and a later keep-switch keeps it', async () => {
    const { svc } = await makeService(D, '');
    const fill = svc.presetSetupFill('aes.classic_femboy', 'oily')!;
    const dirs = [...(fill.answers['q.style_direction'] ?? []), 'twink'];
    svc.applySetup({ ...base, ...fill.answers, 'q.style_direction': dirs }, { itemIds: [], hairPreset: fill.hairPreset, goalTemplates: fill.goalTemplates, aestheticPreset: 'aes.classic_femboy' });
    const a = svc.aesthetic();
    expect(a.overrides.some((o: any) => o.area === 'style' && o.field === 'direction')).toBe(true);
    expect(a.chips.find((c: any) => c.section === 'style')!.label).toMatch(/Classic femboy · \d+ change/);
    const style = a.overrides.find((o: any) => o.area === 'style' && o.field === 'direction');
    expect(style!.value).toEqual([...dirs].sort());
    svc.setAesthetic('aes.twink', 'keep');
    expect((svc.getSetting('questionnaire', {}) as any)['q.style_direction'].sort()).toEqual([...dirs].sort());
    expect(svc.aesthetic().overrides.some((o: any) => o.area === 'style' && o.field === 'direction')).toBe(true);
  });
  it('Show changes for a body-hair area is a readable label and values, not [object Object]', async () => {
    const { svc } = await makeService(D, '');
    const fill = svc.presetSetupFill('aes.twink', 'oily')!;
    svc.applySetup({ ...base, ...fill.answers }, { itemIds: [], hairPreset: fill.hairPreset, goalTemplates: fill.goalTemplates, aestheticPreset: 'aes.twink' });
    svc.stepBodyHairInterval('armpits', 'more');
    const ch = svc.aesthetic().changes.filter((c: any) => c.area === 'body_hair');
    expect(ch.length).toBeGreaterThan(0);
    for (const c of ch) {
      expect(c.label).not.toMatch(/areas\./);
      expect(String(c.label)).not.toBe('[object Object]');
      expect(formatChangeValue(c.from)).not.toBe('[object Object]');
      expect(formatChangeValue(c.to)).not.toBe('[object Object]');
      expect(formatChangeValue(c.to)).toMatch(/every \d+ days?/);
    }
  });
});

describe('Look chips stay mounted', () => {
  it('LookCard uses a stable section key and passes refresh so a Reset toast is not unmounted', () => {
    const src = fs.readFileSync('src/renderer/views/Aesthetic.tsx', 'utf8');
    expect(src).not.toMatch(/key=\{\`\$\{c\.section\}-\$\{k\}\`\}/);
    expect(src).toMatch(/key=\{c\.section\}/);
    expect(src).toMatch(/refresh=\{k\}/);
    expect(src).toMatch(/useEffect\(\(\) => \{ load\(\); \}, \[refresh\]\)/);
  });
});
