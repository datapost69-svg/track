import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { parseUserLibrary, mapGear, needsSafetyNotes, durationMinutes } from '../src/core/userLibrary';
import { pairingKeys, applyLimits, PAIR_EXERCISES, isHipGated } from '../src/core/pairing';

const SAMPLE = `Entry: Breath Holds
Category: Control
Gear: None
Intensity: 1
Duration: 5-8 min
Body Areas: Deep core
Progression: 1
Fitness Pairing: Bird-dog, wrist circles
Description: Line one as written.
Entry: Pillow Practice
Category: Positions
Gear: Lube, folded towel or wedge optional
Intensity: 3
Duration: 10 min
Body Areas: Hips
Progression: 4
Fitness Pairing: Hip flexor stretch, mystery move
Description: Kept verbatim, punctuation & all.
Equipment Checklist Items
Lube, water-based
Foam wedge cushion
`;

describe('user sexual library parser', () => {
  it('parses fields verbatim and deterministically', () => {
    const a = parseUserLibrary(SAMPLE); const b = parseUserLibrary(SAMPLE);
    expect(a).toEqual(b);
    expect(a.entries.length).toBe(2);
    expect(a.entries[1]).toMatchObject({ name: 'Pillow Practice', category: 'Positions', gear: 'Lube, folded towel or wedge optional', intensity: 3, progression: 4, description: 'Kept verbatim, punctuation & all.', minutes: 10 });
    expect(a.equipment).toEqual(['Lube, water-based', 'Foam wedge cushion']);
    expect(a.warnings).toEqual([]);
  });
  it('maps gear to equipment; optional gear does not gate', () => {
    const eq = ['Lube, water-based', 'Disposable gloves (box)', 'Small silicone plug', 'Medium silicone plug', 'Angled prostate massager, silicone', 'Foam wedge cushion'];
    expect(mapGear('None', eq)).toEqual([]);
    expect(mapGear('Lube, folded towel or wedge optional', eq)).toEqual([
      { equipment: 'Lube, water-based', token: 'Lube', optional: false },
      { equipment: 'Foam wedge cushion', token: 'folded towel or wedge optional', optional: true }]);
    expect(mapGear('Angled prostate toy (small), lube', eq).map((g) => g.equipment)).toEqual(['Angled prostate massager, silicone', 'Lube, water-based']);
    expect(mapGear('Lube, vinyl gloves optional', eq)[1]).toEqual({ equipment: 'Disposable gloves (box)', token: 'vinyl gloves optional', optional: true });
  });
  it('duration upper bound and safety-note rule', () => {
    expect(durationMinutes('15-25 min')).toBe(25); expect(durationMinutes('5 min')).toBe(5); expect(durationMinutes('')).toBeNull();
    expect(needsSafetyNotes({ category: 'Anal', gear: 'Lube', description: '' })).toBe(true);
    expect(needsSafetyNotes({ category: 'Control', gear: 'None', description: 'x' })).toBe(false);
    expect(needsSafetyNotes({ category: 'Positions', gear: 'Lube', description: 'partner or toy' })).toBe(true);
  });
  it('fitness pairing maps tokens, reports unmapped, applies limits', () => {
    expect(pairingKeys('Hip flexor stretch, mystery move')).toEqual({ keys: ['hip_flexor'], unmapped: ['mystery move'] });
    expect(pairingKeys('Bird-dog, core, forearm stretch').keys).toEqual(['bird_dog', 'core_activation', 'forearm']);
    expect(applyLimits(['pigeon', 'hip_openers', 'deep_squat'], ['knee'])).toEqual(['hip_openers', 'glute_bridge']);
    for (const k of ['pigeon', 'frog', 'deep_squat']) expect(PAIR_EXERCISES.find((e) => e.key === k)!.hip).toBe(true);
  });

  it('hip gate comes from fields: hips at intensity 5, or an explicit Hip Gate line', () => {
    expect(isHipGated({ bodyAreas: 'Hips, glutes', intensity: 5 })).toBe(true);
    expect(isHipGated({ bodyAreas: 'Hips', intensity: 4 })).toBe(false);
    expect(isHipGated({ bodyAreas: 'Shoulders', intensity: 5 })).toBe(false);
    expect(isHipGated({ bodyAreas: 'Hips', intensity: 5, hipGate: false })).toBe(false);
    expect(isHipGated({ bodyAreas: 'Back', intensity: 1, hipGate: true })).toBe(true);
    const lib = parseUserLibrary('Entry: Made-up Stretch\nCategory: Control\nGear: None\nIntensity: 2\nDuration: 5 min\nBody Areas: Back\nProgression: 1\nHip Gate: yes\nFitness Pairing: Hip flexor stretch\nDescription: Invented.\n');
    expect(lib.warnings).toEqual([]); expect(lib.entries[0].hipGate).toBe(true); expect(isHipGated(lib.entries[0])).toBe(true);
  });

  const real = 'user-content/sexual-library.txt';
  // Uses only counts and values read from the private file at runtime; failure messages name entries by index only.
  it.skipIf(!fs.existsSync(real))('imports the user file: 20 entries, 6 equipment items, all gear and pairings mapped, hip gate from fields', () => {
    const text = fs.readFileSync(real, 'utf8');
    const lib = parseUserLibrary(text);
    expect(lib.entries.length).toBe(20); expect(lib.equipment.length).toBe(6); expect(lib.warnings.length).toBe(0);
    expect(lib.entries.every((e) => e.category.trim().length > 0)).toBe(true);
    expect(new Set(lib.entries.map((e) => e.category)).size).toBe(6);
    // verbatim: every description and name appears unchanged in the source text
    lib.entries.forEach((e, i) => { expect(text.includes(`Description: ${e.description}`), `entry #${i + 1} description`).toBe(true); expect(text.includes(`Entry: ${e.name}`), `entry #${i + 1} name`).toBe(true); });
    lib.entries.forEach((e, i) => {
      for (const g of mapGear(e.gear, lib.equipment)) if (!g.optional) expect(g.equipment != null, `entry #${i + 1} gear`).toBe(true);
      expect(pairingKeys(e.fitnessPairing).unmapped.length, `entry #${i + 1} pairing`).toBe(0);
    });
    // Exactly one entry is hip-gated by its fields, and it is the top progression level.
    const gated = lib.entries.filter((e) => isHipGated(e));
    expect(gated.length).toBe(1);
    expect(gated[0].progression).toBe(Math.max(...lib.entries.map((e) => e.progression)));
  });
});
