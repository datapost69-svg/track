import { useEffect, useState } from 'react';
import { PresetChip } from './Aesthetic';
import { call, fmtDate, isoToday } from '../api';
import { Empty } from '../icons';

const CAT_LABEL: Record<string, string> = { tops_basic: 'Basic tops', tops_statement: 'Statement tops', bottoms_trousers: 'Trousers', bottoms_shorts_skirts: 'Shorts & skirts', knitwear: 'Knitwear', outerwear: 'Outerwear', shoes: 'Shoes', socks_hosiery: 'Socks & hosiery', accessories: 'Accessories' };
const COLOURS: Record<string, string> = { black: '#222', white: '#fafafa', cream: '#f3ead7', grey: '#9a9a9a', charcoal: '#444', navy: '#24324f', pink: '#f2b8c6', 'baby pink': '#f7cdd8', lilac: '#c9b3e6', blue: '#8fb3e0', denim: '#5873a0', brown: '#7a5638', beige: '#d9c3a0', green: '#7fa07f', burgundy: '#6e1f33', red: '#c0392b' };
const swatch = (c: string) => COLOURS[c.toLowerCase().trim()] ?? 'transparent';

export function WardrobeView() {
  const [w, setW] = useState<any>(null);
  const [f, setF] = useState({ name: '', type: 'tops_basic', colour: '', fit: '', occasion: '' });
  const [lookName, setLookName] = useState('');
  const load = () => call('wardrobeOverview', isoToday()).then(setW);
  useEffect(() => { load(); }, []);
  if (!w) return null;
  const o = w.outfit;
  const add = () => f.name.trim() && call('savePiece', f).then(() => { setF({ ...f, name: '', colour: '', fit: '', occasion: '' }); load(); });
  return (
    <div style={{ maxWidth: 1100 }}>
      <div className="page-hero"><h1>Wardrobe</h1><PresetChip section="style" /><div className="small muted">{w.pieces.length} pieces · {w.distinctOutfits >= 50 ? '50+' : w.distinctOutfits} outfit combinations{w.directions.length ? ` · ${w.directions.join(', ')}` : ''}</div></div>
      <div className="split2">
        <section className="soft-card tall" data-shot="outfit">
          <div className="row"><div><div className="eyebrow" style={{ marginBottom: 2 }}>Today's outfit · {fmtDate(isoToday(), { weekday: 'long' })}</div>{o && <div className="small muted">{o.formula}</div>}</div><div className="spacer" />
            <button className="ghost small" onClick={() => call('reshuffleOutfit', isoToday()).then(load)}>Reshuffle</button></div>
          {!o || !o.pieces.some((p: any) => p.piece) ? <Empty text="Add a few pieces to get outfit suggestions." seed={2} /> : (<>
            <div className="wardrobe-outfit" style={{ marginTop: 12 }}>{o.pieces.map((p: any, i: number) => (
              <div key={i} className={`piece-card ${p.piece ? '' : 'missing'}`}>
                <div className="tiny muted">{p.slot}</div>
                {p.piece ? <div><span className="swatch" style={{ background: swatch(p.piece.colour) }} />{p.piece.name}</div> : <div className="small">none yet</div>}
              </div>
            ))}</div>
            <div className="row" style={{ marginTop: 12 }}>
              <input placeholder="Name this look" value={lookName} onChange={(e) => setLookName(e.target.value)} style={{ flex: 1 }} />
              <button onClick={() => call('saveLook', lookName || o.formula, o.pieces.filter((p: any) => p.piece).map((p: any) => p.piece.id), o.formula).then(() => { setLookName(''); load(); })}>Save look</button>
            </div>
          </>)}
          <h3>Saved looks</h3>
          {w.looks.length === 0 ? <div className="small muted">None saved.</div> : <div className="list">{w.looks.map((l: any) => (
            <div key={l.id} className="erow" style={{ paddingLeft: 0 }}><div className="grow"><span className="name">{l.name}</span><div className="tiny muted">{l.pieces.map((p: any) => p.name).join(' + ')}</div></div>
              <button className="ghost small" onClick={() => call('wearLook', l.id, isoToday()).then(load)}>Wear today</button>
              <button className="ghost tiny" onClick={() => call('deleteLook', l.id).then(load)}>×</button></div>
          ))}</div>}
        </section>
        <section className="soft-card blobby">
          <div className="eyebrow">Next buys</div>
          <div className="list">{w.nextBuys.map((n: any) => (
            <div key={n.priority} className="erow" style={{ paddingLeft: 0 }}><span className="bicon sm" style={{ background: 'var(--card)' }}>{n.priority}</span><div className="grow"><span className="name">{n.suggest}</span><div className="tiny muted">{n.reason} · {n.tier} tier{w.budget?.[n.tier] ? ` · about ${w.budget[n.tier]}` : ''}</div></div></div>
          ))}</div>
          <div className="tiny muted" style={{ marginTop: 6 }}>From the style next-buy rules. No shop links; buy wherever you like.</div>
          {w.palettes.length > 0 && <><h3>Palettes</h3>{w.palettes.map((p: any) => <div key={p.id} className="small" style={{ marginBottom: 4 }}><b>{p.name}</b>: {p.base}; accents {p.accents}</div>)}</>}
        </section>
      </div>
      <section style={{ marginTop: 22 }} data-shot="pieces">
        <div className="row" style={{ marginBottom: 10 }}><h2>Pieces</h2></div>
        <div className="soft-card" style={{ marginBottom: 14 }}>
          <div className="row">
            <input placeholder="Piece (e.g. cream cable knit)" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} style={{ flex: 1, minWidth: 200 }} onKeyDown={(e) => e.key === 'Enter' && add()} />
            <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{w.categories.map((c: string) => <option key={c} value={c}>{CAT_LABEL[c] ?? c}</option>)}</select>
            <input placeholder="colour" value={f.colour} onChange={(e) => setF({ ...f, colour: e.target.value })} style={{ width: 100 }} />
            <input placeholder="fit" value={f.fit} onChange={(e) => setF({ ...f, fit: e.target.value })} style={{ width: 90 }} />
            <input placeholder="occasion" value={f.occasion} onChange={(e) => setF({ ...f, occasion: e.target.value })} style={{ width: 100 }} />
            <button className="primary" onClick={add}>Add</button>
          </div>
        </div>
        <div className="goal-grid">{w.categories.filter((c: string) => w.pieces.some((p: any) => p.type === c)).map((c: string) => (
          <div key={c} className="soft-card"><div className="eyebrow">{CAT_LABEL[c] ?? c}</div>
            {w.pieces.filter((p: any) => p.type === c).map((p: any) => (
              <div key={p.id} className={`erow ${p.available ? '' : 'done'}`} style={{ paddingLeft: 0 }}>
                <span className="swatch" style={{ background: swatch(p.colour) }} />
                <div className="grow"><span className="name">{p.name}</span><div className="tiny muted">{[p.colour, p.fit, p.occasion].filter(Boolean).join(' · ')}</div></div>
                <label className="tiny muted row" title="Available (not in the wash, lent out…)"><input type="checkbox" checked={p.available} onChange={(e) => call('savePiece', { ...p, available: e.target.checked }).then(load)} /></label>
                <button className="ghost tiny" onClick={() => call('deletePiece', p.id).then(load)}>×</button>
              </div>
            ))}
          </div>
        ))}</div>
      </section>
    </div>
  );
}
