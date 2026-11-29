import type { Db } from './db';

export const MIGRATIONS: { version: number; sql: string }[] = [
  {
    version: 1,
    sql: `
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE tracks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('nutrition','fitness','sexual','lifestyle','custom')),
  phase INTEGER NOT NULL DEFAULT 1,
  max_phase INTEGER NOT NULL DEFAULT 4,
  thresholds TEXT NOT NULL DEFAULT '[7,14,21]',
  confirm_advance INTEGER NOT NULL DEFAULT 0,
  hold INTEGER NOT NULL DEFAULT 0,
  session_size INTEGER NOT NULL DEFAULT 0,
  phase_started_on TEXT NOT NULL,
  archived INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE phase_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  track_id INTEGER NOT NULL REFERENCES tracks(id),
  changed_on TEXT NOT NULL,
  from_phase INTEGER,
  to_phase INTEGER NOT NULL,
  reason TEXT NOT NULL
);
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  min_phase INTEGER NOT NULL DEFAULT 1,
  available INTEGER NOT NULL DEFAULT 0,
  custom INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT ''
);
CREATE TABLE library_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  track_id INTEGER NOT NULL REFERENCES tracks(id),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  min_phase INTEGER NOT NULL DEFAULT 1,
  max_phase INTEGER,
  required_item_ids TEXT NOT NULL DEFAULT '[]',
  data TEXT NOT NULL DEFAULT '{}',
  user_authored INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE day_plans (
  track_id INTEGER NOT NULL REFERENCES tracks(id),
  date TEXT NOT NULL,
  entry_ids TEXT NOT NULL,
  checked TEXT NOT NULL DEFAULT '[]',
  meta TEXT NOT NULL DEFAULT '{}',
  message TEXT,
  phase INTEGER NOT NULL,
  generated_at TEXT NOT NULL,
  PRIMARY KEY (track_id, date)
);
CREATE TABLE completion_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  track_id INTEGER NOT NULL REFERENCES tracks(id),
  date TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  duration_min REAL,
  rating INTEGER,
  notes TEXT NOT NULL DEFAULT '',
  UNIQUE (track_id, date)
);
CREATE TABLE food_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  name TEXT NOT NULL,
  kcal REAL NOT NULL,
  protein REAL NOT NULL DEFAULT 0,
  carbs REAL NOT NULL DEFAULT 0,
  fat REAL NOT NULL DEFAULT 0,
  source TEXT NOT NULL CHECK (source IN ('plan','extra')),
  entry_id INTEGER
);
CREATE INDEX food_by_date ON food_entries(date);
CREATE TABLE calorie_targets (
  date TEXT PRIMARY KEY,       -- base target in force for that day
  target INTEGER NOT NULL,
  reduced INTEGER NOT NULL DEFAULT 0,
  paused INTEGER NOT NULL DEFAULT 0,
  reason TEXT NOT NULL DEFAULT ''
);
CREATE TABLE balancer_log (     -- hidden from the daily view
  date TEXT PRIMARY KEY,
  planned_target INTEGER NOT NULL,
  adjusted_target INTEGER NOT NULL,
  surplus7 INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE measurements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  kind TEXT NOT NULL,
  value REAL NOT NULL,
  unit TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT ''
);
CREATE TABLE photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  file_path TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT ''
);
`,
  },
  {
    version: 2,
    sql: `
ALTER TABLE completion_logs ADD COLUMN not_comfortable INTEGER NOT NULL DEFAULT 0;
ALTER TABLE completion_logs ADD COLUMN category TEXT;
`,
  },
  {
    version: 3,
    sql: `
ALTER TABLE completion_logs ADD COLUMN size REAL;
ALTER TABLE items ADD COLUMN size REAL;
ALTER TABLE items ADD COLUMN size_unit TEXT NOT NULL DEFAULT '';
CREATE TABLE burn_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  name TEXT NOT NULL,
  kcal REAL NOT NULL,
  steps INTEGER,
  source TEXT NOT NULL CHECK (source IN ('exercise','activity')),
  entry_id INTEGER
);
CREATE INDEX burn_by_date ON burn_entries(date);
CREATE TABLE timeline (
  date TEXT NOT NULL,
  unit_key TEXT NOT NULL,
  start_min INTEGER,
  manual INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (date, unit_key)
);
CREATE TABLE entry_logs (
  date TEXT NOT NULL,
  track_id INTEGER NOT NULL,
  entry_id INTEGER NOT NULL,
  reps REAL,
  PRIMARY KEY (date, entry_id)
);
CREATE TABLE metrics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  unit TEXT NOT NULL DEFAULT '',
  builtin INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE metric_values (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  metric_id INTEGER NOT NULL REFERENCES metrics(id),
  date TEXT NOT NULL,
  value REAL NOT NULL
);
INSERT INTO metrics (name, unit, builtin) VALUES ('Sleep', 'h', 1);
`,
  },
  {
    version: 4,
    sql: `
ALTER TABLE library_entries ADD COLUMN content_id TEXT;
ALTER TABLE items ADD COLUMN content_id TEXT;
ALTER TABLE photos ADD COLUMN area TEXT NOT NULL DEFAULT '';
ALTER TABLE photos ADD COLUMN goal_id INTEGER;
CREATE UNIQUE INDEX entries_content_id ON library_entries(content_id) WHERE content_id IS NOT NULL;
CREATE UNIQUE INDEX items_content_id ON items(content_id) WHERE content_id IS NOT NULL;
CREATE TABLE goals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id TEXT,
  title TEXT NOT NULL,
  track TEXT NOT NULL DEFAULT 'lifestyle',
  progress_type TEXT NOT NULL DEFAULT 'checklist' CHECK (progress_type IN ('number','checklist','photo')),
  metric TEXT, unit TEXT NOT NULL DEFAULT '', target REAL,
  inputs TEXT NOT NULL DEFAULT '{}',
  milestones TEXT NOT NULL DEFAULT '[]',
  pulls TEXT NOT NULL DEFAULT '[]',
  created_on TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  completed_on TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE goal_values (id INTEGER PRIMARY KEY AUTOINCREMENT, goal_id INTEGER NOT NULL, date TEXT NOT NULL, value REAL NOT NULL, note TEXT NOT NULL DEFAULT '');
CREATE TABLE goal_checks (goal_id INTEGER NOT NULL, milestone_id TEXT NOT NULL, checked_on TEXT NOT NULL, PRIMARY KEY (goal_id, milestone_id));
CREATE TABLE flags (key TEXT PRIMARY KEY, set_on TEXT NOT NULL);
CREATE TABLE wardrobe (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, type TEXT NOT NULL, colour TEXT NOT NULL DEFAULT '',
  fit TEXT NOT NULL DEFAULT '', occasion TEXT NOT NULL DEFAULT '', available INTEGER NOT NULL DEFAULT 1, notes TEXT NOT NULL DEFAULT '', created_on TEXT NOT NULL
);
CREATE TABLE looks (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, piece_ids TEXT NOT NULL, formula TEXT NOT NULL DEFAULT '', created_on TEXT NOT NULL);
CREATE TABLE outfit_days (date TEXT PRIMARY KEY, piece_ids TEXT NOT NULL, formula_id TEXT, look_id INTEGER, worn INTEGER NOT NULL DEFAULT 0, slots TEXT);
`,
  },
];

