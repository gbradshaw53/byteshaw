import { audienceLabel } from '../admin/AudienceSelect';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight } from 'lucide-react';
import { STAGES } from '../../data/stages';

export interface LessonItem {
  id: string;
  title: string;
  summary?: string;
  href: string;
  picture?: string;
  unit?: string;
  audience?: string;
  deck: { id: string; title: string; href: string };
  page: { title: string; stage: string; section: string; order: number };
}

/** The visitor's lessons (from every lesson-card deck), loaded once. */
export function useLessons() {
  const [lessons, setLessons] = useState<LessonItem[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    fetch('/api/widgets/lessons')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('The lessons couldn’t be loaded. Try again shortly.'))))
      .then(setLessons)
      .catch((e: Error) => setError(e.message));
  }, []);
  return { lessons, error };
}

function LessonCard({ lesson }: { lesson: LessonItem }) {
  const [broken, setBroken] = useState(false);
  return (
    <Link to={lesson.href} className="group flex h-full items-center gap-3.5 rounded-2xl border border-line bg-card p-3 transition hover:-translate-y-0.5 hover:border-teal hover:shadow-[0_10px_24px_rgba(15,35,66,.10)]">
      {lesson.picture && !broken ? (
        <img src={lesson.picture} alt="" loading="lazy" onError={() => setBroken(true)} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gcse-soft text-gcse-ink" aria-hidden="true"><BookOpen size={22} /></span>
      )}
      <span className="min-w-0 flex-1">
        <strong className="line-clamp-2 text-[15px] leading-snug">{lesson.title}</strong>
        <span className="mt-0.5 block truncate text-[12.5px] font-semibold text-muted">{lesson.summary || lesson.page.title}{lesson.audience ? ` · ${audienceLabel(lesson.audience)}` : ''}</span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-muted opacity-0 transition group-hover:text-teal group-hover:opacity-100" aria-hidden="true" />
    </Link>
  );
}

/**
 * Teachers page, Lessons: every lesson from the lesson-card decks, by stage,
 * then section and page, then the deck's units (as the decks show them).
 */
export default function LessonsList({ lessons, query }: { lessons: LessonItem[]; query: string }) {
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const shown = lessons.filter((l) => !q || `${l.title} ${l.summary ?? ''} ${l.unit ?? ''} ${l.page.title} ${l.page.section}`.toLowerCase().includes(q));
    return STAGES.map((stage) => {
      const inStage = shown.filter((l) => l.page.stage === stage.id).sort((a, b) => a.page.order - b.page.order);
      const pages = new Map<string, { title: string; section: string; href: string; units: Map<string, LessonItem[]> }>();
      for (const l of inStage) {
        const page = pages.get(l.deck.href) ?? { title: l.page.title, section: l.page.section, href: l.deck.href, units: new Map() };
        const unit = l.unit || '';
        page.units.set(unit, [...(page.units.get(unit) ?? []), l]);
        pages.set(l.deck.href, page);
      }
      return { stage, pages: [...pages.values()] };
    }).filter((g) => g.pages.length);
  }, [lessons, query]);

  if (!groups.length) return <p className="text-muted">Nothing matches.</p>;
  return (
    <>
      {groups.map(({ stage, pages }) => (
        <div key={stage.id} className="mb-10">
          <h2 className="mt-0 mb-4 text-2xl">{stage.tabLabel}</h2>
          {pages.map((page) => (
            <section key={page.href} className="mb-6">
              <h3 className="mt-0 mb-2 flex flex-wrap items-baseline gap-x-2 text-lg">
                <Link to={page.href} className="hover:text-teal hover:underline">{page.title}</Link>
                {page.section && <span className="text-sm font-semibold text-muted">{page.section}</span>}
              </h3>
              <div className="mb-3 h-[3px] rounded-full bg-line" aria-hidden="true" />
              {[...page.units.entries()].map(([unit, list]) => (
                <div key={unit} className="mb-4">
                  {unit && <h4 className="mt-0 mb-2 text-sm font-extrabold tracking-wide text-muted uppercase">{unit}</h4>}
                  <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-3 p-0">
                    {list.map((l) => <li key={`${l.deck.id}-${l.id}`}><LessonCard lesson={l} /></li>)}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </div>
      ))}
    </>
  );
}
