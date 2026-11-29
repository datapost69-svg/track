import { useEffect, useState } from 'react';
import { call } from '../api';

/** Setup's first step: the looks plus Custom. A look pre-fills every area; Custom fills nothing. Every step still follows. */
export function LookPicker({ value, onPick }: { value: string | null; onPick: (id: string) => void }) {
  const [presets, setPresets] = useState<any[]>([]);
  useEffect(() => { call('aesthetic').then((a: any) => setPresets(a.presets)); }, []);
  return (
    <div data-shot="look-picker">
      <div className="small muted" style={{ marginBottom: 10 }}>A look fills every area with a starting point. Every question still follows and stays editable. Custom fills nothing.</div>
      <div className="tiles">{presets.map((p) => (
        <button key={p.id} className={`tile look ${value === p.id ? 'on' : ''} ${p.custom ? 'outline' : ''}`} data-look={p.id} onClick={() => onPick(p.id)} style={p.custom && value !== p.id ? { borderStyle: 'dashed', borderColor: 'var(--muted)' } : undefined}>
          <div className="gtitle" style={{ fontFamily: 'Fraunces, serif', fontSize: 20 }}>{p.title}</div>
          <div className="tiny muted" style={{ marginTop: 4 }}>{p.custom ? 'Choose everything yourself' : p.summary}</div>
        </button>
      ))}</div>
    </div>
  );
}

/** Section chip: "Soft femboy", "Soft femboy · 2 changes" or "Custom", with Reset to preset, Show changes and Switch look. */
export function PresetChip({ section, onChanged }: { section: string; onChanged?: () => void }) {
  const [a, setA] = useState<any>(null); const [open, setOpen] = useState(false); const [showChanges, setShowChanges] = useState(false);
  const [sw, setSw] = useState<{ id: string; mode: 'keep' | 'fresh'; preview?: any } | null>(null); const [toast, setToast] = useState<any>(null);
  const load = () => call('aesthetic').then(setA);
  useEffect(() => { load(); }, []);
  useEffect(() => { if (sw?.id) call('previewAestheticSwitch', sw.id, sw.mode).then((p: any) => setSw((x) => (x && x.id === sw.id && x.mode === sw.mode ? { ...x, preview: p } : x))); }, [sw?.id, sw?.mode]);
  if (!a?.presetId) return null;
  const chip = a.chips.find((c: any) => c.section === section); if (!chip) return null;
  const sec = a.chips.find((c: any) => c.section === section);
  const areas: Record<string, string[]> = { body: ['body', 'fitness_emphasis'], body_hair: ['body_hair'], skincare: ['skincare'], hair: ['hair'], makeup: ['makeup'], style: ['style', 'decor', 'lifestyle'] };
  const mine = a.changes.filter((c: any) => (areas[section] ?? []).includes(c.area));
  const fmt = (v: any) => (v == null ? 'none' : Array.isArray(v) ? v.join(', ') || 'none' : String(v).replace(/_/g, ' '));
  const done = () => { load(); onChanged?.(); };
  return (
    <span className="preset-chip-wrap" style={{ position: 'relative' }}>
      <button className="chip" data-preset-chip={section} onClick={() => setOpen(!open)}>{chip.label}</button>
      {open && <div className="card menu" style={{ position: 'absolute', right: 0, zIndex: 20, minWidth: 240, marginTop: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {a.presetId !== 'aes.custom' && <button disabled={!sec.changes} onClick={() => call('resetAestheticSection', section).then((r: any) => { setOpen(false); setToast({ text: `${sec.title} reset to ${a.title}`, undo: r.undo }); done(); })}>Reset to preset</button>}
        <button onClick={() => setShowChanges(!showChanges)}>Show changes</button>
        {showChanges && <div className="tiny" style={{ padding: '4px 8px' }}>{mine.length ? mine.map((c: any) => <div key={c.field}>{c.label}: {fmt(c.from)} → {fmt(c.to)}</div>) : <span className="muted">No changes.</span>}</div>}
        <button onClick={() => { setOpen(false); setSw({ id: a.presets.find((p: any) => p.id !== a.presetId)?.id, mode: 'keep' }); }}>Switch look…</button>
      </div>}
      {sw && <div className="modal-back" onClick={() => setSw(null)}><div className="card modal" onClick={(e) => e.stopPropagation()} data-shot="switch-look">
        <h2>{sw.preview?.title ?? 'Switch look'}</h2>
        <div className="opts" style={{ margin: '8px 0' }}>{a.presets.filter((p: any) => p.id !== a.presetId).map((p: any) => <button key={p.id} className={`opt ${sw.id === p.id ? 'on' : ''}`} onClick={() => setSw({ id: p.id, mode: sw.mode })}>{p.title}</button>)}</div>
        <label className="row small"><input type="radio" checked={sw.mode === 'keep'} onChange={() => setSw({ id: sw.id, mode: 'keep' })} /> Keep my changes</label>
        <label className="row small"><input type="radio" checked={sw.mode === 'fresh'} onChange={() => setSw({ id: sw.id, mode: 'fresh' })} /> Start fresh</label>
        <div className="small muted" style={{ margin: '8px 0' }}>{sw.preview?.summary ?? ''}</div>
        <div className="row"><div className="spacer" /><button onClick={() => setSw(null)}>Cancel</button><button className="primary" onClick={() => call('setAesthetic', sw.id, sw.mode).then(() => { setSw(null); done(); })}>Switch</button></div>
      </div></div>}
      {toast && <span className="toast small">{toast.text} <button onClick={() => call('restoreAestheticOverrides', toast.undo).then(() => { setToast(null); done(); })}>Undo</button> <button onClick={() => setToast(null)}>×</button></span>}
    </span>
  );
}

/** Settings card: one chip per section (Body goals, Body hair, Skincare, Hair, Makeup, Wardrobe). */
export function LookCard() {
  const [a, setA] = useState<any>(null); const [k, setK] = useState(0);
  useEffect(() => { call('aesthetic').then(setA); }, [k]);
  if (!a) return null;
  return (
    <div className="card" data-shot="look">
      <h2>Look</h2>
      <div className="tiny muted" style={{ margin: '4px 0 10px' }}>{a.presetId ? `Started from ${a.title}. Every option stays editable; changes are kept per section.` : 'No starting look chosen. Pick one in setup, or keep choosing everything yourself.'}</div>
      {a.chips.map((c: any) => <div key={c.section} className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}><span className="small">{c.title}</span><PresetChip key={`${c.section}-${k}`} section={c.section} onChanged={() => setK(k + 1)} /></div>)}
    </div>
  );
}
