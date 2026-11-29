import { useEffect, useState } from 'react';
import { bridge, call, fmtDate, isoToday } from '../api';
import { Empty } from '../icons';

/** Then/now photo comparisons per body area or goal, from the local body log. */
export function PhotosView() {
  const [groups, setGroups] = useState<any[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [pick, setPick] = useState<Record<string, [number, number]>>({});
  const [areas, setAreas] = useState<string[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [tag, setTag] = useState({ area: 'full body', goalId: '' });
  const load = () => call('photoComparisons').then((g: any[]) => { setGroups(g); setSel((s) => s && g.some((x) => x.key === s) ? s : g[0]?.key ?? null); });
  useEffect(() => { load(); call('photoAreas').then(setAreas); call('goalsOverview').then(setGoals); }, []);
  const g = groups.find((x) => x.key === sel);
  const idx = g ? pick[g.key] ?? [0, g.photos.length - 1] : [0, 0];
  const A = g?.photos[idx[0]], B = g && g.photos.length > 1 ? g.photos[idx[1]] : null;
  const days = A && B ? Math.round((new Date(B.date).getTime() - new Date(A.date).getTime()) / 864e5) : null;
  return (
    <div style={{ maxWidth: 1100 }}>
      <div className="page-hero"><h1>Compare</h1><div className="small muted">Then and now, by body area or goal. Photos stay in the local data folder.</div></div>
      <div className="row" style={{ marginBottom: 14 }}>
        <select value={tag.area} onChange={(e) => setTag({ ...tag, area: e.target.value })}>{areas.map((a) => <option key={a}>{a}</option>)}</select>
        <select value={tag.goalId} onChange={(e) => setTag({ ...tag, goalId: e.target.value })}><option value="">no goal</option>{goals.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select>
        <button onClick={() => bridge().addPhoto(isoToday(), '', { area: tag.area, goalId: tag.goalId ? +tag.goalId : null }).then(load)}>+ Add photo</button>
      </div>
      {groups.length === 0 ? <Empty text="Tag photos with a body area or goal to compare them." seed={5} /> : (<>
        <div className="opts" style={{ marginBottom: 14 }}>{groups.map((x) => <button key={x.key} className={`opt ${x.key === sel ? 'on' : ''}`} onClick={() => setSel(x.key)}>{x.kind === 'goal' ? '◎ ' : ''}{x.label} · {x.photos.length}</button>)}</div>
        {g && <section className="soft-card tall" data-shot="compare">
          <div className="compare" style={{ maxWidth: 720, margin: '0 auto' }}>
            <figure>{A && <img src={`localimg://p/${encodeURIComponent(A.filePath)}`} />}<figcaption>Then · {A && fmtDate(A.date, { day: 'numeric', month: 'short', year: 'numeric' })}{A?.notes ? ` · ${A.notes}` : ''}</figcaption></figure>
            <figure>{B ? <img src={`localimg://p/${encodeURIComponent(B.filePath)}`} /> : <div className="empty" style={{ aspectRatio: '3/4' }}>Add a second photo</div>}<figcaption>Now · {B && fmtDate(B.date, { day: 'numeric', month: 'short', year: 'numeric' })}{B?.notes ? ` · ${B.notes}` : ''}</figcaption></figure>
          </div>
          {days != null && <div className="small muted" style={{ textAlign: 'center', marginTop: 8 }}>{days} days apart</div>}
          {g.photos.length > 2 && <div className="row" style={{ justifyContent: 'center', marginTop: 10 }}>
            <label className="small muted row">Then <select value={idx[0]} onChange={(e) => setPick({ ...pick, [g.key]: [+e.target.value, idx[1]] })}>{g.photos.map((p: any, i: number) => <option key={p.id} value={i}>{p.date}</option>)}</select></label>
            <label className="small muted row">Now <select value={idx[1]} onChange={(e) => setPick({ ...pick, [g.key]: [idx[0], +e.target.value] })}>{g.photos.map((p: any, i: number) => <option key={p.id} value={i}>{p.date}</option>)}</select></label>
          </div>}
        </section>}
      </>)}
    </div>
  );
}
