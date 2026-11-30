import { useEffect, useState } from 'react';
import { LookCard } from './Aesthetic';
import { call, bridge } from '../api';
import { minGoalKg, AllergenPicker } from './Setup';
import { applyTheme } from '../App';

const NUM_FIELDS: [string, string, string][] = [
  ['calorieTarget', 'Current target (kcal)', 'Compared against net (eaten − burned).'],
  ['calorieFloor', 'Minimum calorie floor (kcal)', 'Target, balancer and plans never go below this. Minimum accepted: 1200.'],
  ['tolerance', 'On-target tolerance (± kcal)', ''],
  ['sustainedDays', 'On-target days before a reduction', 'Consecutive logged days.'],
  ['reductionStep', 'Reduction step (kcal)', ''],
  ['overWindow', 'Over-target window (logged days)', ''],
  ['overDays', 'Over-target days that pause reduction', ''],
  ['balancerMaxAdjust', 'Weekly balancing max daily shift (kcal)', ''],
];
const PREF_LABELS: [string, string][] = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['snack', 'Snack'], ['dinner', 'Dinner'], ['snack2', 'Second snack'], ['fitness', 'Fitness'], ['sexual', 'Sexual'], ['morning', 'Morning routine'], ['midday', 'Midday routine'], ['evening', 'Evening routine'], ['custom', 'Other tracks']];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const THEMES: [string, string, string[]][] = [['crimson', 'Crimson', ['#22070f', '#b3203c', '#ff97b8']], ['rose', 'Rose', ['#fbf2ee', '#e597a8', '#8e2f5c']], ['lilac', 'Lilac', ['#f4f0fa', '#a58fd6', '#5d2c79']], ['night', 'Night', ['#1b1320', '#a991d6', '#ea93ba']]];
const PROG: [string, string][] = [['advanceEvery', 'Normal completions per duration increase'], ['levelStepPct', 'Duration increase per step (%)'], ['maxLevel', 'Maximum steps'], ['holdSessions', 'Extra sessions held after “not comfortable”'], ['stepBackCount', '“Not comfortable” ticks that step back'], ['stepBackWindow', '…within the last N sessions'], ['hipMobilitySessions', 'Hip-mobility sessions before hip-gated library entries unlock']];

