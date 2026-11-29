// Fitness pairing: generic exercise vocabulary (keyword stems, any order), renamed keys migrate, stored keys recompute.
import { describe, it, expect } from 'vitest';
import initSqlJs from 'sql.js';
import { Db } from '../src/core/db';
import { PhaseService } from '../src/core/service';
import { pairingKeys, pairingKeyFor, PAIR_EXERCISES } from '../src/core/pairing';
import { SAMPLE_LIBRARY } from './helpers';

describe('pairing vocabulary', () => {
  const cases: [string, string][] = [
    ['bridge on a step', 'glute_bridge'], ['single-leg bridge', 'glute_bridge'], ['Plank', 'core_endurance'], ['side plank holds', 'core_endurance'],
    ['transverse abdominis drill', 'core_activation'], ['bracing drill', 'core_activation'], ['dead-bug reach', 'dead_bug'], ['bird dog', 'bird_dog'],
    ['Kegels', 'pelvic_floor'], ['box breath count', 'belly_breath'], ['slow breaths', 'belly_breath'], ['Pelvic rocks', 'pelvic_tilt'],
    ['Low lunge', 'hip_flexor'], ['psoas release', 'hip_flexor'], ['Pigeon', 'pigeon'], ['frog', 'frog'], ['pancake stretch', 'wide_fold'],
    ['90-90 switches', 'hip_er'], ['Butterfly', 'hip_openers'], ['hip CARs', 'hip_circles'], ['Garland pose', 'deep_squat'], ['Air squats', 'light_squats'],
    ['side-lying leg raises', 'side_leg_lifts'], ['Hamstring stretch', 'forward_fold'], ['Clamshells', 'glute_activation'], ['brisk walk', 'walking'],
    ['wall stand', 'posture'], ['Hip loosening', 'hip_mobility'], ['general stretching', 'light_mobility'], ['Neck rolls', 'neck_mobility'],
    ['jaw release', 'jaw_relax'], ['Shoulder rolls', 'shoulder_relax'], ['wrist warm-up', 'forearm'],
  ];
  it.each(cases)('%s → %s', (item, key) => { expect(pairingKeyFor(item)).toBe(key); });
  it('every rule points at a real exercise; unmatched items are reported, not guessed', () => {
    for (const [, k] of cases) expect(PAIR_EXERCISES.some((e) => e.key === k)).toBe(true);
    expect(pairingKeys('Juggling, glute bridge, ,')).toEqual({ keys: ['glute_bridge'], unmapped: ['Juggling'] });
    expect(pairingKeys('bridge, Bridges')).toEqual({ keys: ['glute_bridge'], unmapped: [] });
  });
  it('word order and punctuation do not matter; stems match word starts only', () => {
    expect(pairingKeyFor('bug (dead)')).toBe('dead_bug');
    expect(pairingKeyFor('floor-pelvic work')).toBe('pelvic_floor');
    expect(pairingKeyFor('unbridged')).toBeNull();
  });
});

describe('pairing key migration', () => {
  const now = () => new Date(2026, 10, 23, 12);
  it('an unknown older pairing key moves to the vocabulary key (same entry id); stored library keys are recomputed', async () => {
    const SQL = await initSqlJs();
    const a = new PhaseService(new Db(new SQL.Database()), now).init(SAMPLE_LIBRARY) as any;
    const belly = a.db.get("SELECT id FROM library_entries WHERE content_id='pair.belly_breath'").id;
    a.db.run("UPDATE library_entries SET content_id='pair.slow_breaths', data=json_set(data, '$.pairKey', 'slow_breaths') WHERE id=?", [belly]);
    const ul = a.db.get("SELECT id FROM library_entries WHERE content_id LIKE 'ul:%' ORDER BY id LIMIT 1").id;
    a.db.run("UPDATE library_entries SET data=json_set(data, '$.pairKeys', json('[\"gone_key\"]')) WHERE id=?", [ul]);
    const b = new PhaseService(new Db(new SQL.Database(a.db.raw.export())), now).init(SAMPLE_LIBRARY) as any;
    const row = b.db.get("SELECT id, data FROM library_entries WHERE content_id='pair.belly_breath'");
    expect(row.id).toBe(belly); expect(JSON.parse(row.data).pairKey).toBe('belly_breath');
    expect(b.db.get("SELECT 1 AS x FROM library_entries WHERE content_id='pair.slow_breaths'")).toBeFalsy();
    const d = JSON.parse(b.db.get('SELECT data FROM library_entries WHERE id=?', [ul]).data);
    expect(d.pairKeys).toEqual(pairingKeys(d.fitnessPairing).keys);
    expect(d.pairKeys).not.toContain('gone_key');
  });
});
