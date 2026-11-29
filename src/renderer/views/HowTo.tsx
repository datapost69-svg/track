import { useEffect } from 'react';
import { TrackIcon } from '../icons';

/** Openable how-to: steps, why, common mistakes, safety, sources (shown as text; nothing is opened). */
export function HowToModal({ h, onClose }: { h: any; onClose: () => void }) {
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  return (
    <div className="modal-back" onMouseDown={onClose}>
      <div className={`modal howto track-${h.trackKind ?? 'custom'}`} onMouseDown={(e) => e.stopPropagation()} data-shot="howto">
        <div className="row"><span className="bicon"><TrackIcon kind={h.trackKind ?? 'custom'} size={16} /></span><h1 style={{ fontSize: 24 }}>{h.title}</h1><div className="spacer" /><button className="ghost" onClick={onClose}>×</button></div>
        {h.extra?.length > 0 && <div className="kv">{h.extra.map((x: any, i: number) => <div key={i}><span>{x.label}</span><div>{x.value}</div></div>)}</div>}
        {h.description && <div className="verbatim">{h.description}</div>}
        {h.steps?.length > 0 && <><h3>How to</h3><ol className="steps">{h.steps.map((s: string, i: number) => <li key={i}>{s}</li>)}</ol></>}
        {h.exercises?.length > 0 && <><h3>Moves</h3><ul className="steps">{h.exercises.map((x: any, i: number) => <li key={i}><b>{x.name}</b>{x.dose ? ` · ${x.dose}` : ''}{x.swapped ? <span className="tiny muted"> (instead of {x.swapped})</span> : null}</li>)}</ul></>}
        {h.why && <><h3>Why</h3><p>{h.why}</p></>}
        {h.mistakes?.length > 0 && <><h3>Common mistakes</h3><ul className="steps">{h.mistakes.map((s: string, i: number) => <li key={i}>{s}</li>)}</ul></>}
        {h.safety && <div className="safety">{h.safety}</div>}
        {h.safetyNotes?.length > 0 && <div className="safety"><b>Safety</b><ul>{h.safetyNotes.map((n: any, i: number) => <li key={i}>{n.text}</li>)}</ul></div>}
        {h.notes?.map((n: string, i: number) => <div key={i} className="tiny muted" style={{ marginTop: 6 }}>{n}</div>)}
        {h.sources?.length > 0 && <><h3>Sources</h3><ul className="sources">{h.sources.map((s: any) => <li key={s.id}>{s.title}{s.url ? <span className="tiny muted"> · {s.url}</span> : null}</li>)}</ul></>}
      </div>
    </div>
  );
}
