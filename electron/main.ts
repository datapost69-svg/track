import { app, BrowserWindow, ipcMain, dialog, protocol, net, shell, session, clipboard } from 'electron';
import { shopUrlFor, tutorialUrlFor, clickGate } from './shopLinks';
import { getContent } from '../src/core/content';
import * as path from 'node:path';
import * as fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import initSqlJs from 'sql.js';
import { Db } from '../src/core/db';
import { PhaseService } from '../src/core/service';
import { addDays, isIsoDate } from '../src/core/dates';
import { appliedSchemaVersion, LATEST_SCHEMA_VERSION, DbTooNewError } from '../src/core/schema';
import { isAllowedNavigation } from './security';
import { RENDERER_METHODS } from './ipcAllowList';
import { atomicWriteFileSync, backupFile, pruneBackups, latestGoodBackup, openDatabaseFile, CorruptDbError } from './storage';

/** Screenshot runs only: the demo library is a separate built file (dist-electron/demo-library.js), never in main.js. */
const loadDemoLibrary = (): string => {
  const p = path.join(__dirname, 'demo-library.js');
  if (!fs.existsSync(p)) throw new Error('Screenshot runs need the demo library: build with PT_SCREENSHOTS=1 (npm run screenshots does this).');
  return require(p).DEMO_LIBRARY;
};
const SCREENSHOTS = process.argv.includes('--screenshots');
/** Screenshot runs are headless (xvfb, no one to click a dialog): errors are logged and the process exits non-zero. */
const HEADLESS = SCREENSHOTS || process.argv.includes('--headless');
function fatal(msg: string, code: number): void {
  if (HEADLESS) { console.error(msg); app.exit(code); return; }
  dialog.showErrorBox('Phase Tracker', msg); app.exit(code);
}
// Screenshot runs use the neutral demo library unless --real-library is passed (then every image goes to screenshots/private/).
// --real-library=<path>: import that library file at runtime for a private screenshot run (it is never bundled).
const REAL_LIBRARY_ARG = process.argv.find((x) => x.startsWith('--real-library'));
const REAL_LIBRARY = !!REAL_LIBRARY_ARG;
if (SCREENSHOTS) app.setPath('userData', fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'phase-tracker-shots-')));

// ---- Offline lockdown: no remote requests of any kind ----
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-domain-reliability');
app.commandLine.appendSwitch('no-pings');
// QA bug A: the Chromium spellchecker downloads a dictionary (redirector.gvt1.com) outside webRequest's view. Spellcheck is
// off everywhere: the feature (and the Windows OS spellchecker), the dictionary URL, languages, session and webPreferences.
app.commandLine.appendSwitch('disable-features', 'SpellCheck,WinUseBrowserSpellChecker');
app.commandLine.appendSwitch('disable-spell-checking');
const blockedRequests: string[] = [];
function lockNetwork() {
  const allowed = /^(file|localimg|devtools|data|blob|chrome-extension):/i;
  session.defaultSession.webRequest.onBeforeRequest((d, cb) => {
    if (allowed.test(d.url)) return cb({});
    blockedRequests.push(d.url);
    cb({ cancel: true });
  });
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  const ses = session.defaultSession;
  ses.setSpellCheckerDictionaryDownloadURL('file:///nonexistent-spellcheck-dictionaries/');
  ses.setSpellCheckerLanguages([]);
  ses.setSpellCheckerEnabled(false);
}

protocol.registerSchemesAsPrivileged([{ scheme: 'localimg', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

let svc: PhaseService;
let dbFile = '';
let photoDir = '';
let saveTimer: NodeJS.Timeout | null = null;

let saveErrorShown = false;
function persistNow() {
  if (!svc) return;
  try { atomicWriteFileSync(dbFile, svc.db.raw.export()); saveErrorShown = false; } catch (e: any) {
    console.error('save failed:', e?.message ?? e);
    if (HEADLESS) { console.error('save failed:', e?.code ?? e?.message ?? e); return; }
    if (!saveErrorShown) { saveErrorShown = true; dialog.showErrorBox('Phase Tracker', `Your changes could not be saved (${e?.code ?? e?.message ?? e}). They are kept in memory and saving is retried on the next change.`); }
  }
}
function schedulePersist() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveTimer = null; persistNow(); }, 250);
}

