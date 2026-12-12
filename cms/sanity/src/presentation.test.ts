import { firstValueFrom, isObservable, type Observable, of } from 'rxjs';
import type { DocumentLocationsState } from 'sanity/presentation';
import { describe, expect, it, vi } from 'vitest';
import { locate } from './presentation.js';

type Result = DocumentLocationsState | null | undefined;

async function resolve(type: string, id: string, data: unknown) {
  const listenQuery = vi.fn(() => of(data));
  const context = { documentStore: { listenQuery } } as unknown as Parameters<typeof locate>[1];
  const result = locate({ id, type, version: undefined, perspectiveStack: ['drafts'] }, context);
  const value = isObservable(result) ? await firstValueFrom(result as Observable<Result>) : result;
  return { value, listenQuery };
}

describe('locate', () => {
  it('puts a page at its slug', async () => {
    const { value } = await resolve('page', 'page.pricing', {
      page: { title: 'Pricing', slug: 'pricing' },
      homeId: 'page.home',
    });
    expect(value).toEqual({ locations: [{ title: 'Pricing', href: '/pricing' }] });
  });

  it('puts the home page, draft or published, at the root only', async () => {
    for (const id of ['page.home', 'drafts.page.home']) {
      const { value } = await resolve('page', id, {
        page: { title: 'Home', slug: 'home' },
        homeId: 'page.home',
      });
      expect(value).toEqual({ locations: [{ title: 'Home', href: '/' }] });
    }
  });

  it('asks for a slug when a page has none', async () => {
    const { value } = await resolve('page', 'page.new', { page: { title: 'New' }, homeId: 'x' });
    expect(value).toMatchObject({ tone: 'caution' });
  });

  it('places settings and navigation on every page without a query', async () => {
    const { value, listenQuery } = await resolve('navigation', 'navigation', null);
    expect(value).toMatchObject({ locations: [{ href: '/' }] });
    expect(listenQuery).not.toHaveBeenCalled();
  });

  it('has no location for other types', async () => {
    expect((await resolve('resource', 'resource.a', null)).value).toBeNull();
  });
});
