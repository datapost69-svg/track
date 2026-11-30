/**
 * Aesthetic presets (content/programme/aesthetic-presets.md, spec aesthetic-presets.md). A preset is only an easy
 * start: it pre-fills every area, Custom fills nothing, and nothing is ever hidden. The user's changes are stored as
 * overrides {area, field, value, set_at}; the effective value is the override if there is one, else the preset's.
 */
import type { ContentBundle } from './content/parse';
import { HAIR_PRESETS } from './hair';

export const CUSTOM = 'aes.custom';
export interface Override { area: string; field: string; value: any; set_at: string }
export interface Bundle { id: string; title: string; summary: string; [k: string]: any }
/** Sections that show a preset chip, in page order, with the bundle areas they cover. */
export const SECTIONS: { id: string; title: string; areas: string[] }[] = [
  { id: 'body', title: 'Body goals', areas: ['body', 'fitness_emphasis'] },
  { id: 'body_hair', title: 'Body hair', areas: ['body_hair'] },
  { id: 'skincare', title: 'Skincare', areas: ['skincare'] },
  { id: 'hair', title: 'Hair', areas: ['hair'] },
  { id: 'makeup', title: 'Makeup', areas: ['makeup'] },
  { id: 'style', title: 'Wardrobe', areas: ['style', 'decor', 'lifestyle'] },
];

function bundlesBlock(b: ContentBundle): any { return (b.blocks['aesthetic-presets'] ?? []).find((x: any) => x.block === 'bundles') ?? { bundles: [], preset_id_changes: {} }; }
export function aestheticBundles(b: ContentBundle): Bundle[] { return bundlesBlock(b).bundles; }
export function aestheticBundle(b: ContentBundle, id: string | null | undefined): Bundle | null { return aestheticBundles(b).find((x) => x.id === id) ?? null; }

/** Old stored ids to current ones (bundles.preset_id_changes): "removed" becomes Custom; unknown ids become Custom. */
export function migratePresetId(b: ContentBundle, id: string | null | undefined): string | null {
  if (!id) return null;
  const ch: Record<string, string> = bundlesBlock(b).preset_id_changes ?? {};
  if (id in ch) { const to = String(ch[id]).trim().split(/\s+/)[0]; return to === 'removed' || !aestheticBundle(b, to) ? CUSTOM : to; }
  return aestheticBundle(b, id) ? id : CUSTOM;
}

export function getPath(o: any, path: string): any { return path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o); }
export function setPath(o: any, path: string, v: any): any {
  const ks = path.split('.'); const out = structuredClone(o ?? {}); let cur = out;
  for (const k of ks.slice(0, -1)) { if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {}; cur = cur[k]; }
  cur[ks[ks.length - 1]] = v; return out;
}
/** Effective config: the bundle with overrides applied in set_at order (the bundle itself is never edited). */
export function effectiveBundle(bundle: Bundle | null, overrides: Override[]): any {
  let out: any = structuredClone(bundle ?? {});
  for (const o of [...overrides].sort((a, b) => a.set_at.localeCompare(b.set_at))) out = setPath(out, `${o.area}.${o.field}`, o.value);
  return out;
}

/** Hair preset ids in the content ('hair.preset.x') to the app's hair goal ids. */
const HAIR_ALIASES: Record<string, string> = { wolf_shag: 'wolf', middle_part_flow: 'middle_part', messy_crop: 'textured_crop', long_face_framing: 'long_layered' };
export function appHairPreset(contentId: string | null | undefined): string | null {
  if (!contentId) return null;
  const k = contentId.replace(/^hair\.preset\./, '');
  const id = HAIR_ALIASES[k] ?? k;
  return HAIR_PRESETS.some((p) => p.id === id) ? id : null;
}

const PROG_AREA: Record<string, string> = { 'body-hair-maintenance': 'body-hair' };
/**
 * What a preset fills in setup: lifestyle areas, style direction, room style, voice, hair goal, body-hair preset,
 * makeup and goals. Never the safety questions, calorie floor, body stats or schedule. Custom fills nothing.
 */
