import { useEffect, useMemo, useState } from 'react';
import { call, bridge } from '../api';
import { EmptyArt } from '../icons';
import { HairPicker } from './HairPicker';
import { LookPicker } from './Aesthetic';

/** Setup questionnaire (29 questions from the content) plus items owned, hair goal, goals and optional body stats. Re-runnable from Settings. */
const SECTIONS: { id: string; title: string; qs: string[] }[] = [
  { id: 'basics', title: 'Basics', qs: ['q.time_per_day', 'q.tracks_on', 'q.lifestyle_areas'] },
  { id: 'look', title: 'Skin, hair, body hair', qs: ['q.skin_type', 'q.skin_concerns', 'q.skin_conditions', 'q.hair_type', 'q.hair_length_cm', 'q.length_goal', 'q.scalp', 'q.skin_tone'] },
  { id: 'move', title: 'Fitness and food', qs: ['q.fitness_level', 'q.fitness_limits', 'q.diet', 'q.allergies', 'q.eating_disorder', 'q.cal_floor', 'q.cal_target'] },
  { id: 'life', title: 'Style, room, voice', qs: ['q.style_direction', 'q.style_budget', 'q.decor_style', 'q.decor_budget', 'q.renting', 'q.voice_goal', 'q.voice_issues'] },
  { id: 'sexual', title: 'Sexual wellness', qs: ['q.pelvic_symptoms', 'q.gear_materials'] },
];
const BH_AREAS = ['face', 'underarms', 'chest', 'arms', 'legs', 'bikini', 'back'];
const label = (s: string) => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

