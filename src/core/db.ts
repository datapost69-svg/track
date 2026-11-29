import type { Database, SqlValue } from 'sql.js';

export class Db {
  constructor(public raw: Database) {}
  run(sql: string, params: SqlValue[] = []): number {
    this.raw.run(sql, params);
    const r = this.raw.exec('SELECT last_insert_rowid() AS id');
    return Number(r[0]?.values[0][0] ?? 0);
  }
  all<T = any>(sql: string, params: SqlValue[] = []): T[] {
    const st = this.raw.prepare(sql);
    try {
      st.bind(params);
      const out: T[] = [];
      while (st.step()) out.push(st.getAsObject() as T);
      return out;
    } finally { st.free(); }
  }
  get<T = any>(sql: string, params: SqlValue[] = []): T | undefined { return this.all<T>(sql, params)[0]; }
  tx<T>(fn: () => T): T {
    this.raw.run('BEGIN');
    try { const r = fn(); this.raw.run('COMMIT'); return r; } catch (e) { this.raw.run('ROLLBACK'); throw e; }
  }
}
