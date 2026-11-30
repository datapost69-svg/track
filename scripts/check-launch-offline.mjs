// Launch check: starts the built app (normal start, throwaway profile) for ~20 s and FAILS on any outbound
// network activity: Chromium's net log (every URL request and socket, including ones webRequest never sees, such as the
// spellchecker dictionary), TCP connections to non-loopback addresses from the app's processes, and a Dictionaries folder.
// Usage: npm run build first, then `node scripts/check-launch-offline.mjs [seconds]`. xvfb-run is used only on Linux
// without a DISPLAY; Windows and macOS start Electron directly. The TCP poll (pgrep + ss) runs on Linux only; the net log
// and data-file checks run everywhere.
// Linux ground truth: Electron runs under `strace -f`, so every connect/sendto/sendmsg/sendmmsg syscall to a non-loopback IPv4/IPv6
// address from any app process fails the check, including UDP, DNS (anything to port 53, even on loopback, and the
// nscd/systemd-resolved sockets) and connections that close within milliseconds, which the ss poll cannot see.
// strace is required on Linux (PT_NO_STRACE=1 skips that layer, and the summary says so).
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchPlan } from './launch-plan.mjs';
import { parseStraceLog } from './strace-net.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const secs = Number(process.argv[2] ?? 20);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-launch-'));
const netlog = path.join(tmp, 'netlog.json');
const has = (c) => { try { execFileSync('which', [c], { stdio: 'ignore' }); return true; } catch { return false; } };
const win = process.platform === 'win32';
const plan = launchPlan({ platform: process.platform, display: process.env.DISPLAY, hasXvfb: !win && has('xvfb-run'), root, tmp, args: ['.', `--log-net-log=${netlog}`, '--net-log-capture-mode=Default'] });
if (plan.error) { console.error(`check-launch-offline: ${plan.error}`); process.exit(2); }
const straceLog = path.join(tmp, 'strace.log');
const traced = process.platform === 'linux' && !process.env.PT_NO_STRACE;
if (traced && !has('strace')) { console.error('check-launch-offline: strace is not installed (apt install strace), or set PT_NO_STRACE=1'); process.exit(2); }
if (traced) {
  const tr = ['strace', '-f', '-qq', '-s', '200', '-e', 'trace=connect,sendto,sendmsg,sendmmsg', '-o', straceLog];
  if (plan.xvfb) plan.args = ['-a', ...tr, ...plan.args.slice(1)];
  else { plan.args = [...tr.slice(1), plan.cmd, ...plan.args]; plan.cmd = 'strace'; }
}
const child = spawn(plan.cmd, plan.args, { cwd: root, env: { ...process.env, ...plan.env }, stdio: 'ignore', detached: !win, shell: plan.shell });
child.unref();
const conns = new Set();
let renderer = false;
const tree = () => { try { return execFileSync('pgrep', ['-g', String(child.pid)]).toString().split(/\s+/).filter(Boolean); } catch { return []; } };
const poll = setInterval(() => {
  if (!plan.tcpPoll) return;
  const pids = new Set(tree());
  if (!renderer) for (const p of pids) { try { if (fs.readFileSync(`/proc/${p}/cmdline`, 'utf8').includes('--type=renderer')) renderer = true; } catch {} }
  let out = ''; try { out = execFileSync('ss', ['-tanpH']).toString(); } catch { return; }
  for (const l of out.split('\n')) {
    const pid = /pid=(\d+)/.exec(l)?.[1]; if (!pid || !pids.has(pid)) continue;
    const peer = l.trim().split(/\s+/)[4] ?? '';
    if (!/^(127\.|\[::1\]|\[::ffff:127\.|\*|0\.0\.0\.0)/.test(peer)) conns.add(`${l.trim().split(/\s+/)[0]} ${peer}`);
  }
}, 250);
await new Promise((r) => setTimeout(r, secs * 1000));
clearInterval(poll);
const stop = (sig) => { try { if (win) execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); else process.kill(-child.pid, sig); } catch {} };
stop('SIGTERM');
await new Promise((r) => setTimeout(r, 2000));
stop('SIGKILL');
await new Promise((r) => setTimeout(r, 200)); // let strace flush the log after SIGKILL
const problems = [];
let log = ''; try { log = fs.readFileSync(netlog, 'utf8'); } catch { problems.push('no net log written (did the app start?)'); }
const urls = new Set([...log.matchAll(/"(?:url|original_url)":"([^"]+)"/g)].map((m) => m[1]).filter((u) => !/^(file|localimg|devtools|data|blob|chrome|chrome-extension|about):/i.test(u)));
const hosts = new Set([...log.matchAll(/"host(?:_port)?":"([^"]+)"/g)].map((m) => m[1]).filter((h) => !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(h)));
for (const u of urls) problems.push(`net log URL request: ${u}`);
for (const h of hosts) problems.push(`net log host: ${h}`);
for (const c of conns) problems.push(`TCP connection: ${c}`);
let attempts = 0;
if (traced) {
  let st = ''; try { st = fs.readFileSync(straceLog, 'utf8'); } catch { problems.push('strace log missing (did the app start?)'); }
  const parsed = parseStraceLog(st);
  attempts = parsed.attempts;
  problems.push(...parsed.problems);
}
if (plan.tcpPoll && !renderer) problems.push('no renderer process seen (did the window load?)');
const dict = path.join(plan.appData, 'Dictionaries');
if (fs.existsSync(dict) && fs.readdirSync(dict).length) problems.push(`spellcheck dictionary downloaded: ${fs.readdirSync(dict).join(', ')}`);
const started = fs.existsSync(path.join(plan.appData, 'phase-tracker.sqlite'));
if (!started) problems.push('app did not create its data file (did it start?)');
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`check-launch-offline: ${secs}s normal start, throwaway profile${plan.xvfb ? ', under xvfb-run' : ''}${plan.tcpPoll ? '' : ', TCP poll skipped on this platform'}${traced ? `, strace: ${attempts} IP connect/send syscall(s)` : process.platform === 'linux' ? ', strace layer SKIPPED (PT_NO_STRACE)' : ''}; ${problems.length} problem(s)`);
for (const p of problems) console.log('  ' + p);
process.exitCode = problems.length ? 1 : 0; // not process.exit(): Node 24 can hang on exit with redirected output