export function SetupView({ onDone }: { onDone: () => void }) {
  const [data, setData] = useState<any>(null);
  const [a, setA] = useState<Record<string, any>>({});
  const [extra, setExtra] = useState<any>({ name: '', itemIds: [] as number[], goalTemplates: [] as string[], hairPreset: null, body: {} });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [preview, setPreview] = useState<any>(null);
  const [look, setLook] = useState<{ id: string | null; title: string | null; filled: Record<string, any>; hairAlternates?: string[] }>({ id: null, title: null, filled: {} });
  useEffect(() => { call('aesthetic').then((x: any) => setLook((l) => ({ ...l, id: x.presetId, title: x.title }))); }, []);
  const pickLook = async (id: string) => {
    const fill: any = await call('presetSetupFill', id, a['q.skin_type'] ?? null);
    const title = (await call('aesthetic') as any).presets.find((p: any) => p.id === id)?.title ?? null;
    if (!fill) { setLook({ id, title, filled: {}, hairAlternates: [] }); return; }
    setA((x) => ({ ...x, ...fill.answers }));
    setExtra((x: any) => ({ ...x, hairPreset: fill.hairPreset ?? x.hairPreset, goalTemplates: fill.goalTemplates, bodyHairPreset: fill.bodyHairPreset ?? x.bodyHairPreset }));
    setLook({ id, title, filled: { ...fill.answers, hairPreset: fill.hairPreset, goalTemplates: fill.goalTemplates, bodyHairPreset: fill.bodyHairPreset }, hairAlternates: fill.hairAlternates ?? [] });
  };
  useEffect(() => {
    call('setupQuestions').then((d: any) => {
      setData(d);
      setA({ 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], ...d.answers });
      call('getProfile').then((p: any) => setExtra((x: any) => ({ ...x, ...d.extra, name: d.extra?.name ?? p.name ?? '', itemIds: d.extra?.itemIds ?? d.items.filter((i: any) => i.available).map((i: any) => i.id), hairPreset: d.currentHairPreset ?? d.extra?.hairPreset ?? null })));
    });
  }, []);
  const visible = useMemo(() => new Set((data?.questions ?? []).filter((q: any) => qVisible(q.id, a)).map((q: any) => q.id)), [data, a]);
  useEffect(() => { if (data) call('previewQuestionnaire', a).then(setPreview); }, [a, data]);
  if (!data) return null;
  const qById = new Map<string, any>(data.questions.map((q: any) => [q.id, q]));
  const hairOn = (a['q.tracks_on'] ?? []).includes('lifestyle') && (a['q.lifestyle_areas'] ?? []).includes('haircare');
  const bhOn = (a['q.tracks_on'] ?? []).includes('lifestyle') && (a['q.lifestyle_areas'] ?? []).includes('body-hair');
  const steps = [{ kind: 'look', id: 'look', title: 'Starting look' }, ...SECTIONS.filter((s) => s.qs.some((id) => visible.has(id))).map((s) => ({ kind: 'qs', ...s })),
    { kind: 'items', id: 'items', title: 'What you have' }, ...(hairOn ? [{ kind: 'hair', id: 'hair', title: 'Hair goal' }] : []), { kind: 'goals', id: 'goals', title: 'Goals' }, ...(bhOn ? [{ kind: 'bodyhair', id: 'bodyhair', title: 'Body hair' }] : []), { kind: 'review', id: 'review', title: 'Review' }];
  const cur: any = steps[Math.min(step, steps.length - 1)];
  const set = (id: string, v: any) => setA((x) => ({ ...x, [id]: v }));
  const save = async () => {
    const errs: string[] = await call('validateSetup', a);
    setErrors(errs); if (errs.length) return;
    const r: any = await call('applySetup', a, { ...extra, aestheticPreset: look.id, hairPreset: hairOn ? extra.hairPreset : null, body: extra.body && [extra.body.weightKg, extra.body.goalWeight, extra.body.heightCm].some((v) => v != null && v !== '') ? extra.body : undefined });
    if (r.ok) onDone(); else setErrors(r.errors);
  };
  const progs = new Set(preview?.programmes ?? []);
  return (
    <div className="setup-wrap">
      <div className="card setup wide" data-shot="setup">
        <div className="row" style={{ justifyContent: 'space-between' }}><div><div className="big">Setup</div><div className="small muted">Answers build the plan. You can run this again from Settings.</div></div><EmptyArt seed={7} /></div>
        <div className="steps-nav">{steps.map((s, i) => <span key={s.id} className={i === step ? 'on' : ''} onClick={() => setStep(i)} style={{ cursor: 'pointer' }}>{s.title}</span>)}</div>
        {cur.kind === 'look' && <LookPicker value={look.id} onPick={pickLook} />}
        {cur.kind === 'qs' && <div className="qsec">
          {cur.id === 'basics' && <div className="q"><div className="qlabel">Name or initial (optional)</div><input value={extra.name} onChange={(e) => setExtra({ ...extra, name: e.target.value })} /></div>}
          {cur.qs.filter((id: string) => visible.has(id) && qById.has(id)).map((id: string) => <Question key={id} q={qById.get(id)} v={a[id]} set={(v: any) => set(id, v)} a={a} setA={setA} allergenOptions={data.allergenOptions} from={look.title && id in look.filled && JSON.stringify(look.filled[id]) === JSON.stringify(a[id]) ? look.title : null} />)}
          {cur.id === 'move' && (a['q.tracks_on'] ?? []).includes('nutrition') && <BodyStats extra={extra} setExtra={setExtra} />}
          {cur.id === 'sexual' && <LibraryImport />}
        </div>}
        {cur.kind === 'items' && <Items data={data} extra={extra} setExtra={setExtra} progs={progs} />}
        {cur.kind === 'hair' && <HairPicker presets={data.hairPresets} value={extra.hairPreset} onPick={(id) => setExtra({ ...extra, hairPreset: id })} currentCm={Number(a['q.hair_length_cm']) || null} suggest={look.title && (look.hairAlternates?.length || look.filled.hairPreset) ? { look: look.title, default: look.filled.hairPreset ?? null, alternates: look.hairAlternates ?? [] } : null} />}
        {cur.kind === 'goals' && <div className="tiles">{data.goalTemplates.map((g: any) => {
          const on = extra.goalTemplates.includes(g.id);
          return <button key={g.id} className={`tile ${on ? 'on' : ''}`} onClick={() => setExtra({ ...extra, goalTemplates: on ? extra.goalTemplates.filter((x: string) => x !== g.id) : [...extra.goalTemplates, g.id] })}>
            <div className="gtitle">{g.title}</div><div className="tiny muted">{g.milestones.length} milestones · {g.track}</div>{g.note && <div className="tiny" style={{ marginTop: 4 }}>{g.note}</div>}</button>;
        })}</div>}
        {cur.kind === 'bodyhair' && <BodyHairStep value={extra.bodyHairPreset ?? null} from={look.title && look.filled.bodyHairPreset && look.filled.bodyHairPreset === extra.bodyHairPreset ? look.title : null} onPick={(id: string) => setExtra({ ...extra, bodyHairPreset: id })} />}
        {cur.kind === 'review' && preview && <div>
          <h3>Programmes</h3><div className="chips">{preview.programmes.map((p: string) => <span key={p} className="chip">{p}</span>)}</div>
          <h3>Plan</h3>
          <ul className="small" style={{ paddingLeft: 18 }}>
            <li>Tracks: {preview.enabledTracks.join(', ')}</li>
            {preview.dailyMinutes && <li>Daily time budget: {preview.dailyMinutes} min</li>}
            {preview.nutrition && <li>Calorie floor {preview.nutrition.floor} · starting target {preview.nutrition.target}{preview.nutrition.reductionOff ? ' · automatic reductions off' : ''}</li>}
            <li>Fitness starts at phase {preview.fitnessStartPhase}{preview.walkMinutes ? ` · walks ${preview.walkMinutes} min` : ''}</li>
            {Object.entries(preview.locks ?? {}).filter(([, v]) => v).map(([k]) => <li key={k}>Locked: {label(k)}</li>)}
            {hairOn && extra.hairPreset && <li>Hair goal: {data.hairPresets.find((p: any) => p.id === extra.hairPreset)?.name}</li>}
            <li>{extra.goalTemplates.length} goal{extra.goalTemplates.length === 1 ? '' : 's'} · {extra.itemIds.length} items marked as owned</li>
          </ul>
          {preview.lines?.length > 0 && <><h3>Notes</h3>{preview.lines.map((l: string) => <div key={l} className="safety">{l}</div>)}</>}
        </div>}
        {errors.length > 0 && <div className="safety" style={{ marginTop: 12 }}>{errors.map((e) => <div key={e}>{e}</div>)}</div>}
        <div className="row" style={{ marginTop: 18 }}>
          {step > 0 && <button onClick={() => setStep(step - 1)}>Back</button>}
          <div className="spacer" />
          {cur.kind !== 'review' ? <button className="primary" onClick={() => setStep(step + 1)}>Next</button> : <button className="primary" onClick={save}>Build my plan</button>}
        </div>
      </div>
    </div>
  );
}

