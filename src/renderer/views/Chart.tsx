import { useEffect, useRef } from 'react';
import uPlot from 'uplot';
import { cssVar } from '../api';
import { Empty } from '../icons';

export interface Series { label: string; values: (number | null)[]; color: string; bars?: boolean; dash?: boolean; fill?: boolean }
const toTs = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd).getTime() / 1000; };
const resolve = (c: string) => c.startsWith('var(') ? cssVar(c.slice(4, -1)) || '#999' : c;

export function Chart({ title, dates, series, unit, height = 190, seed = 0 }: { title: string; dates: string[]; series: Series[]; unit?: string; height?: number; seed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const has = series.some((s) => s.values.some((v) => v != null && v !== 0)) || series.some((s) => s.values.some((v) => v === 0) && !s.bars);
  useEffect(() => {
    if (!ref.current || !has) return;
    const el = ref.current;
    const xs = dates.map(toTs);
    const muted = cssVar('--muted'), line = cssVar('--line');
    const bars = uPlot.paths.bars!({ size: [0.6, 14] });
    const opts: uPlot.Options = {
      width: el.clientWidth, height,
      padding: [8, 6, 0, 0],
      cursor: { points: { size: 6 } },
      legend: { show: series.length > 1, live: false },
      scales: { x: { time: true } },
      axes: [
        { stroke: muted, grid: { stroke: line, width: 1 }, ticks: { show: false }, font: '11px DM Sans', values: (_u, v) => v.map((t) => new Date(t * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })) },
        { stroke: muted, grid: { stroke: line, width: 1 }, ticks: { show: false }, font: '11px DM Sans', size: 46 },
      ],
      series: [{}, ...series.map((s) => {
        const c = resolve(s.color);
        return { label: s.label, stroke: c, width: s.bars ? 0 : 2, fill: s.bars ? c : s.fill ? c + '33' : undefined, dash: s.dash ? [5, 5] : undefined, spanGaps: !s.bars, paths: s.bars ? bars : undefined, points: { show: !s.bars, size: 5, fill: c }, value: (_u: any, v: any) => v == null ? '—' : `${Math.round(v * 10) / 10}${unit ? ' ' + unit : ''}` } as uPlot.Series;
      })],
    };
    const u = new uPlot(opts, [xs, ...series.map((s) => s.values)] as any, el);
    const ro = new ResizeObserver(() => u.setSize({ width: el.clientWidth, height }));
    ro.observe(el);
    return () => { ro.disconnect(); u.destroy(); };
  }, [JSON.stringify(series), dates.join(), document.documentElement.dataset.theme]);
  return (
    <div className="card chart-card">
      <div className="row" style={{ marginBottom: 6 }}><h2>{title}</h2>{unit && <span className="tiny muted">{unit}</span>}</div>
      {has ? <div ref={ref} /> : <Empty text="No data yet." seed={seed} />}
    </div>
  );
}
