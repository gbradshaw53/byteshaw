import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { appAlert } from '../../components/ui/siteDialog';

/** Where a widget lives, from the server's id → page index (`/api/widgets/where`). */
export interface WidgetWhere { href: string; title: string; type: string }

const known = new Map<string, WidgetWhere | null>();

/** Looks up widgets by id (any page). Unknown ids come back missing. */
export async function findWidgets(ids: string[]): Promise<Record<string, WidgetWhere>> {
  const wanted = [...new Set(ids.filter((id) => id && !known.has(id)))];
  if (wanted.length) {
    try {
      const res = await fetch(`/api/widgets/where?ids=${encodeURIComponent(wanted.join(','))}`);
      const found: Record<string, WidgetWhere> = res.ok ? await res.json() : {};
      for (const id of wanted) known.set(id, found[id] ?? null);
    } catch {
      // Offline or server trouble: try again next time.
    }
  }
  const out: Record<string, WidgetWhere> = {};
  for (const id of ids) {
    const w = known.get(id);
    if (w) out[id] = w;
  }
  return out;
}

/** A link that opens a widget on whichever page it is on (the server redirects). */
export function widgetShortLink(id: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/w/${encodeURIComponent(id)}`;
}

/**
 * V7 widgets (Scheme of Work, learning paths…) ask to open another widget by
 * sending an `open-standalone-widget` event with its id. ByteShaw opens it
 * full-window on its own page (`?open=<id>`), wherever that page is.
 */
export function useOpenWidgetEvents() {
  const navigate = useNavigate();
  useEffect(() => {
    const onOpen = async (e: Event) => {
      const id = (e as CustomEvent<{ blockId?: string }>).detail?.blockId;
      if (!id) return;
      const where = (await findWidgets([id]))[id];
      if (where) navigate(`${where.href}?open=${encodeURIComponent(id)}`);
      else void appAlert('That activity isn’t on ByteShaw (it may have been removed).', { title: 'Activity not found' });
    };
    window.addEventListener('open-standalone-widget', onOpen);
    return () => window.removeEventListener('open-standalone-widget', onOpen);
  }, [navigate]);
}
