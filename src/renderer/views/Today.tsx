import { useCallback, useEffect, useRef, useState } from 'react';
import { call, isoToday, shiftDate, fmtDate, fmtMin, toMin } from '../api';
import { TrackIcon, Empty } from '../icons';
import { HowToModal } from './HowTo';
import { Why } from './Why';

type Toast = { text: string; undo?: any } | null;

export function TodayView() {
  const [date, setDate] = useState(isoToday());
  const [day, setDay] = useState<any>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [howTo, setHowTo] = useState<any>(null);
  const load = useCallback(() => call('getDay', date).then(setDay), [date]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 7000); return () => clearTimeout(t); }, [toast]);
  if (!day) return null;
  const trackOf = (id: number) => day.tracks.find((t: any) => t.track.id === id);
  const ctx = { date, reload: load, notify: setToast, openHowTo: setHowTo };
  return (
    <div className="today">
      <Hero day={day} date={date} setDate={setDate} ctx={ctx} />
      {(day.lines?.length > 0 || day.skinRecheck) && (
        <div className="notes-row">
          {day.lines.map((l: string) => <span key={l} className="note-chip">{l}</span>)}
          {day.skinRecheck && <a className="note-chip" href="#/setup">Skin type: re-check in setup</a>}
        </div>
      )}
      <div className="today-main">
        <Timeline day={day} trackOf={trackOf} ctx={ctx} />
        <DayAside day={day} ctx={ctx} />
      </div>
      <GoalsStrip goals={day.goals ?? []} />
      {howTo && <HowToModal h={howTo} onClose={() => setHowTo(null)} />}
      {toast && (
        <div className="toast">
          <span>{toast.text}</span>
          {toast.undo && <button onClick={() => call('undoTrackDay', toast.undo).then(() => { setToast(null); load(); })}>Undo</button>}
          <button className="ghost" style={{ color: 'inherit' }} onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  );
}

// ---------------- Hero: date, net ring, quick-add pills ----------------
function Ring({ value, target, status }: { value: number; target: number; status: string }) {
  const r = 46, c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1.25, value / Math.max(1, target)));
  const main = Math.min(1, frac), over = Math.max(0, frac - 1);
  return (
    <svg className="ring" width="124" height="124" viewBox="0 0 124 124" aria-label={`Net ${value} of ${target} kcal`}>
      <circle cx="62" cy="62" r={r} className="ring-bg" />
      <circle cx="62" cy="62" r={r} className="ring-fg" strokeDasharray={`${main * c} ${c}`} transform="rotate(-90 62 62)" />
      {over > 0 && <circle cx="62" cy="62" r={r} className="ring-over" strokeDasharray={`${over * c} ${c}`} transform="rotate(-90 62 62)" />}
      <text x="62" y="58" textAnchor="middle" className="ring-val">{value}</text>
      <text x="62" y="76" textAnchor="middle" className="ring-sub">of {target} net</text>
      <title>{status === 'on' ? 'On target' : status === 'over' ? 'Over target' : 'Under target'}</title>
    </svg>
  );
}
function Hero({ day, date, setDate, ctx }: any) {
  const n = day.nutrition; const name: string = day.profileName || '';
  const [open, setOpen] = useState<null | 'food' | 'activity' | 'sleep'>(null);
  const remaining = n.target - n.net;
  return (
    <div className="hero">
      <svg className="blob b1" viewBox="0 0 200 200" aria-hidden><path d="M44 30c30-26 92-28 120 6s30 92-6 124-104 30-130-6S14 56 44 30Z" /></svg>
      <svg className="blob b2" viewBox="0 0 200 200" aria-hidden><path d="M60 20c40-12 100 10 112 54s-14 96-58 108S22 170 16 124 20 32 60 20Z" /></svg>
      <div className="hero-left">
        <div className="row" style={{ gap: 14 }}>
          <div className="avatar" title={name}>{(name.trim()[0] || '·').toUpperCase()}</div>
          <div>
            <div className="hero-dow">{fmtDate(date, { weekday: 'long' })}</div>
            <div className="hero-sub">{fmtDate(date, { day: 'numeric', month: 'long' })}{name ? ` · ${name}` : ''}</div>
          </div>
        </div>
        <div className="hero-nav">
          <button className="ghost round" onClick={() => setDate(shiftDate(date, -1))} aria-label="Previous day">‹</button>
          {date !== day.today && <button className="tab on" onClick={() => setDate(day.today)}>Today</button>}
          <button className="ghost round" onClick={() => setDate(shiftDate(date, 1))} aria-label="Next day">›</button>
        </div>
      </div>
      <div className="hero-cal">
        <div className="ring-wrap"><Ring value={n.net} target={n.target} status={n.status} />{day.whyTarget && <span className="ring-why"><Why text={day.whyTarget} label="Why this target" align="left" /></span>}</div>
        <div className="hero-figs">
          <div><b>{n.eaten}</b> eaten</div>
          <div><b>{n.burned}</b> burned</div>
          <div className={`rem ${remaining < 0 ? 'over' : ''}`}>{remaining >= 0 ? `${remaining} kcal left` : `${-remaining} kcal over`}</div>
          {day.goal && <div className="tiny muted">On track for {day.goal.goal} kg by {fmtDate(day.goal.date, { day: 'numeric', month: 'short' })}</div>}
          <div className="quick">
            <button className={`qpill ${open === 'food' ? 'on' : ''}`} onClick={() => setOpen(open === 'food' ? null : 'food')} data-shot="qa-food">+ Food</button>
            <button className={`qpill ${open === 'activity' ? 'on' : ''}`} onClick={() => setOpen(open === 'activity' ? null : 'activity')}>+ Activity</button>
            <button className={`qpill ${open === 'sleep' ? 'on' : ''}`} onClick={() => setOpen(open === 'sleep' ? null : 'sleep')}>{day.sleep != null ? `Sleep ${day.sleep} h` : '+ Sleep'}</button>
          </div>
        </div>
      </div>
      {open && <QuickAdd kind={open} day={day} ctx={ctx} close={() => setOpen(null)} />}
    </div>
  );
}
function QuickAdd({ kind, day, ctx, close }: any) {
  const n = day.nutrition;
  const [f, setF] = useState({ name: '', kcal: '', protein: '', carbs: '', fat: '' });
  const [sugg, setSugg] = useState<any[]>([]);
  const [act, setAct] = useState({ name: '', steps: '', kcal: '' });
  useEffect(() => { if (kind === 'food') call('foodSuggestions').then(setSugg); }, [kind]);
  const extras = n.foods.filter((x: any) => x.source === 'extra');
  const activities = n.burns.filter((b: any) => b.source === 'activity');
  const pickName = (name: string) => { const s = sugg.find((x) => x.name === name); setF(s ? { name, kcal: String(s.kcal), protein: String(s.protein ?? ''), carbs: String(s.carbs ?? ''), fat: String(s.fat ?? '') } : { ...f, name }); };
  const addFood = () => { if (!f.kcal) return; call('addFood', ctx.date, { name: f.name, kcal: +f.kcal, protein: +f.protein || 0, carbs: +f.carbs || 0, fat: +f.fat || 0 }).then(() => { setF({ name: '', kcal: '', protein: '', carbs: '', fat: '' }); ctx.reload(); }); };
  const addAct = () => { if (!act.steps && !act.kcal) return; call('addActivity', ctx.date, { name: act.name, steps: act.steps ? +act.steps : null, kcal: act.kcal === '' ? null : +act.kcal }).then(() => { setAct({ name: '', steps: '', kcal: '' }); ctx.reload(); }); };
  return (
    <div className="quickadd" data-shot="quickadd">
      {kind === 'food' && (<>
        <div className="row">
          <input list="foods" placeholder="Search or type a food" value={f.name} onChange={(e) => pickName(e.target.value)} style={{ flex: 1, minWidth: 180 }} autoFocus />
          <datalist id="foods">{sugg.map((s) => <option key={s.name} value={s.name}>{s.kcal} kcal</option>)}</datalist>
          <input type="number" placeholder="kcal" value={f.kcal} onChange={(e) => setF({ ...f, kcal: e.target.value })} style={{ width: 76 }} />
          {(['protein', 'carbs', 'fat'] as const).map((k) => <input key={k} type="number" placeholder={k[0].toUpperCase()} value={(f as any)[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} style={{ width: 54 }} />)}
          <button className="primary" onClick={addFood}>Add</button>
        </div>
        {extras.length > 0 && <div className="chips">{extras.map((x: any) => <span key={x.id} className="chip">{x.name} · {Math.round(x.kcal)}<button className="x" onClick={() => call('deleteFood', x.id).then(ctx.reload)}>×</button></span>)}</div>}
      </>)}
      {kind === 'activity' && (<>
        <div className="row">
          <input placeholder="Walk, cycle…" value={act.name} onChange={(e) => setAct({ ...act, name: e.target.value })} style={{ flex: 1, minWidth: 140 }} autoFocus />
          <input type="number" placeholder="steps" value={act.steps} onChange={(e) => setAct({ ...act, steps: e.target.value })} style={{ width: 84 }} />
          <input type="number" placeholder="kcal" value={act.kcal} onChange={(e) => setAct({ ...act, kcal: e.target.value })} style={{ width: 76 }} />
          <button className="primary" onClick={addAct}>Add</button>
          <span className="tiny muted">kcal blank = estimate from steps</span>
        </div>
        {activities.length > 0 && <div className="chips">{activities.map((x: any) => <span key={x.id} className="chip">{x.name} · −{Math.round(x.kcal)}<button className="x" onClick={() => call('deleteBurn', x.id).then(ctx.reload)}>×</button></span>)}</div>}
      </>)}
      {kind === 'sleep' && (
        <div className="row">
          <span className="ticon"><TrackIcon kind="moon" size={16} /></span>
          <input type="number" step="0.25" min={0} max={24} placeholder="hours" defaultValue={day.sleep ?? ''} autoFocus style={{ width: 90 }}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            onBlur={(e) => call('logMetricByName', 'Sleep', ctx.date, e.target.value === '' ? null : +e.target.value).then(() => { ctx.reload(); close(); })} />
          <span className="small muted">hours last night</span>
        </div>
      )}
    </div>
  );
}

// ---------------- Timeline (hero) ----------------
const PX_PER_MIN = 1.1;
function Timeline({ day, trackOf, ctx }: any) {
  const tl = day.timeline;
  const [drag, setDrag] = useState<{ key: string; start: number; y0: number; cur: number } | null>(null);
  useEffect(() => {
    if (!drag) return;
    const move = (e: PointerEvent) => setDrag((d) => d && { ...d, cur: Math.max(0, Math.round((d.start + (e.clientY - d.y0) / PX_PER_MIN) / 5) * 5) });
    const up = () => { setDrag((d) => { if (d && d.cur !== d.start) call('moveUnit', ctx.date, d.key, d.cur).then((r: any) => { if (r?.error) ctx.notify({ text: r.error }); ctx.reload(); }); return null; }); };
    addEventListener('pointermove', move); addEventListener('pointerup', up, { once: true });
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
  }, [drag?.key]);
  const rows: any[] = [
    ...tl.units.filter((u: any) => u.start != null).map((u: any) => ({ t: drag && drag.key === u.key ? drag.cur : u.start, unit: u })),
    ...tl.blocks.map((b: any) => ({ t: b.start, block: b })),
  ].sort((a, b) => a.t - b.t);
  const anytime = tl.units.filter((u: any) => u.start == null && u.anytime);
  const unscheduled = tl.units.filter((u: any) => u.start == null && !u.anytime);
  const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes();
  let lastHour = Math.floor(tl.wake / 60); let nowShown = ctx.date !== day.today;
  return (
    <div className="tline" data-shot="timeline">
      <div className="tl-row wake"><div className="rail"><span>{fmtMin(tl.wake)}</span></div><div className="tl-cap">Wake</div></div>
      {rows.map((r) => {
        const h = Math.floor(r.t / 60); const showHour = h !== lastHour; lastHour = h;
        const showNow = !nowShown && nowMin <= r.t && nowMin >= tl.wake; if (showNow) nowShown = true;
        return (
          <div key={r.block ? `b${r.t}${r.block.label}` : r.unit.key}>
            {showNow && <div className="tl-now"><div className="rail"><span>{fmtMin(nowMin)}</span></div><div className="nowline" /></div>}
            <div className="tl-row">
              <div className="rail">{showHour && <span>{String(h % 24).padStart(2, '0')}:00</span>}</div>
              {r.block
                ? <div className="band-soft"><span>{r.block.label}</span><span className="tiny">{fmtMin(r.block.start)}–{fmtMin(r.block.end)}</span></div>
                : <Block unit={r.unit} t={trackOf(r.unit.trackId)} ctx={ctx} dragging={drag && drag.key === r.unit.key ? drag.cur : null} onGrab={(e: any) => { e.preventDefault(); setDrag({ key: r.unit.key, start: r.unit.start, y0: e.clientY, cur: r.unit.start }); }} />}
            </div>
          </div>
        );
      })}
      <div className="tl-row wake"><div className="rail"><span>{fmtMin(tl.sleep)}</span></div><div className="tl-cap">Sleep</div></div>
      {anytime.length > 0 && <div data-shot="anytime"><h3 style={{ marginLeft: 64 }}>Anytime</h3>{anytime.map((u: any) => <div className="tl-row" key={u.key}><div className="rail" /><Block unit={u} t={trackOf(u.trackId)} ctx={ctx} /></div>)}</div>}
      {unscheduled.length > 0 && <><h3 style={{ marginLeft: 64 }}>Unscheduled: no free time</h3>{unscheduled.map((u: any) => <div className="tl-row" key={u.key}><div className="rail" /><Block unit={u} t={trackOf(u.trackId)} ctx={ctx} /></div>)}</>}
      {day.tracks.filter((t: any) => t.track.kind === 'nutrition' && t.plan.meta?.belowFloor && !t.track.archived).map((t: any) => (
        <div className="tl-row" key={`floor-${t.track.id}`} data-shot="below-floor"><div className="rail" /><div className="quiet track-nutrition" role="alert"><TrackIcon kind="nutrition" size={14} /> {t.plan.meta.belowFloor.text}
          {t.plan.meta.belowFloor.suggestion && <button className="ghost tiny" onClick={() => call('applyFloorSuggestion', t.track.id, ctx.date).then((r: any) => { ctx.notify({ text: 'Added to today', undo: r.undo }); ctx.reload(); })}>Closest option: {t.plan.meta.belowFloor.suggestion.kind === 'serving' ? 'one more serving of ' : ''}{t.plan.meta.belowFloor.suggestion.name} (+{t.plan.meta.belowFloor.suggestion.kcal} kcal)</button>}</div></div>
      ))}
      {day.look?.available && <div className="tl-row"><div className="rail" /><label className="quiet small" data-look-today><input type="checkbox" checked={day.look.today} onChange={(e) => call('setLookToday', day.date, e.target.checked).then(ctx.reload)} /> Doing a look today</label></div>}
      {day.tracks.filter((t: any) => t.plan.message && !t.plan.entries.length && !t.track.archived).map((t: any) => (
        <div className="tl-row" key={t.track.id}><div className="rail" /><div className={`quiet track-${t.track.kind}`}><TrackIcon kind={t.track.kind} size={14} /> {t.track.name}: {t.plan.message}
          <button className="ghost tiny" onClick={() => call('regenerate', t.track.id, ctx.date).then(ctx.reload)}>↻</button></div></div>
      ))}
      {rows.length === 0 && unscheduled.length === 0 && anytime.length === 0 && <Empty text="Nothing scheduled." />}
    </div>
  );
}

function TimePill({ unit, ctx, override }: any) {
  const [edit, setEdit] = useState(false);
  const start = override ?? unit.start;
  if (edit) return (
    <span className="timepill"><input type="time" autoFocus defaultValue={fmtMin(start ?? 720)} onBlur={(e) => { setEdit(false); if (e.target.value) call('moveUnit', ctx.date, unit.key, toMin(e.target.value)).then((r: any) => { if (r?.error) ctx.notify({ text: r.error }); ctx.reload(); }); }} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} /></span>
  );
  return <button className="timepill" title="Change time" onClick={() => setEdit(true)}>{start == null ? 'Set time' : `${fmtMin(start)}–${fmtMin(start + unit.durationMin)}`}</button>;
}

