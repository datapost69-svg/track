// check-launch-offline: xvfb-run only on Linux without a DISPLAY; Windows and macOS start Electron directly.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
// @ts-ignore plain .mjs script
import { launchPlan } from '../scripts/launch-plan.mjs';

const base = { root: '/r', tmp: '/t', args: ['.', '--x'] };
describe('launch plan', () => {
  it('Linux without a display uses xvfb-run when installed, and says so when it is not', () => {
    const p = launchPlan({ ...base, platform: 'linux', display: undefined, hasXvfb: true });
    expect(p).toMatchObject({ cmd: 'xvfb-run', xvfb: true, tcpPoll: true });
    expect(p.args).toEqual(['-a', '/r/node_modules/.bin/electron', '.', '--x']);
    expect(launchPlan({ ...base, platform: 'linux', display: undefined, hasXvfb: false }).error).toMatch(/xvfb/);
  });
  it('Linux with a display starts Electron directly', () => {
    expect(launchPlan({ ...base, platform: 'linux', display: ':0', hasXvfb: false })).toMatchObject({ cmd: '/r/node_modules/.bin/electron', xvfb: false, tcpPoll: true });
  });
  it('Windows: electron.cmd through the shell, no xvfb, no display requirement, APPDATA in the throwaway profile', () => {
    const p = launchPlan({ ...base, root: 'C:\\my app', platform: 'win32', display: undefined, hasXvfb: false });
    expect(p.error).toBeUndefined();
    expect(p).toMatchObject({ shell: true, xvfb: false, tcpPoll: false });
    expect(p.cmd).toMatch(/electron\.cmd/); expect(p.cmd).not.toMatch(/xvfb/);
    expect(p.env.APPDATA).toBe('/t');
  });
  it('macOS: direct start, app data under Library/Application Support', () => {
    const p = launchPlan({ ...base, platform: 'darwin', display: undefined, hasXvfb: false });
    expect(p.xvfb).toBe(false); expect(p.appData).toMatch(/Library\/Application Support\/Phase Tracker$/);
  });
  it('the check uses the plan (no unconditional xvfb-run)', () => {
    const s = fs.readFileSync('scripts/check-launch-offline.mjs', 'utf8');
    expect(s).toMatch(/launchPlan\(/); expect(s).not.toMatch(/spawn\('xvfb-run'/);
    expect(s).toMatch(/parseStraceLog/);
    expect(s).toMatch(/PT_NO_STRACE/);
    expect(s).toMatch(/process\.exitCode/);
    expect(s).toMatch(/--type=renderer/);
    expect(s).not.toMatch(/process\.exit\(problems/);
  });
});
