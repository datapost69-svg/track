declare global { interface Window { tracker: any } }
export const call = <T = any>(method: string, ...args: any[]): Promise<T> => window.tracker.call(method, ...args);
export const bridge = () => window.tracker;
const pad = (n: number) => String(n).padStart(2, '0');
export function isoToday() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function shiftDate(date: string, n: number) { const [y, m, d] = date.split('-').map(Number); const dt = new Date(y, m - 1, d + n); return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`; }
export function fmtDate(date: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, opts); }
export const fmtMin = (m: number | null) => m == null ? '—' : `${pad(Math.floor((m % 1440) / 60))}:${pad(Math.round(m % 60))}`;
export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const TRACK_VAR: Record<string, string> = { nutrition: 'var(--t-nutrition)', fitness: 'var(--t-fitness)', sexual: 'var(--t-sexual)', lifestyle: 'var(--t-lifestyle)', custom: 'var(--t-custom)' };
export function cssVar(name: string) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
