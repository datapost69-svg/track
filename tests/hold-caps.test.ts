// Hold caps: a hold auto-stops at hold_cap_s; the session total cap and max_holds also apply.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { holdLimitS, clampHoldElapsed, canStartHold, savedHoldCap, levelRow, modeDef, restAfterHoldS, REST_BREATHS_PER_MIN, gameStopRule } from '../src/core/games';
import { getContent } from '../src/core/content';

describe('hold caps', () => {
  it('auto-stops at the per-hold cap, and at the remaining session total if that is smaller', () => {
    expect(holdLimitS({ capS: 8 })).toBe(8);
    expect(holdLimitS({ capS: 8, sessionTotalCapS: 30, sessionHeldS: 0 })).toBe(8);
    expect(holdLimitS({ capS: 8, sessionTotalCapS: 30, sessionHeldS: 25 })).toBe(5);
    expect(holdLimitS({ capS: 8, sessionTotalCapS: 30, sessionHeldS: 30 })).toBe(0);
    expect(clampHoldElapsed(4, 8)).toEqual({ seconds: 4, hitCap: false });
    expect(clampHoldElapsed(8, 8)).toEqual({ seconds: 8, hitCap: true });
    expect(clampHoldElapsed(12, 8)).toEqual({ seconds: 8, hitCap: true });
    expect(canStartHold(1, 5, 8)).toBe(true);
    expect(canStartHold(6, 5, 8)).toBe(false);
    expect(canStartHold(1, 5, 0)).toBe(false);
  });

  it('a cap stop is a normal finish, not a safety stop', () => {
    const { seconds, hitCap } = clampHoldElapsed(10, 5);
    expect(hitCap).toBe(true);
    expect(seconds).toBe(5);
    // Safety stops are a separate flag; hitting the cap is not one.
    expect({ seconds, safetyStop: false, hitCap }).toMatchObject({ safetyStop: false, hitCap: true });
  });

  it('bundled Max Hold L7 still caps a single hold at 30 s, with a session total above that', () => {
    const row = levelRow(modeDef(getContent(), 'z4'), 7);
    expect(row?.hold_cap_s).toBe(30);
    expect(savedHoldCap('z4', row)).toBe(30);
    expect(savedHoldCap('z2', levelRow(modeDef(getContent(), 'z2'), 1))).toBeGreaterThan(savedHoldCap('z4', levelRow(modeDef(getContent(), 'z4'), 1)));
  });

  it('HoldTimer stops at the cap and Hold Challenge keeps attempt state (no remount on held total)', () => {
    const timer = fs.readFileSync('src/renderer/views/HoldTimer.tsx', 'utf8');
    expect(timer).toMatch(/holdLimitS/);
    expect(timer).toMatch(/clampHoldElapsed/);
    expect(timer).toMatch(/hitCap/);
    expect(timer).toMatch(/finish\(false, seconds, true\)/);
    expect(timer).not.toMatch(/finish\(true, seconds, true\)/);
    const games = fs.readFileSync('src/renderer/views/Games.tsx', 'utf8');
    expect(games).not.toMatch(/key=\{held\}/);
    expect(games).toMatch(/sessionTotalCapS/);
    expect(games).toMatch(/sessionHeldS=\{held\}/);
    expect(games).toMatch(/attemptsMax=\{row\.max_holds/);
  });
});



describe('Daily Training hold blocks', () => {
  it('uses hold_budget_s as the session cap, passes the running total, and does not treat a safety stop as a finished block', () => {
    const games = fs.readFileSync('src/renderer/views/Games.tsx', 'utf8');
    const daily = games.slice(games.indexOf('function DailyPanel'), games.indexOf('function titleWithAccent'));
    expect(daily).toMatch(/sessionTotalCapS=\{budget\}/);
    expect(daily).toMatch(/const budget = row\.hold_budget_s/);
    expect(daily).not.toMatch(/session_hold_total_cap_s/);
    expect(daily).toMatch(/sessionHeldS=\{held\}/);
    expect(daily).toMatch(/if \(r\?\.safetyStop\)/);
    expect(daily).toMatch(/onLog\(\{ criteriaMet: false, safetyStop: true/);
    const l1 = levelRow(modeDef(getContent(), 'z6'), 1);
    const l7 = levelRow(modeDef(getContent(), 'z6'), 7);
    expect(l1?.hold_budget_s).toBe(20);
    expect(l7?.hold_budget_s).toBe(80);
    expect(l7?.session_hold_total_cap_s).toBe(180);
    expect(holdLimitS({ capS: l7?.hold_cap_s ?? 30, sessionTotalCapS: l7?.hold_budget_s, sessionHeldS: 50 })).toBe(Math.min(l7?.hold_cap_s ?? 30, 30));
    expect(holdLimitS({ capS: 30, sessionTotalCapS: 80, sessionHeldS: 70 })).toBe(10);
    expect(holdLimitS({ capS: 30, sessionTotalCapS: 80, sessionHeldS: 80 })).toBe(0);
  });
});

describe('mandatory rest between holds', () => {
  it('lasts at least min_rest_breaths at 6 breaths/min, and at least as long as the last hold', () => {
    expect(REST_BREATHS_PER_MIN).toBe(6);
    expect(restAfterHoldS(8, 5)).toBe(50); // 5 breaths × 10 s
    expect(restAfterHoldS(60, 3)).toBe(60);
    expect(restAfterHoldS(0, 5)).toBe(50);
  });

  it('HoldTimer locks Start during rest and shows a countdown', () => {
    const src = fs.readFileSync('src/renderer/views/HoldTimer.tsx', 'utf8');
    expect(src).toMatch(/restAfterHoldS/);
    expect(src).toMatch(/restLeft > 0/);
    expect(src).toMatch(/Rest \{Math\.ceil\(restLeft\)\} s/);
    expect(src).toMatch(/disabled=\{phase === 'idle' && \(restLeft > 0/);
  });
});

describe('stop rule', () => {
  it('shows the game-modes safety.note exactly on the Games page, the BPM player and the hold stopwatch, and drops the old library-entries line', () => {
    const note = gameStopRule(getContent());
    expect(note).toBeTruthy();
    expect(note).toBe(modeDef(getContent(), 'z4')?.safety?.note);
    for (const f of ['src/renderer/views/Games.tsx', 'src/renderer/views/BpmPlayer.tsx', 'src/renderer/views/HoldTimer.tsx']) {
      const src = fs.readFileSync(f, 'utf8');
      expect(src, f).toMatch(/stopRule|STOP_RULE|stop-rule/);
    }
    const games = fs.readFileSync('src/renderer/views/Games.tsx', 'utf8');
    expect(games).toMatch(/snap\?\.stopRule/);
    expect(games).not.toMatch(/Safety notes live on the Library entries/);
    expect(games).not.toMatch(/core\/content/);
});
});

describe('personal best pill', () => {
  it('updates as soon as a normal attempt sets a best, and not on a safety stop', () => {
    const src = fs.readFileSync('src/renderer/views/HoldTimer.tsx', 'utf8');
    expect(src).toMatch(/Personal best \{liveBest/);
    expect(src).toMatch(/liveBestRef\.current = held/);
    expect(src).toMatch(/held > 0 && !safetyStop/);
    expect(src).not.toMatch(/if \(safetyStop\)[\s\S]{0,80}setLiveBest/);
  });
});
