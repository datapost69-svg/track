import { forwardRef, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { call } from '../api';
import { GAME_MODES, criteriaMetFor, maxHoldTarget, type GameMode, type GameModeId, type Comfort } from '../../core/games';
import { BpmPlayer } from './BpmPlayer';
import { HoldTimer } from './HoldTimer';

const COLS = 2;
const BLOCK_LABEL: Record<string, string> = {
  relax_jaw: 'Relax jaw',
  keep_the_beat: 'Keep the Beat',
  reach_the_count: 'Reach the Count',
  hold_set: 'Hold set',
  tower: 'Tower',
};

function Heart() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 22" aria-hidden="true">
      <path d="M12 21s-10.5-6.2-10.5-13A5.6 5.6 0 0 1 12 4.6 5.6 5.6 0 0 1 22.5 8c0 6.8-10.5 13-10.5 13Z" fill="currentColor" />
    </svg>
  );
}

export function GamesView() {
  const [sel, setSel] = useState<GameModeId | null>(null);
  const [focus, setFocus] = useState(0);
  const [snap, setSnap] = useState<any>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  const reload = () => call('getGames').then(setSnap);
  useEffect(() => { reload(); }, []);

  const onGridKey = (e: KeyboardEvent, i: number) => {
    const last = GAME_MODES.length - 1;
    let n = i;
    if (e.key === 'ArrowRight') n = Math.min(last, i + 1);
    else if (e.key === 'ArrowLeft') n = Math.max(0, i - 1);
    else if (e.key === 'ArrowDown') n = Math.min(last, i + COLS);
    else if (e.key === 'ArrowUp') n = Math.max(0, i - COLS);
    else return;
    e.preventDefault();
    setFocus(n);
    queueMicrotask(() => btns.current[n]?.focus());
  };

  const modes: any[] = snap?.modes ?? GAME_MODES.map((m) => ({ ...m, enabled: false, level: 1, qualifying: 0, fact: 'Off · not scheduled', sessionLevel: 1 }));
  const byId = Object.fromEntries(modes.map((m: any) => [m.id, m]));
  const mode = sel ? byId[sel] : null;
  const chips: { id: string; text: string }[] = snap?.achievements ?? [];

  return (
    <div className="games">
      <div className="card">
        <h2 className="sec-h"><Heart />Game <em>modes</em></h2>
        <div className="sec-rule" />
        <div className="small muted">Optional · unscheduled, never on Today. No mode is on until you enable one. Level up after 3 qualifying sessions on different days.</div>
        {chips.length > 0 && (
          <div className="ach-row">
            {chips.map((c) => <span key={c.id} className="ach"><Heart />{c.text}</span>)}
          </div>
        )}
        <SafetyAck snap={snap} onDone={reload} />
        <div className="tile-grid">
          {GAME_MODES.map((m, i) => {
            const s = byId[m.id] ?? m;
            return (
              <GameTile
                key={m.id}
                mode={m}
                fact={s.fact ?? 'Off · not scheduled'}
                level={s.level ?? 1}
                qualifying={s.qualifying ?? 0}
                selected={sel === m.id}
                tabIndex={focus === i ? 0 : -1}
                onSelect={() => setSel(m.id)}
                onKeyDown={(e) => onGridKey(e, i)}
                ref={(el) => { btns.current[i] = el; }}
              />
            );
          })}
        </div>
      </div>
      <div>
        {mode ? (
          <ModePanel mode={mode} snap={snap} onChange={reload} />
        ) : (
          <div className="card"><p className="small muted">Pick a mode. None is on.</p></div>
        )}
      </div>
    </div>
  );
}

function SafetyAck({ snap, onDone }: { snap: any; onDone: () => void }) {
  const rule = snap?.stopRule;
  if (!rule) return null;
  return (
    <p className="small stop-rule safety-ack">
      {rule}
      {!snap.safetyNotesAcknowledged && (
        <>{' '}<button type="button" className="linkish" onClick={() => call('acknowledgeSafetyNotes').then(onDone)}>Noted</button></>
      )}
    </p>
  );
}

