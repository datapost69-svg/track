// Logged weights 20–400 kg (after lb/st conversion); weight goals above 0 and at most 300 kg in any unit, with or without a height.
import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';

const D = '2026-03-02';
const weights = (svc: any) => svc.listMeasurements().filter((m: any) => m.kind === 'Weight').length;

describe('weight measurement range', () => {
  it('refuses 0 kg, 900 kg and conversions outside 20–400 kg; accepts the edges', async () => {
    const { svc } = await makeService(D, '');
    for (const [value, unit] of [[0, 'kg'], [900, 'kg'], [19.9, 'kg'], [400.1, 'kg'], [900, 'lb'], [64, 'st'], ['2 st', '']] as const)
      expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value, unit })).toThrow(/between 20 and 400 kg/);
    expect(weights(svc)).toBe(0);
    svc.addMeasurement({ date: D, kind: 'Weight', value: 20, unit: 'kg' });
    svc.addMeasurement({ date: D, kind: 'Weight', value: 400, unit: 'kg' });
    svc.addMeasurement({ date: D, kind: 'Weight', value: '11 st 6 lb', unit: '' });
    expect(weights(svc)).toBe(3);
  });
  it('the conversion is named in the message', async () => {
    const { svc } = await makeService(D, '');
    expect(() => svc.addMeasurement({ date: D, kind: 'Weight', value: 900, unit: 'lb' })).toThrow(/900 lb is 408\.2 kg/);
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
