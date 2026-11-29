import { useEffect, useState } from 'react';
import { call, bridge, isoToday } from '../api';
import { Empty } from '../icons';

export function BodyView() {
  const [ms, setMs] = useState<any[]>([]);
  const [photos, setPhotos] = useState<any[]>([]);
  const [areas, setAreas] = useState<string[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  useEffect(() => { call('photoAreas').then(setAreas); call('goalsOverview').then(setGoals); }, []);
  const [m, setM] = useState({ date: isoToday(), kind: 'Weight', value: '', unit: 'kg', notes: '' });
  const [err, setErr] = useState('');
  const [pnote, setPnote] = useState('');
  const load = () => { call('listMeasurements').then(setMs); call('listPhotos').then(setPhotos); };
  useEffect(() => { load(); }, []);
  const kinds = [...new Set(['Weight', 'Waist', 'Hips', 'Chest', 'Thigh', ...ms.map((x) => x.kind)])];
  return (
    <div>
      <div className="head"><h1>Body log</h1><span className="muted small">Stored locally only</span></div>
      <div className="split">
        <div className="card">
          <h2>Measurements</h2>
          <div className="row" style={{ margin: '10px 0' }}>
            <input type="date" value={m.date} onChange={(e) => setM({ ...m, date: e.target.value })} />
            <input list="kinds" value={m.kind} onChange={(e) => setM({ ...m, kind: e.target.value })} style={{ width: 110 }} />
            <datalist id="kinds">{kinds.map((k) => <option key={k} value={k} />)}</datalist>
            <input placeholder={/^weight$/i.test(m.kind) ? 'e.g. 72.5 or 10 st 4 lb' : 'Value'} value={m.value} onChange={(e) => setM({ ...m, value: e.target.value })} />
            <input placeholder="Unit" value={m.unit} onChange={(e) => setM({ ...m, unit: e.target.value })} style={{ width: 60 }} />
            <button className="primary" onClick={() => m.value !== '' && call('addMeasurement', { ...m, value: m.value }).then(() => { setM({ ...m, value: '' }); setErr(''); load(); }).catch((e: any) => setErr(String(e?.message ?? e).replace(/^.*Error: /, '')))}>Add</button>
            {err && <span className="small" role="alert">{err}</span>}
          </div>
          <table>
            <thead><tr><th>Date</th><th>Measure</th><th>Value</th><th>Change</th><th></th></tr></thead>
            <tbody>
              {ms.map((x) => {
                const prev = ms.find((y) => y.kind === x.kind && (y.date < x.date || (y.date === x.date && y.id < x.id)));
                const diff = prev ? +(x.value - prev.value).toFixed(1) : null;
                return <tr key={x.id}><td className="small">{x.date}</td><td>{x.kind}</td><td>{x.value} {x.unit}</td><td className="small muted">{diff == null ? '' : `${diff > 0 ? '+' : ''}${diff}`}</td><td><button className="ghost small" onClick={() => call('deleteMeasurement', x.id).then(load)}>Remove</button></td></tr>;
              })}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Photos</h2>
          <div className="row" style={{ margin: '10px 0' }}>
            <input placeholder="Note" value={pnote} onChange={(e) => setPnote(e.target.value)} style={{ flex: 1 }} />
            <button onClick={() => bridge().addPhoto(isoToday(), pnote).then(() => { setPnote(''); load(); })}>Add photo…</button><a className="small" href="#/photos">Compare ›</a>
          </div>
          {photos.length === 0 && <Empty text="No photos. Files are copied into the local data folder." seed={5} />}
          <div className="photos">
            {photos.map((p) => (
              <div key={p.id}>
                <img src={`localimg://p/${encodeURIComponent(p.filePath)}`} />
                <div className="row small muted"><span>{p.date}</span><div style={{ flex: 1 }} /><button className="ghost small" onClick={() => bridge().deletePhoto(p.id).then(load)}>×</button></div>
                {p.notes && <div className="small">{p.notes}</div>}
                <div className="row" style={{ marginTop: 4 }}>
                  <select value={p.area ?? ''} onChange={(e) => call('setPhotoTags', p.id, { area: e.target.value }).then(load)} style={{ padding: '3px 8px', fontSize: 12 }}><option value="">area…</option>{areas.map((a) => <option key={a}>{a}</option>)}</select>
                  <select value={p.goalId ?? ''} onChange={(e) => call('setPhotoTags', p.id, { goalId: e.target.value ? +e.target.value : null }).then(load)} style={{ padding: '3px 8px', fontSize: 12, maxWidth: 130 }}><option value="">goal…</option>{goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