export const LATEST_SCHEMA_VERSION = Math.max(...MIGRATIONS.map((m) => m.version));
/** Thrown when the database was written by a newer app version (a schema version this build doesn't know). */
export class DbTooNewError extends Error {
  constructor(public found: number, public supported: number) { super(`This data file was saved by a newer version of the app (schema ${found}; this version supports up to ${supported}). Nothing was changed.`); this.name = 'DbTooNewError'; }
}
/** Highest applied schema version (0 for a new database), without changing anything. */
export function appliedSchemaVersion(db: Db): number {
  const has = db.get<any>("SELECT 1 AS x FROM sqlite_master WHERE type='table' AND name='schema_migrations'");
  return has ? (db.get<{ v: number | null }>('SELECT MAX(version) AS v FROM schema_migrations')?.v ?? 0) : 0;
}
export function migrate(db: Db): number {
  const found = appliedSchemaVersion(db);
  if (found > LATEST_SCHEMA_VERSION) throw new DbTooNewError(found, LATEST_SCHEMA_VERSION);
  db.raw.run('CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)');
  const applied = new Set(db.all<{ version: number }>('SELECT version FROM schema_migrations').map((r) => r.version));
  let latest = 0;
  for (const m of MIGRATIONS) {
    latest = Math.max(latest, m.version);
    if (applied.has(m.version)) continue;
    db.tx(() => {
      db.raw.exec(m.sql);
      db.run('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)', [m.version, new Date().toISOString()]);
    });
  }
  return latest;
}