function Block({ unit, t, ctx, dragging, onGrab }: any) {
  if (!t) return null;
  const kind = t.track.kind;
  const entries = unit.entryIds.map((id: number) => t.plan.entries.find((e: any) => e.id === id)).filter(Boolean);
  const isMeal = kind === 'nutrition' && unit.label !== 'Food habits';
  const isSession = unit.key.endsWith(':session');
  const title = isMeal ? unit.label[0].toUpperCase() + unit.label.slice(1) : unit.label;
  const kcal = isMeal ? entries.reduce((a: number, e: any) => a + (e.data.kcal ?? 0) * (e.servings ?? 1), 0) : 0;
  const burn = kind === 'fitness' ? entries.reduce((a: number, e: any) => a + (e.burnKcal ?? 0), 0) : 0;
  const done = entries.filter((e: any) => t.plan.checked.includes(e.id)).length;
  const size = isMeal ? 'sm' : entries.length > 4 ? 'lg' : 'md';
  return (
    <div id={`unit-${unit.key}`} className={`block track-${kind} ${size} ${dragging != null ? 'dragging' : ''} ${done === entries.length && entries.length ? 'all-done' : ''}`} data-shot={`unit-${kind}`} style={{ minHeight: isMeal ? undefined : Math.min(220, unit.durationMin * PX_PER_MIN) }}>
      <div className="block-head">
        <span className="grip" title="Drag to move" onPointerDown={onGrab}>⋮⋮</span>
        <span className="bicon"><TrackIcon kind={kind} size={15} /></span>
        <div className="grow">
          <div className="btitle">{title}{unit.manual && <span className="tiny muted"> · moved</span>}</div>
          <div className="bsub">{isMeal ? `${kcal} kcal` : kind === 'fitness' ? `${entries.length} · ~${unit.durationMin} min · −${burn} kcal` : `${done}/${entries.length} · ~${unit.durationMin} min`}</div>
        </div>
        <TimePill unit={unit} ctx={ctx} override={dragging} />
        <button className="ghost tiny" title="Regenerate this track for the day" onClick={() => call('regenerate', t.track.id, ctx.date).then(ctx.reload)}>↻</button>
      </div>
      {<div className="entries">{entries.map((e: any) => <EntryRow key={e.id} e={e} t={t} ctx={ctx} />)}</div>}
      {isSession && kind !== 'nutrition' && <SessionLog t={t} ctx={ctx} entries={entries} />}
    </div>
  );
}

