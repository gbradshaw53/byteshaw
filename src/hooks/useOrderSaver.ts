import { useCallback, useRef } from 'react';
import { apiFetch } from '../lib/api';
import { appError } from '../components/ui/siteDialog';
import { keepHeadingsTogether, type PageSummary, type StageKey } from '../content/types';

interface PageList {
  data: PageSummary[] | null;
  setData: (pages: PageSummary[]) => void;
  reload: () => void;
}

/**
 * Admins: a new page order shown at once, then saved in the background (one save at a time, in click
 * order, so quick clicks can't arrive out of turn). If a save fails, says so and reloads the real order.
 */
export function useOrderSaver(stage: StageKey, list: PageList) {
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const { data, setData, reload } = list;
  return useCallback(
    (ids: string[]) => {
      const byId = new Map((data ?? []).map((p) => [p.id, p]));
      const next = ids.map((id) => byId.get(id)).filter((p): p is PageSummary => !!p);
      // Same tidy-up the server does: each section's pages together, each sub-section's inside it.
      setData(keepHeadingsTogether(next).map((p, order) => ({ ...p, order })));
      queue.current = queue.current.then(() =>
        apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids } }).catch((e: Error) => {
          void appError(e.message);
          reload();
        }),
      );
    },
    [stage, data, setData, reload],
  );
}
