// Pass 5: optional makeup. Its tasks (frequency with_look) reach Today only when you tap "Doing a look today".
import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';

const D = '2026-11-23';
describe('makeup look days', () => {
  it('no makeup tasks by default; a look day adds them; untapping removes them', async () => {
    const { svc: s0 } = await makeService(D, ''); const svc: any = s0;
    svc.applySetup({ 'q.time_per_day': 0, 'q.tracks_on': ['lifestyle'], 'q.lifestyle_areas': ['skincare', 'makeup'], 'q.eating_disorder': false }, { itemIds: svc.listItems().map((i: any) => i.id) });
    const life = svc.listTracks().find((t: any) => t.kind === 'lifestyle');
    const mk = () => svc.getDay(D).tracks.find((t: any) => t.track.id === life.id).plan.entries.filter((e: any) => e.programme === 'makeup');
    expect(svc.getProgramme().programmes).toContain('makeup');
    expect(mk()).toEqual([]);
    svc.setLookToday(D, true);
    expect(mk().length).toBeGreaterThan(0);
    expect(mk().every((e: any) => /^mk\.l1\./.test(e.data.contentId))).toBe(true); // level gating still applies
    // with a tick on the day, the look tasks are added and removed in place
    const n = mk().length; const first = mk()[0];
    svc.toggleCheck(life.id, D, first.id);
    svc.setLookToday(D, false); expect(mk().map((e: any) => e.id)).toEqual([first.id]); // a ticked task stays
    svc.setLookToday(D, true); expect(mk().length).toBe(n);
    expect(() => svc.setLookToday('nope', true)).toThrow();
  });
});