function ModePanel({ mode, snap, onChange }: { mode: any; snap: any; onChange: () => void }) {
  const [log, setLog] = useState<null | { criteriaMet?: boolean; allRounds?: boolean; holdS?: number; safetyStop?: boolean; fullRounds?: number; attempts?: number[]; reps?: number; floorsCompleted?: number; blocksCompleted?: number; newPb?: boolean }>(null);
  const [comfort, setComfort] = useState<Comfort>(5);
  const [safety, setSafety] = useState(false);
  const [badDay, setBadDay] = useState(false);
  const row = mode.row ?? {};
  const level = mode.sessionLevel ?? mode.level ?? 1;
  const range = mode.range ?? row.bpm ?? { min_bpm: 40, max_bpm: 80, default_bpm: 50 };
  const bpm = mode.lastBpm ?? range.default_bpm ?? range.min_bpm;
  const setBpm = (n: number) => call('setGamePrefs', { mode: mode.id, lastBpm: n }).then(onChange);
  const setPrefs = (p: { muted?: boolean; visualOnly?: boolean }) => call('setGamePrefs', p).then(onChange);

  const offerLog = (r: { criteriaMet?: boolean; allRounds?: boolean; holdS?: number; safetyStop?: boolean; fullRounds?: number; attempts?: number[]; reps?: number; floorsCompleted?: number; blocksCompleted?: number; newPb?: boolean }) => {
    setLog({ ...r, safetyStop: !!r.safetyStop });
    setSafety(!!r.safetyStop);
  };

  const save = () => {
    if (!log) return;
    call('saveGameRound', {
      mode: mode.id, level, comfort, safetyStop: safety || !!log.safetyStop,
      badDay, notComfortable: comfort <= 2, allRounds: !!log.allRounds, holdS: log.holdS,
      practice: !mode.enabled, lastBpm: bpm, fullRounds: log.fullRounds,
      attempts: log.attempts, reps: log.reps, floorsCompleted: log.floorsCompleted, blocksCompleted: log.blocksCompleted, newPb: log.newPb,
    }).then(() => { setLog(null); onChange(); });
  };

  return (
    <>
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="bpm-head">
          <span className="zbadge">{mode.badge}</span>
          <h2>{titleWithAccent({ name: mode.name } as GameMode)}</h2>
        </div>
        <p className="small muted">{mode.description}</p>
        {mode.stepBack && <p className="small">This session: level {level} (one step back). Unlocked level stays {mode.level}.</p>}
        <label className="row small enable-row">
          <input type="checkbox" checked={!!mode.enabled} onChange={(e) => call('setGameEnabled', mode.id, e.target.checked).then(onChange)} />
          Use this mode (off and unscheduled by default; sessions are saved only when this is on)
        </label>
        <p className="small">{mode.enabled ? `On · Lv ${mode.level} · ${mode.qualifying}/3` : 'Off · not scheduled'}</p>
      </div>

      {mode.id === 'z1' && (
        <BpmPlayer
          stopRule={snap?.stopRule ?? ""}
          badge={mode.badge} title={mode.name} level={level} bpm={bpm}
          minBpm={range.min_bpm} maxBpm={range.max_bpm}
          roundsTarget={row.rounds_target ?? 2} beatsPerRound={row.beats_per_round ?? 16}
          onPaceWindowBeatFraction={row.on_pace_window_beat_fraction} roundAtPaceRate={row.round_at_pace_rate}
          muted={!!snap?.muted} visualOnly={!!snap?.visualOnly}
          onBpm={setBpm} onPrefs={setPrefs}
          onFinished={(r) => offerLog({ criteriaMet: criteriaMetFor('z1', { roundsCompletedAtPace: r.roundsCompletedAtPace, roundsTarget: row.rounds_target ?? 2 }), allRounds: r.roundsCompletedAtPace >= (row.rounds_target ?? 2), fullRounds: r.roundsCompletedAtPace })}
        />
      )}
      {mode.id === 'z2' && (
        <HoldTotal
          mode={mode} level={level} bpm={bpm} range={range} snap={snap}
          onBpm={setBpm} onPrefs={setPrefs} onLog={offerLog}
        />
      )}
      {mode.id === 'z3' && (
        <RepCount
          mode={mode} level={level} bpm={bpm} range={range} snap={snap}
          onBpm={setBpm} onPrefs={setPrefs} onLog={offerLog}
        />
      )}
      {mode.id === 'z4' && (
        <MaxHoldPanel mode={mode} level={level} snap={snap} onLog={offerLog} />
      )}
      {mode.id === 'z5' && (
        <TowerPanel mode={mode} level={level} snap={snap} onLog={offerLog} />
      )}
      {mode.id === 'z6' && (
        <DailyPanel mode={mode} level={level} bpm={bpm} range={range} snap={snap} onBpm={setBpm} onPrefs={setPrefs} onLog={offerLog} />
      )}

      {log && (
        <div className="card session-log" style={{ marginTop: 12 }}>
          <div className="small">{mode.enabled ? 'Save this session' : 'Practice only — turn the mode on to save progress.'}</div>
          <div className="row small" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span>Comfort</span>
            <span className="comfort">{([1, 2, 3, 4, 5] as Comfort[]).map((n) => (
              <button key={n} type="button" className={`opt-t ${comfort === n ? 'on' : ''}`} onClick={() => setComfort(n)}>{n}</button>
            ))}</span>
            <label><input type="checkbox" checked={safety} onChange={(e) => setSafety(e.target.checked)} /> Safety stop</label>
            <label><input type="checkbox" checked={badDay} onChange={(e) => setBadDay(e.target.checked)} /> Bad day</label>
          </div>
          <div className="row">
            <button type="button" className="primary" onClick={save} disabled={!mode.enabled}>Save session</button>
            <button type="button" onClick={() => setLog(null)}>Dismiss</button>
          </div>
        </div>
      )}
    </>
  );
}

