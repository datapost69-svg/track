import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { BeatClicker } from '../audio/click';
import { clampBpm, tapTempo, claimOnPaceBeat, roundCompletedAtPace, onPaceWindowMs } from '../../core/games';

const C = 2 * Math.PI * 108;

function Heart() {
  return (
    <svg className="heart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 22" aria-hidden="true">
      <path d="M12 21s-10.5-6.2-10.5-13A5.6 5.6 0 0 1 12 4.6 5.6 5.6 0 0 1 22.5 8c0 6.8-10.5 13-10.5 13Z" fill="currentColor" />
    </svg>
  );
}

export interface BpmPlayerProps {
  badge: string;
  title: string;
  level: number;
  bpm: number;
  minBpm: number;
  maxBpm: number;
  roundsTarget: number;
  beatsPerRound: number;
  muted: boolean;
  visualOnly: boolean;
  onBpm: (bpm: number) => void;
  onPrefs: (p: { muted?: boolean; visualOnly?: boolean }) => void;
  onFinished?: (r: { roundsCompletedAtPace: number; beats: number }) => void;
  stopRule?: string;
  onPaceWindowBeatFraction?: number;
  roundAtPaceRate?: number;
}

export function BpmPlayer(p: BpmPlayerProps) {
  const [running, setRunning] = useState(false);
  const [round, setRound] = useState(1);
  const [beat, setBeat] = useState(0);
  const [taps, setTaps] = useState<number[]>([]);
  const [hint, setHint] = useState('');
  const [reduced, setReduced] = useState(false);
  const [tick, setTick] = useState(0);
  const [targetMet, setTargetMet] = useState(false);
  const clicker = useRef(new BeatClicker());
  const startedAt = useRef(0);
  const beatIndex = useRef(0);
  const doneRounds = useRef(0);
  const runningRef = useRef(false);
  const bpmRef = useRef(p.bpm);
  const beatAts = useRef<number[]>([]);
  const claimed = useRef<Set<number>>(new Set());
  const roundOnPace = useRef(0);
  const [inWindow, setInWindow] = useState(0);
  const pendingRound = useRef(false);
  const lastRoundBeatAt = useRef(0);
  const flushRef = useRef(() => {});
  const rateRef = useRef(p.roundAtPaceRate);
  const fracRef = useRef(p.onPaceWindowBeatFraction);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(!!mq?.matches);
    apply();
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, []);

  useEffect(() => {
    clicker.current.setPrefs({ muted: p.muted, visualOnly: p.visualOnly });
  }, [p.muted, p.visualOnly]);

  useEffect(() => () => clicker.current.close(), []);

  useEffect(() => { bpmRef.current = p.bpm; }, [p.bpm]);
  useEffect(() => { rateRef.current = p.roundAtPaceRate; fracRef.current = p.onPaceWindowBeatFraction; }, [p.roundAtPaceRate, p.onPaceWindowBeatFraction]);

  const flushRound = () => {
    if (!pendingRound.current) return;
    pendingRound.current = false;
    const bpr = p.beatsPerRound;
    if (roundCompletedAtPace(roundOnPace.current, bpr, rateRef.current ?? 0)) {
      doneRounds.current += 1;
      if (doneRounds.current >= p.roundsTarget) setTargetMet(true);
    }
    roundOnPace.current = 0;
    setInWindow(0);
  };
  flushRef.current = flushRound;


  useEffect(() => {
    if (!running) return;
    startedAt.current = performance.now();
    beatIndex.current = 0;
    let raf = 0;
    let lastWhole = -1;
    const loop = (now: number) => {
      const period = 60000 / Math.max(1, bpmRef.current);
      const due = startedAt.current + beatIndex.current * period;
      if (now >= due) {
        clicker.current.click();
        if (beatAts.current[beatAts.current.length - 1] !== due) beatAts.current.push(due);
        beatIndex.current += 1;
        const i = beatIndex.current;
        const bpr = p.beatsPerRound;
        const b = ((i - 1) % bpr) + 1;
        const r = Math.floor((i - 1) / bpr) + 1;
        setBeat(b);
        setRound(r);
        if (b === 1) flushRef.current();
        if (b === bpr) { pendingRound.current = true; lastRoundBeatAt.current = due; }
      }
      if (pendingRound.current) {
        const half = onPaceWindowMs(period, fracRef.current ?? 0);
        if (now >= lastRoundBeatAt.current + half) flushRef.current();
      }
      if (reduced) {
        const whole = Math.floor((now - startedAt.current) / 1000);
        if (whole !== lastWhole) { lastWhole = whole; setTick(whole); }
      } else {
        setTick(now);
      }
      if (runningRef.current) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, p.beatsPerRound, p.roundsTarget, reduced]);

  const setClamped = (n: number) => p.onBpm(clampBpm(n, { min_bpm: p.minBpm, max_bpm: p.maxBpm }));

  const reset = () => {
    runningRef.current = false;
    setRunning(false);
    setRound(1);
    setBeat(0);
    setTaps([]);
    setHint('');
    doneRounds.current = 0;
    beatIndex.current = 0;
    setTargetMet(false);
    beatAts.current = [];
    claimed.current = new Set();
    roundOnPace.current = 0;
    pendingRound.current = false;
    setInWindow(0);
  };
  flushRef.current = flushRound;

  const toggleRun = () => {
    if (running) {
      runningRef.current = false;
      setRunning(false);
      flushRound();
      p.onFinished?.({ roundsCompletedAtPace: doneRounds.current, beats: beatIndex.current });
    } else {
      doneRounds.current = 0;
      beatIndex.current = 0;
      setBeat(0);
      setRound(1);
      setTargetMet(false);
      beatAts.current = [];
      claimed.current = new Set();
      roundOnPace.current = 0;
      pendingRound.current = false;
      setInWindow(0);
      runningRef.current = true;
      setRunning(true);
    }
  };

  const tap = () => {
    const now = performance.now();
    if (runningRef.current) {
      const period = 60000 / Math.max(1, bpmRef.current);
      const nextDue = startedAt.current + beatIndex.current * period;
      const beats = beatAts.current[beatAts.current.length - 1] === nextDue ? beatAts.current : [...beatAts.current, nextDue];
      const idx = claimOnPaceBeat(now, beats, period, p.onPaceWindowBeatFraction ?? 0, claimed.current);
      if (idx >= 0) {
        if (idx === beatAts.current.length) beatAts.current.push(nextDue);
        claimed.current.add(idx);
        roundOnPace.current += 1;
        setInWindow(roundOnPace.current);
      }
      return;
    }
    const next = [...taps, now];
    const t = tapTempo(next);
    setTaps(next);
    if (t.bpm == null) { setHint(`${t.taps} tap${t.taps === 1 ? '' : 's'}`); return; }
    const clamped = clampBpm(t.bpm, { min_bpm: p.minBpm, max_bpm: p.maxBpm });
    setClamped(clamped);
    setHint(`${t.taps} taps · ${clamped} BPM`);
  };

  const onKey = (e: ReactKeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); toggleRun(); }
    else if (e.key === 't' || e.key === 'T') { e.preventDefault(); tap(); }
    else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); p.onPrefs({ muted: !p.muted }); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); setClamped(p.bpm - (e.shiftKey ? 5 : 1)); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setClamped(p.bpm + (e.shiftKey ? 5 : 1)); }
  };

  const period = 60000 / Math.max(1, p.bpm);
  const passed = running ? Math.max(0, (round - 1) * p.beatsPerRound + Math.max(0, beat - (beat > 0 ? 1 : 0)) ) : 0;
  const cycle = p.roundsTarget * p.beatsPerRound;
  const ringFrac = cycle > 0 ? (passed % cycle) / cycle : 0;
  const dash = `${(ringFrac * C).toFixed(1)} ${C.toFixed(1)}`;
  const parts = p.title.split(' ');
  const titleNode = parts.length === 1 ? p.title : <>{parts.slice(0, -1).join(' ')} <em>{parts[parts.length - 1]}</em></>;
  const onDot = beat > 0 ? (beat % 4) : -1;
  const status = running
    ? `${targetMet ? `Round ${round} · target ${p.roundsTarget} met` : `Round ${round} of ${p.roundsTarget}`} · beat ${beat || 1} of ${p.beatsPerRound} · ${inWindow}/${p.beatsPerRound} in window`
    : (hint || `Set a tempo, or tap it · then tap each beat in the window · L${p.level} range ${p.minBpm}–${p.maxBpm} BPM`);

  return (
    <div
      className={`card bpm ${running ? 'running' : 'idle'}`}
      style={{ ['--beat' as any]: `${(period / 1000).toFixed(3)}s` }}
      role="group"
      aria-label="BPM player"
      tabIndex={0}
      onKeyDown={onKey}
    >
      {p.stopRule && <p className="small stop-rule">{p.stopRule}</p>}
      <div className="bpm-head">
        <span className="zbadge">{p.badge}</span>
        <h2>{titleNode}</h2>
        <div className="spacer" />
        <span className="pill">Level {p.level}</span>
      </div>
      <div className="bpm-dial">
        <svg viewBox="0 0 236 236" aria-hidden="true">
          <circle className="track" cx="118" cy="118" r="108" />
          {running && <circle className="prog" cx="118" cy="118" r="108" strokeDasharray={dash} />}
          <circle className="pulse" cx="118" cy="118" r="92" />
        </svg>
        <div className="bpm-num">
          <span>BPM</span>
          <b aria-live="polite">{p.bpm}</b>
          <Heart />
        </div>
      </div>
      <div className="beats" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <i key={i} className={i === onDot ? 'on' : ''} />)}
      </div>
      <div className="nudge">
        <button type="button" aria-label="Slower by 5" onClick={() => setClamped(p.bpm - 5)}>−5</button>
        <button type="button" aria-label="Slower by 1" onClick={() => setClamped(p.bpm - 1)}>−1</button>
        <button type="button" className="tap" onClick={tap}>Tap</button>
        <button type="button" aria-label="Faster by 1" onClick={() => setClamped(p.bpm + 1)}>+1</button>
        <button type="button" aria-label="Faster by 5" onClick={() => setClamped(p.bpm + 5)}>+5</button>
      </div>
      <div className="tap-hint">{status}</div>
      <div className="bpm-go">
        <button type="button" className="primary" aria-pressed={running} onClick={toggleRun}>{running ? 'Stop' : 'Start'}</button>
        <button type="button" disabled={running} onClick={reset}>Reset</button>
      </div>
      <div className="bpm-opts">
        <button type="button" className={`opt-t ${!p.muted && !p.visualOnly ? 'on' : ''}`} aria-pressed={!p.muted} onClick={() => p.onPrefs({ muted: !p.muted })}>
          {p.muted ? 'Sound off' : 'Sound on'}
        </button>
        <button type="button" className={`opt-t ${p.visualOnly ? 'on' : ''}`} aria-pressed={p.visualOnly} onClick={() => p.onPrefs({ visualOnly: !p.visualOnly })}>
          Visual-only pulse
        </button>
      </div>
      <div className="bpm-meta">
        <div><small>{running ? 'Round' : 'Target'}</small><b>{running ? (targetMet ? `${round} · target ${p.roundsTarget} met` : `${round} / ${p.roundsTarget}`) : `${p.roundsTarget} rounds`}</b></div>
        <div><small>{running ? 'Beat' : 'Beats / round'}</small><b>{running ? `${beat || 1} / ${p.beatsPerRound}` : p.beatsPerRound}</b></div>
        <div><small>Level</small><b>{p.level}</b></div>
      </div>
      <div className="keys">
        <span><span className="kbd">Space</span> start/stop</span>
        <span><span className="kbd">T</span> tap</span>
        <span><span className="kbd">M</span> mute</span>
        <span><span className="kbd">←</span><span className="kbd">→</span> ±1</span>
        <span><span className="kbd">Shift</span>+arrows ±5</span>
      </div>
      <span className="sr-only" aria-live="off">{tick}</span>
    </div>
  );
}
