/**
 * Main-process storage helpers for the local SQLite file (sql.js keeps the database in memory and the app writes
 * the whole file): atomic save with fsync and Windows rename retries, corrupt-file detection with a kept copy,
 * and file backups (before migrations, daily, and of a corrupt file). Local filesystem only.
 */
import * as nodeFs from 'node:fs';
import * as path from 'node:path';

export type Fs = Pick<typeof nodeFs, 'openSync' | 'writeSync' | 'fsyncSync' | 'closeSync' | 'renameSync' | 'unlinkSync' | 'existsSync' | 'copyFileSync' | 'mkdirSync' | 'readdirSync' | 'readFileSync' | 'statSync'>;
const RETRY_CODES = new Set(['EPERM', 'EBUSY', 'EACCES']);
export function sleepSync(ms: number) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }

/** Writes `file` atomically: temp file, fsync, rename (retried on EPERM/EBUSY/EACCES, e.g. Windows antivirus), dir fsync. */
export function atomicWriteFileSync(file: string, data: Uint8Array, opts: { fs?: Fs; retries?: number; delayMs?: number } = {}) {
  const fs = opts.fs ?? nodeFs; const retries = opts.retries ?? 8; const delay = opts.delayMs ?? 50;
  const tmp = `${file}.tmp`;
  const fd = fs.openSync(tmp, 'w');
  try { let off = 0; while (off < data.length) off += fs.writeSync(fd, data, off, data.length - off); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  for (let i = 0; ; i++) {
    try { fs.renameSync(tmp, file); break; } catch (e: any) {
      if (!RETRY_CODES.has(e?.code) || i >= retries) { try { fs.unlinkSync(tmp); } catch {} throw e; }
      sleepSync(delay * (i + 1));
    }
  }
  if (process.platform !== 'win32') { try { const d = fs.openSync(path.dirname(file), 'r'); try { fs.fsyncSync(d); } finally { fs.closeSync(d); } } catch {} }
}

const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');
/** Copies `file` into `dir` as phase-tracker-<tag>-<time>.sqlite and returns the copy's path (null if no file). */
export function backupFile(file: string, dir: string, tag: string, fs: Fs = nodeFs): string | null {
  if (!fs.existsSync(file)) return null;
  fs.mkdirSync(dir, { recursive: true });
  const base = `phase-tracker-${tag}-${stamp()}`; let out = path.join(dir, `${base}.sqlite`);
  for (let i = 2; fs.existsSync(out); i++) out = path.join(dir, `${base}-${i}.sqlite`);
  fs.copyFileSync(file, out);
  return out;
}
/** Keeps the newest `keep` backups whose name starts with phase-tracker-<tag>-. */
export function pruneBackups(dir: string, tag: string, keep: number, fs: Fs = nodeFs) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter((f) => f.startsWith(`phase-tracker-${tag}-`)).sort();
  for (const f of files.slice(0, Math.max(0, files.length - keep))) { try { fs.unlinkSync(path.join(dir, f)); } catch {} }
}
/** Newest restorable backup (daily or pre-migration), or null. */
export function latestBackup(dir: string, fs: Fs = nodeFs): string | null {
  if (!fs.existsSync(dir)) return null;
  const f = fs.readdirSync(dir).filter((x) => /^phase-tracker-(daily|pre-v\d+)-.*\.sqlite$/.test(x))
    .map((x) => ({ x, t: fs.statSync(path.join(dir, x)).mtimeMs })).sort((a, b) => b.t - a.t)[0];
  return f ? path.join(dir, f.x) : null;
}

/** Restorable backups (daily or pre-migration), newest first. */
export function listBackups(dir: string, fs: Fs = nodeFs): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((x) => /^phase-tracker-(daily|pre-v\d+)-.*\.sqlite$/.test(x))
    .map((x) => ({ x, t: fs.statSync(path.join(dir, x)).mtimeMs })).sort((a, b) => b.t - a.t || (a.x < b.x ? 1 : -1)).map((f) => path.join(dir, f.x));
}
type SqlLike<D> = { Database: new (data?: Uint8Array) => D };
/** Why a database file can't be used (empty, unreadable, failing integrity check), or null when it opens cleanly. */
export function dbFileProblem<D extends { exec: (sql: string) => any[]; close: () => void }>(SQL: SqlLike<D>, file: string, fs: Fs = nodeFs): string | null {
  let db: D | null = null;
  try {
    const buf = fs.readFileSync(file);
    if (!buf.length) return 'the file is empty';
    db = new SQL.Database(new Uint8Array(buf));
    const v = db.exec('PRAGMA integrity_check')?.[0]?.values?.[0]?.[0];
    if (v !== 'ok') return `integrity check: ${String(v ?? 'no result').slice(0, 80)}`;
    db.exec('SELECT count(*) FROM sqlite_master');
    return null;
  } catch (e: any) { return String(e?.message ?? e); } finally { try { db?.close(); } catch {} }
}
/**
 * Newest backup that opens cleanly, skipping corrupt ones and any already tried (so a restore that fails again
 * moves on to an older backup instead of offering the same one). `skipped` counts the corrupt backups passed over.
 */
export function latestGoodBackup<D extends { exec: (sql: string) => any[]; close: () => void }>(SQL: SqlLike<D>, dir: string, tried: Set<string> = new Set(), fs: Fs = nodeFs): { file: string | null; skipped: number } {
  let skipped = 0;
  for (const f of listBackups(dir, fs)) {
    if (tried.has(f)) continue;
    if (dbFileProblem(SQL, f, fs) === null) return { file: f, skipped };
    skipped++;
  }
  return { file: null, skipped };
}

export class CorruptDbError extends Error {
  constructor(public file: string, public copy: string | null, cause: string) { super(`The data file could not be opened (${cause}).${copy ? ` A copy was kept at ${copy}.` : ''}`); this.name = 'CorruptDbError'; }
}
/**
 * Opens the database file with sql.js. A missing file gives a new database; an empty, unreadable or failing
 * integrity check file throws CorruptDbError after copying it into `backupDir` (the original is left in place).
 */
export function openDatabaseFile<D extends { exec: (sql: string) => any[]; close: () => void }>(SQL: { Database: new (data?: Uint8Array) => D }, file: string, backupDir: string, fs: Fs = nodeFs): { db: D; existed: boolean } {
  if (!fs.existsSync(file)) return { db: new SQL.Database(), existed: false };
  const buf = fs.readFileSync(file);
  let db: D | null = null; let cause = '';
  try {
    if (!buf.length) throw new Error('the file is empty');
    db = new SQL.Database(new Uint8Array(buf));
    const r = db.exec('PRAGMA integrity_check');
    const v = r?.[0]?.values?.[0]?.[0];
    if (v !== 'ok') throw new Error(`integrity check: ${String(v ?? 'no result').slice(0, 80)}`);
    db.exec('SELECT count(*) FROM sqlite_master');
    return { db, existed: true };
  } catch (e: any) {
    cause = String(e?.message ?? e);
    try { db?.close(); } catch {}
  }
  throw new CorruptDbError(file, backupFile(file, backupDir, 'corrupt', fs), cause);
}