function MaxHoldPanel({ mode, level, snap, onLog }: { mode: any; level: number; snap?: any; onLog: (r: any) => void }) {
  const row = mode.row ?? {};
  const [bestS, setBestS] = useState<number | null>(mode.best ?? null);
  const [hist, setHist] = useState<number[]>([]);
  useEffect(() => { setBestS(mode.best ?? null); }, [mode.best]);
  const cap = row.hold_cap_s ?? 5;
  const inc = row.max_pb_increment_s ?? 2;
  const storedBest: number | null = bestS;
  const target = maxHoldTarget(storedBest, cap, inc);
  return (
    <HoldTimer
        stopRule={snap?.stopRule ?? ""}
      badge={mode.badge} title={mode.name} level={level}
      attemptsMax={row.attempts ?? 3} leadInS={row.lead_in_s ?? 3}
      capS={cap}
      sessionTotalCapS={row.session_hold_total_cap_s}
      targetS={target} bestS={storedBest ?? bestS} history={hist}
      restBreaths={row.min_rest_breaths} minRestBreaths={row.min_rest_breaths}
      onSession={(r) => {
        const newPb = !r.safetyStop && r.attempts.some((s) => storedBest == null || s > (storedBest ?? 0));
        const holdS = r.attempts.length ? Math.max(...r.attempts) : undefined;
        if (holdS != null && !r.safetyStop) {
          setHist((h) => [...h, holdS].slice(-8));
          if (newPb) setBestS(holdS);
        }
        onLog({
          criteriaMet: criteriaMetFor('z4', { attempts: r.attempts, targetHoldS: target, newPb, safetyStop: r.safetyStop }),
          holdS, attempts: r.attempts, newPb,
          safetyStop: r.safetyStop,
          allRounds: r.attempts.length >= (row.attempts ?? 3),
        });
      }}
    />
  );
}