/** Setup's body-hair step: a starting preset per area (per-area goal, method and interval are in Goals → Body hair, Advanced). */
function BodyHairStep({ value, from, onPick }: { value: string | null; from: string | null; onPick: (id: string) => void }) {
  const [v, setV] = useState<any>(null);
  useEffect(() => { call('bodyHair').then(setV); }, []);
  if (!v) return null;
  return (<div className="q" data-shot="setup-body-hair"><div className="qlabel">Body hair{from && <span className="tiny muted from-tag"> from {from}</span>}</div>
    <div className="opts">{v.presets.filter((p: any) => p.id !== 'bhm.custom').map((p: any) => <button key={p.id} className={`opt ${value === p.id ? 'on' : ''}`} onClick={() => onPick(p.id)}>{p.title}</button>)}</div>
    <div className="tiny muted" style={{ marginTop: 4 }}>Per-area goal, method and how often: Goals → Body hair → Advanced. Intervals only change when you change them.</div></div>);
}

function qVisible(id: string, raw: Record<string, any>) {
  const tracks: string[] = raw['q.tracks_on'] ?? []; const areas: string[] = raw['q.lifestyle_areas'] ?? [];
  const life = (x: string) => tracks.includes('lifestyle') && areas.includes(x);
  const m: Record<string, boolean> = {
    'q.lifestyle_areas': tracks.includes('lifestyle'), 'q.skin_type': life('skincare'), 'q.skin_concerns': life('skincare'), 'q.skin_conditions': life('skincare'),
    'q.hair_type': life('haircare'), 'q.hair_length_cm': life('haircare'), 'q.length_goal': life('haircare'), 'q.scalp': life('haircare'), 'q.bh_areas': life('body-hair'), 'q.skin_tone': life('body-hair'),
    'q.fitness_level': tracks.includes('fitness'), 'q.fitness_limits': tracks.includes('fitness'), 'q.diet': tracks.includes('nutrition'), 'q.allergies': tracks.includes('nutrition'), 'q.eating_disorder': tracks.includes('nutrition'),
    'q.cal_floor': tracks.includes('nutrition'), 'q.cal_target': tracks.includes('nutrition'), 'q.style_direction': life('style'), 'q.style_budget': life('style'),
    'q.decor_style': life('decor'), 'q.decor_budget': life('decor'), 'q.renting': life('decor'), 'q.voice_goal': life('voice'), 'q.voice_issues': life('voice'),
    'q.pelvic_symptoms': tracks.includes('sexual'), 'q.gear_materials': tracks.includes('sexual'), 'q.privacy': false,
  };
  return m[id] ?? true;
}

