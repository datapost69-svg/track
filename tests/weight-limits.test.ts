// Logged weights 20–400 kg (after lb/st conversion); weight goals above 0 and at most 300 kg in any unit, with or without a height.
import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';

const D = '2026-03-02';
const weights = (svc: any) => svc.listMeasurements().filter((m: any) => m.kind === 'Weight').length;

describe('weight measurement range', () => {
  it('refuses 0 kg, 900 kg and conversions outside 20–400 kg; accepts the edges', async () => {
    const { svc } = await makeService(D, '');
    for (const [value, unit] of [[0, 'kg'], [900, 'kg'], [19.9, 'kg'], [400.1, 'kg'], [19.96, 'kg'], [400.04, 'kg'], [900, 'lb'], [64, 'st'], ['2 st', '']] as const)
      expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value, unit })).toThrow(/between 20 and 400 kg/);
    expect(weights(svc)).toBe(0);
    svc.addMeasurement({ date: D, kind: 'Weight', value: 20, unit: 'kg' });
    svc.addMeasurement({ date: D, kind: 'Weight', value: 400, unit: 'kg' });
    svc.addMeasurement({ date: D, kind: 'Weight', value: '11 st 6 lb', unit: '' });
    expect(weights(svc)).toBe(3);
  });
  it('the conversion is named in the message', async () => {
    const { svc } = await makeService(D, '');
    expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value: 900, unit: 'lb' })).toThrow(/900 lb is 408\.23 kg/);
  });
  it('a boundary lb weight just under 20 kg (44.092 lb) is accepted as 20 kg, with a 0.005 kg tolerance so the message is not “44.092 lb is 20 kg” while refusing it', async () => {
    const { svc } = await makeService(D, '');
    expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value: 44.092, unit: 'lb' })).not.toThrow();
    expect(svc.listMeasurements().filter((m: any) => m.kind === 'Weight')[0].value).toBe(20);
    expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value: 19.96, unit: 'kg' })).toThrow(/between 20 and 400 kg/);
  });

  it('a refusal just under 20 kg shows the converted weight to 2 decimals, not a rounded 20 kg', async () => {
    const { svc } = await makeService(D, '');
    expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value: 44.08, unit: 'lb' })).toThrow(/44\.08 lb is 19\.99 kg/);
    expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value: '3 st 2.08 lb', unit: '' })).toThrow(/3 st 2\.08 lb is 19\.99 kg/);
  });
  it('other measurements are not range-limited', async () => {
    const { svc } = await makeService(D, '');
    svc.addMeasurement({ date: D, kind: 'Waist', value: 0.5, unit: 'cm' });
    expect(svc.listMeasurements().length).toBe(1);
  });
});

describe('weight goal range', () => {
  const cases: [number, string, RegExp][] = [[0, 'kg', /more than 0/], [301, 'kg', /300 kg or less/], [664, 'lb', /300 kg or less.*664 lb is 301\.2 kg/], [48, 'st', /300 kg or less.*48 st is 304\.8 kg/]];
  it('custom weight goals refuse 0 kg, 301 kg, 664 lb and 48 st, with and without a height', async () => {
    for (const height of [175, null]) {
      const { svc } = await makeService(D, '');
      if (height) svc.saveProfile({ heightCm: height });
      for (const [target, unit, re] of cases) expect(() => svc.addGoal({ title: 'Weight', progressType: 'number', unit, target, direction: 'down' })).toThrow(re);
      if (height) expect(() => svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'kg', target: 70, milestones: [{ label: 'm', value: 301 }] } as any)).toThrow(/300 kg or less/);
    }
  });
  it('the profile goal weight refuses 0 and above 300 kg before the BMI check', async () => {
    for (const height of [175, null]) {
      const { svc } = await makeService(D, '');
      if (height) svc.saveProfile({ heightCm: height });
      expect(() => svc.saveProfile({ goalWeight: 0 })).toThrow(/more than 0 kg/);
      expect(() => svc.saveProfile({ goalWeight: 301 })).toThrow(/300 kg or less/);
      expect(() => svc.saveProfile({ goalWeight: -5 })).toThrow(/more than 0 kg/);
    }
    const { svc } = await makeService(D, ''); svc.saveProfile({ heightCm: 175 });
    expect(svc.saveProfile({ goalWeight: 300 }).goalWeight).toBe(300);
    expect(svc.saveProfile({ goalWeight: 70 }).goalWeight).toBe(70);
  });
  it('a 300 kg goal (and 661 lb) is accepted', async () => {
    const { svc } = await makeService(D, ''); svc.saveProfile({ heightCm: 175 });
    expect(svc.addGoal({ title: 'Weight', progressType: 'number', unit: 'kg', target: 300, direction: 'up' })).toBeGreaterThan(0);
    expect(svc.addGoal({ title: 'Weight 2', progressType: 'number', unit: 'lb', target: 661, direction: 'up' })).toBeGreaterThan(0);
  });
});

describe('saveProfile and setup body weight (20–400 kg)', () => {
  const SETUP = { 'q.tracks_on': ['fitness'], 'q.time_per_day': 90, 'q.eating_disorder': false } as any;
  it('saveProfile refuses 0, 900, 19.96 and 400.04 kg and accepts the edges', async () => {
    const { svc } = await makeService(D, '');
    for (const w of [0, 900, 19.96, 400.04]) expect(() => svc.saveProfile({ weightKg: w }), String(w)).toThrow(/between 20 and 400 kg/);
    expect(svc.getProfile().weightKg).toBeNull();
    expect(svc.saveProfile({ weightKg: 20 }).weightKg).toBe(20);
    expect(svc.saveProfile({ weightKg: 400 }).weightKg).toBe(400);
    expect(svc.saveProfile({ weightKg: 70.04 }).weightKg).toBe(70);
  });

  it('saveProfile validates weight only when the patch includes weightKg, so an old out-of-range stored weight does not block other edits', async () => {
    const { svc } = await makeService(D, '');
    svc.setSetting('profile', { ...svc.getProfile(), weightKg: 900 });
    expect(svc.getProfile().weightKg).toBe(900);
    expect(() => svc.saveProfile({ age: 28 })).not.toThrow();
    expect(svc.getProfile().weightKg).toBe(900);
    expect(svc.getProfile().age).toBe(28);
    expect(() => svc.saveProfile({ weightKg: 900 })).toThrow(/between 20 and 400 kg/);
    expect(svc.saveProfile({ weightKg: 70 }).weightKg).toBe(70);
  });
  it('applySetup returns a readable error for 900, 0, 19.96 and 400.04 instead of throwing', async () => {
    const { svc } = await makeService(D, '');
    for (const w of [900, 0, 19.96, 400.04]) {
      let r: any;
      expect(() => { r = svc.applySetup(SETUP, { body: { weightKg: w } }); }).not.toThrow();
      expect(r.ok, String(w)).toBe(false);
      expect(r.errors.join(' ')).toMatch(/between 20 and 400 kg/);
    }
    expect(svc.getProfile().weightKg).toBeNull();
    const ok = svc.applySetup(SETUP, { body: { weightKg: 70 } });
    expect(ok.ok).toBe(true);
    expect(svc.getProfile().weightKg).toBe(70);
  });
});