function HoldTotal({ mode, level, snap, onLog }: { mode: any; level: number; bpm?: number; range?: any; snap: any; onBpm?: any; onPrefs?: any; onLog: (r: any) => void }) {
  const row = mode.row ?? {};
  const target = row.target_total_s ?? 20;
  const [held, setHeld] = useState(0);
  const [hist, setHist] = useState<number[]>([]);
  const remain = Math.max(0, target - held);
  return (
    <>
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="small">Remaining of {target} s target: <b>{remain} s</b></div>
      </div>
      <HoldTimer
        stopRule={snap?.stopRule ?? ""}
        badge={mode.badge} title={mode.name} level={level}
        attemptsMax={row.max_holds ?? 5} leadInS={row.lead_in_s ?? 3}
        capS={row.hold_cap_s ?? 5}
        sessionTotalCapS={row.session_hold_total_cap_s}
        sessionHeldS={held}
        targetS={remain} bestS={null} history={hist}
        restBreaths={row.min_rest_breaths} minRestBreaths={row.min_rest_breaths}
        onAttempt={(r) => {
          if (r.safetyStop) { onLog({ criteriaMet: false, safetyStop: true, holdS: held }); return; }
          if (r.seconds > 0) {
            const next = held + r.seconds;
            setHeld(next);
            setHist((h) => [...h, r.seconds].slice(-8));
            if (next >= target) onLog({ criteriaMet: criteriaMetFor('z2', { holdTotalS: next, targetTotalS: target, safetyStop: false }), holdS: next, allRounds: true });
          }
        }}
      />
    </>
  );
}

function RepCount({ mode, level, bpm, range, snap, onBpm, onPrefs, onLog }: any) {
  const row = mode.row ?? {};
  const target = row.target_reps ?? 8;
  const [reps, setReps] = useState(0);
  const add = () => {
    const n = reps + 1;
    setReps(n);
    if (n >= target) onLog({ criteriaMet: true, allRounds: true, reps: n });
  };
  return (
    <>
      <BpmPlayer
          stopRule={snap?.stopRule ?? ""}
        badge={mode.badge} title={mode.name} level={level} bpm={bpm}
        minBpm={range.min_bpm} maxBpm={range.max_bpm}
        roundsTarget={1} beatsPerRound={Math.max(4, target)}
        muted={!!snap?.muted} visualOnly={!!snap?.visualOnly}
        onBpm={onBpm} onPrefs={onPrefs}
      />
      <div className="card" style={{ marginTop: 12 }}>
        <div className="small">Reps <b>{reps} / {target}</b></div>
        <div className="bpm-go"><button type="button" className="primary" onClick={add}>Log rep</button></div>
      </div>
    </>
  );
}

function TowerPanel({ mode, level, snap, onLog }: any) {
  const row = mode.row ?? {};
  const floors: number[] = row.floor_holds_s ?? [2, 3, 4];
  const [done, setDone] = useState(0);
  const [hist, setHist] = useState<number[]>([]);
  const cur = floors[done];
  if (done >= floors.length) {
    return <div className="card"><p className="small">All {floors.length} floors done.</p></div>;
  }
  return (
    <>
      <div className="small muted" style={{ marginBottom: 8 }}>Floor {done + 1} of {floors.length} · hold {cur} s</div>
      <HoldTimer
        stopRule={snap?.stopRule ?? ""}
        key={done}
        badge={mode.badge} title={mode.name} level={level}
        attemptsMax={1} leadInS={row.lead_in_s ?? 3}
        capS={row.hold_cap_s ?? 5}
        sessionTotalCapS={row.session_hold_total_cap_s}
        sessionHeldS={hist.reduce((a, s) => a + s, 0)}
        targetS={cur} bestS={null} history={hist}
        restBreaths={row.min_rest_breaths} minRestBreaths={row.min_rest_breaths}
        onSession={(r) => {
          if (r.safetyStop) { onLog({ criteriaMet: false, safetyStop: true }); return; }
          const ok = r.attempts.some((s) => s >= cur);
          if (ok) {
            setHist((h) => [...h, Math.max(...r.attempts)].slice(-8));
            const n = done + 1;
            setDone(n);
            if (n >= floors.length) onLog({ criteriaMet: true, allRounds: true, floorsCompleted: n });
          }
        }}
      />
    </>
  );
}

