import { useEffect, useState } from 'react';
import { call } from '../api';
import { PresetChip } from './Aesthetic';

const GOALS: [string, string][] = [['removed', 'Removed'], ['trimmed_light', 'Trimmed'], ['left_alone', 'Leave']];
const m = (s: string | null) => (s ? s.replace(/_/g, ' ') : '');

/** Body hair section (Goals): Simple (default: preset chips + summary) | Advanced (per-area grid). Same data in both. */
export function BodyHairSection({ notify }: { notify?: (t: string) => void }) {
  const [v, setV] = useState<any>(null); const [msg, setMsg] = useState('');
  const load = () => call('bodyHair').then(setV);
  useEffect(() => { load(); }, []);
  if (!v) return null;
  const say = (t: string) => { if (notify) notify(t); else { setMsg(t); setTimeout(() => setMsg(''), 1800); } };
  const step = (area: string, dir: 'more' | 'less') => call('stepBodyHairInterval', area, dir).then((r: any) => { setV(r); say(r.toast); });
  const adv = v.view === 'advanced';
  return (
    <section className="soft-card" style={{ marginBottom: 20 }} data-shot="body-hair">
      <div className="row"><h2>Body hair</h2><PresetChip section="body_hair" onChanged={load} /><div className="spacer" /><span className="small muted">{msg}</span>
        <div className="opts" role="tablist">{['simple', 'advanced'].map((x) => <button key={x} className={`opt ${v.view === x ? 'on' : ''}`} onClick={() => call('setBodyHairView', x).then(setV)}>{x === 'simple' ? 'Simple' : 'Advanced'}</button>)}</div></div>
      {!adv && <div>
        <div className="opts" style={{ margin: '10px 0' }}>{v.presets.map((p: any) => <button key={p.id} className={`opt ${(v.matched === p.id || (p.id === 'bhm.custom' && v.matched === 'custom')) ? 'on' : ''}`} onClick={() => p.id !== 'bhm.custom' ? call('setBodyHairPreset', p.id).then(setV) : call('setBodyHairView', 'advanced').then(setV)}>{p.title}</button>)}</div>
        {v.matched === 'custom' && <div className="tiny muted">Custom · <button className="ghost tiny" onClick={() => call('setBodyHairView', 'advanced').then(setV)}>Edit in Advanced</button></div>}
        <div className="list" style={{ gap: 4, marginTop: 6 }}>{v.summary.map((s: any) => (
          <div key={s.area} className="row small"><span className="grow">{s.text}</span><button className="ghost tiny" onClick={() => step(s.area, 'more')}>More often</button><button className="ghost tiny" onClick={() => step(s.area, 'less')}>Less often</button></div>
        ))}{!v.summary.length && <div className="small muted">No areas set. Pick a preset or use Advanced.</div>}</div>
      </div>}
      {adv && <div className="list" style={{ gap: 6, marginTop: 10 }}>{v.rows.map((r: any) => (
        <div key={r.area} className="row small" data-bh-area={r.area} style={{ flexWrap: 'wrap', gap: 8 }}>
          <span style={{ width: 80 }}>{r.label}{r.hardToReach && <div className="tiny muted">Hard to reach alone</div>}</span>
          <div className="opts">{GOALS.map(([g, l]) => <button key={g} className={`opt ${r.goal === g ? 'on' : ''}`} onClick={() => call('setBodyHairArea', r.area, { goal: g }).then(setV)}>{l}</button>)}</div>
          <select disabled={r.goal === 'left_alone'} value={r.method ?? ''} onChange={(e) => call('setBodyHairArea', r.area, { method: e.target.value }).then(setV)}>
            {r.goal === 'left_alone' ? <option value="">—</option> : (r.methods[r.goal] ?? []).map((x: string) => <option key={x} value={x}>{m(x)}</option>)}</select>
          {r.patchFirst && <span className="chip" style={{ color: 'var(--amber, #b7791f)' }}>Patch test first</span>}
          {r.suitability && <span className="tiny muted">{r.suitability}</span>}
          {r.goal !== 'left_alone' && r.interval_days && <><span className="muted">every {r.interval_days} day{r.interval_days === 1 ? '' : 's'}</span>
            <button className="ghost tiny" onClick={() => step(r.area, 'more')}>More often</button><button className="ghost tiny" onClick={() => step(r.area, 'less')}>Less often</button>
            <span className="tiny muted">{r.last_done ? `last done ${r.last_done} · ` : ''}next {r.next ?? '—'}</span></>}
        </div>
      ))}<div className="tiny muted">{v.footer}</div></div>}
    </section>
  );
}