export function lookHairSuggest(eff: any): { default: string | null; alternates: string[] } | null {
  if (!eff?.hair) return null;
  const alts = (Array.isArray(eff.hair.alternates) ? eff.hair.alternates : []).map((id: string) => appHairPreset(id)).filter((id: string | null): id is string => !!id);
  return { default: appHairPreset(eff.hair.default), alternates: alts };
}

export function presetFill(eff: any, skinType?: string | null): { answers: Record<string, any>; hairPreset: string | null; hairAlternates: string[]; goalTemplates: string[]; bodyHairPreset: string | null; makeup: { on: boolean; level: number | null }; products: Record<string, string> } | null {
  if (!eff?.lifestyle) return null;
  const areas = new Set<string>((eff.lifestyle.programmes ?? []).filter((p: any) => p.on).map((p: any) => PROG_AREA[p.programme] ?? p.programme));
  if (eff.lifestyle.voice?.on) areas.add('voice');
  if (eff.makeup?.enabled) areas.add('makeup'); else areas.delete('makeup');
  if (Array.isArray(eff.lifestyle.areas_on)) { areas.clear(); for (const x of eff.lifestyle.areas_on) areas.add(x); } // the user's own list (override)
  const answers: Record<string, any> = { 'q.lifestyle_areas': [...areas] };
  if (eff.style?.direction) answers['q.style_direction'] = Array.isArray(eff.style.direction) ? [...eff.style.direction] : [eff.style.direction];
  if (eff.decor?.style?.key) answers['q.decor_style'] = eff.decor.style.key;
  answers['q.voice_goal'] = eff.lifestyle.voice?.on ? (String(eff.lifestyle.voice.goal ?? '').replace(/^goal\.voice_/, '') || 'softer') : 'skip';
  const goals = [...(eff.body?.goal_templates ?? [])];
  const st = skinType && skinType !== 'not_sure' ? skinType : 'normal';
  const prod: Record<string, string> = {};
  for (const [cat, v] of Object.entries<any>(eff.skincare?.product_defaults_by_skin_type?.[st] ?? {})) if (v?.default) prod[cat] = v.default;
  const hair = lookHairSuggest(eff);
  return { answers, hairPreset: hair?.default ?? null, hairAlternates: hair?.alternates ?? [], goalTemplates: goals, bodyHairPreset: eff.body_hair?.preset ?? null, makeup: { on: !!eff.makeup?.enabled, level: eff.makeup?.level ?? null }, products: prod };
}

/** Section chip: the preset name, or Custom, plus the number of changes (overrides) in that section. */
export function sectionChips(bundle: Bundle | null, overrides: Override[]) {
  return SECTIONS.map((s) => { const n = overrides.filter((o) => s.areas.includes(o.area)).length; const name = bundle && bundle.id !== CUSTOM ? bundle.title : 'Custom';
    return { section: s.id, title: s.title, preset: name, changes: n, label: n ? `${name} · ${n} change${n === 1 ? '' : 's'}` : name }; });
}

/** Leaf paths of an object (arrays are leaves), for counting what a switch changes. */
function leaves(o: any, pre = '', out: Map<string, string> = new Map()): Map<string, string> {
  if (o && typeof o === 'object' && !Array.isArray(o)) { for (const [k, v] of Object.entries(o)) leaves(v, pre ? `${pre}.${k}` : k, out); }
  else out.set(pre, JSON.stringify(o));
  return out;
}
/**
 * Switching look. Keep: overrides whose field exists in the new bundle stay, the rest are dropped (listed).
 * Fresh: every override is dropped. `changes` counts effective values that differ; `kept` the overrides kept.
 */
export function planSwitch(from: Bundle | null, to: Bundle | null, overrides: Override[], mode: 'keep' | 'fresh') {
  const exists = (o: Override) => !!to && to.id !== CUSTOM && getPath(to, o.area) !== undefined;
  const kept = mode === 'keep' ? overrides.filter(exists) : [];
  const dropped = overrides.filter((o) => !kept.includes(o));
  const a = leaves(effectiveBundle(from, overrides)); const b = leaves(effectiveBundle(to, kept));
  let changes = 0; for (const k of new Set([...a.keys(), ...b.keys()])) if (!['id', 'title', 'summary'].includes(k.split('.')[0]) && !/(^|\.)note$/.test(k) && a.get(k) !== b.get(k)) changes++;
  return { kept, dropped, changes, summary: `Changes ${changes} setting${changes === 1 ? '' : 's'}, keeps ${kept.length} of yours` };
}

