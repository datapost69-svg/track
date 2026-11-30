import { useEffect, useState } from 'react';
import { HowToModal } from './HowTo';
import { call } from '../api';
import { Empty } from '../icons';
import { GamesView } from './Games';

const REASON: Record<string, string> = { inactive: 'Inactive', phase: 'Not unlocked yet', 'item-missing': 'Item removed', 'item-unavailable': 'Item disabled', 'item-phase': 'Item not unlocked yet' };
const SEX_CATS = ['pelvic-floor', 'edging/control', 'prostate', 'capacity', 'positions/endurance', 'sensation', 'stamina/recovery', 'timer', 'user'];
const FIT_CATS = ['mobility', 'posture', 'flow', 'circuit', 'integrated'];
const LIFE_CATS = ['skincare', 'hair', 'clothing', 'posture', 'voice', 'body hair', 'sleep', 'custom'];

function blank(track: any) {
  const data: any = track.kind === 'nutrition' ? { slot: 'snack', kcal: 0, protein: 0, carbs: 0, fat: 0, estimate: true }
    : track.kind === 'fitness' ? { category: 'mobility', minutes: 5, reps: '', burnKcal: 15 }
    : track.kind === 'lifestyle' ? { category: 'custom', frequency: 'rotate', timeOfDay: 'midday', minutes: 5 }
    : track.kind === 'sexual' ? { category: 'user', minutes: 10, steps: [] } : { minutes: 0 };
  return { trackId: track.id, name: '', description: '', minPhase: 1, maxPhase: null, requiredItemIds: [], data, active: true };
}