function DailyPanel({ mode, level, bpm, range, snap, onBpm, onPrefs, onLog }: any) {
  const blocks: string[] = mode.dailyBlocks ?? ['relax_jaw', 'keep_the_beat', 'reach_the_count', 'relax_jaw'];
  const [done, setDone] = useState(0);
  const [held, setHeld] = useState(0);
  const row = mode.row ?? {};
  const budget = row.hold_budget_s ?? 20;
  const mark = (r?: { attempts?: number[]; safetyStop?: boolean }) => {
    const add = (r?.attempts ?? []).reduce((a, s) => a + s, 0);
    const total = held + add;
    if (add) setHeld(total);
    if (r?.safetyStop) {
      onLog({ criteriaMet: false, safetyStop: true, holdS: total, blocksCompleted: done });
      return;
    }
    const n = done + 1;
    setDone(n);
    if (n >= blocks.length) onLog({ criteriaMet: true, allRounds: true, blocksCompleted: n, holdS: total });
  };
  return (
    <div className="card">
      <p className="small">Hold budget {budget} s · {blocks.length} blocks for today.</p>
      <ol className="daily-blocks">
        {blocks.map((id, i) => (
          <li key={i} className={i < done ? 'done' : i === done ? 'now' : ''}>{BLOCK_LABEL[id] ?? id}</li>
        ))}
      </ol>
      {done < blocks.length && (
        <>
          {/keep_the_beat|relax_jaw|reach_the_count/.test(blocks[done]) ? (
            <BpmPlayer
          stopRule={snap?.stopRule ?? ""}
              badge={mode.badge} title={BLOCK_LABEL[blocks[done]] ?? mode.name} level={level} bpm={bpm}
              minBpm={range.min_bpm} maxBpm={range.max_bpm}
              roundsTarget={blocks[done] === 'keep_the_beat' ? (snap?.modes?.find((m: any) => m.id === 'z1')?.row?.rounds_target ?? 2) : 1}
              beatsPerRound={blocks[done] === 'relax_jaw' ? 40 : 16}
              onPaceWindowBeatFraction={blocks[done] === 'keep_the_beat' ? snap?.modes?.find((m: any) => m.id === 'z1')?.row?.on_pace_window_beat_fraction : undefined}
              roundAtPaceRate={blocks[done] === 'keep_the_beat' ? snap?.modes?.find((m: any) => m.id === 'z1')?.row?.round_at_pace_rate : undefined}
              muted={!!snap?.muted} visualOnly={!!snap?.visualOnly}
              onBpm={onBpm} onPrefs={onPrefs}
              onFinished={() => mark()}
            />
          ) : (
            <HoldTimer
        stopRule={snap?.stopRule ?? ""}
              badge={mode.badge} title={BLOCK_LABEL[blocks[done]] ?? mode.name} level={level}
              attemptsMax={row.max_holds ?? 5} leadInS={3} capS={row.hold_cap_s ?? 5} sessionTotalCapS={budget} sessionHeldS={held} minRestBreaths={row.min_rest_breaths} targetS={null} bestS={null} history={[]}
              onSession={mark}
            />
          )}
        </>
      )}
    </div>
  );
}

function titleWithAccent(m: GameMode) {
  const parts = m.name.split(' ');
  if (parts.length === 1) return m.name;
  return <>{parts.slice(0, -1).join(' ')} <em>{parts[parts.length - 1]}</em></>;
}

const GameTile = forwardRef<HTMLButtonElement, {
  mode: GameMode; fact: string; level: number; qualifying: number; selected: boolean; tabIndex: number;
  onSelect: () => void; onKeyDown: (e: KeyboardEvent) => void;
}>(function GameTile({ mode, fact, level, qualifying, selected, tabIndex, onSelect, onKeyDown }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={`gframe ${selected ? 'on' : ''}`}
      aria-label={`${mode.badge} ${mode.name}`}
      aria-pressed={selected}
      tabIndex={tabIndex}
      onClick={onSelect}
      onKeyDown={onKeyDown}
    >
      <span className={`gtile ${mode.artClass}`}>
        <span className="gname">{mode.titleLines.map((line, i) => <span key={i}>{i > 0 ? <br /> : null}{line}</span>)}</span>
        <span className="zcode">{mode.badge}</span>
      </span>
      <span className="gdesc">{mode.description}</span>
      <span className="gfact">{fact}</span>
      <span className="glevel"><span className="lvl">Lv {level}</span><span className="gbar"><i style={{ width: `${(qualifying / 3) * 100}%` }} /></span><span>{qualifying}/3</span></span>
    </button>
  );
});
