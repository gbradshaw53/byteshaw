import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { appError } from '../ui/siteDialog';

/**
 * The Teachers page's order: widget ids in the order admins arranged them
 * (settings/teachersOrder). Anything not arranged yet follows its page's place
 * and its position on that page.
 */
export function useTeacherOrder() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    fetch('/api/teachers-order').then((r) => (r.ok ? r.json() : { ids: [] })).then((d: { ids?: string[] }) => setIds(d.ids ?? [])).catch(() => {});
  }, []);
  const save = useCallback(async (next: string[]) => {
    const before = ids;
    setIds(next);
    try {
      await apiFetch('/api/teachers-order', { method: 'PUT', body: { ids: next } });
    } catch (e) {
      setIds(before);
      void appError((e as Error).message);
    }
  }, [ids]);
  return { ids, save };
}

interface Orderable {
  id: string;
  type: string;
  page: { stage: string; order: number };
}

/** Items in the saved order first (by their place in it), the rest after: by type (typeRank), then page order, then their place on the page. */
export function orderItems<T extends Orderable>(items: T[], ids: string[], typeRank: (type: string) => number = () => 0): T[] {
  const rank = new Map(ids.map((id, i) => [id, i]));
  const at = new Map(items.map((item, i) => [item.id, i]));
  return [...items].sort((a, b) => {
    const ra = rank.get(a.id) ?? Infinity;
    const rb = rank.get(b.id) ?? Infinity;
    if (ra !== rb) return ra - rb;
    return typeRank(a.type) - typeRank(b.type) || a.page.order - b.page.order || at.get(a.id)! - at.get(b.id)!;
  });
}

/** The whole order with two items swapped (moving one past its neighbour on screen). */
export function swapped<T extends Orderable>(all: T[], a: string, b: string): string[] {
  const ids = all.map((i) => i.id);
  const x = ids.indexOf(a);
  const y = ids.indexOf(b);
  if (x < 0 || y < 0) return ids;
  [ids[x], ids[y]] = [ids[y], ids[x]];
  return ids;
}
