// Cross-platform screenshot run: builds with PT_SCREENSHOTS=1 (demo library), then launches
// Electron with --screenshots. On Linux without a DISPLAY it wraps Electron in xvfb-run.
// Extra args are passed to Electron (e.g. --real-library=<path>). Exit code is propagated.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env, PT_SCREENSHOTS: '1' };
const win = process.platform === 'win32';

function run(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd: root, env, stdio: 'inherit', ...opts });
    child.on('error', (e) => { console.error(`screenshots: could not start ${cmd}: ${e.message}`); resolve(1); });
    child.on('exit', (code, signal) => resolve(code ?? (signal ? 1 : 0)));
  });
}

const q = (s) => (/[\s"]/.test(s) ? `"${s.replace(/"/g, '\\"')}"` : s);
const extra = process.argv.slice(2);

const buildCode = await run('npm', ['run', 'build'], { shell: true });
if (buildCode !== 0) {
  console.error(`screenshots: build failed (exit ${buildCode})`);
  process.exitCode = buildCode;
} else {
  const electron = path.join(root, 'node_modules', '.bin', win ? 'electron.cmd' : 'electron');
  const eArgs = ['.', '--screenshots', ...extra];
  let code;
  if (win) {
    // .cmd files need a shell on Windows; quote paths with spaces.
    code = await run([electron, ...eArgs].map(q).join(' '), [], { shell: true });
  } else if (process.platform === 'linux' && !process.env.DISPLAY) {
    code = await run('xvfb-run', ['-a', '-s', '-screen 0 1600x1100x24', electron, ...eArgs]);
  } else {
    code = await run(electron, eArgs);
  }
  if (code !== 0) console.error(`screenshots: electron exited with ${code}`);
  process.exitCode = code;
}
