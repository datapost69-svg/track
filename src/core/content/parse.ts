/**
 * Programme content parser (schema v1, see content/programme/README.md).
 * Only fenced ```json blocks are data; prose is ignored. Deterministic: same input, same output.
 */
export interface ContentItem { id: string; name: string; category: string; track: string; min_phase: number; optional: boolean; notes?: string; programme: string }
export interface Frequency { type: string; times?: number; n?: number; slot?: 'am' | 'pm' | 'any'; table?: string; task?: string; tasks?: string[]; on?: string; duration_days?: number; [k: string]: any }
export interface Source { id: string; title: string; url?: string }
export interface ContentTask {
  id: string; title: string; frequency: Frequency; minutes: number; items: string[]; items_any?: string[];
  applies_to: Record<string, any>; how_to: string[]; why: string; mistakes: string[]; safety?: string; requires?: string[];
  replaces?: string; src: string[]; exercises?: { name: string; dose?: string; notes?: string }[];
  // added by the parser
  programme: string; track: string; level: number; levelName: string; sources: Source[];
}
export interface Programme { id: string; track: string; title: string; branch_key?: string; branches?: string[]; [k: string]: any }
export interface Table { id: string; columns?: string[]; rows: any[]; programme: string }
/** Swap-only alternates (swap-alternatives.md): never scheduled, only offered by ⋯ → Change for a member of their group. */
export interface SwapAlternate { id: string; title: string; minutes: number; frequency: Frequency; how_to: string[]; why: string; mistakes: string[]; safety?: string; programme: string; swap_group: string; level: number }
export interface SwapGroup { id: string; programme: string; track: string; members: string[]; alternates: SwapAlternate[] }
/** One shop offer for a product (field names from Research's products schema). Prices and URLs are plain bundled data. */
export interface Offer {
  retailer: string; url: string; price_gbp: number | null; size: string | null; price_per_ml: number | null; last_checked: string | null;
  verified: boolean; price_verified: boolean; verified_via?: string; check_method?: string; availability?: string;
}
export interface Product {
  id: string; name: string; brand: string; category: string; tier: string; region?: string; key_ingredients: string[]; why: string; texture: string;
  cautions: string; size_ml_or_g: number | null; size_unit: string | null; price_gbp_from: number | null; price_per_ml_from?: number | null; offers: Offer[];
  actives: any[]; fragrance_free: boolean | string; spf?: number | null; pa_rating?: string | null; non_comedogenic?: boolean | null; vegan?: boolean | null;
  skin_types?: string[]; last_checked?: string | null; links_tasks?: string[]; category_group?: string; programme: string; [k: string]: any;
}
export interface ContentBundle {
  /** Every json block of each file, by programme id (for data sets such as bundles, presets and schemas). */
  blocks: Record<string, any[]>;
  swapGroups: SwapGroup[]; products: Product[];
  programmes: Programme[]; items: ContentItem[]; tasks: ContentTask[]; tables: Record<string, Table>;
  levels: Record<string, { level: number; name: string; default_logged_days: number }[]>;
  sources: Record<string, Source[]>;
}

const FENCE = /```json[ \t]*\r?\n([\s\S]*?)\r?\n```/g;
export function extractJsonBlocks(md: string): any[] {
  const out: any[] = [];
  for (const m of md.matchAll(FENCE)) {
    const v = JSON.parse(m[1]);
    if (!v || typeof v !== 'object' || typeof v.block !== 'string') throw new Error('json block without "block" key');
    out.push(v);
  }
  return out;
}

/** Table rows as objects (column arrays are zipped with `columns`). */
export function tableRows(t: Table | undefined): any[] {
  if (!t) return [];
  return t.rows.map((r) => (Array.isArray(r) && t.columns ? Object.fromEntries(t.columns.map((c, i) => [c, r[i]])) : r));
}