function Question({ q, v, set, a, setA, allergenOptions, from }: any) {
  const multi = (o: string) => { const cur: string[] = v ?? []; set(cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]); };
  return (
    <div className="q" data-q={q.id}>
      <div className="qlabel">{q.text}{q.required && <span className="tiny muted"> · required</span>}{from && <span className="tiny muted from-tag"> from {from}</span>}</div>
      {q.type === 'single' && <div className="opts">{q.options.map((o: string) => <button key={o} className={`opt ${v === o ? 'on' : ''}`} onClick={() => set(v === o ? null : o)}>{label(o)}</button>)}</div>}
      {q.type === 'multi' && <div className="opts">{q.options.filter((o: string) => o !== 'other_text').map((o: string) => <button key={o} className={`opt ${(v ?? []).includes(o) ? 'on' : ''}`} onClick={() => multi(o)}>{label(o)}</button>)}</div>}
      {q.type === 'bool' && <div className="opts">{[['Yes', true], ['No', false]].map(([l, b]: any) => <button key={l} className={`opt ${v === b ? 'on' : ''}`} onClick={() => set(b)}>{l}</button>)}</div>}
      {q.id === 'q.cal_target' && <TargetQuestion a={a} setA={setA} />}
      {q.type === 'number' && q.id !== 'q.cal_target' && <input type="number" value={v ?? ''} onChange={(e) => set(e.target.value === '' ? null : +e.target.value)} />}
      {q.id === 'q.allergies' && <AllergenPicker options={allergenOptions ?? []} value={a['q.allergens'] ?? []} onChange={(ids: string[]) => setA((x: any) => ({ ...x, 'q.allergens': ids }))} />}
      {q.type === 'text' && <input value={v ?? ''} onChange={(e) => set(e.target.value)} style={{ width: '100%' }} placeholder={q.id === 'q.allergies' ? 'Other foods to exclude, comma separated (matched as whole words)' : 'comma separated'} />}
      {q.type === 'budget' && <div className="row">{['monthly', 'low', 'mid', 'high'].map((k) => <label key={k} className="field">{label(k)}<input type="number" value={v?.[k] ?? ''} onChange={(e) => set({ ...(v ?? {}), [k]: e.target.value === '' ? null : +e.target.value })} /></label>)}</div>}
      {q.type === 'area_method' && <div className="list" style={{ gap: 6 }}>{BH_AREAS.map((ar) => (
        <div key={ar} className="row"><span className="small" style={{ width: 80 }}>{label(ar)}</span>
          <select value={v?.[ar] ?? ''} onChange={(e) => { const n = { ...(v ?? {}) }; if (e.target.value) n[ar] = e.target.value; else delete n[ar]; set(n); }}><option value="">—</option>{q.options.map((o: string) => <option key={o} value={o}>{label(o)}</option>)}</select></div>
      ))}</div>}
      {q.id === 'q.cal_floor' && Number(v) === 1200 && <label className="row small" style={{ marginTop: 6 }}><input type="checkbox" checked={!!a.confirmLowFloor} onChange={(e) => setA((x: any) => ({ ...x, confirmLowFloor: e.target.checked }))} /> Intakes at this level need medical supervision (NHS). I confirm.</label>}
      {q.id === 'q.fitness_level' && v === 'exercise_3_plus_per_week' && <label className="row small" style={{ marginTop: 6 }}><input type="checkbox" checked={!!a.acceptFitnessPhase2} onChange={(e) => setA((x: any) => ({ ...x, acceptFitnessPhase2: e.target.checked }))} /> Start fitness at phase 2</label>}
      {q.note && q.id !== 'q.cal_floor' && <div className="tiny muted" style={{ marginTop: 4 }}>{q.note}</div>}
    </div>
  );
}

