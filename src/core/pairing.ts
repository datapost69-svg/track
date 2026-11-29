/**
 * Fitness pairing: maps the free-text "Fitness Pairing" of a sexual-library entry to fitness
 * library exercises (non-explicit, simple). A generic exercise vocabulary of keyword stems, matched per comma item
 * in a fixed order (nothing here is taken from any user's library).
 */
export interface PairExercise { key: string; name: string; minutes: number; dose: string; hip: boolean; howTo: string[]; limits?: string[] }
export const PAIR_EXERCISES: PairExercise[] = [
  { key: 'core_activation', name: 'Core brace with slow breaths', minutes: 3, dose: '5 x 10 s braces', hip: false, howTo: ['Lie on your back, knees bent.', 'Breathe out and gently draw the lower belly in; hold 10 s with slow, easy breaths.', 'Relax fully between reps.'] },
  { key: 'core_endurance', name: 'Forearm plank (short holds)', minutes: 3, dose: '3 x 20 s', hip: false, howTo: ['Forearms under shoulders, body in a line.', 'Hold with steady breaths; stop before form breaks.'], limits: ['shoulder', 'wrist'] },
  { key: 'dead_bug', name: 'Dead bug', minutes: 3, dose: '2 x 8 per side', hip: false, howTo: ['On your back, arms up, knees over hips.', 'Lower opposite arm and leg slowly, keep your back flat to the floor.', 'Return and switch.'] },
  { key: 'bird_dog', name: 'Bird-dog', minutes: 3, dose: '2 x 8 per side', hip: false, howTo: ['On hands and knees.', 'Reach one arm and the opposite leg long; pause 2 s.', 'Return slowly and switch.'], limits: ['lower_back', 'wrist'] },
  { key: 'belly_breath', name: 'Belly breath practice', minutes: 3, dose: '2 min', hip: false, howTo: ['Lie or sit comfortably, one hand on the belly.', 'Breathe in through the nose so the belly rises; breathe out slowly.'] },
  { key: 'light_mobility', name: 'Light full-body mobility', minutes: 5, dose: '5 min', hip: false, howTo: ['Neck, shoulder, hip and ankle circles, 5 each way.', 'Slow cat-cow x 8.'] },
  { key: 'glute_bridge', name: 'Glute bridge', minutes: 3, dose: '2 x 12', hip: false, howTo: ['On your back, feet flat hip-width.', 'Press through heels to lift hips; squeeze glutes 2 s at the top.', 'Lower slowly.'] },
  { key: 'pelvic_floor', name: 'Pelvic lift and release with breath', minutes: 3, dose: '2 x 8 gentle', hip: false, howTo: ['Breathe in and let the muscles of the pelvic base relax.', 'Breathe out with a gentle lift; release fully.', 'Keep it light; no breath-holding.'] },
  { key: 'neck_mobility', name: 'Gentle neck movement', minutes: 2, dose: '5 each direction', hip: false, howTo: ['Slow nods, side tilts and turns within comfort.', 'No forcing at end range.'] },
  { key: 'jaw_relax', name: 'Jaw relaxation drill', minutes: 2, dose: '1-2 min', hip: false, howTo: ['Tongue resting on the roof of the mouth, teeth apart.', 'Gently massage the jaw muscles in small circles.', 'Slow open-close x 10 within comfort.'] },
  { key: 'shoulder_relax', name: 'Shoulder rolls and relaxation', minutes: 2, dose: '10 back, 10 forward', hip: false, howTo: ['Roll shoulders slowly up, back and down.', 'Let the arms hang heavy for 3 breaths.'] },
  { key: 'forearm', name: 'Forearm and wrist mobility', minutes: 2, dose: '30 s each move', hip: false, howTo: ['Wrist circles both ways.', 'Gentle flexor and extensor stretches.'] },
  { key: 'hip_openers', name: 'Hip opener sequence', minutes: 4, dose: '3 rounds', hip: true, howTo: ['Butterfly sit, 30 s.', 'Figure-4 stretch on your back, 30 s per side.', 'Breathe slowly; mild tension only.'] },
  { key: 'pigeon', name: 'Pigeon-style hip hold (or figure-4 on the back)', minutes: 3, dose: '45 s per side', hip: true, howTo: ['Front shin across, back leg long; or lie on your back with a figure-4.', 'Breathe into the hip; mild tension.'], limits: ['knee'] },
  { key: 'hip_flexor', name: 'Hip flexor stretch', minutes: 3, dose: '45 s per side x 2', hip: true, howTo: ['Half-kneel on a cushion.', 'Tuck the pelvis slightly and shift forward until the front of the hip stretches.'] },
  { key: 'pelvic_tilt', name: 'Pelvic rocking on your back', minutes: 2, dose: '2 x 10', hip: true, howTo: ['On your back, knees bent.', 'Gently flatten then arch the low spine in a small range.'] },
  { key: 'frog', name: 'Frog-style rocking, knees wide', minutes: 3, dose: '2 x 30 s', hip: true, howTo: ['On forearms and knees, knees wide.', 'Rock hips back slowly until the inner thighs stretch.'], limits: ['knee'] },
  { key: 'wide_fold', name: 'Seated wide-leg fold', minutes: 3, dose: '2 x 30 s', hip: true, howTo: ['Sit with legs wide.', 'Hinge forward from the hips with a long spine; mild tension.'] },
  { key: 'hip_er', name: 'Seated 90/90 hip switches', minutes: 3, dose: '5 switches + 30 s per side', hip: true, howTo: ['Sit with both knees bent at 90 degrees to one side.', 'Switch sides slowly; hold the last position.'], limits: ['knee'] },
  { key: 'walking', name: 'Easy walk', minutes: 10, dose: '10 min', hip: false, howTo: ['Comfortable pace, relaxed shoulders.'] },
  { key: 'glute_activation', name: 'Side-lying clamshells', minutes: 3, dose: '2 x 12 per side', hip: true, howTo: ['Side-lying, knees bent.', 'Open the top knee keeping feet together; lower slowly.'] },
  { key: 'posture', name: 'Posture drill (wall stand)', minutes: 2, dose: '2 x 60 s', hip: false, howTo: ['Heels, hips, shoulders and head lightly against a wall.', 'Breathe and hold, then step away keeping the alignment.'] },
  { key: 'hip_circles', name: 'Standing hip rotations', minutes: 2, dose: '10 each way', hip: true, howTo: ['Standing, hands on hips.', 'Draw slow, wide circles with the hips.'] },
  { key: 'hip_mobility', name: 'Hip movement flow', minutes: 5, dose: '3 rounds', hip: true, howTo: ['Cat-cow x 5, then slow hip rotations on hands and knees x 5 each way.', 'Low lunge rock x 5 per side.'] },
  { key: 'deep_squat', name: 'Supported squat hold', minutes: 3, dose: '3 x 20 s', hip: true, howTo: ['Hold a doorframe or chair.', 'Sit down into a deep squat, heels down if possible; breathe.'], limits: ['knee'] },
  { key: 'light_squats', name: 'Bodyweight squats (light)', minutes: 3, dose: '2 x 10', hip: false, howTo: ['Feet shoulder-width, sit back to a comfortable depth.', 'Stand tall; slow tempo.'], limits: ['knee'] },
  { key: 'side_leg_lifts', name: 'Side-lying straight-leg raise', minutes: 3, dose: '2 x 12 per side', hip: true, howTo: ['Lie on your side, bottom knee bent.', 'Lift the straight top leg slowly; lower with control.'] },
  { key: 'forward_fold', name: 'Deep forward fold (supported)', minutes: 3, dose: '2 x 30 s', hip: true, howTo: ['Stand or sit, soft knees.', 'Hinge from the hips and let the head hang; breathe.'], limits: ['lower_back'] },
];
/** Knee/lower-back/shoulder/wrist alternatives, mirroring questionnaire.mapping. */
const LIMIT_SWAP: Record<string, string> = { pigeon: 'hip_openers', frog: 'hip_openers', hip_er: 'hip_openers', deep_squat: 'glute_bridge', light_squats: 'glute_bridge', bird_dog: 'dead_bug', forward_fold: 'hip_flexor', core_endurance: 'core_activation' };