export function SettingsView() {
  const [s, setS] = useState<any>(null);
  const [tracks, setTracks] = useState<any[]>([]);
  const [newTrack, setNewTrack] = useState('');
  const [path, setPath] = useState('');
  const [prog, setProg] = useState<any>(null);
  const [sched, setSched] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [theme, setTheme] = useState('crimson');
  const [showWhy, setShowWhy] = useState(true);
  const [showGames, setShowGames] = useState(true);
  const [pErr, setPErr] = useState('');
  const [schedErr, setSchedErr] = useState('');
  const [saved, setSaved] = useState('');
  const [lib, setLib] = useState<any>(null);
  const [pg, setPg] = useState<any>(null);
  const flash = (t = 'Saved') => { setSaved(t); setTimeout(() => setSaved(''), 1400); };
  const load = () => { call('getNutritionSettings').then(setS); call('listTracks', true).then(setTracks); };
  useEffect(() => { load(); bridge().dataPath().then(setPath); call('getProgressionSettings').then(setProg); call('getScheduleSettings').then(setSched); call('getProfile').then(setProfile); call('getAppearance').then((a: any) => { setTheme(a.theme); setShowWhy(a.showWhy !== false); setShowGames(a.showGames !== false); }); call('userLibraryStatus').then(setLib); call('getProgramme').then(setPg); }, []);
  if (!s || !sched || !prog || !profile) return null;
  const upd = (id: number, patch: any) => call('updateTrack', id, patch).then(load);
  const setBlock = (i: number, patch: any) => setSched({ ...sched, blocks: sched.blocks.map((b: any, k: number) => (k === i ? { ...b, ...patch } : b)) });
  return (
    <div>
      <div className="head"><h1>Settings</h1><div className="spacer" /><span className="small muted">{saved}</span></div>
      <div className="grid">
        <div className="card" data-shot="plan">
          <h2>Plan</h2>
          <div className="tiny muted" style={{ margin: '4px 0 10px' }}>The setup questionnaire builds the plan. Running it again rebuilds plans from today; logs are kept.</div>
          <div className="row"><a href="#/setup"><button className="primary">Re-run setup</button></a></div>
          <h3>Your library file</h3>
          {lib && <div className="small muted">{lib.entries} entries ({lib.active} active){lib.importedOn ? ` · imported ${lib.importedOn}` : ''} · hip-mobility sessions logged: {lib.hipSessions}/{lib.hipNeeded}</div>}
          <div className="row" style={{ marginTop: 8 }}><button onClick={() => bridge().importLibrary().then((r: any) => { if (r) { flash(`Imported ${r.entries} entries`); call('userLibraryStatus').then(setLib); } })}>Import library file…</button></div>
          <div className="tiny muted" style={{ marginTop: 4 }}>Imported as written into the local database. Re-importing updates matching entries.</div>
        </div>
        <LookCard />
        {pg && <AllergyCard pg={pg} onSaved={(r: any) => { setPg({ ...pg, ...r }); flash('Saved'); }} />}
        <PriceCard flash={flash} />
        <div className="card" data-shot="appearance">
          <h2>Appearance</h2>
          <div className="row" style={{ marginTop: 12, gap: 12 }}>
            {THEMES.map(([k, label, c]) => (
              <button key={k} type="button" aria-pressed={theme === k} className={`theme-swatch ${theme === k ? 'on' : ''}`} style={{ background: `linear-gradient(45deg, ${c[0]} 45%, ${c[1]} 45% 75%, ${c[2]} 75%)`, color: k === 'night' || k === 'crimson' ? '#fbeedd' : '#3b2232' }} onClick={() => { setTheme(k); applyTheme(k); call('setAppearance', { theme: k }); }}><span className="ts-name">{label}</span>{k === 'crimson' && <span className="ts-default">Default</span>}</button>
            ))}
          </div>
          <label className="row small" style={{ marginTop: 12 }} data-shot="why-toggle"><input type="checkbox" checked={showWhy} onChange={(e) => { setShowWhy(e.target.checked); call('setAppearance', { showWhy: e.target.checked }); }} /> Show “why” info buttons on scheduled items, the calorie target and goal milestones</label>
        </div>
        <div className="card">
          <h2>Day schedule</h2>
          <div className="row" style={{ marginTop: 10 }}>
            <label className="field">Wake<input type="time" value={sched.wake} onChange={(e) => setSched({ ...sched, wake: e.target.value })} /></label>
            <label className="field">Sleep<input type="time" value={sched.sleep} onChange={(e) => setSched({ ...sched, sleep: e.target.value })} /></label>
          </div>
          <h3>Default times</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 14px' }}>
            {PREF_LABELS.map(([k, l]) => <label key={k} className="row small" style={{ justifyContent: 'space-between' }}>{l}<input type="time" value={sched.prefs[k]} onChange={(e) => setSched({ ...sched, prefs: { ...sched.prefs, [k]: e.target.value } })} /></label>)}
          </div>
          <label className="row small" style={{ marginTop: 10 }}><input type="checkbox" checked={!!sched.mealsAnytime} onChange={(e) => setSched({ ...sched, mealsAnytime: e.target.checked })} /> Meals unscheduled: list them under “Anytime” instead of at a time (still counted and tickable)</label>
          <h3>Blocked times</h3>
          <div className="tiny muted" style={{ marginBottom: 6 }}>Standard (e.g. work): meals can be placed inside it, nothing else (no fitness, warm-ups or sessions). Hard: nothing is placed inside, meals included. An end before the start runs past midnight.</div>
          <div className="list" style={{ gap: 8 }} data-shot="blocks">
            {sched.blocks.map((b: any, i: number) => (
              <div key={b.id || i} className="row">
                <input value={b.label} onChange={(e) => setBlock(i, { label: e.target.value })} style={{ width: 110 }} />
                <span className="days">{DAYS.map((d, k) => <button key={k} className={b.days.includes(k + 1) ? 'on' : ''} onClick={() => setBlock(i, { days: b.days.includes(k + 1) ? b.days.filter((x: number) => x !== k + 1) : [...b.days, k + 1] })}>{d}</button>)}</span>
                <input type="time" value={b.start} onChange={(e) => setBlock(i, { start: e.target.value })} />
                <input type="time" value={b.end} onChange={(e) => setBlock(i, { end: e.target.value })} />
                <select value={b.type ?? 'standard'} onChange={(e) => setBlock(i, { type: e.target.value })} title="Standard: meals can go inside, nothing else. Hard: nothing inside."><option value="standard">Standard (meals OK)</option><option value="hard">Hard (nothing)</option></select>
                <button className="ghost small" onClick={() => setSched({ ...sched, blocks: sched.blocks.filter((_: any, k: number) => k !== i) })}>×</button>
              </div>
            ))}
            <div className="row"><button onClick={() => setSched({ ...sched, blocks: [...sched.blocks, { id: '', label: 'Work', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00', type: 'standard' }] })}>Add blocked time</button><div className="spacer" />
              <button className="primary" onClick={() => call('updateScheduleSettings', sched).then((r: any) => { setSched(r); setSchedErr(''); flash(); }).catch((e: any) => setSchedErr(String(e?.message ?? e).replace(/^.*Error: /, '')))}>Save schedule</button></div>
            {schedErr && <div className="small" role="alert" style={{ marginTop: 6 }}>{schedErr}</div>}
          </div>
        </div>
        <div className="card">
          <h2>Nutrition</h2>
          <div className="list" style={{ gap: 10, marginTop: 10 }}>
            {NUM_FIELDS.map(([k, label, hint]) => (
              <label key={k} className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                <span><span>{label}</span>{hint && <div className="tiny muted">{hint}</div>}</span>
                <input type="number" value={s[k]} onChange={(e) => setS({ ...s, [k]: +e.target.value })} style={{ width: 90 }} />
              </label>
            ))}
            <label className="row"><input type="checkbox" checked={s.balancerEnabled} onChange={(e) => setS({ ...s, balancerEnabled: e.target.checked })} /> Weekly balancing</label>
            <div className="row"><button className="primary" onClick={() => call('updateNutritionSettings', s).then((r: any) => { setS(r); flash(); })}>Save</button></div>
          </div>
        </div>
        <div className="card">
          <h2>Profile & goal</h2>
          <div className="row" style={{ marginTop: 10 }}>
            <label className="field">Name<input value={profile.name ?? ''} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
            <label className="field">Goal weight (kg)<input type="number" step="0.1" value={profile.goalWeight ?? ''} onChange={(e) => setProfile({ ...profile, goalWeight: e.target.value === '' ? null : +e.target.value })} /></label>
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="primary" onClick={() => call('saveProfile', profile).then(() => { setPErr(''); flash(); }).catch((e: any) => setPErr(String(e?.message ?? e).replace(/^.*Error: /, '')))}>Save</button>
            {minGoalKg(profile.heightCm) != null && <span className="tiny muted">Lowest goal weight: {minGoalKg(profile.heightCm)} kg (BMI 18.5)</span>}
            {pErr && <span className="small" style={{ color: 'var(--danger, #b23a48)' }}>{pErr}</span>}
            <button onClick={() => (location.hash = '#/setup')}>Run setup again</button>
          </div>
        </div>
        <div className="card" data-shot="progression">
          <h2>Progression</h2>
          <div className="tiny muted" style={{ margin: '4px 0 10px' }}>Completed days needed before each track’s sessions step up.</div>
          {tracks.filter((t) => !t.archived).map((t) => (
            <div key={t.id} className="row" style={{ marginBottom: 8 }}>
              <span style={{ width: 90 }}>{t.name}</span>
              {t.thresholds.map((v: number, i: number) => (
                <input key={`${t.id}-${i}-${v}`} type="number" min={1} defaultValue={v} title={`Step ${i + 1} → ${i + 2}`} style={{ width: 58 }} onBlur={(e) => { const th = [...t.thresholds]; th[i] = +e.target.value || 1; if (th[i] !== v) upd(t.id, { thresholds: th }); }} />
              ))}
              <span className="tiny muted">days</span>
            </div>
          ))}
          <h3>Sexual track · comfort</h3>
          <label className="row small" style={{ margin: '8px 0' }}><input type="checkbox" checked={showGames} onChange={(e) => { setShowGames(e.target.checked); call('setAppearance', { showGames: e.target.checked }); }} /> Show Games section</label>
          <div className="list" style={{ gap: 8 }}>
            {PROG.map(([k, label]) => (
              <label key={k} className="row" style={{ justifyContent: 'space-between' }}><span className="small">{label}</span><input type="number" min={0} value={prog[k]} onChange={(e) => setProg({ ...prog, [k]: +e.target.value })} style={{ width: 80 }} /></label>
            ))}
            <div className="row"><button className="primary" onClick={() => call('updateProgressionSettings', prog).then((r: any) => { setProg(r); flash(); })}>Save</button></div>
          </div>
        </div>
        <div className="card">
          <h2>Tracks</h2>
          <table style={{ marginTop: 8 }}>
            <thead><tr><th>Name</th><th>Steps</th><th>Session size</th><th>Shown</th></tr></thead>
            <tbody>
              {tracks.map((t) => (
                <tr key={t.id}>
                  <td><input defaultValue={t.name} key={`${t.id}-${t.name}`} onBlur={(e) => e.target.value.trim() && e.target.value !== t.name && upd(t.id, { name: e.target.value.trim() })} /></td>
                  <td><input type="number" min={1} max={12} defaultValue={t.maxPhase} key={`${t.id}-m${t.maxPhase}`} style={{ width: 60 }} onBlur={(e) => +e.target.value !== t.maxPhase && upd(t.id, { maxPhase: +e.target.value || 1 })} /></td>
                  <td>{t.kind === 'nutrition' ? <span className="small muted">—</span> : <input type="number" min={0} defaultValue={t.sessionSize} key={`${t.id}-s${t.sessionSize}`} style={{ width: 60 }} title="0 = automatic" onBlur={(e) => +e.target.value !== t.sessionSize && upd(t.id, { sessionSize: +e.target.value })} />}</td>
                  <td><input type="checkbox" checked={!t.archived} onChange={(e) => upd(t.id, { archived: !e.target.checked })} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="tiny muted" style={{ marginTop: 6 }}>Session size 0 = automatic.</div>
          <div className="row" style={{ marginTop: 12 }}>
            <input placeholder="New track name" value={newTrack} onChange={(e) => setNewTrack(e.target.value)} style={{ flex: 1 }} />
            <button onClick={() => newTrack.trim() && call('addTrack', newTrack.trim()).then(() => { setNewTrack(''); load(); })}>Add track</button>
          </div>
        </div>
        <div className="card">
          <h2>Data</h2>
          <div className="tiny muted" style={{ margin: '8px 0', wordBreak: 'break-all' }}>{path}</div>
          <div className="tiny muted" style={{ marginBottom: 8 }}>Stored only on this computer. The app makes no network requests.</div>
          <div className="row"><button onClick={() => bridge().openData()}>Open data folder</button><button onClick={() => bridge().backup()}>Back up database…</button></div>
        </div>
      </div>
    </div>
  );
}

/** Stale-price field: empty = no change (nothing saved); whole days in range only, never rounded. */
export function staleDaysInput(v: string, r: { min: number; max: number }): { value: number | null } | { error: string } {
  const t = String(v ?? '').trim(); if (t === '') return { value: null };
  if (!/^\d+$/.test(t)) return { error: `Enter whole days from ${r.min} to ${r.max}.` };
  const n = Number(t); if (n < r.min || n > r.max) return { error: `Enter whole days from ${r.min} to ${r.max}.` };
  return { value: n };
}
function PriceCard({ flash }: { flash: (m: string) => void }) {
  const [r, setR] = useState<any>(null);
  const [v, setV] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { call('getRecommendationSettings').then((x: any) => { setR(x); setV(String(x.staleDays)); }); }, []);
  if (!r) return null;
  const save = (n: number | null) => call('updateRecommendationSettings', { staleDays: n }).then((x: any) => { setR(x); setV(String(x.staleDays)); setErr(''); flash('Saved'); }).catch((e: any) => setErr(String(e?.message ?? e)));
  return (
    <div className="card" data-shot="stale-price">
      <h2>Product prices</h2>
      <label className="field">Show “may have changed” after (days)<input type="text" inputMode="numeric" value={v} onChange={(e) => { setV(e.target.value); setErr(''); }} style={{ width: 80 }} data-stale-days autoComplete="off" /></label>
      <div className="tiny muted">{r.min} to {r.max} days. Default {r.default}. Used by Recommendations and Compare.</div>
      {err && <div className="small" role="alert">{err}</div>}
      <div className="row" style={{ marginTop: 8 }}><button className="primary" onClick={() => { const r2 = staleDaysInput(v, r); if ('error' in r2) setErr(r2.error); else if (r2.value != null) save(r2.value); }}>Save</button>{r.staleDays !== r.default && <button className="ghost" onClick={() => save(null)}>Use default</button>}</div>
    </div>
  );
}
function AllergyCard({ pg, onSaved }: { pg: any; onSaved: (r: any) => void }) {
  const [opts, setOpts] = useState<{ id: string; label: string }[]>([]);
  const [ids, setIds] = useState<string[]>(pg.allergies ?? []);
  const [text, setText] = useState<string>((pg.allergyText ?? []).join(', '));
  useEffect(() => { call('allergenOptions').then(setOpts); }, []);
  return (
    <div className="card" data-shot="allergies">
      <h2>Allergies</h2>
      <AllergenPicker options={opts} value={ids} onChange={setIds} />
      <label className="field" style={{ width: '100%' }}>Other foods to exclude (whole words)<input value={text} onChange={(e) => setText(e.target.value)} style={{ width: '100%' }} /></label>
      {(pg.allergyReview ?? []).map((r: any) => <div key={r.word} className="tiny muted">“{r.word}” now excludes {r.mappedTo.map((m: string) => opts.find((o) => o.id === m)?.label ?? m).join(' and ')}. Untick any that don’t apply.</div>)}
      <div className="row" style={{ marginTop: 8 }}><button className="primary" onClick={() => call('setAllergies', ids, text).then(onSaved)}>Save allergies</button></div>
    </div>
  );
}
