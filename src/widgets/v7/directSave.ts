import { useEffect, useRef, useState } from 'react';
import type { CurriculumBlock } from '../../content/types';
import { apiFetch } from '../../lib/api';
import { forgetSchemes } from './siteSchemes';

/**
 * A signed-in admin changing a widget where it's shown (not in admin mode):
 * the change shows at once and is saved to the page a moment after the last
 * edit (PUT /api/pages/:id/widgets/:widgetId), so typing doesn't save on every key.
 */
export function useDirectSave(block: CurriculumBlock, pageId: string, enabled: boolean) {
  const [current, setCurrent] = useState(block);
  const [status, setStatus] = useState('');
  const timer = useRef<number>(0);
  const pending = useRef<CurriculumBlock | null>(null);

  useEffect(() => setCurrent(block), [block]);

  const send = async () => {
    const next = pending.current;
    if (!next) return;
    pending.current = null;
    setStatus('Saving…');
    try {
      await apiFetch(`/api/pages/${encodeURIComponent(pageId)}/widgets/${encodeURIComponent(next.id)}`, { method: 'PUT', body: { block: next } });
      if (next.type === 'scheme_of_work') forgetSchemes();
      setStatus(pending.current ? 'Saving…' : 'Saved');
    } catch (e) {
      setStatus(`Not saved: ${(e as Error).message}`);
    }
  };

  // Save anything still waiting when the widget closes or the page is left.
  useEffect(() => {
    const flush = () => { window.clearTimeout(timer.current); void send(); };
    window.addEventListener('pagehide', flush);
    return () => { window.removeEventListener('pagehide', flush); flush(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (next: CurriculumBlock) => {
    setCurrent(next);
    if (!enabled || !pageId) return;
    pending.current = next;
    setStatus('Changes not saved yet…');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void send(), 1200);
  };

  return { block: enabled ? current : block, update, status: enabled ? status : '' };
}
