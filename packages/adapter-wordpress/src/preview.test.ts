import { describe, expect, it } from 'vitest';
import type { WordPressFetch } from './adapter.js';
import { getPagePath } from './preview.js';

const answer =
  (page: { uri: string | null; isFrontPage: boolean } | null): WordPressFetch =>
  async <Result>() =>
    ({ page }) as Result;

describe('getPagePath', () => {
  it('turns the URI into a site path', async () => {
    expect(await getPagePath(answer({ uri: '/solutions/security/', isFrontPage: false }), 5)).toBe(
      '/solutions/security',
    );
  });

  it('sends the front page to /', async () => {
    expect(await getPagePath(answer({ uri: '/home/', isFrontPage: true }), 5)).toBe('/');
  });

  it('returns null for a missing or never-published page', async () => {
    expect(await getPagePath(answer(null), 5)).toBeNull();
    expect(await getPagePath(answer({ uri: '/?page_id=5', isFrontPage: false }), 5)).toBeNull();
    expect(await getPagePath(answer({ uri: null, isFrontPage: false }), 5)).toBeNull();
  });
});