async function openDb() {
  const wasm = require.resolve('sql.js/dist/sql-wasm.wasm');
  const SQL = await initSqlJs({ locateFile: () => wasm } as any);
  const dir = app.getPath('userData');
  fs.mkdirSync(dir, { recursive: true });
  dbFile = path.join(dir, 'phase-tracker.sqlite');
  photoDir = path.join(dir, 'photos');
  fs.mkdirSync(photoDir, { recursive: true });
  const backups = path.join(dir, 'backups');
  // #10: a corrupt file never hangs startup: its copy is kept in backups/ and you choose what happens next.
  let opened: { db: any; existed: boolean } | null = null;
  const triedBackups = new Set<string>();
  while (!opened) {
    try { opened = openDatabaseFile(SQL, dbFile, backups); } catch (e: any) {
      if (!(e instanceof CorruptDbError)) throw e;
      if (HEADLESS) { fatal(`Data file could not be opened: ${e.message}`, 1); return false; }
      // Only a backup that opens cleanly is offered; corrupt and already-tried ones are skipped, oldest last; none left hides the option.
      const { file: restore, skipped } = latestGoodBackup(SQL, backups, triedBackups);
      const label = skipped ? 'Restore newest working backup' : 'Restore latest backup';
      const note = restore ? `\n\nBackup: ${path.basename(restore)}${skipped ? ` (${skipped} newer backup${skipped === 1 ? '' : 's'} could not be opened and ${skipped === 1 ? 'was' : 'were'} skipped)` : ''}` : skipped ? `\n\nNo working backup: ${skipped} backup${skipped === 1 ? '' : 's'} could not be opened.` : '';
      const buttons = [...(restore ? [label] : []), 'Start with empty data', 'Quit'];
      const { response } = await dialog.showMessageBox({ type: 'error', title: 'Phase Tracker', message: 'Your data file could not be opened.', detail: `${e.message}${note}\n\nThe damaged file is kept; nothing is deleted.`, buttons, defaultId: 0, cancelId: buttons.length - 1, noLink: true });
      const choice = buttons[response];
      if (choice === 'Quit') { app.exit(0); return false; }
      if (choice === label && restore) { triedBackups.add(restore); fs.copyFileSync(restore, dbFile); }
      else fs.renameSync(dbFile, `${dbFile}.damaged-${Date.now()}`);
    }
  }
  const db = new Db(opened.db);
  // #14: refuse a database from a newer version (without writing to it); back it up before any migration.
  const found = appliedSchemaVersion(db);
  if (found > LATEST_SCHEMA_VERSION) { fatal(new DbTooNewError(found, LATEST_SCHEMA_VERSION).message + ' Install the newer version to open it.', HEADLESS ? 1 : 0); return false; }
  if (opened.existed && found < LATEST_SCHEMA_VERSION) backupFile(dbFile, backups, `pre-v${LATEST_SCHEMA_VERSION}`);
  if (opened.existed && !SCREENSHOTS) {
    const today = new Date().toISOString().slice(0, 10);
    if (!(fs.existsSync(backups) && fs.readdirSync(backups).some((f) => f.startsWith(`phase-tracker-daily-${today}`)))) backupFile(dbFile, backups, 'daily');
    pruneBackups(backups, 'daily', 7);
  }
  svc = new PhaseService(db, () => new Date(), schedulePersist).init(SCREENSHOTS ? (REAL_LIBRARY ? readRealLibrary() : loadDemoLibrary()) : '');
  persistNow();
  return true;
}

// Only the service methods the renderer uses are callable (electron/ipcAllowList.ts); internal and migration helpers are not.
const ALLOWED = new Set(RENDERER_METHODS.filter((n) => typeof (PhaseService.prototype as any)[n] === 'function'));