export function parseContent(files: Record<string, string>): ContentBundle {
  const b: ContentBundle = { blocks: {}, swapGroups: [], products: [], programmes: [], items: [], tasks: [], tables: {}, levels: {}, sources: {} };
  for (const name of Object.keys(files).sort()) {
    if (name.toLowerCase() === 'readme.md') continue;
    const blocks = extractJsonBlocks(files[name]);
    const prog = blocks.find((x) => x.block === 'programme');
    if (!prog) throw new Error(`${name}: no programme block`);
    const { block: _b, ...p } = prog;
    b.programmes.push(p as Programme);
    const srcBlock = blocks.find((x) => x.block === 'sources');
    const sources: Source[] = srcBlock?.sources ?? [];
    b.sources[p.id] = sources;
    b.blocks[p.id] = blocks;
    for (const blk of blocks) {
      if (blk.block === 'swap_groups') for (const g of blk.groups ?? []) b.swapGroups.push({ members: [], alternates: [], ...g });
      if (blk.block === 'products') for (const pr of blk.products ?? []) if (!b.products.some((x) => x.id === pr.id)) b.products.push({ key_ingredients: [], actives: [], offers: [], cautions: '', why: '', texture: '', ...pr, programme: p.id });
      if (blk.block === 'items') for (const it of blk.items) b.items.push({ optional: false, notes: '', ...it, programme: p.id });
      if (blk.block === 'table') { const { block: _x, ...t } = blk; b.tables[t.id] = { ...t, programme: p.id } as Table; }
      if (blk.block === 'levels') {
        const prId = blk.programme ?? p.id;
        b.levels[prId] = blk.levels.map((l: any) => ({ level: l.level, name: l.name, default_logged_days: l.entry?.default_logged_days ?? 0 }));
        for (const l of blk.levels) for (const t of l.tasks) {
          b.tasks.push({
            items: [], applies_to: { all: ['all'] }, how_to: [], why: '', mistakes: [], src: [], minutes: 0, ...t,
            programme: prId, track: l.entry?.track ?? p.track, level: l.level, levelName: l.name,
            sources: (t.src ?? []).map((id: string) => sources.find((s) => s.id === id)).filter(Boolean),
          });
        }
      }
    }
  }
  return b;
}

/** Cross-file checks from the schema README. Returns a list of problems (empty = valid). */
export function validateContent(b: ContentBundle): string[] {
  const errs: string[] = [];
  const itemIds = new Set(b.items.map((i) => i.id));
  const taskIds = new Set(b.tasks.map((t) => t.id));
  if (itemIds.size !== b.items.length) errs.push('duplicate item ids');
  if (taskIds.size !== b.tasks.length) errs.push('duplicate task ids');
  for (const t of b.tasks) {
    for (const i of [...t.items, ...(t.items_any ?? [])]) if (!itemIds.has(i)) errs.push(`${t.id}: unknown item ${i}`);
    if (t.replaces && !taskIds.has(t.replaces)) errs.push(`${t.id}: replaces unknown ${t.replaces}`);
    if (t.frequency.type === 'with_task' && !taskIds.has(t.frequency.task!)) errs.push(`${t.id}: with_task unknown ${t.frequency.task}`);
    if (t.sources.length !== t.src.length) errs.push(`${t.id}: unresolved src`);
  }
  for (const g of tableRows(b.tables['goals.templates'])) for (const id of g.pulls_tasks ?? []) if (!taskIds.has(id)) errs.push(`${g.id}: pulls unknown ${id}`);
  const altIds = new Set<string>();
  for (const g of b.swapGroups) {
    for (const m of g.members) if (!taskIds.has(m)) errs.push(`${g.id}: unknown member ${m}`);
    for (const a of g.alternates) { if (taskIds.has(a.id) || altIds.has(a.id)) errs.push(`${a.id}: duplicate swap alternate id`); altIds.add(a.id); if (a.frequency?.type !== 'swap_only') errs.push(`${a.id}: alternate is not swap_only`); }
  }
  for (const r of tableRows(b.tables['swap.no_swap'])) if (!taskIds.has(r.task)) errs.push(`swap.no_swap: unknown ${r.task}`);
  for (const r of tableRows(b.tables['swap.task_groups'])) if (!taskIds.has(r.task)) errs.push(`swap.task_groups: unknown ${r.task}`);
  const prodIds = new Set(b.products.map((p) => p.id));
  for (const p of b.products) for (const o of p.offers) if (!/^https:\/\//.test(o.url ?? '')) errs.push(`${p.id}: offer url is not https`);
  for (const p of b.products) for (const t of p.links_tasks ?? []) if (!taskIds.has(t)) errs.push(`${p.id}: links unknown task ${t}`);
  void prodIds;
  return errs;
}
