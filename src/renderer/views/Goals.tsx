import { useEffect, useState } from 'react';
import { PresetChip } from './Aesthetic';
import { BodyHairSection } from './BodyHair';
import { bridge, call, fmtDate, isoToday } from '../api';
import { Empty } from '../icons';
import { HairPicker, HairGlyph } from './HairPicker';
import { MiniRing } from './Today';
import { Why } from './Why';

export function GoalsView({ focus }: { focus?: number }) {
  const [goals, setGoals] = useState<any[]>([]);
  const [hair, setHair] = useState<any>(null);
  const [presets, setPresets] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [picking, setPicking] = useState(false);
  const [adding, setAdding] = useState(false);
  const [hairSuggest, setHairSuggest] = useState<any>(null);
  const load = () => { call('goalsOverview').then(setGoals); call('hairGoal').then(setHair); call('aesthetic').then((a: any) => setHairSuggest(a.hairSuggest)); };
  useEffect(() => { load(); call('hairPresets').then(setPresets); call('goalTemplates').then(setTemplates); }, []);
  useEffect(() => { if (focus) setTimeout(() => document.getElementById(`goal-${focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }, [focus, goals.length]);
  const hairGoalRow = goals.find((g) => (g.templateId ?? '').startsWith('hair:'));
  const others = goals.filter((g) => g !== hairGoalRow);
  return (
    <div style={{ maxWidth: 1100 }}>
      <div className="page-hero"><h1>Goals</h1><PresetChip section="body" /><div className="small muted">Long-term goals. Their daily tasks appear on the Today timeline.</div></div>
      <section className="soft-card" style={{ marginBottom: 20 }} id={hairGoalRow ? `goal-${hairGoalRow.id}` : undefined} data-shot="hair-goal">
        {hair && !picking ? <HairDetail hair={hair} goal={hairGoalRow} reload={load} onChange={() => setPicking(true)} /> : (
          <div><div className="row"><h2>Hair goal</h2><div className="spacer" />{hair && <button className="ghost" onClick={() => setPicking(false)}>Cancel</button>}</div>
            <HairPicker presets={presets} value={hair?.preset.id ?? null} currentCm={hair?.currentCm ?? null} suggest={hairSuggest} onPick={(id) => call('setHairPreset', id).then(() => { setPicking(false); load(); })} /></div>
        )}
      </section>
      <BodyHairSection />
      <div className="row" style={{ marginBottom: 10 }}><h2>Other goals</h2><div className="spacer" /><button className="primary" onClick={() => setAdding(!adding)}>{adding ? 'Close' : '+ Add goal'}</button></div>
      {adding && <AddGoal templates={templates} existing={goals} done={() => { setAdding(false); load(); }} />}
      {others.length === 0 && !adding && <Empty text="No other goals yet." seed={4} />}
      <div className="goal-grid">{others.map((g) => <GoalCard key={g.id} g={g} reload={load} focus={focus === g.id} />)}</div>
    </div>
  );
}

function HairDetail({ hair, goal, reload, onChange }: any) {
  const p = hair.preset; const st = hair.plan.stage;
  const [len, setLen] = useState('');
  return (
    <div>
      <div className="row" style={{ gap: 14 }}>
        <HairGlyph id={p.id} size={56} />
        <div className="grow"><div className="eyebrow" style={{ marginBottom: 2 }}>Hair goal{p.reference ? ' · your reference look' : ''}</div><h2 style={{ fontSize: 24 }}>{p.name}</h2><div className="small muted">{p.summary}</div></div>
        <button onClick={onChange}>Change style</button>
      </div>
      <div className="row" style={{ marginTop: 14, gap: 20 }}>
        <div><div className="eyebrow">Now</div><div className="display" style={{ fontSize: 22 }}>{hair.currentCm ?? '—'} cm</div></div>
        <div><div className="eyebrow">Target</div><div className="display" style={{ fontSize: 22 }}>{p.targetCm} cm</div></div>
        <div><div className="eyebrow">Estimate</div><div className="display" style={{ fontSize: 22 }}>{st.reached ? 'reached' : fmtDate(hair.eta, { month: 'short', year: 'numeric' })}</div><div className="tiny muted">{hair.ownRate ? `your logged rate ${hair.ownRate} cm/month` : 'average 1.25 cm/month'}</div></div>
        <div className="spacer" />
        <div className="row"><input type="number" step="0.5" placeholder="cm" value={len} onChange={(e) => setLen(e.target.value)} style={{ width: 80 }} /><button onClick={() => len && call('addMeasurement', { date: isoToday(), kind: 'Hair length', value: +len, unit: 'cm' }).then(() => { setLen(''); reload(); })}>Log length</button></div>
      </div>
      <h3>Growth stages</h3>
      <div className="stages">{p.stages.map((s: any, i: number) => (
        <div key={s.name} className={`stage ${i === st.index ? 'cur' : i < st.index ? 'past' : ''}`}><b>{s.name}</b><div className="tiny muted">until {s.untilCm} cm</div><div style={{ marginTop: 4 }}>{s.look}</div></div>
      ))}</div>
      <div className="split2">
        <div><h3>At the next trim, ask for</h3><div className="verbatim" style={{ marginTop: 0 }}>{st.stage.ask}</div>
          <h3>Styling now</h3><p className="small">{st.stage.styling}</p>
          <h3>Full style routine</h3><ol className="small" style={{ paddingLeft: 18, margin: 0 }}>{p.stylingSteps.map((s: string, i: number) => <li key={i}>{s}</li>)}</ol>
          <div className="tiny muted" style={{ marginTop: 8 }}>Trim every {Math.round(p.trimEveryDays / 7)} weeks. Minimum length: top {p.minLengthCm.top} · fringe {p.minLengthCm.fringe} · sides {p.minLengthCm.sides} · back {p.minLengthCm.back} cm.</div>
        </div>
        <div><h3>Products</h3><div className="chips">{hair.plan.products.map((x: any) => <span key={x.name} className="chip">{x.owned ? '✓ ' : ''}{x.name}</span>)}</div>
          <h3>Works best when</h3><p className="small">{p.worksBestWhen}</p>
          <div className="kv small">
            <div><span className="tiny muted">Hair types</span><div>{p.suits.hairTypes.join(', ')}</div></div>
            <div><span className="tiny muted">Face shapes</span><div>{p.suits.faceShapes.join(', ')}</div></div>
            <div><span className="tiny muted">Length needed</span><div>{p.suits.lengthNeeded}</div></div>
            <div><span className="tiny muted">Upkeep</span><div>{p.suits.upkeep}</div></div>
            <div><span className="tiny muted">Settings</span><div>{p.suits.settings.join(', ')}</div></div>
          </div>
        </div>
      </div>
      {goal && <><h3>Milestones</h3><Milestones g={goal} reload={reload} /><h3>Photo progress</h3><GoalPhotos g={goal} reload={reload} area="hair" /></>}
    </div>
  );
}

function Milestones({ g, reload }: any) {
  const [showWhy, setShowWhy] = useState(true);
  useEffect(() => { call('getAppearance').then((a: any) => setShowWhy(a.showWhy !== false)); }, []);
  return <div className="list">{g.milestones.map((m: any) => (
    <div key={m.id} className={`erow ${m.reached ? 'done' : ''}`} style={{ paddingLeft: 0 }}>
      <input type="checkbox" checked={m.reached} disabled={m.auto && m.reached} title={m.auto ? 'Updates from your logs; tick to mark it done anyway' : 'Tick when done'} onChange={() => call('toggleMilestone', g.id, m.id).then(reload)} />
      <div className="grow"><span className="name">{m.label}</span> <span className="tiny muted">{m.detail}</span></div>
      {showWhy && <Why text={m.why} />}
    </div>
  ))}</div>;
}
function GoalPhotos({ g, reload, area }: any) {
  const ph = g.photos ?? [];
  const then = ph[0], now = ph.length > 1 ? ph[ph.length - 1] : null;
  return (
    <div>
      {ph.length === 0 ? <div className="small muted">No photos linked to this goal.</div> : (
        <div className="compare" style={{ maxWidth: 420 }}>
          <figure><img src={`localimg://p/${encodeURIComponent(then.filePath)}`} /><figcaption>Then · {fmtDate(then.date, { day: 'numeric', month: 'short', year: 'numeric' })}</figcaption></figure>
          {now ? <figure><img src={`localimg://p/${encodeURIComponent(now.filePath)}`} /><figcaption>Now · {fmtDate(now.date, { day: 'numeric', month: 'short', year: 'numeric' })}</figcaption></figure> : <div className="small muted" style={{ alignSelf: 'center' }}>Add another photo to compare.</div>}
        </div>
      )}
      <button className="ghost small" style={{ marginTop: 6 }} onClick={() => bridge().addPhoto(isoToday(), '', { area, goalId: g.id }).then(reload)}>+ Add photo</button>
    </div>
  );
}

function GoalCard({ g, reload, focus }: any) {
  const [open, setOpen] = useState(focus);
  const [val, setVal] = useState('');
  const [fix, setFix] = useState({ direction: g.inputs?.direction ?? '', target: g.inputs?.belowBmi ? '' : String(g.target ?? '') });
  const [fixErr, setFixErr] = useState('');
  return (
    <div className={`soft-card goal-big ${g.status === 'done' ? 'muted' : ''}`} id={`goal-${g.id}`}>
      <div className="row" style={{ cursor: 'pointer' }} onClick={() => setOpen(!open)}>
        <MiniRing p={g.progress} size={46} />
        <div className="grow"><div className="gtitle" style={{ fontSize: 15 }}>{g.title}</div><div className="tiny muted">{g.reached}/{g.total} milestones{g.next ? ` · next: ${g.next.label}` : ''}</div></div>
        <span className="tiny muted">{open ? '▾' : '▸'}</span>
      </div>
      {open && <div style={{ marginTop: 10 }}>
        {g.attention && <div className="small" role="alert" style={{ marginBottom: 8 }}>{g.attention}</div>}
        {g.needsEdit && <div className="row" style={{ marginBottom: 8 }}>
          <select value={fix.direction} onChange={(e) => setFix({ ...fix, direction: e.target.value })}><option value="">Direction</option><option value="up">Increase to</option><option value="down">Decrease to</option></select>
          <input type="number" placeholder="target" value={fix.target} onChange={(e) => setFix({ ...fix, target: e.target.value })} style={{ width: 90 }} />
          <button onClick={() => call('updateGoalTarget', g.id, { direction: fix.direction, target: fix.target === '' ? null : +fix.target }).then(() => { setFixErr(''); reload(); }).catch((e: any) => setFixErr(String(e?.message ?? e).replace(/^.*Error: /, '')))}>Save</button>
          {fixErr && <span className="small" role="alert">{fixErr}</span>}
        </div>}
        <Milestones g={g} reload={reload} />
        {g.kind === 'number' && <div className="row" style={{ marginTop: 8 }}>
          <span className="small muted">Latest: {g.values.length ? `${g.values[g.values.length - 1].value} ${g.unit}` : '—'}{g.target != null ? ` · target ${g.target} ${g.unit}` : ''}</span><div className="spacer" />
          <input type="number" value={val} onChange={(e) => setVal(e.target.value)} placeholder={g.unit || 'value'} style={{ width: 80 }} />
          <button onClick={() => val && call('addGoalValue', g.id, isoToday(), +val).then(() => { setVal(''); reload(); })}>Log</button>
        </div>}
        {g.pulls?.length > 0 && <><h3>Daily tasks from this goal</h3><div className="chips">{g.pulls.map((p: any) => <span key={p.contentId} className="chip">{p.title}</span>)}</div></>}
        <h3>Photos</h3><GoalPhotos g={g} reload={reload} area="" />
        <div className="row" style={{ marginTop: 10 }}><div className="spacer" />
          <button className="ghost small" onClick={() => call('setGoalStatus', g.id, g.status === 'done' ? 'active' : 'done').then(reload)}>{g.status === 'done' ? 'Reopen' : 'Mark done'}</button>
          <button className="ghost small" onClick={() => confirm(`Delete “${g.title}”?`) && call('deleteGoal', g.id).then(reload)}>Delete</button>
        </div>
      </div>}
    </div>
  );
}

function AddGoal({ templates, existing, done }: any) {
  const [custom, setCustom] = useState({ title: '', progressType: 'checklist', unit: '', target: '', milestones: '', track: 'lifestyle', trackDays: '', entryTimes: '10', direction: '', start: '' });
  const [err, setErr] = useState('');
  const [entryIds, setEntryIds] = useState<number[]>([]);
  const [tracks, setTracks] = useState<any[]>([]);
  const [entries, setEntries] = useState<any[]>([]);
  useEffect(() => { call('listTracks').then(setTracks); }, []);
  useEffect(() => { const t = tracks.find((x) => x.kind === custom.track); if (t) call('listEntries', t.id).then((es: any[]) => setEntries(es.filter((e) => !e.eligibleReason || e.eligibleReason === 'phase'))); setEntryIds([]); }, [custom.track, tracks.length]);
  const have = new Set(existing.map((g: any) => g.templateId));
  return (
    <div className="soft-card" style={{ marginBottom: 16 }} data-shot="goal-add">
      <h3 style={{ marginTop: 0 }}>Templates</h3>
      <div className="tiles">{templates.map((t: any) => (
        <button key={t.id} className="tile" disabled={have.has(t.id)} onClick={() => call('addGoal', { templateId: t.id }).then(done)}>
          <div className="gtitle">{t.title}</div><div className="tiny muted">{t.milestones.length} milestones · {t.track}{have.has(t.id) ? ' · added' : ''}</div>
        </button>
      ))}</div>
      <h3>Custom goal</h3>
      <div className="row">
        <input placeholder="Goal" value={custom.title} onChange={(e) => setCustom({ ...custom, title: e.target.value })} style={{ flex: 1, minWidth: 200 }} />
        <select value={custom.track} onChange={(e) => setCustom({ ...custom, track: e.target.value })}>{tracks.map((t) => <option key={t.id} value={t.kind}>{t.name}</option>)}</select>
        <select value={custom.progressType} onChange={(e) => setCustom({ ...custom, progressType: e.target.value })}><option value="checklist">Checklist</option><option value="number">Number</option><option value="photo">Photo</option></select>
        {custom.progressType === 'number' && <><input type="number" placeholder="current" title="Current value: sets the direction" value={custom.start} onChange={(e) => setCustom({ ...custom, start: e.target.value })} style={{ width: 80 }} /><select value={custom.direction} onChange={(e) => setCustom({ ...custom, direction: e.target.value })}><option value="">From current</option><option value="up">Increase to</option><option value="down">Decrease to</option></select><input placeholder="unit" value={custom.unit} onChange={(e) => setCustom({ ...custom, unit: e.target.value })} style={{ width: 70 }} /><input type="number" placeholder="target" value={custom.target} onChange={(e) => setCustom({ ...custom, target: e.target.value })} style={{ width: 90 }} /></>}
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <label className="small muted row">Auto milestone: completed days on this track <input type="number" min={1} value={custom.trackDays} onChange={(e) => setCustom({ ...custom, trackDays: e.target.value })} style={{ width: 70 }} /></label>
        <label className="small muted row">Linked entries done × <input type="number" min={1} value={custom.entryTimes} onChange={(e) => setCustom({ ...custom, entryTimes: e.target.value })} style={{ width: 60 }} /></label>
      </div>
      {entries.length > 0 && <div className="opts" style={{ marginTop: 6, maxHeight: 120, overflow: 'auto' }}>{entries.map((e) => <button key={e.id} className={`opt ${entryIds.includes(e.id) ? 'on' : ''}`} onClick={() => setEntryIds(entryIds.includes(e.id) ? entryIds.filter((x) => x !== e.id) : [...entryIds, e.id])}>{e.name}</button>)}</div>}
      <textarea placeholder="Milestones, one per line" value={custom.milestones} onChange={(e) => setCustom({ ...custom, milestones: e.target.value })} style={{ marginTop: 8 }} />
      <div className="row" style={{ marginTop: 8 }}><div className="spacer" /><button className="primary" disabled={!custom.title.trim()} onClick={() => call('addGoal', { title: custom.title, progressType: custom.progressType, unit: custom.unit, target: custom.target === '' ? null : +custom.target, milestones: custom.milestones.split('\n').map((l) => ({ label: l })), track: custom.track, trackDays: custom.trackDays ? +custom.trackDays : undefined, entryIds, entryTimes: +custom.entryTimes || 10, direction: custom.direction, start: custom.start === '' ? null : +custom.start }).then(() => { setErr(''); done(); }).catch((e: any) => setErr(String(e?.message ?? e).replace(/^.*Error: /, '')))}>Add custom goal</button></div>
      {err && <div className="small" role="alert" style={{ marginTop: 6 }}>{err}</div>}
    </div>
  );
}
