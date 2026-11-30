// sw.l3.timer templates use beat columns; stored seconds-column rows are migrated.
import { describe, it, expect } from 'vitest';
import { getContent } from '../src/core/content';
import { tableRows } from '../src/core/content/parse';
import { formatTimerTemplate, isLegacyTimerTemplate, migrateTimerTemplate } from '../src/core/timer';
import { makeService } from './helpers';

const D = '2026-03-02';
const LEGACY = { id: 'old.pace', min_level: 3, total_min: 8, active_s: 20, pause_s: 10, cycles: 4, cooldown_min: 1 };

describe('timer templates (beats)', () => {
  it('migrates seconds columns to beats, rounds and breaths (1 s = 1 beat; 6 breaths per cool-down minute)', () => {
    expect(isLegacyTimerTemplate(LEGACY)).toBe(true);
    const m = migrateTimerTemplate(LEGACY);
    expect(m).toEqual({ id: 'old.pace', min_level: 3, bpm_pattern: 'steady', active_beats: 20, pause_beats: 10, rounds: 4, cooldown_breaths: 6, estimated_minutes: 8 });
    expect(isLegacyTimerTemplate(m)).toBe(false);
    expect(formatTimerTemplate(LEGACY)).toBe('4 rounds · 20 active beats / 10 pause beats · steady · 6 cool-down breaths · about 8 min');
  });

  it('leaves an already-new row alone', () => {
    const row = { id: 'new.pace', min_level: 3, bpm_pattern: 'pulse', active_beats: 16, pause_beats: 8, rounds: 3, cooldown_breaths: 4, estimated_minutes: 6 };
    expect(migrateTimerTemplate(row)).toBe(row);
    expect(formatTimerTemplate(row)).toBe('3 rounds · 16 active beats / 8 pause beats · pulse · 4 cool-down breaths · about 6 min');
  });

  it('bundled sexualwellness.timer_templates use the beat columns, not seconds', () => {
    const rows = tableRows(getContent().tables['sexualwellness.timer_templates']);
    expect(rows.length).toBeGreaterThan(0);
    const cols = getContent().tables['sexualwellness.timer_templates'].columns;
    expect(cols).toEqual(['id', 'min_level', 'bpm_pattern', 'active_beats', 'pause_beats', 'rounds', 'cooldown_breaths', 'estimated_minutes']);
    for (const r of rows) {
      expect(r.active_s, r.id).toBeUndefined();
      expect(r.cycles, r.id).toBeUndefined();
      expect(r.active_beats ?? r.rounds).not.toBeUndefined();
    }
  });

  it('a stored plan meta with a seconds-column template is rewritten on read', async () => {
    const { svc } = await makeService(D, '');
    const sex = svc.listTracks().find((t: any) => t.kind === 'sexual');
    if (!sex) throw new Error('sexual track missing');
    svc.getPlan(sex.id, D); // ensure a row
    const plan = svc.getPlan(sex.id, D);
    const entryId = 1;
    (svc as any).db.run('UPDATE day_plans SET meta=? WHERE track_id=? AND date=?', [JSON.stringify({ ...plan.meta, timer: { [entryId]: LEGACY } }), sex.id, D]);
    const after = svc.getPlan(sex.id, D);
    expect(after.meta.timer[String(entryId)] ?? after.meta.timer[entryId]).toMatchObject({
      active_beats: 20, pause_beats: 10, rounds: 4, cooldown_breaths: 6, estimated_minutes: 8, bpm_pattern: 'steady',
    });
    expect(after.meta.timer[String(entryId)] ?? after.meta.timer[entryId]).not.toHaveProperty('active_s');
  });
});
