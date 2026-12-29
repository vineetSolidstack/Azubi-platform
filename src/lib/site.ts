/**
 * While this is true, every page asks search engines not to list it
 * (a "noindex" tag in the page and an "X-Robots-Tag" response header).
 *
 * The site is a preview and the legal pages are not finished yet.
 * AT LAUNCH: set this to false. Nothing else has to change.
 *
 * There is deliberately no robots.txt that blocks crawlers: a crawler that is
 * not allowed to fetch a page never sees its "noindex" and may still list the
 * bare address.
 */
export const HIDE_FROM_SEARCH = true;

/** Value for both the robots meta tag and the X-Robots-Tag header. */
export const NOINDEX_VALUE = 'noindex, nofollow';

/** `robots` entry for the root layout's metadata; undefined means "normal indexing". */
export function robotsMetadata(hide: boolean = HIDE_FROM_SEARCH) {
  return hide ? { index: false, follow: false } : undefined;
}

/** Response headers for next.config.ts; empty once the site is public. */
export function noindexHeaders(hide: boolean = HIDE_FROM_SEARCH) {
  if (!hide) return [];
  return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: NOINDEX_VALUE }] }];
}
