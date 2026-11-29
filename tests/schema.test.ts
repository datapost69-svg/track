import { describe, it, expect } from 'vitest';
import initSqlJs from 'sql.js';
import { Db } from '../src/core/db';
import { MIGRATIONS, migrate } from '../src/core/schema';

describe('migrations', () => {
  it('upgrades a v1 database in place and is idempotent; export/reload keeps data', async () => {
    const SQL = await initSqlJs();
    const db = new Db(new SQL.Database());
    db.raw.run('CREATE TABLE schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)');
    db.raw.exec(MIGRATIONS[0].sql);
    db.run("INSERT INTO schema_migrations VALUES (1, 'x')");
    db.run("INSERT INTO tracks (key, name, kind, phase_started_on) VALUES ('a','A','custom','2026-01-01')");
    db.run("INSERT INTO completion_logs (track_id, date, completed, rating) VALUES (1, '2026-01-01', 1, 4)");
    expect(migrate(db)).toBe(MIGRATIONS.length);
    expect(migrate(db)).toBe(MIGRATIONS.length);
    const row = db.get<any>('SELECT * FROM completion_logs');
    expect(row.not_comfortable).toBe(0);
    const reloaded = new Db(new SQL.Database(db.raw.export()));
    expect(reloaded.get<any>('SELECT COUNT(*) AS n FROM tracks').n).toBe(1);
  });
});
