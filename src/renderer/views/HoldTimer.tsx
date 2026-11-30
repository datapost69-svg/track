import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { canStartHold, clampHoldElapsed, holdLimitS, restAfterHoldS } from '../../core/games';

export interface HoldTimerProps {
  badge: string;
  title: string;
  level: number;
  attemptsMax?: number;
  leadInS?: number;
  capS: number;
  sessionTotalCapS?: number | null;
  sessionHeldS?: number;
  targetS: number | null;
  bestS: number | null;
  history: number[];
  restBreaths?: number;
  minRestBreaths?: number;
  stopRule?: string;
  onAttempt?: (r: { seconds: number; safetyStop: boolean; attempt: number; hitCap?: boolean }) => void;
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
  const limit = holdLimitS({ capS: p.capS, sessionTotalCapS: p.sessionTotalCapS, sessionHeldS: p.sessionHeldS ?? 0 });
  const [phase, setPhase] = useState<'idle' | 'lead' | 'hold'>('idle');
  const [display, setDisplay] = useState(0);
  const [attempt, setAttempt] = useState(1);
  const [history, setHistory] = useState<number[]>(p.history);
  const [safety, setSafety] = useState(false);
  const [restLeft, setRestLeft] = useState(0);
  const [liveBest, setLiveBest] = useState<number | null>(p.bestS);
  const restUntil = useRef(0);
  const startRef = useRef(0);
  const leadStart = useRef(0);
  const phaseRef = useRef(phase);
  const historyRef = useRef(history);
  const attemptRef = useRef(attempt);
  const safetyRef = useRef(safety);
  const finishing = useRef(false);
  const liveBestRef = useRef<number | null>(p.bestS);
  phaseRef.current = phase;
  historyRef.current = history;
  attemptRef.current = attempt;
  safetyRef.current = safety;

  useEffect(() => { setHistory(p.history); }, [p.history]);

  useEffect(() => {
    if (p.bestS == null) return;
    if (liveBestRef.current == null || p.bestS > liveBestRef.current) {
      liveBestRef.current = p.bestS;
      setLiveBest(p.bestS);
    }
  }, [p.bestS]);

  useEffect(() => {
    if (restLeft <= 0) return;
    let raf = 0;
    const loop = (now: number) => {
      const left = Math.max(0, (restUntil.current - now) / 1000);
      setRestLeft(left);
      if (left > 0) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [restLeft > 0]);

  const finish = (safetyStop: boolean, seconds: number, hitCap = false) => {
    if (finishing.current && !safetyStop) return;
    finishing.current = true;
    const held = phaseRef.current === 'hold' ? seconds : 0;
    setPhase('idle');
    setDisplay(held);
    const hist = historyRef.current;
    const att = attemptRef.current;
    if (phaseRef.current === 'hold' && held > 0 && !safetyStop) {
      const next = [...hist, held].slice(-8);
      setHistory(next);
      historyRef.current = next;
      if (liveBestRef.current == null || held > liveBestRef.current) {
        liveBestRef.current = held;
        setLiveBest(held);
      }
    }
    p.onAttempt?.({ seconds: held, safetyStop, attempt: att, hitCap });
    if (held > 0) {
      const rest = restAfterHoldS(held, p.minRestBreaths ?? p.restBreaths ?? 0);
      restUntil.current = performance.now() + rest * 1000;
      setRestLeft(rest);
    }
    if (safetyStop) { setSafety(true); safetyRef.current = true; }
    if (att >= attemptsMax || safetyStop) {
      const attempts = phaseRef.current === 'hold' && held > 0 && !safetyStop ? [...hist, held].slice(-attemptsMax) : hist.slice(-attemptsMax);
      p.onSession?.({ attempts, safetyStop: safetyRef.current || safetyStop });
    } else {
      setAttempt(att + 1);
    }
    finishing.current = false;
  };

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
        const raw = (now - startRef.current) / 1000;
        const cap = holdLimitS({ capS: p.capS, sessionTotalCapS: p.sessionTotalCapS, sessionHeldS: p.sessionHeldS ?? 0 });
        const { seconds, hitCap } = clampHoldElapsed(raw, cap);
        setDisplay(seconds);
        if (hitCap) {
          finish(false, seconds, true);
          return;
        }
      }
      if (phaseRef.current !== 'idle') raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, lead, p.capS, p.sessionTotalCapS, p.sessionHeldS]);

  const toggle = () => {
    if (phase === 'idle') {
      if (restLeft > 0 || !canStartHold(attempt, attemptsMax, limit)) return;
      finishing.current = false;
      setPhase('lead');
      leadStart.current = performance.now();
      setDisplay(lead);
    } else if (phase === 'lead') {
      setPhase('idle');
      setDisplay(0);
    } else {
      const { seconds } = clampHoldElapsed(display, limit);
      finish(false, seconds, false);
    }
  };

  const reset = () => {
    setPhase('idle');
    setDisplay(0);
    setAttempt(1);
    setSafety(false);
    setHistory(p.history);
    finishing.current = false;
    restUntil.current = 0;
    setRestLeft(0);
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
  const scale = Math.max(p.capS, liveBest ?? 0, 1);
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
      {p.stopRule && <p className="small stop-rule">{p.stopRule}</p>}
      <div className="small muted" style={{ textAlign: 'center' }}>{status}</div>
      {phase === 'idle' && restLeft > 0 && (
        <div className="small rest-cd" aria-live="polite">Rest {Math.ceil(restLeft)} s</div>
      )}
      <div className="hold-time" role="timer" aria-label="Hold time">{clock.whole}<small>.{clock.frac} s</small></div>
      <div className="pb">
        <span className="pill best">Personal best {liveBest != null ? `${liveBest} s` : '—'}</span>
        {p.targetS != null && <span className="pill">Target {p.targetS} s</span>}
        <span className="pill">L{p.level} cap {p.capS} s</span>
      </div>
      <div className="hist" aria-label={`Last 8 holds, scale 0 to ${scale} s`}>
        {liveBest != null && <div className="pbline" style={{ bottom: `${Math.min(100, (liveBest / scale) * 100)}%` }}><span>Best</span></div>}
        {bars.map((s, i) => <i key={i} style={{ height: `${Math.min(100, (s / scale) * 100)}%` }} />)}
        {live != null && <i className="now" style={{ height: `${Math.min(100, (live / scale) * 100)}%` }} />}
      </div>
      <div className="tiny muted">Last 8 holds (scale 0–{scale} s). Bright bar = this hold so far. Lead-in {lead} s is not counted. Stops at the cap.</div>
      {p.restBreaths != null && <div className="tiny muted">Rest between holds: at least {p.restBreaths} calm nose breaths.</div>}
      <div className="bpm-go">
        <button type="button" className="primary" onClick={toggle} disabled={phase === 'idle' && (restLeft > 0 || !canStartHold(attempt, attemptsMax, limit))}>
          {phase === 'idle' ? 'Start' : 'Stop'}
        </button>
        <button type="button" disabled={phase !== 'idle'} onClick={reset}>Reset</button>
      </div>
      {phase === 'hold' && <div className="bpm-go"><button type="button" onClick={() => finish(true, display)}>Safety stop</button></div>}
      <div className="keys">
        <span><span className="kbd">Space</span> start/stop</span>
        <span><span className="kbd">R</span> reset</span>
      </div>
    </div>
  );
}
