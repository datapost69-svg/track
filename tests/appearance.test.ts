// Appearance: Crimson is the default; a one-time flag moves existing installs, and a later theme choice sticks.
import { describe, it, expect } from 'vitest';
import { makeService } from './helpers';

const D = '2026-03-02';

describe('appearance theme', () => {
  it('a new install uses Crimson and stores the migration flag', async () => {
    const { svc } = await makeService(D, '');
    const a = svc.getAppearance();
    expect(a.theme).toBe('crimson');
    expect(a.crimsonMigrated).toBe(true);
    expect(svc.getSetting('appearance').theme).toBe('crimson');
    expect(svc.getSetting('appearance').crimsonMigrated).toBe(true);
  });

  it('an existing install with a stored Rose theme (no flag) is moved to Crimson once', async () => {
    const { svc } = await makeService(D, '');
    svc.setSetting('appearance', { theme: 'rose', showWhy: false });
    const a = svc.getAppearance();
    expect(a.theme).toBe('crimson');
    expect(a.showWhy).toBe(false);
    expect(a.crimsonMigrated).toBe(true);
  });

  it('after the flag is set, Rose, Lilac and Night stick', async () => {
    const { svc } = await makeService(D, '');
    svc.getAppearance();
    expect(svc.setAppearance({ theme: 'night' }).theme).toBe('night');
    expect(svc.getAppearance().theme).toBe('night');
    expect(svc.getAppearance().crimsonMigrated).toBe(true);
    expect(svc.setAppearance({ theme: 'rose' }).theme).toBe('rose');
    expect(svc.getAppearance().theme).toBe('rose');
    expect(svc.setAppearance({ theme: 'lilac' }).theme).toBe('lilac');
  });
});

  it('the Games section is shown by default and can be turned off', async () => {
    const { svc } = await makeService(D, '');
    expect(svc.getAppearance().showGames).toBe(true);
    expect(svc.setAppearance({ showGames: false }).showGames).toBe(false);
    expect(svc.getAppearance().showGames).toBe(false);
  });
