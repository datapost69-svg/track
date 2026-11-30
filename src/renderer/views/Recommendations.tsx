import { useEffect, useMemo, useState } from 'react';
import { call, bridge } from '../api';
import { PresetChip } from './Aesthetic';

/** Recommendations: Skincare · Hair · Makeup · Body hair. Bundled data only: no images, prices are snapshots. */
const TAB_LABEL: Record<string, string> = { skincare: 'Skincare', hair: 'Hair', makeup: 'Makeup', body_hair: 'Body hair' };
const TIERS = ['budget', 'mid', 'premium'];

export function RecommendationsView() {
  const [area, setArea] = useState('skincare');
  const [filters, setFilters] = useState<any>({ tiers: [], fragranceFree: false, textures: [] });
  const [r, setR] = useState<any>(null); const [compare, setCompare] = useState<string[]>([]); const [cmp, setCmp] = useState<any>(null);
  const [toast, setToast] = useState<any>(null); const [err, setErr] = useState('');
  const load = () => call('recommendations', area, filters).then(setR);
  useEffect(() => { load(); }, [area, JSON.stringify(filters)]);
  const textures = useMemo(() => [...new Set((r?.rows ?? []).flatMap((x: any) => [...x.items, ...(x.inUse && !x.inUse.custom ? [x.inUse] : [])].map((p: any) => p.texture)).filter(Boolean))] as string[], [r]);
  if (!r) return null;
  const say = (text: string, undo?: any) => { setToast({ text, undo }); setTimeout(() => setToast((t: any) => (t?.text === text ? null : t)), 5000); };
  const use = (cat: string, p: any) => call('selectProduct', cat, p.id).then((x: any) => { say(`Using ${p.name}`, x.undo); load(); });
  const tick = (cat: string, id: string) => {
    if (compare.includes(id)) return setCompare(compare.filter((x) => x !== id));
    const catOf = (pid: string) => r.rows.find((row: any) => [...row.items, row.inUse].some((p: any) => p?.id === pid))?.category;
    if (compare.length && catOf(compare[0]) !== cat) return setCompare([id]);
    if (compare.length >= 3) { setErr('Compare up to 3'); setTimeout(() => setErr(''), 2000); return; }
    setCompare([...compare, id]);
  };
  const tog = (k: string, v: string) => setFilters({ ...filters, [k]: filters[k].includes(v) ? filters[k].filter((x: string) => x !== v) : [...filters[k], v] });
  return (
    <div style={{ maxWidth: 1180 }} data-shot="recommendations">
      <div className="page-hero"><h1>Recommendations</h1><div className="small muted">Prices are snapshots from shop pages, shown as ≈ with the date checked. • marks a price or link not verified.</div></div>
      <div className="opts" style={{ marginBottom: 10 }}>{r.tabs.map((t: string) => <button key={t} className={`opt ${area === t ? 'on' : ''}`} onClick={() => { setArea(t); setCompare([]); }}>{TAB_LABEL[t] ?? t}</button>)}</div>
      {area !== 'hair' && <div className="row" style={{ position: 'sticky', top: 0, zIndex: 5, background: 'var(--bg)', padding: '6px 0', flexWrap: 'wrap', gap: 6 }}>
        {area === 'skincare' && <select value={r.filters.skinType ?? ''} onChange={(e) => setFilters({ ...filters, skinType: e.target.value || null })}><option value="">Any skin type</option>{['dry', 'oily', 'combination', 'sensitive', 'normal'].map((x) => <option key={x} value={x}>{x}</option>)}</select>}
        {TIERS.map((t) => <button key={t} className={`opt ${filters.tiers.includes(t) ? 'on' : ''}`} onClick={() => tog('tiers', t)}>{t}</button>)}
        <button className={`opt ${filters.fragranceFree ? 'on' : ''}`} onClick={() => setFilters({ ...filters, fragranceFree: !filters.fragranceFree })}>Fragrance-free</button>
        {textures.slice(0, 8).map((t) => <button key={t} className={`opt ${filters.textures.includes(t) ? 'on' : ''}`} onClick={() => tog('textures', t)}>{t}</button>)}
        <span className="chip">UK</span>
      </div>}
      {r.banner && <div className="safety">{r.banner} <a href="#/setup">Setup</a></div>}
      {area === 'makeup' && <LookToday />}
      {area === 'makeup' && r.makeup && <div className="row small" style={{ gap: 6, margin: '6px 0' }} data-makeup-level><span>Makeup level</span>
        {r.makeup.options.map((o: any) => <button key={o.level} className={`opt ${r.makeup.level === o.level ? 'on' : ''}`} onClick={() => call('setMakeupLevel', o.level).then(load)}>{o.name}</button>)}
        {(r.makeup.source === 'custom' || r.makeup.source === 'unset') && <button className={`opt ${r.makeup.level == null ? 'on' : ''}`} onClick={() => call('setMakeupLevel', null).then(load)}>Not set</button>}
        <PresetChip section="makeup" onChanged={load} /></div>}
      {area === 'hair' ? <HairTab r={r} use={use} /> : r.rows.map((row: any) => (
        <section key={row.category} className="soft-card" style={{ marginBottom: 14, opacity: row.locked ? 0.6 : 1 }} data-category={row.category}>
          <div className="row"><h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 18 }}>{row.locked ? '🔒 ' : ''}{row.label}</h2><div className="spacer" />{row.lockLine && <span className="small muted">{row.lockLine}</span>}</div>
          {row.inUse?.lowStock && <div className="small" data-low-stock>{row.inUse.lowStock} · <button className="ghost tiny" onClick={() => call('restartSelection', row.category).then(load)}>Same again</button> <button className="ghost tiny" onClick={() => setCompare([row.inUse.id, ...row.items.slice(0, 2).map((p: any) => p.id)].filter(Boolean))}>Compare alternatives</button></div>}
          <div className="row" style={{ gap: 10, overflowX: 'auto', alignItems: 'stretch' }}>
            {row.inUse && <Card p={row.inUse} inUse row={row} locked={false} compare={compare} tick={tick} use={use} reload={load} />}
            {row.items.map((p: any) => <Card key={p.id} p={p} row={row} locked={row.locked} compare={compare} tick={tick} use={use} reload={load} />)}
            {!row.items.length && row.closest && <div className="card" style={{ minWidth: 220 }}><div className="small muted">{row.closest.line}</div></div>}
            <AddOwn category={row.category} done={(x: any) => { say('Saved your own product', x.undo); load(); }} />
          </div>
        </section>
      ))}
      {compare.length > 0 && <div className="toast" style={{ bottom: 70 }}>Compare {compare.length} {err && <b>{err}</b>}<button disabled={compare.length < 2} onClick={() => call('compareProducts', compare).then(setCmp)}>Open</button><button onClick={() => setCompare([])}>Clear</button></div>}
      {cmp && <CompareSheet c={cmp} close={() => setCmp(null)} use={(p: any) => use(cmp.category, p).then(() => setCmp(null))} />}
      {toast && <div className="toast">{toast.text}{toast.undo && <button onClick={() => call('restoreSelection', toast.undo.category, toast.undo.prev).then(() => { setToast(null); load(); })}>Undo</button>}<button onClick={() => setToast(null)}>×</button></div>}
    </div>
  );
}