function EntryRow({ e, t, ctx }: any) {
  const kind = t.track.kind;
  const done = t.plan.checked.includes(e.id);
  return (
    <div className={`erow ${done ? 'done' : ''}`}>
      <input type="checkbox" checked={done} onChange={() => call('toggleCheck', t.track.id, ctx.date, e.id).then(ctx.reload)} />
      <button className="ename" data-shot="entry" onClick={() => ctx.openHowTo({ ...e.howTo, trackKind: kind })} title="How to">
        <span className="name">{e.name}</span>
        <span className="reason">{e.reason}</span>
        {e.bodyHair?.aftercare && <span className="reason">☐ {e.bodyHair.aftercare}</span>}
        {e.bodyHair?.reminder && <span className="reason">{e.bodyHair.reminder}</span>}
        {e.product?.lowStock && <span className="reason" data-low-stock>{e.product.lowStock}</span>}
      </button>
      {e.bodyHair && e.bodyHair.method !== 'patch_test' && <span className="bh-steps">{['more', 'less'].map((d) => <button key={d} className="ghost tiny" onClick={() => Promise.all(e.bodyHair.areas.map((ar: string) => call('stepBodyHairInterval', ar, d))).then((rs: any[]) => { ctx.notify({ text: rs.map((r) => r.toast).join(' · ') }); ctx.reload(); })}>{d === 'more' ? 'More often' : 'Less often'}</button>)}</span>}
      {kind === 'fitness' && done && (
        <input type="number" min={0} placeholder="reps" title="Reps (optional)" defaultValue={e.reps ?? ''} key={`${e.id}-${e.reps}`} className="mini"
          onBlur={(ev) => call('setEntryLog', ctx.date, t.track.id, e.id, { reps: ev.target.value === '' ? null : +ev.target.value })} />
      )}
      <span className="meta">{e.data.kcal != null && kind === 'nutrition' ? (e.servings > 1 ? `${e.data.kcal} × ${e.servings}` : `${e.data.kcal}`) : kind === 'fitness' ? `${e.data.minutes ?? 0}′` : e.progression ? `${e.progression.minutes}′` : e.data.minutes ? `${e.data.minutes}′` : ''}</span>
      {e.why && <Why text={e.why} />}
      <ItemMenu t={t} e={e} ctx={ctx} />
    </div>
  );
}