/**
 * Generic exercise vocabulary: each rule is a set of word stems that must all appear among the item's words (any
 * order), checked in order, so a free-text pairing item maps by its keywords rather than by an exact phrase.
 * Stems match the start of a word ("stretch" matches "stretches"). Specific rules come before general ones.
 */
const VOCAB: { key: string; any: string[][] }[] = [
  { key: 'dead_bug', any: [['dead', 'bug']] },
  { key: 'bird_dog', any: [['bird', 'dog'], ['birddog']] },
  { key: 'pelvic_floor', any: [['pelvic', 'floor'], ['kegel']] },
  { key: 'belly_breath', any: [['diaphragm'], ['belly', 'breath'], ['box', 'breath'], ['breath']] },
  { key: 'core_endurance', any: [['plank'], ['endur'], ['isometric'], ['core', 'hold']] },
  { key: 'core_activation', any: [['core'], ['brace'], ['bracing'], ['abdominal'], ['transvers']] },
  { key: 'pelvic_tilt', any: [['pelvic'], ['tilt']] },
  { key: 'neck_mobility', any: [['neck']] },
  { key: 'jaw_relax', any: [['jaw']] },
  { key: 'shoulder_relax', any: [['shoulder']] },
  { key: 'forearm', any: [['forearm'], ['wrist']] },
  { key: 'pigeon', any: [['pigeon']] },
  { key: 'hip_flexor', any: [['flexor'], ['psoas'], ['lunge']] },
  { key: 'frog', any: [['frog']] },
  { key: 'wide_fold', any: [['straddl'], ['pancake'], ['wide', 'fold'], ['wide', 'sit'], ['wide', 'leg']] },
  { key: 'hip_er', any: [['90'], ['external', 'rotat'], ['internal', 'rotat']] },
  { key: 'hip_openers', any: [['opener'], ['opening'], ['butterfly'], ['adductor'], ['groin']] },
  { key: 'hip_circles', any: [['circle'], ['circling'], ['cars']] },
  { key: 'deep_squat', any: [['deep', 'squat'], ['malasana'], ['garland'], ['squat', 'hold']] },
  { key: 'light_squats', any: [['squat'], ['sit', 'stand']] },
  { key: 'side_leg_lifts', any: [['side', 'leg'], ['leg', 'lift'], ['leg', 'raise'], ['abduction']] },
  { key: 'forward_fold', any: [['fold'], ['hamstring'], ['toe', 'touch']] },
  { key: 'glute_bridge', any: [['bridg']] },
  { key: 'glute_activation', any: [['clam'], ['glute'], ['monster', 'walk'], ['band', 'walk']] },
  { key: 'walking', any: [['walk']] },
  { key: 'posture', any: [['posture'], ['wall', 'stand'], ['alignment']] },
  { key: 'hip_mobility', any: [['hip']] },
  { key: 'light_mobility', any: [['mobility'], ['mobilit'], ['stretch'], ['warm'], ['cat', 'cow'], ['loosen'], ['yoga']] },
];
const words = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
/** First vocabulary rule whose stems all start some word of the item (null when none). */
export function pairingKeyFor(item: string): string | null {
  const ws = words(item); if (!ws.length) return null;
  const has = (stem: string) => ws.some((w) => w.startsWith(stem));
  return VOCAB.find((r) => r.any.some((alt) => alt.every(has)))?.key ?? null;
}
export function pairingKeys(pairing: string): { keys: string[]; unmapped: string[] } {
  const keys: string[] = []; const unmapped: string[] = [];
  for (const tok of String(pairing ?? '').split(',').map((t) => t.trim()).filter(Boolean)) {
    const k = pairingKeyFor(tok);
    if (k) { if (!keys.includes(k)) keys.push(k); } else unmapped.push(tok);
  }
  return { keys, unmapped };
}
/** Applies fitness-limit swaps (from the questionnaire) and de-duplicates. */
export function applyLimits(keys: string[], limits: string[]): string[] {
  const out: string[] = [];
  for (const k of keys) {
    const ex = PAIR_EXERCISES.find((e) => e.key === k);
    const blocked = ex?.limits?.some((l) => limits.includes(l));
    const kk = blocked ? LIMIT_SWAP[k] ?? null : k;
    if (kk && !out.includes(kk)) out.push(kk);
  }
  return out;
}
/**
 * Hip-gated library entries wait for N logged hip-mobility sessions. Decided from the entry's own data, never its
 * name: an explicit "Hip Gate: yes/no" line wins; otherwise an entry whose Body Areas mention hips at the top
 * intensity (HIP_GATE_MIN_INTENSITY) is gated.
 */
export const HIP_GATE_MIN_INTENSITY = 5;
export function isHipGated(e: { bodyAreas?: string | null; intensity?: number | null; hipGate?: boolean | null }): boolean {
  if (e.hipGate === true || e.hipGate === false) return e.hipGate;
  return /\bhips?\b/i.test(e.bodyAreas ?? '') && Number(e.intensity ?? 0) >= HIP_GATE_MIN_INTENSITY;
}
