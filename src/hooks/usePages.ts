import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { Page, PageSummary, StageKey } from '../content/types';

interface Loadable<T> {
  data: T | null;
  error: string;
  loading: boolean;
  reload: () => void;
}

function useLoad<T>(path: string | null): Loadable<T> & { setData: (d: T) => void } {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(path));
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    apiFetch<T>(path)
      .then((d) => !cancelled && setData(d))
      .catch((e: Error) => {
        if (cancelled) return;
        setData(null);
        setError(e.message);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [path, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, reload, setData };
}

/** A stage's pages (titles only), in order. */
export function useStagePages(stage: StageKey) {
  return useLoad<PageSummary[]>(`/api/pages?stage=${stage}`);
}

/** One page with its widgets. */
export function usePage(stage: StageKey, slug: string) {
  return useLoad<Page>(`/api/pages/${stage}/${encodeURIComponent(slug)}`);
}