export function LibrariesView() {
  const [tracks, setTracks] = useState<any[]>([]);
  const [tid, setTid] = useState<number | null>(null);
  const [entries, setEntries] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [edit, setEdit] = useState<any>(null);
  const [howTo, setHowTo] = useState<any>(null);
  const [prog, setProg] = useState<string>('all');
  const [sub, setSub] = useState<'entries' | 'games'>('entries');
  const [showGames, setShowGames] = useState(true);
  useEffect(() => { call('listTracks').then((t) => { setTracks(t); setTid((x) => x ?? t[0]?.id); }); call('listItems').then(setItems); call('getAppearance').then((a: any) => setShowGames(a.showGames !== false)); }, []);
  const load = () => tid && call('listEntries', tid).then(setEntries);
  useEffect(() => { load(); setEdit(null); setProg('all'); setSub('entries'); }, [tid]);
  const track = tracks.find((t) => t.id === tid);
  if (!track) return null;
  const save = async () => { if (!edit.name.trim()) return; const saved = await call('saveEntry', edit); await load(); setEdit({ ...edit, id: saved.id }); };
  const del = async () => { if (edit.id) await call('deleteEntry', edit.id); setEdit(null); load(); };
  const d = edit?.data ?? {};
  const progOf = (e: any) => e.data?.source === 'user-library' ? 'Your library' : e.data?.source === 'pairing' ? 'Warm-up moves' : e.data?.programme ?? (e.data?.source === 'hair-preset' ? 'haircare' : 'Own entries');
  const progs = [...new Set(entries.map(progOf))];
  const shown = entries.filter((e) => prog === 'all' || progOf(e) === prog);
  const setD = (p: any) => setEdit({ ...edit, data: { ...edit.data, ...p } });
  return (
    <div>
      {howTo && <HowToModal h={howTo} onClose={() => setHowTo(null)} />}
      <div className="head"><h1>Library</h1><div className="spacer" />
        {tracks.map((t) => <button key={t.id} className={`tab ${t.id === tid ? 'on' : ''}`} onClick={() => setTid(t.id)}>{t.name}</button>)}
      </div>
      {track.kind === 'sexual' && showGames && (
        <div className="track-subnav">
          <div className="seg" role="tablist" aria-label="Sexual library">
            <button type="button" role="tab" aria-selected={sub === 'entries'} className={sub === 'entries' ? 'on' : ''} onClick={() => setSub('entries')}>Entries</button>
            <button type="button" role="tab" aria-selected={sub === 'games'} className={sub === 'games' ? 'on' : ''} onClick={() => setSub('games')}>Games</button>
          </div>
        </div>
      )}
      {track.kind === 'sexual' && showGames && sub === 'games' ? <GamesView /> : (
      <div className="split">
        <div className="card">
          <div className="row" style={{ marginBottom: 8 }}><span className="muted small">{shown.length} entries · {shown.filter((e) => !e.eligibleReason).length} in rotation</span><div style={{ flex: 1 }} /><button className="primary" onClick={() => setEdit(blank(track))}>New entry</button></div>
          {progs.length > 1 && <div className="opts" style={{ marginBottom: 10 }}><button className={`opt ${prog === 'all' ? 'on' : ''}`} onClick={() => setProg('all')}>All</button>{progs.map((p) => <button key={p} className={`opt ${prog === p ? 'on' : ''}`} onClick={() => setProg(p)}>{p}</button>)}</div>}
          <table>
            <thead><tr><th>Name</th><th>{track.kind === 'nutrition' ? 'Slot / kcal' : 'Category'}</th><th>Status</th></tr></thead>
            <tbody>
              {shown.map((e) => (
                <tr key={e.id} className={`clickable ${edit?.id === e.id ? 'sel' : ''}`} data-shot="entry-row" onClick={() => setEdit(JSON.parse(JSON.stringify(e)))}>
                  <td>{e.name}{e.userAuthored && <span className="small muted"> · edited</span>}</td>
                  <td className="small muted">{track.kind === 'nutrition' && e.data.kcal != null ? `${e.data.slot} · ${e.data.kcal}` : (e.data.category ?? '')}{e.data.levelName ? ` · ${e.data.levelName}` : e.data.progression ? ` · level ${e.data.progression}` : ''}</td>
                  <td>{e.eligibleReason ? <span className="pill">{REASON[e.eligibleReason]}</span> : <span className="pill ok">In rotation</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          {!edit ? <Empty text="Select an entry or create one." seed={2} /> : (
            <div className="list" style={{ gap: 10 }}>
              <div className="row"><h2>{edit.id ? 'Edit entry' : 'New entry'}</h2><div className="spacer" />{edit.id && <button className="small" onClick={() => call('entryHowTo', edit.id).then(setHowTo)}>How to</button>}</div>
              {d.source === 'user-library' && <div className="tiny muted">From your library file, imported as written.</div>}
              <label className="field">Name<input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
              <label className="field">Description<textarea value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></label>
              <div className="row">
                <label className="field">Unlocks at step<input type="number" min={1} value={edit.minPhase} onChange={(e) => setEdit({ ...edit, minPhase: +e.target.value || 1 })} /></label>
                <label className="field">Retires after step<input type="number" min={1} placeholder="none" value={edit.maxPhase ?? ''} onChange={(e) => setEdit({ ...edit, maxPhase: e.target.value === '' ? null : +e.target.value })} /></label>
                <label className="row small" style={{ marginTop: 16 }}><input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} /> Active</label>
              </div>
              {track.kind === 'nutrition' && (<>
                <div className="row">
                  <label className="field">Slot<select value={d.slot} onChange={(e) => setD({ slot: e.target.value })}>{['breakfast', 'lunch', 'dinner', 'snack'].map((s) => <option key={s}>{s}</option>)}</select></label>
                  <label className="field">kcal<input type="number" value={d.kcal} onChange={(e) => setD({ kcal: +e.target.value })} /></label>
                </div>
                <div className="row">
                  {(['protein', 'carbs', 'fat'] as const).map((k) => <label key={k} className="field">{k} (g)<input type="number" value={d[k]} onChange={(e) => setD({ [k]: +e.target.value })} /></label>)}
                  <button style={{ marginTop: 16 }} onClick={() => setD({ kcal: Math.round(4 * d.protein + 4 * d.carbs + 9 * d.fat) })}>kcal from macros</button>
                </div>
                <label className="row small"><input type="checkbox" checked={!!d.estimate} onChange={(e) => setD({ estimate: e.target.checked })} /> Values are estimates</label>
              </>)}
              {track.kind === 'fitness' && (
                <div className="row">
                  <label className="field">Category<select value={d.category} onChange={(e) => setD({ category: e.target.value })}>{FIT_CATS.map((s) => <option key={s}>{s}</option>)}</select></label>
                  <label className="field">Minutes<input type="number" value={d.minutes} onChange={(e) => setD({ minutes: +e.target.value })} /></label>
                  <label className="field">Burn (kcal, est.)<input type="number" value={d.burnKcal ?? ''} onChange={(e) => setD({ burnKcal: e.target.value === '' ? undefined : +e.target.value })} /></label>
                  <label className="field" style={{ flex: 1 }}>Sets / reps<input value={d.reps ?? ''} onChange={(e) => setD({ reps: e.target.value })} /></label>
                </div>
              )}
              {track.kind === 'lifestyle' && (
                <div className="row">
                  <label className="field">Category<select value={d.category} onChange={(e) => setD({ category: e.target.value })}>{LIFE_CATS.map((s) => <option key={s}>{s}</option>)}</select></label>
                  <label className="field">Frequency<select value={d.frequency} onChange={(e) => setD({ frequency: e.target.value })}><option value="daily">daily</option><option value="rotate">rotate</option></select></label>
                  <label className="field">Time of day<select value={d.timeOfDay ?? 'midday'} onChange={(e) => setD({ timeOfDay: e.target.value })}><option>morning</option><option>midday</option><option>evening</option></select></label>
                  <label className="field">Minutes<input type="number" value={d.minutes ?? 5} onChange={(e) => setD({ minutes: +e.target.value })} /></label>
                </div>
              )}
              {(track.kind === 'sexual' || track.kind === 'custom') && (<>
                {track.kind === 'sexual' && <label className="field">Category (progression is tracked per category)<input list="sexcats" value={d.category ?? ''} onChange={(e) => setD({ category: e.target.value })} /><datalist id="sexcats">{[...new Set([...SEX_CATS, ...entries.map((x) => x.data.category).filter(Boolean)])].map((c) => <option key={c} value={c} />)}</datalist></label>}
                <label className="field">Base minutes (level 1)<input type="number" value={d.minutes ?? 0} onChange={(e) => setD({ minutes: +e.target.value })} /></label>
                <label className="field">Steps (one per line)<textarea style={{ minHeight: 120 }} value={(d.steps ?? []).join('\n')} onChange={(e) => setD({ steps: e.target.value.split('\n') })} onBlur={() => setD({ steps: (d.steps ?? []).filter((s: string) => s.trim()) })} /></label>
              </>)}
              <div className="field">Required items
                <div className="items-pick">
                  {items.map((it) => (
                    <label key={it.id} className="row small" style={{ flexWrap: 'nowrap' }}>
                      <input type="checkbox" checked={edit.requiredItemIds.includes(it.id)} onChange={(e) => setEdit({ ...edit, requiredItemIds: e.target.checked ? [...edit.requiredItemIds, it.id] : edit.requiredItemIds.filter((x: number) => x !== it.id) })} />
                      <span style={{ color: it.available ? undefined : 'var(--muted)' }}>{it.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="row"><button className="primary" onClick={save}>Save</button><button onClick={() => setEdit(null)}>Close</button><div style={{ flex: 1 }} />{edit.id && <button className="ghost" onClick={del}>Delete</button>}</div>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