function ItemMenu({ t, e, ctx }: any) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!stage) return;
    const f = (ev: MouseEvent) => { if (ref.current && !ref.current.contains(ev.target as Node)) setStage(0); };
    document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f);
  }, [stage]);
  const done = () => { setStage(0); ctx.reload(); };
  return (
    <div className="menu-wrap" ref={ref}>
      <button className="ghost dots" aria-label="Item menu" data-shot="item-menu" onClick={() => setStage(stage ? 0 : 1)}>⋯</button>
      {stage > 0 && (
        <div className="menu">
          {stage === 1 && <>
            <button onClick={() => { setStage(0); ctx.openHowTo({ ...e.howTo, trackKind: t.track.kind }); }}>How to</button>
            {e.bodyHair && e.bodyHair.areas.length > 1 && e.bodyHair.method !== 'patch_test' && e.bodyHair.areas.map((ar: string) => <button key={ar} onClick={() => call('tickBodyHairArea', ctx.date, ar).then(done)}>Tick {ar} only</button>)}
            <button data-shot="item-unavailable" onClick={() => setStage(2)}>Not currently available</button>
          </>}
          {stage === 2 && (<>
            <div className="menu-label">{e.name} · {e.tag?.subCategory}</div>
            <button onClick={() => call('removeFromPlan', t.track.id, ctx.date, e.id).then((r: any) => { ctx.notify({ text: `Removed ${e.name}`, undo: r.undo }); done(); })}>Remove from today</button>
            <button onClick={() => call('replaceInPlan', t.track.id, ctx.date, e.id).then((r: any) => { ctx.notify(r.replacedWith ? { text: `Changed ${e.name}`, undo: r.undo } : { text: r.message }); done(); })}>Change (same {e.tag?.subCategory})</button>
            {e.requiredItems?.filter((i: any) => i.available).map((i: any) => (
              <button key={i.id} onClick={() => call('setItemAvailable', i.id, false).then(() => { ctx.notify({ text: `${i.name} disabled. Re-enable under Items.` }); done(); })}>Mark “{i.name}” unavailable</button>
            ))}
          </>)}
        </div>
      )}
    </div>
  );
}

