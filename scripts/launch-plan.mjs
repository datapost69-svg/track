// How check-launch-offline starts Electron on this platform (pure, so it can be tested anywhere).
// - Linux without a DISPLAY: xvfb-run -a (an error when xvfb-run is missing).
// - Linux with a DISPLAY, macOS: Electron directly.
// - Windows: node_modules/.bin/electron.cmd through the shell (no display requirement).
// Also where the throwaway profile's app data lands for each platform.
import path from 'node:path';

export function launchPlan({ platform, display, hasXvfb, root, tmp, args }) {
  const win = platform === 'win32';
  const electron = path.join(root, 'node_modules', '.bin', win ? 'electron.cmd' : 'electron');
  const env = { XDG_CONFIG_HOME: tmp, HOME: tmp, APPDATA: tmp, PT_SCREENSHOTS: '' };
  const appData = platform === 'darwin' ? path.join(tmp, 'Library', 'Application Support', 'Phase Tracker') : path.join(tmp, 'Phase Tracker');
  if (win) {
    const q = (s) => (/[\s"]/.test(s) ? `"${s.replace(/"/g, '\\"')}"` : s);
    return { cmd: [electron, ...args].map(q).join(' '), args: [], shell: true, xvfb: false, env, appData, tcpPoll: false };
  }
  if (platform === 'linux' && !display) {
    if (!hasXvfb) return { error: 'No DISPLAY and xvfb-run is not installed: install xvfb or run with a display.' };
    return { cmd: 'xvfb-run', args: ['-a', electron, ...args], shell: false, xvfb: true, env, appData, tcpPoll: true };
  }
  return { cmd: electron, args, shell: false, xvfb: false, env, appData, tcpPoll: platform === 'linux' };
}