/** BMI 18.5 × height² (m), same rule as the service. */
export const minGoalKg = (heightCm: any) => (Number(heightCm) > 0 ? Math.ceil(18.5 * (Number(heightCm) / 100) ** 2 * 10) / 10 : null);
function BodyStats({ extra, setExtra }: any) {
  const b = extra.body ?? {};
  const s = (k: string) => (e: any) => setExtra({ ...extra, body: { ...b, [k]: e.target.value } });
  const minGoal = minGoalKg(b.heightCm); const gwBad = minGoal != null && b.goalWeight !== '' && b.goalWeight != null && Number(b.goalWeight) < minGoal;
  return (
    <div className="q"><div className="qlabel">Body stats (optional, for weight trend and goal projection)</div>
      <div className="row">
        <label className="field">Height (cm)<input type="number" value={b.heightCm ?? ''} onChange={s('heightCm')} /></label>
        <label className="field">Weight (kg)<input type="number" step="0.1" value={b.weightKg ?? ''} onChange={s('weightKg')} /></label>
        <label className="field">Goal weight (kg)<input type="number" step="0.1" min={minGoal ?? undefined} value={b.goalWeight ?? ''} onChange={s('goalWeight')} /></label>
      </div>
      <div className="tiny muted" style={{ marginTop: 4 }}>{minGoal != null ? `Lowest goal weight accepted for your height: ${minGoal} kg (BMI 18.5).` : 'A goal weight needs your height.'}{gwBad && <b> Goal weight is below that.</b>}</div>
    </div>
  );
}

function Items({ data, extra, setExtra, progs }: any) {
  const groups = new Map<string, any[]>();
  for (const i of data.items) {
    const p = i.programme ?? 'other';
    if (p !== 'sexual-library' && !progs.has(p) && !(p === 'sexual-wellness' && progs.has('sexual-wellness'))) continue;
    if (!groups.has(p)) groups.set(p, []); groups.get(p)!.push(i);
  }
  const toggle = (id: number) => setExtra({ ...extra, itemIds: extra.itemIds.includes(id) ? extra.itemIds.filter((x: number) => x !== id) : [...extra.itemIds, id] });
  return (
    <div>
      <div className="small muted" style={{ marginBottom: 8 }}>Tick what you already have. Tasks that need something you don't have stay out of the plan.</div>
      {[...groups.entries()].map(([p, items]) => (
        <div key={p}><h3>{p === 'sexual-library' ? 'Your library equipment' : label(p)}</h3>
          <div className="opts">{items.map((i) => <button key={i.id} className={`opt ${extra.itemIds.includes(i.id) || /in-app/i.test(i.name) ? 'on' : ''}`} onClick={() => toggle(i.id)} disabled={/in-app/i.test(i.name)}>{i.name}</button>)}</div>
        </div>
      ))}
    </div>
  );
}