function SessionLog({ t, ctx, entries }: any) {
  const kind = t.track.kind;
  const log = t.log ?? {};
  const [more, setMore] = useState(!!(log.notes || log.durationMin || log.size));
  const save = (patch: any) => call('logCompletion', t.track.id, ctx.date, patch).then(ctx.reload);
  const itemSize = entries.flatMap((e: any) => e.requiredItems ?? []).find((i: any) => i.size != null);
  return (
    <div className="slog">
      <div className="row">
        <label className="row small"><input type="checkbox" checked={!!log.completed} onChange={(e) => save({ completed: e.target.checked })} /> Complete</label>
        <div className="spacer" />
        {!more && <button className="ghost tiny" onClick={() => setMore(true)}>+ details</button>}
      </div>
      {more && <div className="row" style={{ marginTop: 6 }}>
        <label className="row tiny muted">Duration <input className="mini" type="number" min={0} placeholder="min" defaultValue={log.durationMin ?? ''} key={`d${log.id}-${log.durationMin}`} onBlur={(e) => save({ durationMin: e.target.value === '' ? null : +e.target.value })} /></label>
        {kind === 'sexual' && <label className="row tiny muted">Size <input className="mini" type="number" min={0} step="0.1" placeholder={itemSize ? String(itemSize.size) : '—'} defaultValue={log.size ?? ''} key={`s${log.id}-${log.size}`} onBlur={(e) => save({ size: e.target.value === '' ? null : +e.target.value })} /></label>}
        <input placeholder="Notes" defaultValue={log.notes ?? ''} key={`n${log.id}`} onBlur={(e) => e.target.value !== (log.notes ?? '') && save({ notes: e.target.value })} style={{ flex: 1, minWidth: 140 }} />
      </div>}
      {kind === 'sexual' && (
        <label className="row tiny muted" style={{ marginTop: 8 }}><input type="checkbox" checked={!!log.notComfortable} onChange={(e) => save({ notComfortable: e.target.checked })} /> Completed, not comfortable</label>
      )}
    </div>
  );
}

