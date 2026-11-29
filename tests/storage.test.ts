import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import initSqlJs from 'sql.js';
import { atomicWriteFileSync, openDatabaseFile, CorruptDbError, backupFile, pruneBackups, latestBackup, latestGoodBackup, listBackups, dbFileProblem } from '../electron/storage';
import { Db } from '../src/core/db';
import { migrate, appliedSchemaVersion, LATEST_SCHEMA_VERSION, DbTooNewError } from '../src/core/schema';
import { PhaseService } from '../src/core/service';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pt-storage-'));

describe('#11 atomic save', () => {
  it('writes through a temp file with fsync and leaves no temp file', () => {
    const d = tmp(); const f = path.join(d, 'db.sqlite');
    atomicWriteFileSync(f, new Uint8Array([1, 2, 3]));
    expect([...fs.readFileSync(f)]).toEqual([1, 2, 3]); expect(fs.existsSync(f + '.tmp')).toBe(false);
  });
  it('retries a rename that fails with EPERM (Windows) and succeeds; gives up after the retries', () => {
    const d = tmp(); const f = path.join(d, 'db.sqlite');
    let fails = 2; let fsyncs = 0;
    const flaky: any = { ...fs, fsyncSync: (fd: number) => { fsyncs++; fs.fsyncSync(fd); }, renameSync: (a: string, b: string) => { if (fails-- > 0) { const e: any = new Error('EPERM'); e.code = 'EPERM'; throw e; } fs.renameSync(a, b); } };
    atomicWriteFileSync(f, new Uint8Array([9]), { fs: flaky, delayMs: 1 });
    expect([...fs.readFileSync(f)]).toEqual([9]); expect(fsyncs).toBeGreaterThanOrEqual(1);
    const always: any = { ...fs, renameSync: () => { const e: any = new Error('EPERM'); e.code = 'EPERM'; throw e; } };
    expect(() => atomicWriteFileSync(f, new Uint8Array([7]), { fs: always, retries: 2, delayMs: 1 })).toThrow(/EPERM/);
    expect([...fs.readFileSync(f)]).toEqual([9]); expect(fs.existsSync(f + '.tmp')).toBe(false);
    const other: any = { ...fs, renameSync: () => { const e: any = new Error('ENOSPC'); e.code = 'ENOSPC'; throw e; } };
    let calls = 0; const counting: any = { ...other, renameSync: (...a: any[]) => { calls++; return other.renameSync(...a); } };
    expect(() => atomicWriteFileSync(f, new Uint8Array([7]), { fs: counting, delayMs: 1 })).toThrow(/ENOSPC/); expect(calls).toBe(1);
  });
});

describe('#10 corrupt database', () => {
  it('garbage or empty files throw CorruptDbError quickly and keep a copy; a good file opens; a missing file is new', async () => {
    const SQL = await initSqlJs(); const d = tmp(); const f = path.join(d, 'db.sqlite'); const b = path.join(d, 'backups');
    expect(openDatabaseFile(SQL, f, b).existed).toBe(false);
    fs.writeFileSync(f, Buffer.from('this is not a database at all, just text that is long enough to look like a header'.repeat(20)));
    let err: any; try { openDatabaseFile(SQL, f, b); } catch (e) { err = e; }
    expect(err).toBeInstanceOf(CorruptDbError); expect(err.copy && fs.existsSync(err.copy)).toBe(true); expect(fs.existsSync(f)).toBe(true);
    fs.writeFileSync(f, Buffer.alloc(0));
    expect(() => openDatabaseFile(SQL, f, b)).toThrow(CorruptDbError);
    const good = new SQL.Database(); good.run('CREATE TABLE t (x)'); fs.writeFileSync(f, Buffer.from(good.export()));
    const r = openDatabaseFile(SQL, f, b); expect(r.existed).toBe(true); expect(r.db.exec("SELECT name FROM sqlite_master")[0].values[0][0]).toBe('t');
    expect(fs.readdirSync(b).filter((x) => x.includes('corrupt')).length).toBe(2);
  });
});

