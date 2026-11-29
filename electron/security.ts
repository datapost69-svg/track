/** Navigation policy for the app window: only the app's own index page (any #route) may load; nothing else. */
export function isAllowedNavigation(url: string, appIndexUrl: string): boolean {
  try {
    const u = new URL(url); const a = new URL(appIndexUrl);
    return u.protocol === a.protocol && u.host === a.host && decodeURIComponent(u.pathname) === decodeURIComponent(a.pathname) && u.search === '';
  } catch { return false; }
}