const ACTIVITY: [string, number][] = [['Sedentary', 1.2], ['Light (1–3 days/week)', 1.375], ['Moderate (3–5 days/week)', 1.55], ['High (6–7 days/week)', 1.725], ['Very high', 1.9]];
/** Starting target: typed, or "Estimate" (Mifflin–St Jeor TDEE × activity − deficit), clamped to the floor entered above. */
/** First-run import of the user's own library file into the local database (it is never bundled with the app). */
function LibraryImport() {
  const [st, setSt] = useState<any>(null); const [msg, setMsg] = useState('');
  useEffect(() => { call('userLibraryStatus').then(setSt); }, []);
  return (
    <div className="q" data-shot="library-import">
      <div className="qlabel">Your library file <span className="tiny muted">optional</span></div>
      <div className="tiny muted" style={{ marginBottom: 6 }}>Pick your library .txt to import it into the local database. It stays on this computer and is not part of the app files. You can also do this later in Settings → Plan.</div>
      <div className="row"><button onClick={() => bridge().importLibrary().then((r: any) => { if (r) { setMsg(`Imported ${r.entries} entries.`); call('userLibraryStatus').then(setSt); } })}>Import library file…</button>
        <span className="small muted">{msg || (st?.entries ? `${st.entries} entries in your library` : 'No library imported yet')}</span></div>
    </div>
  );
}
function TargetQuestion({ a, setA }: any) {
  const mode = a.targetMethod === 'estimate' ? 'estimate' : 'manual';
  const est = a.estimate ?? { heightCm: '', weightKg: '', age: '', sex: 'male', activity: 1.375, deficit: 500 };
  const [res, setRes] = useState<any>(null); const [err, setErr] = useState('');
  const floor = a['q.cal_floor'];
  useEffect(() => {
    if (mode !== 'estimate') return;
    setErr(''); let live = true;
    call('estimateTarget', est, floor).then((r: any) => { if (!live) return; setRes(r); setA((x: any) => ({ ...x, 'q.cal_target': r.target })); }).catch((e: any) => { if (!live) return; setRes(null); setErr(String(e?.message ?? e).replace(/^.*Error: /, '')); });
    return () => { live = false; };
  }, [mode, JSON.stringify(est), floor]);
  const setE = (k: string) => (e: any) => setA((x: any) => ({ ...x, estimate: { ...est, [k]: e.target.value } }));
  return (
    <div data-shot="target-estimate">
      <div className="opts" style={{ marginBottom: 8 }}>
        <button className={`opt ${mode === 'manual' ? 'on' : ''}`} onClick={() => setA((x: any) => ({ ...x, targetMethod: 'manual' }))}>Enter it</button>
        <button className={`opt ${mode === 'estimate' ? 'on' : ''}`} onClick={() => setA((x: any) => ({ ...x, targetMethod: 'estimate', estimate: est }))}>Estimate</button>
      </div>
      {mode === 'manual' ? <input type="number" value={a['q.cal_target'] ?? ''} onChange={(e) => setA((x: any) => ({ ...x, 'q.cal_target': e.target.value === '' ? null : +e.target.value }))} /> : (<>
        <div className="row">
          <label className="field">Height (cm)<input type="number" value={est.heightCm} onChange={setE('heightCm')} /></label>
          <label className="field">Weight (kg)<input type="number" step="0.1" value={est.weightKg} onChange={setE('weightKg')} /></label>
          <label className="field">Age<input type="number" value={est.age} onChange={setE('age')} /></label>
          <label className="field">Sex (formula)<select value={est.sex} onChange={setE('sex')}><option value="male">Male</option><option value="female">Female</option></select></label>
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <label className="field" style={{ flex: 1 }}>Activity<select value={est.activity} onChange={setE('activity')}>{ACTIVITY.map(([l, v]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label className="field">Deficit (kcal/day)<select value={est.deficit} onChange={setE('deficit')}>{[0, 250, 500, 750].map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
        </div>
        {res && <div className="preview" style={{ marginTop: 8 }}>BMR {res.bmr} · TDEE {res.tdee} kcal → starting target <b>{res.target} kcal</b>{res.clamped ? <span className="small muted"> (raised to your floor)</span> : null}</div>}
        {err && <div className="tiny muted" style={{ marginTop: 6 }}>{err}</div>}
        <div className="tiny muted" style={{ marginTop: 4 }}>Mifflin–St Jeor estimate, never below the floor you entered.</div>
      </>)}
    </div>
  );
}

/** Fixed allergen options (UK 14 major allergens + coconut); free text stays below for other foods. */
export function AllergenPicker({ options, value, onChange }: { options: { id: string; label: string }[]; value: string[]; onChange: (ids: string[]) => void }) {
  return (<>
    <div className="opts" data-allergens>{options.map((o) => <button key={o.id} className={`opt ${value.includes(o.id) ? 'on' : ''}`} onClick={() => onChange(value.includes(o.id) ? value.filter((x) => x !== o.id) : [...value, o.id])}>{o.label}</button>)}</div>
    <div className="tiny muted" style={{ margin: '4px 0 6px' }}>Allergen data is from typical recipes, not brand labels: check labels.</div>
  </>);
}
