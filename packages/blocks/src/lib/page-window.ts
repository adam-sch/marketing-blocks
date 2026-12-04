export type PageWindowItem = number | 'gap';

/**
 * Which page numbers to show in pagination: always the first and last page,
 * the current page and its neighbors, and a gap marker where pages are
 * skipped. Seven pages or fewer are all shown.
 */
export function pageWindow(current: number, total: number): PageWindowItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).toSorted((a, b) => a - b);

  const items: PageWindowItem[] = [];
  for (const page of sorted) {
    const previous = items.at(-1);
    if (typeof previous === 'number' && page - previous > 1) {
      items.push(page - previous === 2 ? previous + 1 : 'gap');
    }
    items.push(page);
  }
  return items;
}
