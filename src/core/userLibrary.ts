/**
 * Parser for the user's own sexual-wellness library file (user-content/sexual-library.txt).
 * Text is imported VERBATIM: field values are kept exactly as written (only the line break and
 * the "Key: " prefix are removed). Nothing is rewritten or added. Deterministic.
 */
export interface UserLibraryEntry {
  name: string; category: string; gear: string; intensity: number | null; duration: string; bodyAreas: string;
  progression: number; fitnessPairing: string; description: string; minutes: number | null;
  /** Optional "Hip Gate: yes/no" line; null when absent (the rule in pairing.ts decides). */
  hipGate?: boolean | null;
}
export interface UserLibrary { entries: UserLibraryEntry[]; equipment: string[]; warnings: string[] }

const FIELDS: Record<string, keyof UserLibraryEntry> = {
  'entry': 'name', 'category': 'category', 'gear': 'gear', 'intensity': 'intensity', 'duration': 'duration',
  'body areas': 'bodyAreas', 'progression': 'progression', 'fitness pairing': 'fitnessPairing', 'description': 'description', 'hip gate': 'hipGate',
};

/** "5-8 min" -> 8 (upper bound, used only to size the timeline block). */
export function durationMinutes(s: string): number | null {
  const m = s.match(/(\d+)(?:\s*-\s*(\d+))?\s*min/i);
  return m ? Number(m[2] ?? m[1]) : null;
}

export function parseUserLibrary(text: string): UserLibrary {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const entries: UserLibraryEntry[] = []; const equipment: string[] = []; const warnings: string[] = [];
  let cur: Partial<UserLibraryEntry> | null = null; let inEquip = false; let lastKey: keyof UserLibraryEntry | null = null;
  const flush = () => {
    if (!cur) return;
    if (!cur.name) warnings.push('entry without a name skipped');
    else entries.push({ category: '', gear: '', intensity: null, duration: '', bodyAreas: '', progression: 1, fitnessPairing: '', description: '', ...cur, minutes: durationMinutes(cur.duration ?? '') } as UserLibraryEntry);
    cur = null;
  };
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    if (/^equipment checklist items$/i.test(line)) { flush(); inEquip = true; return; }
    if (inEquip) { equipment.push(line); return; }
    const m = line.match(/^([A-Za-z ]+):\s?(.*)$/);
    const key = m ? FIELDS[m[1].trim().toLowerCase()] : undefined;
    if (m && key) {
      if (key === 'name') { flush(); cur = {}; }
      if (!cur) { warnings.push(`line ${i + 1}: field before first Entry`); return; }
      const v = m[2];
      if (key === 'hipGate') (cur as any)[key] = /^(yes|y|true|1)$/i.test(v.trim()) ? true : /^(no|n|false|0)$/i.test(v.trim()) ? false : null;
      else if (key === 'intensity') (cur as any)[key] = /^\d+$/.test(v.trim()) ? Number(v.trim()) : null;
      else if (key === 'progression') { const n = Number(v.trim()); (cur as any)[key] = Number.isFinite(n) ? Math.max(1, Math.min(7, Math.round(n))) : 1; if (!Number.isFinite(n)) warnings.push(`line ${i + 1}: progression not a number`); }
      else (cur as any)[key] = v;
      lastKey = key;
    } else if (cur && lastKey === 'description') {
      cur.description = `${cur.description}\n${raw}`; // continuation lines kept verbatim
    } else warnings.push(`line ${i + 1}: unrecognised`);
  });
  flush();
  return { entries, equipment, warnings };
}

// ---------------- gear -> equipment items ----------------
/** Keyword -> equipment checklist line (matched case-insensitively against the user's list). */
const GEAR_KEYS: [RegExp, RegExp][] = [
  [/\blube\b/i, /^lube/i],
  [/\bglove/i, /glove/i],
  [/\bsmall plug\b/i, /small .*plug/i],
  [/\bmedium plug\b/i, /medium .*plug/i],
  [/prostate (toy|massager)/i, /prostate massager/i],
  [/\b(pillow|wedge)\b/i, /pillow|wedge/i],
];
export interface GearRef { equipment: string | null; token: string; optional: boolean }
/** "Lube, foam block optional" -> [{Lube, water-based, required}, {null (no matching item), optional}]. */
export function mapGear(gear: string, equipment: string[]): GearRef[] {
  if (!gear.trim() || /^none$/i.test(gear.trim())) return [];
  return gear.split(',').map((tok) => tok.trim()).filter(Boolean).map((token) => {
    const optional = /\boptional\b/i.test(token);
    const hit = GEAR_KEYS.find(([k]) => k.test(token));
    const equipmentName = hit ? equipment.find((e) => hit[1].test(e)) ?? null : null;
    return { equipment: equipmentName, token, optional };
  });
}

// ---------------- safety notes (shown on Anal / Prostate / toy entries) ----------------
export const SAFETY_NOTES: { text: string; source: string }[] = [
  { text: 'Go slowly; stop at any pain or discomfort.', source: 'sexual-wellness.md (stop rule)' },
  { text: 'For anal use, only use toys with a flared base.', source: 'app safety note' },
  { text: 'Check lube and toy material compatibility: silicone-based lube can degrade silicone toys; use water-based.', source: 'sexual-wellness.md (gear care)' },
  { text: 'Clean gear before and after use; store dry and separately.', source: 'sexual-wellness.md (gear care)' },
];
export function needsSafetyNotes(e: Pick<UserLibraryEntry, 'category' | 'gear' | 'description'>): boolean {
  return /^(anal|prostate)$/i.test(e.category.trim()) || /\b(toy|plug|massager)\b/i.test(e.gear) || /\btoy\b/i.test(e.description);
}
