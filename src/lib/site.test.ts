import { describe, expect, it } from 'vitest';
import { NOINDEX_VALUE, noindexHeaders, robotsMetadata } from './site';

describe('hiding the preview from search engines', () => {
  it('asks for noindex on every path while hidden', () => {
    expect(robotsMetadata(true)).toEqual({ index: false, follow: false });
    expect(noindexHeaders(true)).toEqual([
      { source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: NOINDEX_VALUE }] },
    ]);
    expect(NOINDEX_VALUE).toContain('noindex');
  });

  it('leaves no trace once the site is public', () => {
    expect(robotsMetadata(false)).toBeUndefined();
    expect(noindexHeaders(false)).toEqual([]);
  });
});
