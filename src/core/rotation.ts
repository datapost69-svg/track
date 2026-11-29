import { shuffle } from './rng';

export interface RotationResult { ids: number[]; repeatedFromPrevious: number[]; }

/**
 * Pick `count` ids. Never repeats an id used in the previous plan when an
 * alternative exists; among the rest, least-recently-used first (random tie-break).
 */
export function pickRotation(
  candidates: number[],
  count: number,
  previousIds: number[],
  lastUsed: Map<number, string>,
  rng: () => number,
): RotationResult {
  const prev = new Set(previousIds);
  const order = (ids: number[]) =>
    shuffle(ids, rng).sort((a, b) => (lastUsed.get(a) ?? '').localeCompare(lastUsed.get(b) ?? ''));
  const fresh = order(candidates.filter((id) => !prev.has(id)));
  const ids = fresh.slice(0, count);
  const repeatedFromPrevious: number[] = [];
  if (ids.length < count) {
    for (const id of order(candidates.filter((id) => prev.has(id)))) {
      if (ids.length >= count) break;
      ids.push(id);
      repeatedFromPrevious.push(id);
    }
  }
  return { ids, repeatedFromPrevious };
}