function registerIpc() {
  ipcMain.handle('api', (_e, method: string, args: any[]) => {
    if (typeof method !== 'string' || !ALLOWED.has(method)) throw new Error(`unknown method ${String(method)}`);
    return (svc as any)[method](...(args ?? []));
  });
  ipcMain.handle('photo:add', async (_e, date: string, notes: string, tags?: { area?: string; goalId?: number | null }) => {
    // The date goes into a file name: only a real YYYY-MM-DD date, checked before the file dialog opens.
    if (!isIsoDate(date)) throw new Error('Photo date must be a date written YYYY-MM-DD.');
    const r = await dialog.showOpenDialog({ properties: ['openFile', 'multiSelections'], filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'heic'] }] });
    if (r.canceled) return 0;
    for (const src of r.filePaths) {
      const name = `${date}-${Date.now()}-${path.basename(src)}`;
      fs.copyFileSync(src, path.join(photoDir, name)); // local copy only
      svc.addPhoto({ date, filePath: name, notes, area: tags?.area ?? '', goalId: tags?.goalId ?? null });
    }
    return r.filePaths.length;
  });
  ipcMain.handle('photo:delete', (_e, id: number) => {
    const f = svc.deletePhoto(id);
    if (f) { try { fs.unlinkSync(path.join(photoDir, path.basename(f))); } catch {} }
  });
  ipcMain.handle('library:import', async () => {
    const r = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'Text', extensions: ['txt', 'md'] }] });
    if (r.canceled || !r.filePaths[0]) return null;
    return svc.importUserLibraryText(fs.readFileSync(r.filePaths[0], 'utf8')); // read locally, stored in the local database only
  });
  // Shop links: the URL comes from the bundled content only (product id + offer index), https only, and only from a
  // click: the preload checks the click's user activation, and here the window must be focused and calls are spaced.
  const shopGate = clickGate();
  const openChecked = async (e: Electron.IpcMainInvokeEvent, url: string) => {
    if (!BrowserWindow.fromWebContents(e.sender)?.isFocused() || !shopGate()) return false;
    await shell.openExternal(url, { activate: true });
    return true;
  };
  ipcMain.handle('shop:open', (e, productId: unknown, offerIndex: unknown) => openChecked(e, shopUrlFor(getContent(), productId, offerIndex)));
  ipcMain.handle('tutorial:open', (e, presetId: unknown, index: unknown) => openChecked(e, tutorialUrlFor(getContent(), presetId, index)));
  // Copy: the same checks as open (user activation in the preload, focused window, spaced calls), with its own gate.
  const copyGate = clickGate();
  const copyChecked = (e: Electron.IpcMainInvokeEvent, url: string) => {
    if (!BrowserWindow.fromWebContents(e.sender)?.isFocused() || !copyGate()) return false;
    clipboard.writeText(url); return true;
  };
  ipcMain.handle('shop:copy', (e, productId: unknown, offerIndex: unknown) => copyChecked(e, shopUrlFor(getContent(), productId, offerIndex)));
  ipcMain.handle('tutorial:copy', (e, presetId: unknown, index: unknown) => copyChecked(e, tutorialUrlFor(getContent(), presetId, index)));
  ipcMain.handle('data:open', () => shell.openPath(app.getPath('userData')));
  ipcMain.handle('data:path', () => app.getPath('userData'));
  ipcMain.handle('data:backup', async () => {
    persistNow();
    const r = await dialog.showSaveDialog({ defaultPath: `tracker-backup-${svc.today()}.sqlite` });
    if (r.canceled || !r.filePath) return null;
    fs.copyFileSync(dbFile, r.filePath);
    return r.filePath;
  });
}

