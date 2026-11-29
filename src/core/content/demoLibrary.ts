/** Neutral demo library in the user-library format, used for screenshot runs so committed images never show the private library. */
export const DEMO_LIBRARY: string = [
  ['Breath Holds', 'Control', 'None', 1, '5-8 min', 'Deep core', 1, 'Bird-dog, wrist circles', 'Hold and release slowly.'],
  ['Relax Drill', 'Control', 'None', 1, '5 min', 'Deep core', 1, 'Kegel practice, hip loosening', 'Gentle release.'],
  ['Pillow Practice', 'Positions', 'Lube, folded towel or wedge optional', 3, '10 min', 'Hips', 2, 'Glute bridge, hip flexor stretch', 'Practice with support.'],
  ['Supported Low Lunge Hold', 'Positions', 'Lube, support cushion optional', 5, '8-12 min', 'Hips', 1, 'Pigeon pose, frog pose, forward folds', 'Only when hips allow.'],
].map(([n, c, g, i, d, b, p, f, desc]) => `Entry: ${n}\nCategory: ${c}\nGear: ${g}\nIntensity: ${i}\nDuration: ${d}\nBody Areas: ${b}\nProgression: ${p}\nFitness Pairing: ${f}\nDescription: ${desc}`).join('\n') + '\nEquipment Checklist Items\nLube, water-based\nFoam wedge cushion\n';