// ---------------- Aside: compact day overview ----------------
function DayAside({ day, ctx }: any) {
  const tracks = day.tracks.filter((t: any) => !t.track.archived && t.plan.entryIds.length);
  return (
    <aside className="day-aside">
      <div className="soft-card tall">
        <div className="eyebrow">Today</div>
        {tracks.map((t: any) => {
          const pct = t.plan.entryIds.length ? t.plan.checked.length / t.plan.entryIds.length : 0;
          return (
            <div key={t.track.id} className={`prog track-${t.track.kind}`}>
              <span className="bicon sm"><TrackIcon kind={t.track.kind} size={13} /></span>
              <div className="grow"><div className="small">{t.track.name}</div><div className="pbar"><div style={{ width: `${pct * 100}%` }} /></div></div>
              <label className="tiny muted row" title="Mark the whole track complete"><input type="checkbox" checked={!!t.log?.completed} onChange={(e) => call('logCompletion', t.track.id, ctx.date, { completed: e.target.checked }).then(ctx.reload)} /></label>
            </div>
          );
        })}
      </div>
      {day.itemsInUse.length > 0 && <ItemsInUse items={day.itemsInUse} />}
    </aside>
  );
}

function ItemsInUse({ items }: { items: any[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="soft-card blobby" data-shot="items-in-use">
      <button className="ghost in-use-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="eyebrow" style={{ margin: 0 }}>In use today</span><span className="count-pill">{items.length}</span><span className="tiny muted">{open ? '▾' : '▸'}</span>
      </button>
      {open && <div className="chips">{items.map((i: any) => <span key={i.id} className="chip">{i.name.split(' (')[0]}</span>)}</div>}
    </div>
  );
}

// ---------------- Long-term goals (bottom) ----------------
function GoalsStrip({ goals }: { goals: any[] }) {
  return (
    <section className="goals-strip" data-shot="goals-strip">
      <div className="row" style={{ marginBottom: 10 }}><h2>Long-term</h2><div className="spacer" /><a className="tiny" href="#/goals">All goals ›</a></div>
      {goals.length === 0 ? <a className="goal-card add" href="#/goals">+ Pick a goal</a> : (
        <div className="goal-cards">
          {goals.filter((g) => g.status !== 'done').sort((a, b) => (b.stage ? 1 : 0) - (a.stage ? 1 : 0)).slice(0, 6).map((g) => (
            <a key={g.id} className="goal-card" href={`#/goals/${g.id}`}>
              <MiniRing p={g.progress} />
              <div className="grow">
                <div className="gtitle">{g.title}</div>
                <div className="tiny muted">{g.stage ? `${g.stage} · ` : ''}{g.reached}/{g.total}</div>
                {g.next && <div className="tiny">Next: {g.next}{g.nextDetail && !/^(tick when done|not yet|log value|done)$/.test(g.nextDetail) ? ` (${g.nextDetail})` : ''}</div>}
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
export function MiniRing({ p, size = 40 }: { p: number; size?: number }) {
  const r = size / 2 - 4, c = 2 * Math.PI * r;
  return <svg width={size} height={size} className="mini-ring"><circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" /><circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeDasharray={`${p * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} /></svg>;
}
