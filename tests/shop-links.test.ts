// Recommendations spec §6a: shop:open / shop:copy take a product id and offer index, never a URL.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { shopUrlFor, tutorialUrlFor, clickGate } from '../electron/shopLinks';
import { getContent } from '../src/core/content';

const fake = { products: [{ id: 'p.one', offers: [
  { url: 'https://shop.example.co.uk/item?x=1' }, { url: 'http://shop.example.co.uk/plain' }, { url: 'javascript:alert(1)' },
  { url: 'https://user:pw@shop.example.co.uk/' }, { url: '' }, { url: 'file:///etc/passwd' }, { url: 'https://localhost/x' },
  { url: 'https://127.0.0.1/x' }, { url: 'hTTps:boots.com/x' }, { url: 'HTTPS://boots.com/x' }, { url: 'hTTps://boots.com/x' }, { url: 'https:boots.com/x' },
  { url: 'https://127.1/x' }, { url: 'https://0x7f.0.0.1/x' }, { url: 'https://2130706433/x' }, { url: 'https://[::1]/x' }, { url: 'https://10.0.0.5:8443/shop' },
  { url: 'https://Shop.Example.co.uk/a b' }, { url: 'https://shop.example.co.uk' },
  { url: 'https://localhost./x' }, { url: 'https://LOCALHOST/x' }, { url: 'https://[2001:db8::1]/x' },
  { url: 'https://sub.localhost/x' }, { url: 'https://a.b.localhost./x' }, { url: 'https://Sub.LocalHost/x' },
] }] } as any;

describe('shop links allow-list', () => {
  it('returns the parsed URL (href) for a known https offer', () => {
    expect(shopUrlFor(fake, 'p.one', 0)).toBe('https://shop.example.co.uk/item?x=1');
    expect(shopUrlFor(fake, 'p.one', 18)).toBe('https://shop.example.co.uk/'); // href, not the raw string
  });
  it('refuses IP hosts (127.0.0.1 and its other spellings, IPv6, private ranges)', () => {
    for (const i of [7, 12, 13, 14, 15, 16, 21]) expect(() => shopUrlFor(fake, 'p.one', i), String(i)).toThrow(/not an IP address/);
  });
  it('refuses localhost and any host that ends in .localhost, any case, with or without a trailing dot', () => {
    for (const i of [6, 19, 20, 22, 23, 24]) expect(() => shopUrlFor(fake, 'p.one', i), String(i)).toThrow(/not localhost/);
  });
  it('requires the lowercase https:// scheme as written (hTTps:boots.com/x and friends refused)', () => {
    for (const i of [8, 9, 10, 11]) expect(() => shopUrlFor(fake, 'p.one', i), String(i)).toThrow(/Only https/);
    expect(() => shopUrlFor(fake, 'p.one', 17)).toThrow(/not valid/);
  });
  it('refuses http, javascript:, file:, credentials, empty and host-less links', () => {
    for (const i of [1, 2, 3, 4, 5, 6]) expect(() => shopUrlFor(fake, 'p.one', i), String(i)).toThrow();
  });
  it('refuses unknown products, bad indexes and anything that is not an id + index (a URL passed as the id included)', () => {
    for (const [id, i] of [['p.two', 0], ['p.one', 99], ['p.one', -1], ['p.one', 0.5], ['p.one', '0'], ['https://evil.example.com/', 0], [{ id: 'p.one' }, 0], [null, 0]] as any[])
      expect(() => shopUrlFor(fake, id, i)).toThrow();
  });
  it('every offer in the bundled content is https and resolves', () => {
    const b = getContent(); let n = 0;
    for (const p of b.products) p.offers.forEach((o, i) => { expect(shopUrlFor(b, p.id, i)).toBe(new URL(o.url).href); n++; });
    expect(n).toBeGreaterThan(0);
  });
  it('tutorial links: content only, https only', () => {
    const b = getContent(); let n = 0;
    for (const p of Object.values(b.blocks).flat().filter((x: any) => x.block === 'presets').flatMap((x: any) => x.presets ?? []).filter((p: any) => Array.isArray(p.tutorials)))
      p.tutorials.forEach((t: any, i: number) => { expect(tutorialUrlFor(b, p.id, i)).toBe(new URL(t.url).href); n++; });
    expect(n).toBeGreaterThan(10);
    expect(() => tutorialUrlFor(b, 'hair.preset.nope', 0)).toThrow(); expect(() => tutorialUrlFor(b, 'hair.preset.soft_bob', 999)).toThrow();
    expect(() => tutorialUrlFor(b, 'https://evil.example.com', 0)).toThrow();
  });
  it('click gate refuses a second open within the gap', () => {
    let t = 0; const g = clickGate(800, () => t);
    expect(g()).toBe(true); t = 300; expect(g()).toBe(false); t = 900; expect(g()).toBe(true);
  });
  it('main and preload wiring: no URL argument, lookup before openExternal, only on user activation', () => {
    const main = fs.readFileSync('electron/main.ts', 'utf8'); const pre = fs.readFileSync('electron/preload.ts', 'utf8');
    expect(main.match(/shell\.openExternal\(/g)?.length).toBe(1);
    const oc = main.slice(main.indexOf('const openChecked'), main.indexOf("ipcMain.handle('shop:open'"));
    expect(oc).toMatch(/isFocused\(\)/); expect(oc).toMatch(/shell\.openExternal\(url/);
    expect(main).toMatch(/ipcMain\.handle\('shop:open', \(e, productId: unknown, offerIndex: unknown\) => openChecked\(e, shopUrlFor\(getContent\(\), productId, offerIndex\)\)\)/);
    expect(main).toMatch(/ipcMain\.handle\('tutorial:open', \(e, presetId: unknown, index: unknown\) => openChecked\(e, tutorialUrlFor\(getContent\(\), presetId, index\)\)\)/);
    expect(pre).toMatch(/openTutorial: \(presetId: string, index: number\) => \(\(navigator as any\)\.userActivation\?\.isActive/);
    expect(pre).toMatch(/openShop: \(productId: string, offerIndex: number\) => \(\(navigator as any\)\.userActivation\?\.isActive/);
    expect(pre).not.toMatch(/openExternal/);
  });
  it('shop:copy has the same checks as open: user activation, focused window, click gate; copies the checked href', () => {
    const main = fs.readFileSync('electron/main.ts', 'utf8'); const pre = fs.readFileSync('electron/preload.ts', 'utf8');
    const cc = main.slice(main.indexOf('const copyChecked'), main.indexOf("ipcMain.handle('shop:copy'"));
    expect(cc).toMatch(/isFocused\(\)/); expect(cc).toMatch(/copyGate\(\)/); expect(cc).toMatch(/clipboard\.writeText\(url\)/);
    expect(main.match(/clipboard\.writeText\(/g)?.length).toBe(1);
    expect(main).toMatch(/ipcMain\.handle\('shop:copy', \(e, productId: unknown, offerIndex: unknown\) => copyChecked\(e, shopUrlFor\(getContent\(\), productId, offerIndex\)\)\)/);
    expect(pre).toMatch(/copyShopLink: \(productId: string, offerIndex: number\) => \(\(navigator as any\)\.userActivation\?\.isActive/);
    expect(main).toMatch(/ipcMain\.handle\('tutorial:copy', \(e, presetId: unknown, index: unknown\) => copyChecked\(e, tutorialUrlFor\(getContent\(\), presetId, index\)\)\)/);
    expect(pre).toMatch(/copyTutorialLink: \(presetId: string, index: number\) => \(\(navigator as any\)\.userActivation\?\.isActive/);
  });
});