const DEMO_ANSWERS: Record<string, any> = {
  'q.time_per_day': 150, 'q.tracks_on': ['nutrition', 'fitness', 'sexual', 'lifestyle'], 'q.lifestyle_areas': ['skincare', 'haircare', 'body-hair', 'makeup', 'posture-gait', 'voice', 'style', 'decor'],
  'q.skin_type': 'combination', 'q.skin_concerns': ['texture'], 'q.skin_conditions': false, 'q.hair_type': 'wavy', 'q.hair_length_cm': 9, 'q.length_goal': 'shoulder', 'q.scalp': 'normal',
  'q.bh_areas': { legs: 'trim', underarms: 'shave' }, 'q.skin_tone': 'light', 'q.fitness_level': 'some_walking', 'q.fitness_limits': ['none'], 'q.diet': 'omnivore', 'q.allergies': '',
  'q.eating_disorder': false, 'q.cal_floor': 1500, 'q.cal_target': 1950, 'q.style_direction': ['androgynous', 'classic_femboy'], 'q.style_budget': { monthly: 80, low: 20, mid: 45, high: 90 },
  'q.decor_style': 'soft_pastel', 'q.decor_budget': 40, 'q.renting': true, 'q.voice_goal': 'softer', 'q.voice_issues': false, 'q.pelvic_symptoms': false, 'q.gear_materials': ['silicone'],
};
function demoPhoto(name: string, hairLen: number, waist = 1) {
  // Abstract placeholder silhouettes (no real photos): hair length and waist width vary.
  const h = 40 + hairLen * 4;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e3e6"/><stop offset="1" stop-color="#e9dcf3"/></linearGradient></defs><rect width="300" height="400" fill="url(#g)"/><ellipse cx="150" cy="120" rx="46" ry="54" fill="#f1cdb8"/><path d="M98 ${110 - 4} C 100 50, 200 50, 202 ${110 - 4} L ${202 + hairLen} ${80 + h} L 190 ${60 + h * .8} L 175 ${90} L 150 ${84} L 125 ${90} L 110 ${60 + h * .8} L ${98 - hairLen} ${80 + h} Z" fill="#6b4a3a"/><path d="M${150 - 70} 400 C ${150 - 70} 260, ${150 - 40 * waist} 250, ${150 - 46 * waist} 210 L ${150 + 46 * waist} 210 C ${150 + 40 * waist} 250, ${150 + 70} 260, ${150 + 70} 400 Z" fill="#c9b3e6"/></svg>`;
  fs.writeFileSync(path.join(photoDir, name), svg);
  return name;
}
function seedDemo() {
  // Screenshot mode only: TEMP database, questionnaire-built plan, ~3 weeks of plausible history.
  const today = svc.today();
  svc.db.run("DELETE FROM measurements");
  const items = svc.setupQuestions().items.map((i: any) => i.id);
  svc.updateScheduleSettings({ blocks: [{ id: 'work1', label: 'Work', days: [1, 2, 3, 4, 5], start: '09:00', end: '12:15' }, { id: 'work2', label: 'Work', days: [1, 2, 3, 4, 5], start: '13:15', end: '17:00' }] });
  const r0 = svc.applySetup(DEMO_ANSWERS, { name: 'Alex', itemIds: items, goalTemplates: ['goal.capsule', 'goal.skincare_consistent', 'goal.posture_walk', 'goal.active_150'], hairPreset: 'wolf', aestheticPreset: 'aes.classic_femboy', body: { heightCm: 175, weightKg: 74.9, goalWeight: 70 } });
  if (!r0.ok) console.log('demo setup errors', r0.errors);
  svc.addGoal({ title: 'Run 5 km', progressType: 'number', unit: 'km', target: 5, direction: 'up', milestones: [{ label: '2 km without stopping', value: 2 }, { label: '3.5 km', value: 3.5 }] });
  const tracks = svc.listTracks();
  const by = (k: string) => tracks.find((t) => t.kind === k)!;
  svc.db.run('UPDATE tracks SET phase_started_on=?', [addDays(today, -21)]);
  svc.db.run('UPDATE phase_history SET changed_on=?', [addDays(today, -21)]);
  svc.addMetric('Water', 'L');
  const water = svc.listMetrics().find((m: any) => m.name === 'Water');
  let r = 7;
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  for (let i = 20; i >= 1; i--) {
    const d = addDays(today, -i);
    svc.targetFor(d);
    for (const t of tracks) svc.getPlan(t.id, d);
    const nut = svc.getPlan(by('nutrition').id, d);
    nut.entryIds.forEach((id) => { if (rnd() > .12) svc.toggleCheck(by('nutrition').id, d, id); });
    if (rnd() > .5) svc.addFood(d, { name: 'Latte', kcal: 130, protein: 7, carbs: 11, fat: 6 });
    if (rnd() > .25) {
      const fp = svc.getPlan(by('fitness').id, d);
      fp.entryIds.forEach((id) => svc.toggleCheck(by('fitness').id, d, id));
      if (fp.entryIds[0]) svc.setEntryLog(d, by('fitness').id, fp.entryIds[0], { reps: 10 + Math.round((20 - i) / 3) + Math.round(rnd() * 2) });
      svc.logCompletion(by('fitness').id, d, { completed: true, durationMin: 20 + Math.round(rnd() * 15) });
    }
    const lp = svc.getPlan(by('lifestyle').id, d);
    lp.entryIds.forEach((id) => { if (rnd() > .3) svc.toggleCheck(by('lifestyle').id, d, id); });
    svc.addActivity(d, { name: 'Walk', steps: 5500 + Math.round(rnd() * 6000) });
    svc.logMetricByName('Sleep', d, Math.round((6.4 + rnd() * 1.8) * 4) / 4);
    svc.logMetric(water.id, d, Math.round((1.4 + rnd()) * 10) / 10);
    if (rnd() > .2) svc.logCompletion(by('lifestyle').id, d, { completed: true });
    if (rnd() > .35) svc.logCompletion(by('sexual').id, d, { completed: true, durationMin: 6 + Math.round((20 - i) / 2 + rnd() * 3), notComfortable: i === 9 || i === 4 });
    if (i % 3 === 0) svc.addMeasurement({ date: d, kind: 'Weight', value: Math.round((74.9 - (20 - i) * 0.055 + (rnd() - .5) * .2) * 10) / 10, unit: 'kg' });
    if (i % 7 === 6) { svc.addMeasurement({ date: d, kind: 'Waist', value: 82 - (20 - i) * 0.08, unit: 'cm' }); svc.addMeasurement({ date: d, kind: 'Hips', value: 96 - (20 - i) * 0.03, unit: 'cm' }); }
  }
  // Hair length history (earlier months) and tagged placeholder photos.
  [[-150, 6], [-100, 8], [-60, 9.5], [-20, 11], [0, 11.5]].forEach(([o, v]) => svc.addMeasurement({ date: addDays(today, o), kind: 'Hair length', value: v, unit: 'cm' }));
  const hairGoal = svc.goalsOverview().find((g: any) => (g.templateId ?? '').startsWith('hair:'));
  svc.addPhoto({ date: addDays(today, -150), filePath: demoPhoto('demo-hair-1.svg', 2), notes: 'short', area: 'hair', goalId: hairGoal?.id ?? null });
  svc.addPhoto({ date: addDays(today, -60), filePath: demoPhoto('demo-hair-2.svg', 8), notes: '', area: 'hair', goalId: hairGoal?.id ?? null });
  svc.addPhoto({ date: today, filePath: demoPhoto('demo-hair-3.svg', 14), notes: 'fringe to the eyes', area: 'hair', goalId: hairGoal?.id ?? null });
  svc.addPhoto({ date: addDays(today, -20), filePath: demoPhoto('demo-body-1.svg', 12, 1.12), notes: '', area: 'waist' });
  svc.addPhoto({ date: today, filePath: demoPhoto('demo-body-2.svg', 14, 1), notes: '', area: 'waist' });
  // Wardrobe pieces.
  const P = (name: string, type: string, colour: string, fit = '', occasion = '') => svc.savePiece({ name, type, colour, fit, occasion });
  P('White boxy tee', 'tops_basic', 'white', 'boxy'); P('Cream ribbed tank', 'tops_basic', 'cream', 'fitted'); P('Grey long-sleeve', 'tops_basic', 'grey'); P('Black tee', 'tops_basic', 'black');
  P('Lilac cropped cardigan', 'knitwear', 'lilac', 'cropped'); P('Cream cable knit', 'knitwear', 'cream', 'oversized');
  P('Wide-leg jeans', 'bottoms_trousers', 'denim', 'wide'); P('Black straight trousers', 'bottoms_trousers', 'black', 'straight', 'work');
  P('Pleated mini skirt', 'bottoms_shorts_skirts', 'grey'); P('White trainers', 'shoes', 'white'); P('Black loafers', 'shoes', 'black', '', 'work');
  P('Long wool coat', 'outerwear', 'beige'); P('Thigh-high socks', 'socks_hosiery', 'white'); P('Silver rings', 'accessories', 'grey');
  const o = svc.outfitFor(today);
  if (o) svc.saveLook('Soft Friday', o.pieces.filter((p: any) => p.piece).map((p: any) => p.piece.id), o.formula);
  for (const t of tracks) svc.evaluateTrack(t.id);
  const nut = svc.getPlan(by('nutrition').id, today);
  svc.toggleCheck(by('nutrition').id, today, nut.entryIds[0]);
  svc.addFood(today, { name: 'Latte', kcal: 130, protein: 7, carbs: 11, fat: 6 });
  svc.addActivity(today, { name: 'Walk', steps: 4200 });
  const lp = svc.getPlan(by('lifestyle').id, today);
  lp.entryIds.slice(0, 2).forEach((id) => svc.toggleCheck(by('lifestyle').id, today, id));
  svc.addMeasurement({ date: today, kind: 'Weight', value: 73.8, unit: 'kg' });
  svc.logMetricByName('Sleep', today, 7.25);
  // First day from today whose fitness session carries a pairing warm-up.
  for (let k = 0; k < 21; k++) { const d = addDays(today, k); svc.getPlan(by('sexual').id, d); const fp = svc.getPlan(by('fitness').id, d); if ((fp.meta as any)?.pairing?.ids?.length) return k; }
  return -1;
}

