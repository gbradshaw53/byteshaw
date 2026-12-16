import { audienceLabel } from '../admin/AudienceSelect';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Brain, ChevronRight, ClipboardList, PenLine, Radio, Server, Timer, TrafficCone, Vote, Disc3, type LucideIcon } from 'lucide-react';

/** Classroom tools for any lesson (the Teachers page's "Generic tools" tab). */
export const TOOL_KINDS: { type: string; label: string; Icon: LucideIcon; tone: string }[] = [
  { type: 'server_app', label: 'Live activity', Icon: Radio, tone: 'bg-coral/12 text-coral' },
  { type: 'whiteboard', label: 'Whiteboard', Icon: PenLine, tone: 'bg-teal/12 text-teal' },
  { type: 'classroom_timer', label: 'Timer', Icon: Timer, tone: 'bg-amber/18 text-amber-ink' },
  { type: 'spinner_wheel', label: 'Spinner wheel', Icon: Disc3, tone: 'bg-sky/12 text-sky' },
  { type: 'traffic_light', label: 'Traffic light', Icon: TrafficCone, tone: 'bg-coral/12 text-coral' },
  { type: 'quick_poll', label: 'Quick poll', Icon: Vote, tone: 'bg-teal/12 text-teal' },
  { type: 'do_now', label: 'Do now', Icon: ClipboardList, tone: 'bg-amber/18 text-amber-ink' },
  { type: 'mind_map', label: 'Mind map', Icon: Brain, tone: 'bg-sky/12 text-sky' },
];

interface Tool {
  id: string;
  href: string;
  title: string;
  type: string;
  audience?: string;
  page: { title: string; section: string };
}

export function useTools() {
  const [tools, setTools] = useState<Tool[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    fetch(`/api/widgets/by-type?types=${TOOL_KINDS.map((k) => k.type).join(',')}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('The tools couldn’t be loaded. Try again shortly.'))))
      .then(setTools)
      .catch((e: Error) => setError(e.message));
  }, []);
  return { tools, error };
}

/** Live activities (pupils join with a code) first, then the other tools by kind. */
export default function ToolsList({ tools, query }: { tools: Tool[]; query: string }) {
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const shown = tools.filter((t) => !q || `${t.title} ${t.page.title} ${t.page.section}`.toLowerCase().includes(q));
    return [
      { title: 'Live: pupils join with a code', list: shown.filter((t) => t.type === 'server_app') },
      { title: 'Classroom tools', list: shown.filter((t) => t.type !== 'server_app').sort((a, b) => TOOL_KINDS.findIndex((k) => k.type === a.type) - TOOL_KINDS.findIndex((k) => k.type === b.type)) },
    ].filter((g) => g.list.length);
  }, [tools, query]);

  if (!groups.length) return <p className="text-muted">{query ? 'Nothing matches.' : 'No tools yet.'}</p>;
  return (
    <>
      {groups.map((g) => (
        <section key={g.title} className="mb-8">
          <h2 className="mt-0 mb-3 flex items-center gap-2 text-2xl">{g.title === 'Classroom tools' ? <Server size={20} className="text-teal" /> : <Radio size={20} className="text-coral" />} {g.title}</h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-3 p-0">
            {g.list.map((t) => {
              const k = TOOL_KINDS.find((x) => x.type === t.type) ?? TOOL_KINDS[0];
              return (
                <li key={t.id}>
                  <Link to={`${t.href}?open=${encodeURIComponent(t.id)}`} className="group flex h-full items-center gap-3.5 rounded-2xl border border-line bg-card p-3 transition hover:-translate-y-0.5 hover:border-teal hover:shadow-[0_10px_24px_rgba(15,35,66,.10)]">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${k.tone}`} aria-hidden="true"><k.Icon size={22} /></span>
                    <span className="min-w-0 flex-1">
                      <strong className="line-clamp-2 text-[15px] leading-snug">{t.title || k.label}</strong>
                      <span className="mt-0.5 block truncate text-[12.5px] font-semibold text-muted">{k.label} · {t.page.title}{t.audience ? ` · ${audienceLabel(t.audience)}` : ''}</span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-muted opacity-0 transition group-hover:text-teal group-hover:opacity-100" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
