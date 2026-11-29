import { useEffect, useState } from 'react';
import { call, isoToday, TRACK_VAR } from '../api';
import { Chart } from './Chart';

const PALETTE = ['var(--accent)', 'var(--t-sexual)', 'var(--t-nutrition)', 'var(--t-custom)', 'var(--t-lifestyle)', 'var(--t-fitness)'];
export function InsightsView() {
  const [days, setDays] = useState(30);
  const [d, setD] = useState<any>(null);
  const [nm, setNm] = useState({ name: '', unit: '' });
  const [logv, setLogv] = useState<Record<number, string>>({});
  const load = () => call('insights', days).then(setD);
  useEffect(() => { load(); }, [days]);
  if (!d) return null;
  const weight = d.measurements.find((m: any) => m.kind === 'Weight');
  const others = d.measurements.filter((m: any) => m.kind !== 'Weight');
  let seed = 0;
  return (
    <div>
      <div className="head"><h1>Insights</h1><div className="spacer" />
        {[30, 90, 365].map((n) => <button key={n} className={`tab ${days === n ? 'on' : ''}`} onClick={() => setDays(n)}>{n === 365 ? '1 year' : `${n} days`}</button>)}
      </div>
      <div className="charts">
        <Chart seed={seed++} title="Weight" unit={weight?.unit || 'kg'} dates={d.dates} series={[{ label: 'Weight', values: weight?.values ?? [], color: 'var(--accent)' }, ...(d.goalWeight != null && weight ? [{ label: 'Goal', values: d.dates.map(() => d.goalWeight), color: 'var(--muted)', dash: true }] : [])]} />
        <Chart seed={seed++} title="Calories" unit="kcal" dates={d.dates} series={[
          { label: 'Eaten', values: d.calories.eaten, color: 'var(--t-nutrition)' },
          { label: 'Burned', values: d.calories.burned, color: 'var(--t-fitness)' },
          { label: 'Net', values: d.calories.net, color: 'var(--accent)' },
          { label: 'Target', values: d.calories.target, color: 'var(--muted)', dash: true },
        ]} />
        <Chart seed={seed++} title="Steps" dates={d.dates} series={[{ label: 'Steps', values: d.steps, color: 'var(--t-custom)', bars: true }]} />
        {others.map((m: any, i: number) => <Chart key={m.kind} seed={seed++} title={m.kind} unit={m.unit} dates={d.dates} series={[{ label: m.kind, values: m.values, color: PALETTE[i % PALETTE.length] }]} />)}
        <Chart seed={seed++} title="Completion (7-day)" unit="%" dates={d.dates} series={d.completion.map((c: any) => ({ label: c.track, values: c.values, color: TRACK_VAR[c.kind] ?? 'var(--t-custom)' }))} />
        <Chart seed={seed++} title="Session duration" unit="min" dates={d.dates} series={d.durations.map((c: any) => ({ label: c.track, values: c.values, color: TRACK_VAR[c.kind] ?? 'var(--t-custom)' }))} />
        <Chart seed={seed++} title="Reps" dates={d.dates} series={d.reps.map((r: any, i: number) => ({ label: r.name, values: r.values, color: PALETTE[i % PALETTE.length] }))} />
        <Chart seed={seed++} title="Size progression" dates={d.dates} series={d.sizes.map((s: any, i: number) => ({ label: s.category, values: s.values, color: PALETTE[i % PALETTE.length] }))} />
        <Chart seed={seed++} title="Not comfortable" dates={d.dates} series={[{ label: 'Flags', values: d.notComfortable, color: 'var(--t-sexual)', bars: true }]} />
        {d.metrics.map((m: any, i: number) => (
          <div key={m.id}>
            <Chart seed={seed++} title={m.name} unit={m.unit} dates={d.dates} series={[{ label: m.name, values: m.values, color: PALETTE[(i + 2) % PALETTE.length], fill: true }]} />
            <div className="row" style={{ margin: '-8px 4px 0' }}>
              <input type="number" step="any" placeholder={`Today (${m.unit || 'value'})`} value={logv[m.id] ?? ''} onChange={(e) => setLogv({ ...logv, [m.id]: e.target.value })} style={{ width: 140 }} />
              <button onClick={() => logv[m.id] !== undefined && logv[m.id] !== '' && call('logMetric', m.id, isoToday(), +logv[m.id]).then(() => { setLogv({ ...logv, [m.id]: '' }); load(); })}>Log</button>
              {!m.builtin && <button className="ghost small" onClick={() => confirm(`Delete metric ${m.name} and its values?`) && call('deleteMetric', m.id).then(load)}>Delete metric</button>}
            </div>
          </div>
        ))}
        <div className="card">
          <h2>Add metric</h2>
          <div className="row" style={{ marginTop: 10 }}>
            <input placeholder="Name" value={nm.name} onChange={(e) => setNm({ ...nm, name: e.target.value })} style={{ flex: 1 }} />
            <input placeholder="Unit" value={nm.unit} onChange={(e) => setNm({ ...nm, unit: e.target.value })} style={{ width: 80 }} />
            <button className="primary" onClick={() => nm.name.trim() && call('addMetric', nm.name, nm.unit).then(() => { setNm({ name: '', unit: '' }); load(); })}>Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}