/** Upserts one override per (area, field); a value equal to the preset's removes it (nothing changed). */
export function withOverride(bundle: Bundle | null, overrides: Override[], area: string, field: string, value: any, now: string): Override[] {
  const rest = overrides.filter((o) => !(o.area === area && o.field === field));
  const base = bundle && bundle.id !== CUSTOM ? getPath(bundle, `${area}.${field}`) : undefined;
  if (bundle && bundle.id !== CUSTOM && JSON.stringify(base) === JSON.stringify(value)) return rest;
  return [...rest, { area, field, value, set_at: now }];
}

/** Readable text for Show changes: objects (e.g. a body-hair area) become "goal, method, every N days", never "[object Object]". */
export function formatChangeValue(v: any): string {
  if (v == null || v === '') return 'none';
  if (Array.isArray(v)) return v.length ? v.map(formatChangeValue).join(', ') : 'none';
  if (typeof v === 'object') {
    if ('goal' in v || 'method' in v || 'interval_days' in v) {
      return [v.goal, v.method, v.interval_days != null ? `every ${v.interval_days} day${v.interval_days === 1 ? '' : 's'}` : null]
        .filter((x) => x != null && x !== '').map((x) => String(x).replace(/_/g, ' ')).join(', ') || 'none';
    }
    return Object.entries(v).map(([k, val]) => `${String(k).replace(/_/g, ' ')}: ${formatChangeValue(val)}`).join(', ') || 'none';
  }
  return String(v).replace(/_/g, ' ');
}

const sorted = (x: any) => (Array.isArray(x) ? [...x].map(String).sort() : []);
/**
 * The preset-controlled settings, read from the effective bundle and from the app's setup answers, so editing one
 * in setup or Settings becomes an override (and setting it back to the preset's value removes the override).
 */
export const PRESET_FIELDS: { area: string; field: string; label: string; fromPreset: (fill: NonNullable<ReturnType<typeof presetFill>>) => any; fromApp: (answers: Record<string, any>, extra: any) => any }[] = [
  { area: 'lifestyle', field: 'areas_on', label: 'Lifestyle areas', fromPreset: (f) => sorted(f.answers['q.lifestyle_areas']), fromApp: (a) => sorted(a['q.lifestyle_areas']) },
  { area: 'style', field: 'direction', label: 'Style direction', fromPreset: (f) => sorted(f.answers['q.style_direction']), fromApp: (a) => sorted(Array.isArray(a['q.style_direction']) ? a['q.style_direction'] : a['q.style_direction'] != null ? [a['q.style_direction']] : []) },
  { area: 'decor', field: 'style.key', label: 'Room style', fromPreset: (f) => f.answers['q.decor_style'] ?? null, fromApp: (a) => a['q.decor_style'] ?? null },
  { area: 'hair', field: 'default', label: 'Haircut', fromPreset: (f) => f.hairPreset, fromApp: (_a, e) => e?.hairPreset ?? null },
  { area: 'body', field: 'goal_templates', label: 'Goals', fromPreset: (f) => sorted(f.goalTemplates), fromApp: (_a, e) => sorted(e?.goalTemplates) },
];

/** Makeup levels (content makeup.md): 1 light (no-makeup look), 2 definition, 3 full looks. Removal and hygiene (level 4) always come with any level. */
export const MAKEUP_LEVELS: { level: number; name: string }[] = [{ level: 1, name: 'Light' }, { level: 2, name: 'Definition' }, { level: 3, name: 'Full looks' }];
export const MAKEUP_ALWAYS = ['mk.l4.'];
/** Product categories by the makeup level whose tasks use them (from the level task names in makeup.md). */
export const MAKEUP_CATEGORY_LEVEL: Record<string, number> = { skin_tint: 1, concealer: 1, brow_gel: 1, tinted_lip: 1, blush: 2, mascara: 2, contour: 2, lashes: 2, lash_glue: 2, eyeliner: 3 };
