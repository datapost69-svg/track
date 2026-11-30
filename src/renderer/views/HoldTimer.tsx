import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';

export interface HoldTimerProps {
  badge: string;
  title: string;
  level: number;
  attemptsMax?: number;
  leadInS?: number;
  capS: number;
  targetS: number | null;
  bestS: number | null;
  history: number[];
  restBreaths?: number;
  onAttempt?: (r: { seconds: number; safetyStop: boolean; attempt: number }) => void;
  onSession?: (r: { attempts: number[]; safetyStop: boolean }) => void;
}

function fmt(s: number): { whole: string; frac: string } {
  const n = Math.max(0, s);
  const whole = Math.floor(n);
  const frac = Math.floor((n - whole) * 10);
  return { whole: String(whole), frac: String(frac) };
}

export function HoldTimer(p: HoldTimerProps) {
  const lead = Math.min(3, Math.max(2, p.leadInS ?? 3));
  const attemptsMax = p.attemptsMax ?? 3;
  const [phase, setPhase] = useState<'idle' | 'lead' | 'hold'>('idle');
  const [display, setDisplay] = useState(0);
  const [attempt, setAttempt] = useState(1);
  const [history, setHistory] = useState<number[]>(p.history);
  const [safety, setSafety] = useState(false);
  const startRef = useRef(0);
  const leadStart = useRef(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => { setHistory(p.history); }, [p.history]);

  useEffect(() => {
    if (phase === 'idle') return;
    let raf = 0;
    const loop = (now: number) => {
      if (phaseRef.current === 'lead') {
        const left = lead - (now - leadStart.current) / 1000;
        if (left <= 0) {
          startRef.current = now;
          setPhase('hold');
          setDisplay(0);
        } else {
          setDisplay(left);
        }
      } else if (phaseRef.current === 'hold') {
        setDisplay((now - startRef.current) / 1000);
      }
      if (phaseRef.current !== 'idle') raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, lead]);

  const finish = (safetyStop: boolean) => {
    const seconds = phase === 'hold' ? display : 0;
    setPhase('idle');
    if (phase === 'hold' && seconds > 0 && !safetyStop) {
      setHistory((h) => [...h, seconds].slice(-8));
    }
    p.onAttempt?.({ seconds, safetyStop, attempt });
    if (safetyStop) setSafety(true);
    if (attempt >= attemptsMax || safetyStop) {
      const attempts = phase === 'hold' && seconds > 0 && !safetyStop ? [...history, seconds].slice(-attemptsMax) : history.slice(-attemptsMax);
      p.onSession?.({ attempts, safetyStop: safety || safetyStop });
    } else {
      setAttempt((n) => n + 1);
    }
  };

  const toggle = () => {
    if (phase === 'idle') {
      if (attempt > attemptsMax) return;
      setPhase('lead');
      leadStart.current = performance.now();
      setDisplay(lead);
    } else if (phase === 'lead') {
      setPhase('idle');
      setDisplay(0);
    } else {
      finish(false);
    }
  };

  const reset = () => {
    setPhase('idle');
    setDisplay(0);
    setAttempt(1);
    setSafety(false);
    setHistory(p.history);
  };

  const onKey = (e: ReactKeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); toggle(); }
    else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); if (phase === 'idle') reset(); }
  };

  const parts = p.title.split(' ');
  const titleNode = parts.length === 1 ? p.title : <>{parts.slice(0, -1).join(' ')} <em>{parts[parts.length - 1]}</em></>;
  const shown = phase === 'lead' ? lead : display;
  const clock = fmt(phase === 'lead' ? 0 : display);
  const scale = Math.max(p.capS, p.bestS ?? 0, 1);
  const bars = history.slice(-8);
  const live = phase === 'hold' ? display : null;
  const status = phase === 'lead'
    ? `Lead-in ${Math.ceil(shown)} s · not counted`
    : `Attempt ${Math.min(attempt, attemptsMax)} of ${attemptsMax} · counting up`;

  return (
    <div className="card hold" role="group" aria-label="Hold stopwatch" tabIndex={0} onKeyDown={onKey}>
      <div className="bpm-head">
        <span className="zbadge">{p.badge}</span>
        <h2>{titleNode}</h2>
        <div className="spacer" />
        <span className="pill">Level {p.level}</span>
      </div>
      <div className="small muted" style={{ textAlign: 'center' }}>{status}</div>
      <div className="hold-time" role="timer" aria-label="Hold time">{clock.whole}<small>.{clock.frac} s</small></div>
      <div className="pb">
        <span className="pill best">Personal best {p.bestS != null ? `${p.bestS} s` : '—'}</span>
        {p.targetS != null && <span className="pill">Target {p.targetS} s</span>}
        <span className="pill">L{p.level} cap {p.capS} s</span>
      </div>
      <div className="hist" aria-label={`Last 8 holds, scale 0 to ${scale} s`}>
        {p.bestS != null && <div className="pbline" style={{ bottom: `${Math.min(100, (p.bestS / scale) * 100)}%` }}><span>Best</span></div>}
        {bars.map((s, i) => <i key={i} style={{ height: `${Math.min(100, (s / scale) * 100)}%` }} />)}
        {live != null && <i className="now" style={{ height: `${Math.min(100, (live / scale) * 100)}%` }} />}
      </div>
      <div className="tiny muted">Last 8 holds (scale 0–{scale} s). Bright bar = this hold so far. Lead-in {lead} s is not counted.</div>
      {p.restBreaths != null && <div className="tiny muted">Rest between holds: at least {p.restBreaths} calm nose breaths.</div>}
      <div className="bpm-go">
        <button type="button" className="primary" onClick={toggle} disabled={attempt > attemptsMax && phase === 'idle'}>
          {phase === 'idle' ? 'Start' : 'Stop'}
        </button>
        <button type="button" disabled={phase !== 'idle'} onClick={reset}>Reset</button>
      </div>
      {phase === 'hold' && <div className="bpm-go"><button type="button" onClick={() => finish(true)}>Safety stop</button></div>}
      <div className="keys">
        <span><span className="kbd">Space</span> start/stop</span>
        <span><span className="kbd">R</span> reset</span>
      </div>
    </div>
  );
}
