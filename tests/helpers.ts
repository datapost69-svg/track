import initSqlJs from 'sql.js';
import { Db } from '../src/core/db';
import { PhaseService } from '../src/core/service';
import type { LibraryEntry, Track } from '../src/core/types';

/** Non-explicit fixture in the user-library format (the real file is private and gitignored). */
export const SAMPLE_LIBRARY = [
  ['Breath Holds', 'Control', 'None', 1, '5-8 min', 'Deep core', 1, 'Bird-dog, wrist circles', 'Hold and release slowly.'],
  ['Relax Drill', 'Control', 'None', 1, '5 min', 'Deep core', 1, 'Kegel practice, hip loosening', 'Gentle release.'],
  ['Pillow Practice', 'Positions', 'Lube, folded towel or wedge optional', 3, '10 min', 'Hips', 2, 'Glute bridge, hip flexor stretch', 'Practice with support.'],
  ['Supported Low Lunge Hold', 'Positions', 'Lube, support cushion optional', 5, '8-12 min', 'Hips', 1, 'Pigeon pose, frog pose, forward folds', 'Only when hips allow.'],
].map(([n, c, g, i, d, b, p, f, desc]) => `Entry: ${n}\nCategory: ${c}\nGear: ${g}\nIntensity: ${i}\nDuration: ${d}\nBody Areas: ${b}\nProgression: ${p}\nFitness Pairing: ${f}\nDescription: ${desc}`).join('\n') + '\nEquipment Checklist Items\nLube, water-based\nFoam wedge cushion\n';
export async function makeService(start = '2026-01-01', userLibrary = SAMPLE_LIBRARY) {
  const SQL = await initSqlJs();
  const clock = { date: start };
  const [y, m, d] = start.split('-').map(Number);
  let now = new Date(y, m - 1, d, 12);
  const svc = new PhaseService(new Db(new SQL.Database()), () => now).init(userLibrary);
  return { svc, setDate: (s: string) => { const [a, b, c] = s.split('-').map(Number); now = new Date(a, b - 1, c, 12); clock.date = s; } };
}
export function track(p: Partial<Track> = {}): Track {
  return { id: 1, key: 't', name: 'T', kind: 'custom', phase: 1, maxPhase: 4, thresholds: [3, 5, 7], confirmAdvance: false, hold: false, sessionSize: 1, phaseStartedOn: '2026-01-01', archived: false, sortOrder: 0, ...p };
}
let nextId = 1;
export function entry(p: Partial<LibraryEntry> = {}): LibraryEntry {
  return { id: nextId++, trackId: 1, name: 'e', description: '', minPhase: 1, maxPhase: null, requiredItemIds: [], data: {}, userAuthored: false, active: true, ...p };
}
