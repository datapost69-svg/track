import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isAllowedNavigation } from '../electron/security';

describe('#17 window security', () => {
  const index = pathToFileURL('/opt/Phase Tracker/resources/app.asar/dist/index.html').toString();
  it('allows only the app page (any #route); blocks other file: pages and other origins', () => {
    expect(isAllowedNavigation(index, index)).toBe(true);
    expect(isAllowedNavigation(`${index}#/today`, index)).toBe(true);
    expect(isAllowedNavigation(pathToFileURL('/etc/passwd').toString(), index)).toBe(false);
    expect(isAllowedNavigation(pathToFileURL('/opt/Phase Tracker/resources/app.asar/dist/other.html').toString(), index)).toBe(false);
    expect(isAllowedNavigation(`${index}?x=1`, index)).toBe(false);
    for (const u of ['https://example.com/', 'http://localhost:5173/', 'data:text/html,hi', 'javascript:alert(1)', 'not a url']) expect(isAllowedNavigation(u, index)).toBe(false);
  });
  it('the window is sandboxed with context isolation, no node integration, no webviews; preload only needs electron', () => {
    const main = fs.readFileSync('electron/main.ts', 'utf8');
    expect(main).toMatch(/contextIsolation: true, nodeIntegration: false, sandbox: true, webviewTag: false, spellcheck: false/);
    expect(main).toMatch(/will-navigate', guard/); expect(main).toMatch(/will-attach-webview/);
    const imports = [...fs.readFileSync('electron/preload.ts', 'utf8').matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    expect(imports).toEqual(['electron', './ipcAllowList']); // the allow-list is bundled into preload.js by esbuild
  });
  it('QA bug A: the spellchecker is off everywhere (no dictionary download), set up before anything loads', () => {
    const main = fs.readFileSync('electron/main.ts', 'utf8');
    expect(main).toMatch(/appendSwitch\('disable-features', 'SpellCheck,WinUseBrowserSpellChecker'\)/);
    expect(main).toMatch(/setSpellCheckerDictionaryDownloadURL\('file:\/\/\/nonexistent/);
    expect(main).toMatch(/setSpellCheckerLanguages\(\[\]\)/); expect(main).toMatch(/setSpellCheckerEnabled\(false\)/);
    expect(main).toMatch(/spellcheck: false/);
    expect(main.indexOf('lockNetwork();')).toBeLessThan(main.indexOf('await openDb()'));
    expect(fs.existsSync('scripts/check-launch-offline.mjs')).toBe(true);
  });
});