function Price({ p }: any) {
  const pr = p.price;
  return <div className="small" style={{ color: pr.stale ? 'var(--muted)' : undefined }}>{pr.text}{pr.stale && ' · may have changed'}{(pr.unverified || pr.linkUnverified) && <span title={pr.unverified ? 'Price not verified' : 'Link not verified'} style={{ color: '#b7791f' }}> •</span>}</div>;
}
function Offers({ p }: any) {
  const [copied, setCopied] = useState<number | null>(null);
  return <div className="list tiny" style={{ gap: 2 }}>{p.offers.map((o: any) => (
    <div key={o.index} className="row" style={{ gap: 6 }}><span className="grow">{o.retailer}: {o.price != null ? `≈ £${o.price.toFixed(2)}` : 'price not listed'}{o.available ? '' : ` (${o.availability})`}{!o.priceVerified && <span title="Price not verified" style={{ color: '#b7791f' }}> •</span>} · {o.lastChecked ?? ''}</span>
      <button className="ghost tiny" onClick={() => bridge().openShop(p.id, o.index)}>Open</button>
      <button className="ghost tiny" onClick={() => bridge().copyShopLink(p.id, o.index).then((ok: boolean) => { if (!ok) return; setCopied(o.index); setTimeout(() => setCopied(null), 1400); })}>{copied === o.index ? 'Copied' : 'Copy link'}</button></div>
  ))}</div>;
}
function Card({ p, inUse, row, locked, compare, tick, use, reload }: any) {
  const [more, setMore] = useState(false); const [days, setDays] = useState(p.replaceAfterDays ?? '');
  if (p.custom) return <div className="card" style={{ minWidth: 220, borderLeft: '3px solid var(--accent)' }}><span className="chip">In use</span><div className="small muted">{p.brand}</div><b>{p.name}</b><div className="tiny muted">your own · since {p.since}</div></div>;
  return (
    <div className="card" style={{ minWidth: 220, maxWidth: 260, borderLeft: inUse ? '3px solid var(--accent)' : undefined }} data-product={p.id}>
      {inUse && <div><span className="chip">In use</span> <span className="tiny muted">since {p.since}</span>{p.conflict && <span className="tiny" style={{ color: '#b7791f' }}> · {p.conflict}</span>}</div>}
      <div className="tiny muted" style={{ fontVariant: 'small-caps' }}>{p.brand}</div>
      <div style={{ fontWeight: 600, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.name}</div>
      <div className="tiny">{p.tier} · {p.texture}{p.fragranceFree === true ? ' · fragrance-free' : ''}{p.spf ? ` · SPF ${p.spf}${p.pa ? ` ${p.pa}` : ''}` : ''}</div>
      <Price p={p} />
      <div className="row" style={{ gap: 4, marginTop: 6 }}>
        {!inUse && <button className="primary tiny" disabled={locked} onClick={() => use(row.category, p)}>Use this</button>}
        <label className="tiny"><input type="checkbox" disabled={locked} checked={compare.includes(p.id)} onChange={() => tick(row.category, p.id)} /> Compare</label>
        <button className="ghost tiny" onClick={() => setMore(!more)}>⋯</button>
      </div>
      {inUse && <div className="tiny" style={{ marginTop: 4 }}>Remind me to replace after <input className="mini" type="number" min={1} value={days} onChange={(e) => setDays(e.target.value)} onBlur={() => call('setReplaceAfter', row.category, days === '' ? null : +days).then(reload)} style={{ width: 52 }} /> days</div>}
      {more && <div className="tiny" style={{ marginTop: 6 }}><div><b>Why:</b> {p.why}</div><div><b>Cautions:</b> {p.cautions}</div><Offers p={p} /></div>}
    </div>
  );
}
function AddOwn({ category, done }: any) {
  const [open, setOpen] = useState(false); const [f, setF] = useState({ name: '', brand: '', notes: '' });
  if (!open) return <button className="card ghost" style={{ minWidth: 160, borderStyle: 'dashed' }} onClick={() => setOpen(true)}>+ Add my own</button>;
  return <div className="card" style={{ minWidth: 220 }}>{(['name', 'brand', 'notes'] as const).map((k) => <input key={k} placeholder={k} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} style={{ width: '100%', marginBottom: 4 }} />)}
    <div className="row"><button className="primary tiny" onClick={() => call('addCustomProduct', category, f).then((x: any) => { setOpen(false); done(x); })}>Use this</button><button className="ghost tiny" onClick={() => setOpen(false)}>Cancel</button></div></div>;
}
function CompareSheet({ c, close, use }: any) {
  const [view, setView] = useState<'diff' | 'table' | 'cards'>(window.innerWidth < 900 ? 'cards' : 'diff'); const [all, setAll] = useState(false);
  const rows = c.rows.filter((r: any) => view === 'table' || all || !r.hiddenInDifferences);
  return (
    <div className="modal-back" onClick={close}><div className="card modal" style={{ maxWidth: 980, width: '92vw', maxHeight: '86vh', overflow: 'auto' }} onClick={(e) => e.stopPropagation()} data-shot="compare">
      <div className="row"><h2>{c.category.replace(/_/g, ' ')}</h2><div className="spacer" />{(['diff', 'table', 'cards'] as const).map((v) => <button key={v} className={`opt ${view === v ? 'on' : ''}`} onClick={() => setView(v)}>{v === 'diff' ? 'Differences' : v === 'table' ? 'Table' : 'Cards'}</button>)}<button onClick={close}>Close</button></div>
      {view === 'cards' ? <div className="row" style={{ alignItems: 'stretch', flexWrap: 'wrap', gap: 10 }}>{c.products.map((p: any) => <div key={p.id} className="card" style={{ flex: '1 1 260px' }}><b>{p.name}</b><div style={{ fontSize: 15, margin: '6px 0' }}>{p.why}</div><div style={{ fontSize: 15 }}><b>Cautions:</b> {p.cautions}</div><Price p={p} /><Offers p={p} /><button className="primary" onClick={() => use(p)}>Use this</button></div>)}</div> : (<>
        <table className="small" style={{ width: '100%' }}><thead><tr><th />{c.products.map((p: any) => <th key={p.id} style={{ textAlign: 'left' }}>{p.name}</th>)}</tr></thead>
          <tbody>{rows.map((r: any) => <tr key={r.field}><td className="muted">{r.label}</td>{r.cells.map((x: string, i: number) => <td key={i} style={{ background: r.best === i ? 'color-mix(in srgb, var(--t-custom, #cde) 30%, transparent)' : undefined }}>{x}</td>)}</tr>)}
            <tr><td />{c.products.map((p: any) => <td key={p.id}><button className="primary tiny" onClick={() => use(p)}>Use this</button><Offers p={p} /></td>)}</tr></tbody></table>
        {view === 'diff' && !all && c.shown < c.total && <button className="ghost tiny" onClick={() => setAll(true)}>Show all {c.total} fields</button>}
      </>)}
    </div></div>
  );
}
function HairTab({ r, use }: any) {
  const [shortFirst, setShortFirst] = useState(false); const [full, setFull] = useState<any>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const secs = (l: string) => { const [m, s] = String(l ?? '0:0').split(':').map(Number); return m * 60 + (s || 0); };
  return (<div>
    <label className="small"><input type="checkbox" checked={shortFirst} onChange={(e) => setShortFirst(e.target.checked)} /> Short first</label>
    {(r.hair ?? []).map((h: any) => (
      <section key={h.id} className="soft-card" style={{ marginBottom: 14 }}>
        <div className="row"><h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 18 }}>{h.name}</h2>{h.mine && <span className="chip">Your haircut</span>}<div className="spacer" /><button className="ghost tiny" onClick={() => setFull(h)}>Stylist brief · Full screen</button></div>
        <div className="row" style={{ alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 300px' }}><h3>Ask the stylist</h3><ul className="small">{h.askStylist.map((x: string) => <li key={x}>{x}</li>)}</ul></div>
          <div style={{ flex: '1 1 300px' }}>{['Styling', 'What to ask', 'Grow-out'].map((g) => { const ts = h.tutorials.filter((t: any) => t.group === g); if (!ts.length) return null;
            const list = shortFirst ? [...ts].sort((a: any, b: any) => secs(a.length) - secs(b.length)) : ts;
            return <div key={g}><h3>{g}</h3>{list.map((t: any) => { const key = `${h.id}:${t.index}`; return <div key={t.index} className="small row" style={{ gap: 6 }}><span className="grow">{t.title} · {t.creator} · {t.length}{!t.verified && <span title="Link not verified" style={{ color: '#b7791f' }}> •</span>}</span><button className="ghost tiny" onClick={() => bridge().openTutorial(h.id, t.index)}>Open</button><button className="ghost tiny" onClick={() => bridge().copyTutorialLink(h.id, t.index).then((ok: boolean) => { if (!ok) return; setCopied(key); setTimeout(() => setCopied(null), 1400); })}>{copied === key ? 'Copied' : 'Copy link'}</button></div>; })}</div>; })}</div>
        </div>
        {h.products.length > 0 && <div className="row" style={{ gap: 10, overflowX: 'auto', marginTop: 8 }}>{h.products.map((p: any) => <Card key={p.id} p={p} row={{ category: p.category }} locked={false} compare={[]} tick={() => {}} use={use} reload={() => {}} />)}</div>}
      </section>
    ))}
    {full && <div className="modal-back" onClick={() => setFull(null)}><div className="card modal" style={{ width: '90vw', fontSize: 20 }} onClick={(e) => e.stopPropagation()}><h1>{full.name}</h1><ul>{full.askStylist.map((x: string) => <li key={x} style={{ marginBottom: 10 }}>{x}</li>)}</ul><button onClick={() => setFull(null)}>Close</button></div></div>}
  </div>);
}
/** Makeup tasks only reach Today on a look day. */
export function LookToday({ date }: { date?: string }) {
  const [d, setD] = useState<any>(null);
  const load = () => call('getDay', date).then((x: any) => setD(x));
  useEffect(() => { load(); }, [date]);
  if (!d?.look?.available) return null;
  return <label className="small row" style={{ gap: 6, margin: '6px 0' }} data-look-today><input type="checkbox" checked={d.look.today} onChange={(e) => call('setLookToday', d.date, e.target.checked).then(load)} /> Doing a look today</label>;
}
