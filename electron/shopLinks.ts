/**
 * Shop links (recommendations spec §6a). The renderer never passes a URL: it names a product id and an offer index,
 * and the URL is looked up in the bundled content. Only https URLs with no credentials, exactly as written in the
 * content (lowercase https:// scheme, no IP hosts), are ever opened or copied, as the parsed URL's href. Pure so it can be tested without Electron.
 */
import type { ContentBundle } from '../src/core/content/parse';

export class ShopLinkError extends Error { constructor(msg: string) { super(msg); this.name = 'ShopLinkError'; } }

export function shopUrlFor(bundle: Pick<ContentBundle, 'products'>, productId: unknown, offerIndex: unknown): string {
  if (typeof productId !== 'string' || !/^[a-z0-9._-]{1,80}$/i.test(productId)) throw new ShopLinkError('Unknown product.');
  if (typeof offerIndex !== 'number' || !Number.isInteger(offerIndex) || offerIndex < 0) throw new ShopLinkError('Unknown shop offer.');
  const p = bundle.products.find((x) => x.id === productId);
  if (!p) throw new ShopLinkError('Unknown product.');
  const raw = p.offers?.[offerIndex]?.url;
  if (typeof raw !== 'string' || !raw) throw new ShopLinkError('This offer has no link.');
  // Exact lowercase scheme as written (no "hTTps:", no "https:host" without slashes), then a full parse.
  if (!raw.startsWith('https://')) throw new ShopLinkError('Only https shop links are opened.');
  if (/[\s<>"`\\]/.test(raw)) throw new ShopLinkError('This offer link is not valid.');
  let u: URL;
  try { u = new URL(raw); } catch { throw new ShopLinkError('This offer link is not valid.'); }
  if (u.protocol !== 'https:' || u.username || u.password) throw new ShopLinkError('Only https shop links are opened.');
  if (isIpHost(u.hostname)) throw new ShopLinkError('Shop links must use a shop name, not an IP address.');
  if (isLocalhost(u.hostname)) throw new ShopLinkError('Shop links must use a shop name, not localhost.');
  if (!u.hostname.includes('.')) throw new ShopLinkError('Only https shop links are opened.');
  return u.href; // the parsed, normalised URL: what was checked is what is opened or copied
}

/** IPv4 (any form the URL parser normalises to dotted decimal, e.g. 127.1 or 0x7f.0.0.1) or IPv6 (bracketed or as the URL parser yields it). */
export function isIpHost(hostname: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.startsWith('[') || hostname.includes(':');
}
/** localhost or any host that ends in .localhost, any case, with or without a trailing dot (https://localhost./ and https://sub.localhost/ would otherwise pass the "host contains a dot" check). */
export function isLocalhost(hostname: string): boolean {
  const h = hostname.replace(/\.+$/, '').toLowerCase();
  return h === 'localhost' || h.endsWith('.localhost');
}

/** Hair tutorial links: the same checks, looked up by hair preset id and tutorial index in the bundled content. */
export function tutorialUrlFor(bundle: Pick<ContentBundle, 'blocks'>, presetId: unknown, index: unknown): string {
  if (typeof presetId !== 'string' || !/^[a-z0-9._-]{1,80}$/i.test(presetId)) throw new ShopLinkError('Unknown haircut.');
  if (typeof index !== 'number' || !Number.isInteger(index) || index < 0) throw new ShopLinkError('Unknown tutorial.');
  const presets: any[] = Object.values(bundle.blocks ?? {}).flat().filter((x: any) => x?.block === 'presets').flatMap((x: any) => x.presets ?? []);
  const p = presets.find((x) => x.id === presetId && Array.isArray(x.tutorials)); if (!p) throw new ShopLinkError('Unknown haircut.');
  return shopUrlFor({ products: [{ id: presetId, offers: p.tutorials.map((t: any) => ({ url: t.url })) } as any] }, presetId, index);
}

/** One open per click: a second call within `gapMs` is refused, so a script can't open a stream of tabs. */
export function clickGate(gapMs = 800, now: () => number = Date.now) {
  let last = -Infinity;
  return () => { const t = now(); if (t - last < gapMs) return false; last = t; return true; };
}
