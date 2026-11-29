import { useEffect, useState } from 'react';
import { call, fmtDate } from '../api';
import { TrackIcon } from '../icons';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export function WeekView() {
  const [rows, setRows] = useState<any[]>([]);
  const [today, setToday] = useState('');
  const [plan, setPlan] = useState<any[]>([]);
  useEffect(() => { call('weekly', 8).then(setRows); call('today').then(setToday); call('weekPlan').then(setPlan); }, []);
  return (
    <div>
      <div className="head"><h1>Week</h1><span className="muted small">Last 8 weeks · completed days</span></div>
      <h3>This week's sessions</h3>
      <div className="wplan" data-shot="week-plan">{plan.map((d) => (
        <div key={d.date} className={`wday ${d.date === today ? 'today' : ''}`}>
          <div className="small"><b>{fmtDate(d.date, { weekday: 'short' })}</b> <span className="muted">{fmtDate(d.date, { day: 'numeric', month: 'short' })}</span></div>
          {d.fitness ? <div className="fit">{d.fitness.name}<div className="tiny muted">{d.fitness.minutes} min{d.warmup ? ` · +${d.warmup} warm-up moves` : ''}</div></div> : <div className="tiny muted" style={{ marginTop: 6 }}>No fitness session</div>}
          {d.sexual && <div className="sex">{d.sexual}</div>}
        </div>
      ))}</div>
      <div className="tiny muted" style={{ margin: '6px 0 18px' }}>One fitness session a day at most, spread over the week. Future days show the weekly plan; they're fixed when the day's plan is made.</div>
      <div className="weeks">
        {rows.map((r) => (
          <div key={r.track.id} className={`card track-${r.track.kind}`} data-shot="week-card">
            <div className="unit-head" style={{ marginBottom: 12 }}>
              <span className="ticon"><TrackIcon kind={r.track.kind} size={16} /></span><h2>{r.track.name}</h2>
              <div className="spacer" />
              <div style={{ textAlign: 'right', marginRight: 14 }}><div className="streak">{r.current}</div><div className="tiny muted">current</div></div>
              <div style={{ textAlign: 'right' }}><div className="streak" style={{ color: 'var(--muted)' }}>{r.best}</div><div className="tiny muted">best</div></div>
            </div>
            <div className="wgrid">
              <span />{DAYS.map((d, i) => <span key={i} className="tiny muted" style={{ textAlign: 'center' }}>{d}</span>)}
              {r.grid.map((w: any[], wi: number) => [
                <span key={`l${wi}`} className="tiny muted" style={{ alignSelf: 'center' }}>{fmtDate(w[0].date, { day: 'numeric', month: 'numeric' })}</span>,
                ...w.map((c: any) => <div key={c.date} title={`${fmtDate(c.date)}${c.done ? ' · done' : ''}`} className={`wcell ${c.done ? 'done' : ''} ${c.future ? 'future' : ''} ${c.date === today ? 'today' : ''}`} />),
              ])}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