describe('#14 migrations: backups and newer databases', () => {
  it('a database from a newer version is refused before anything is changed', async () => {
    const SQL = await initSqlJs(); const db = new Db(new SQL.Database());
    migrate(db); expect(appliedSchemaVersion(db)).toBe(LATEST_SCHEMA_VERSION);
    db.run('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)', [LATEST_SCHEMA_VERSION + 1, 'x']);
    const before = db.raw.export();
    expect(() => migrate(db)).toThrow(DbTooNewError);
    expect(() => new PhaseService(db).init()).toThrow(/newer version/);
    expect(Buffer.from(db.raw.export()).equals(Buffer.from(before))).toBe(true);
  });
  it('backup helpers: copy, newest restorable, prune dailies to N', () => {
    const d = tmp(); const f = path.join(d, 'db.sqlite'); const b = path.join(d, 'backups'); fs.writeFileSync(f, 'x');
    expect(backupFile(path.join(d, 'missing'), b, 'daily')).toBeNull();
    const pre = backupFile(f, b, `pre-v${LATEST_SCHEMA_VERSION}`)!; expect(fs.readFileSync(pre, 'utf8')).toBe('x');
    for (let i = 0; i < 9; i++) fs.writeFileSync(path.join(b, `phase-tracker-daily-2026-01-0${i + 1}.sqlite`), String(i));
    pruneBackups(b, 'daily', 7);
    expect(fs.readdirSync(b).filter((x) => x.includes('daily')).length).toBe(7);
    expect(latestBackup(b)).toMatch(/phase-tracker-(daily|pre-v\d+)-/);
  });
});

describe('Reviewer item 6: backup recovery skips corrupt backups', () => {
  const good = async () => { const SQL = await initSqlJs(); const db = new SQL.Database(); db.run('CREATE TABLE t (x)'); const b = db.export(); db.close(); return { SQL, b }; };
  const put = (dir: string, name: string, data: Uint8Array | string, mtime: number) => { const f = path.join(dir, name); fs.writeFileSync(f, data); fs.utimesSync(f, mtime, mtime); return f; };
  it('offers the newest backup that opens, skipping newer corrupt ones', async () => {
    const { SQL, b } = await good(); const d = tmp();
    const old = put(d, 'phase-tracker-daily-2026-11-20.sqlite', b, 1000);
    put(d, 'phase-tracker-daily-2026-11-21.sqlite', 'not a database at all, just text', 2000);
    put(d, 'phase-tracker-pre-v9-2026-11-22.sqlite', '', 3000);
    put(d, 'phase-tracker-corrupt-2026-11-23.sqlite', b, 4000); // a kept copy of a damaged file is never offered
    expect(listBackups(d).map((x) => path.basename(x))).toEqual(['phase-tracker-pre-v9-2026-11-22.sqlite', 'phase-tracker-daily-2026-11-21.sqlite', 'phase-tracker-daily-2026-11-20.sqlite']);
    expect(dbFileProblem(SQL, path.join(d, 'phase-tracker-pre-v9-2026-11-22.sqlite'))).toMatch(/empty/);
    expect(dbFileProblem(SQL, old)).toBeNull();
    expect(latestGoodBackup(SQL, d)).toEqual({ file: old, skipped: 2 });
  });
  it('a backup already tried is not offered again; none left hides the option', async () => {
    const { SQL, b } = await good(); const d = tmp();
    const a = put(d, 'phase-tracker-daily-2026-11-20.sqlite', b, 1000);
    const c = put(d, 'phase-tracker-daily-2026-11-22.sqlite', b, 3000);
    const tried = new Set<string>([c]);
    expect(latestGoodBackup(SQL, d, tried).file).toBe(a);
    tried.add(a);
    expect(latestGoodBackup(SQL, d, tried)).toEqual({ file: null, skipped: 0 });
    const e = tmp(); put(e, 'phase-tracker-daily-2026-11-21.sqlite', 'junk', 1000);
    expect(latestGoodBackup(SQL, e)).toEqual({ file: null, skipped: 1 });
    expect(latestGoodBackup(SQL, path.join(e, 'missing'))).toEqual({ file: null, skipped: 0 });
  });
  it('main only offers a checked backup and remembers the ones tried', () => {
    const src = fs.readFileSync('electron/main.ts', 'utf8');
    expect(src).toMatch(/latestGoodBackup\(SQL, backups, triedBackups\)/);
    expect(src).toMatch(/triedBackups\.add\(restore\)/);
    expect(src).not.toMatch(/latestBackup\(backups\)/);
  });
});
