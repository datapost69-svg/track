import { useEffect, useState } from 'react';
import { call, fmtDate } from '../api';

export function HistoryView() {
  const [h, setH] = useState<any>(null);
  const [tracks, setTracks] = useState<any[]>([]);
  const [days, setDays] = useState(30);
  useEffect(() => { call('history', days).then(setH); call('listTracks', true).then(setTracks); }, [days]);
  if (!h) return null;
  const kindOf = (id: number) => tracks.find((t) => t.id === id)?.kind ?? 'custom';
  return (
    <div>
      <div className="head"><h1>History</h1><div className="spacer" />
        {[14, 30, 90].map((n) => <button key={n} className={`tab ${days === n ? 'on' : ''}`} onClick={() => setDays(n)}>{n} days</button>)}
      </div>
      <div>
        <div className="card">
          <table>
            <thead><tr><th>Date</th><th>Net / target</th><th>Completed</th><th>Notes</th></tr></thead>
            <tbody>
              {h.days.map((d: any) => (
                <tr key={d.date}>
                  <td className="small" style={{ whiteSpace: 'nowrap' }}>{fmtDate(d.date)}</td>
                  <td className="small">{d.net != null ? `${Math.round(d.net)} / ${d.target}` : <span className="muted">—</span>}</td>
                  <td>{d.logs.filter((l: any) => l.completed).map((l: any) => <span key={l.id} className={`chip track-${kindOf(l.trackId)}`}>{l.trackName}{l.durationMin ? ` ${l.durationMin}m` : ''}{l.notComfortable ? ' · not comfortable' : ''}</span>)}</td>
                  <td className="small muted">{d.logs.filter((l: any) => l.notes).map((l: any) => `${l.trackName}: ${l.notes}`).join(' · ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
