import type { Item, LibraryEntry } from './types';

export type IneligibleReason = 'inactive' | 'phase' | 'item-missing' | 'item-unavailable' | 'item-phase';

export function entryIneligibleReason(e: LibraryEntry, phase: number, items: Map<number, Item>): IneligibleReason | null {
  if (!e.active) return 'inactive';
  if (e.minPhase > phase) return 'phase';
  if (e.maxPhase != null && e.maxPhase < phase) return 'phase';
  for (const id of e.requiredItemIds) {
    const it = items.get(id);
    if (!it) return 'item-missing';
    if (!it.available) return 'item-unavailable';
    if (it.minPhase > phase) return 'item-phase';
  }
  return null;
}

/** Generators only draw from entries whose phase range and required items are satisfied. */
export function eligibleEntries(entries: LibraryEntry[], phase: number, items: Map<number, Item>): LibraryEntry[] {
  return entries.filter((e) => entryIneligibleReason(e, phase, items) === null);
}