async function createWindow() {
  const win = new BrowserWindow({
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    width: 1360, height: 920, useContentSize: true, minWidth: 980, minHeight: 640, title: 'Tracker', backgroundColor: '#22070f',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, webviewTag: false, spellcheck: false },
  });
  win.setMenuBarVisibility(false);
  win.on('page-title-updated', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  // #17: only the app's own page may load; other file: pages and every other origin are blocked.
  const indexFile = path.join(__dirname, '..', 'dist', 'index.html'); const indexUrl = pathToFileURL(indexFile).toString();
  const guard = (e: { preventDefault: () => void }, url: string) => { if (!isAllowedNavigation(url, indexUrl)) { e.preventDefault(); blockedRequests.push(`navigation: ${url}`); } };
  win.webContents.on('will-navigate', guard);
  win.webContents.on('will-redirect', guard);
  win.webContents.on('will-frame-navigate', (e: any) => guard(e, e.url));
  await win.loadFile(indexFile);
  if (SCREENSHOTS) { win.setContentSize(1360, 920); await takeScreenshots(win); }
}

function readRealLibrary(): string {
  const p = REAL_LIBRARY_ARG?.split('=')[1] || path.resolve(process.cwd(), '../phase-tracker-ideas/user-content/sexual-library.txt');
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
}
async function takeScreenshots(win: BrowserWindow) {
  process.on('unhandledRejection', (e: any) => { console.error('screenshot run failed:', e?.stack ?? e); app.exit(1); });
  // PT_SHOTS_DIR=<folder> writes a scratch set there instead of the tracked screenshots/ folder.
  const out = process.env.PT_SHOTS_DIR ? path.resolve(process.env.PT_SHOTS_DIR) : path.join(process.cwd(), 'screenshots', ...(REAL_LIBRARY ? ['private'] : []));
  fs.mkdirSync(out, { recursive: true });
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const js = (code: string) => win.webContents.executeJavaScript(code);
  const shot = async (name: string) => { await wait(350); fs.writeFileSync(path.join(out, `${name}.png`), (await win.webContents.capturePage()).toPNG()); };
  const go = async (v: string, ms = 900) => { await js(`location.hash = '#/${v}'`); await wait(ms); };
  const scroll = (y: number) => js(`document.querySelector('.content') && (document.querySelector('.content').scrollTop = ${y})`);
  const shotPriv = shot; // the demo library is neutral; with --real-library everything is already under private/
  const click = (sel: string, i = 0) => js(`document.querySelectorAll(${JSON.stringify(sel)})[${i}]?.click()`);
  const into = (sel: string, block = 'start') => js(`document.querySelector(${JSON.stringify(sel)})?.scrollIntoView({ block: '${block}' })`).then(() => wait(300));
  const closeModal = () => js(`document.querySelector('.modal-back')?.click()`).then(() => wait(300));
  const clickText = (t: string) => js(`[...document.querySelectorAll('button, span')].find(b => b.textContent.trim() === ${JSON.stringify(t)})?.click()`);
  // 1) first-run setup questionnaire (answers prefilled for the shot)
  (svc as any).setSetting('questionnaire', DEMO_ANSWERS); (svc as any).setSetting('setupExtra', { name: 'Alex', hairPreset: 'wolf' });
  await js('location.reload()'); await wait(1300);
  await shot('setup-questionnaire');
  await clickText('Skin, hair, body hair'); await wait(400); await shot('setup-questionnaire-look');
  await clickText('Hair goal'); await wait(400); await shot('setup-hair-picker');
  await clickText('Body hair'); await wait(400); await into('[data-shot="setup-body-hair"]'); await shot('setup-body-hair');
  (svc as any).setSetting('questionnaire', { ...DEMO_ANSWERS, targetMethod: 'estimate', estimate: { heightCm: 175, weightKg: 74.9, age: 27, sex: 'male', activity: 1.375, deficit: 500 } });
  await js('location.reload()'); await wait(1300);
  await clickText('Fitness and food'); await wait(500);
  await js(`document.querySelector('[data-shot="target-estimate"]')?.scrollIntoView({ block: 'center' })`); await wait(400); await shot('setup-estimate');
  // 2) demo data, then main views
  const pairedIn = seedDemo();
  await js(`location.hash = '#/today'; location.reload()`); await wait(1500);
  await shot('today');
  const whyShot = async (sel: string, name: string) => {
    await js(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return; b.scrollIntoView({ block: 'center' }); b.click(); })()`); await wait(400);
    await shot(name); await js(`document.querySelector(${JSON.stringify(sel)})?.click()`); await wait(200);
  };
  await whyShot('.ring-why [data-shot="why"]', 'today-why-target');
  await whyShot('.block.track-nutrition [data-shot="why"]', 'today-why-meal');
  await whyShot('.block.track-fitness [data-shot="why"]', 'today-why-exercise');
  await scroll(0);
  await scroll(99999); await shot('today-goals-strip'); await scroll(0);
  await click('[data-shot="qa-food"]'); await wait(300); await shot('today-quickadd'); await click('[data-shot="qa-food"]');
  await js(`[...document.querySelectorAll('[data-shot="entry"]')].find(b => /cleanse|sunscreen|moistur/i.test(b.textContent))?.click() || document.querySelectorAll('[data-shot="entry"]')[0]?.click()`); await wait(400);
  await shot('howto'); await js(`document.querySelector('.modal-back')?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))`); await wait(200);
  if (pairedIn >= 0) {
    for (let k = 0; k < pairedIn; k++) { await js(`document.querySelector('[aria-label="Next day"]').click()`); await wait(500); }
    await js(`document.getElementById('unit-' + [...document.querySelectorAll('.block.track-fitness')].map(b => b.id.slice(5)).find(k => k.endsWith(':warmup')))?.scrollIntoView({ block: 'start' })`); await wait(300);
    await shotPriv('today-paired-day');
    await js(`document.querySelector('.block.track-sexual [data-shot="entry"]')?.click()`); await wait(400); await shotPriv('howto-user-library');
    await js(`document.querySelector('.modal-back')?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))`);
  }
  console.log('paired day offset', pairedIn);
  await go('goals', 1200); await shot('goals'); await scroll(900); await shot('goals-more'); await scroll(0);
  await clickText('+ Add goal'); await wait(400); await js(`document.querySelector('[data-shot="goal-add"]')?.scrollIntoView()`); await shot('goals-add');
  // body hair: Simple (default) and Advanced, then back to Simple
  await go('goals', 1200); await into('[data-shot="body-hair"]'); await shot('body-hair-simple');
  await clickText('Advanced'); await wait(500); await into('[data-shot="body-hair"]'); await shot('body-hair-advanced');
  await clickText('Simple'); await wait(300); await scroll(0);
  // product recommendations: each tab (makeup includes the level row), then compare 2 products of one category
  await go('recommendations', 1400); await shot('recommendations-skincare');
  for (const [tab, name] of [['Hair', 'hair'], ['Makeup', 'makeup'], ['Body hair', 'body-hair']]) { await clickText(tab); await wait(900); await scroll(0); await shot(`recommendations-${name}`); }
  await clickText('Skincare'); await wait(900);
  await js(`(() => { const row = [...document.querySelectorAll('[data-category]')].find(r => [...r.querySelectorAll('input[type=checkbox]')].filter(x => !x.disabled).length >= 2); if (!row) return; row.scrollIntoView({ block: 'start' }); [...row.querySelectorAll('input[type=checkbox]')].filter(x => !x.disabled).slice(0, 2).forEach(x => x.click()); })()`); await wait(400);
  await clickText('Open'); await wait(900); await shot('recommendations-compare'); await closeModal(); await scroll(0);
  await go('wardrobe', 1200); await shot('wardrobe'); await scroll(700); await shot('wardrobe-pieces'); await scroll(0);
  await go('photos', 1200); await shot('photo-compare');
  await go('insights', 1400); await shot('insights'); await scroll(900); await shot('insights-more'); await scroll(0);
  await go('week', 1200); await shot('week');
  await go('settings'); await shot('settings'); await scroll(900); await shot('settings-progression'); await scroll(0);
  // per-section look chips, then the Makeup chip's menu → Switch look… modal
  await into('[data-shot="look"]'); await shot('settings-look-chips');
  await click('[data-shot="look"] [data-preset-chip="makeup"]'); await wait(300); await clickText('Switch look…'); await wait(900); await shot('switch-look'); await closeModal(); await scroll(0);
  await go('libraries'); await clickText('Lifestyle'); await wait(500); await shot('library');
  await js(`document.querySelector('[data-shot="entry-row"]')?.click()`); await wait(300); await clickText('How to'); await wait(400); await shot('library-howto');
  await js(`document.querySelector('.modal-back')?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))`);
  await clickText('Sexual'); await wait(500); await clickText('Your library'); await wait(300); await shotPriv('library-user-library');
  await go('items'); await shot('items');
  await go('body'); await shot('body');
  await go('history'); await shot('history');
  // makeup look day: tick "Doing a look today" so the makeup steps appear, then untick for the theme shots
  await go('today', 1400); await click('[data-look-today] input'); await wait(1200);
  await js(`([...document.querySelectorAll('[data-shot="entry"]')].find(b => /makeup|tint|conceal|brow|mascara|liner|blush|look/i.test(b.textContent)) ?? document.querySelector('[data-look-today]'))?.scrollIntoView({ block: 'center' })`); await wait(400);
  await shot('today-look-day'); await click('[data-look-today] input'); await wait(800); await scroll(0);
  for (const t of ['lilac', 'night']) { svc.setAppearance({ theme: t }); await go('settings', 300); await go('today', 1200); await shot(`today-${t}`); }
  svc.setAppearance({ theme: 'rose' });
  fs.writeFileSync(path.join(out, 'network-log.txt'), `Blocked remote requests during screenshot run: ${blockedRequests.length}\n${blockedRequests.join('\n')}\n`);
  persistNow();
  console.log('screenshots written to', out, 'blocked requests:', blockedRequests.length);
  app.quit();
}

app.whenReady().then(async () => {
  lockNetwork(); // first: request filter and spellchecker off before anything can load
  if (!(await openDb())) return;
  protocol.handle('localimg', (req) => {
    const name = decodeURIComponent(new URL(req.url).pathname.replace(/^\//, ''));
    return net.fetch(pathToFileURL(path.join(photoDir, path.basename(name))).toString());
  });
  registerIpc();
  await createWindow();
}).catch((e: any) => fatal(`Phase Tracker could not start: ${e?.message ?? e}`, 1));
app.on('before-quit', () => { if (saveTimer) { clearTimeout(saveTimer); } persistNow(); });
app.on('window-all-closed', () => app.quit());
// #17: no webviews and no new windows from any web contents.
app.on('web-contents-created', (_e, wc) => { wc.on('will-attach-webview', (ev) => ev.preventDefault()); wc.setWindowOpenHandler(() => ({ action: 'deny' })); });
