import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, BookMarked, CalendarDays, CalendarRange, ChevronRight, Map as MapIcon, NotebookPen, Route, Presentation, Search, type LucideIcon } from 'lucide-react';
import { STAGES } from '../data/stages';
import { usePageTitle } from '../hooks/usePageTitle';
import { useSchool } from '../theme/schoolStore';
import { useAdmin } from '../admin/AdminContext';
import LessonsList, { useLessons } from '../components/teachers/LessonsList';

/** The teacher planning widgets this page lists (V7's Scheme of Work, lesson plans and planners). */
const KINDS: { type: string; label: string; plural: string; Icon: LucideIcon; tone: string }[] = [
  { type: 'scheme_of_work', label: 'Scheme of work', plural: 'Schemes of work', Icon: BookMarked, tone: 'bg-teal/12 text-teal' },
  { type: 'lesson_planner', label: 'Lesson plan', plural: 'Lesson plans', Icon: NotebookPen, tone: 'bg-coral/12 text-coral' },
  { type: 'year_planner', label: 'Year planner', plural: 'Year planners', Icon: CalendarRange, tone: 'bg-amber/18 text-amber-ink' },
  { type: 'weekly_planner', label: 'Weekly planner', plural: 'Weekly planners', Icon: CalendarDays, tone: 'bg-sky/12 text-sky' },
  { type: 'curriculum_map', label: 'Curriculum map', plural: 'Curriculum maps', Icon: MapIcon, tone: 'bg-teal/12 text-teal' },
  { type: 'programme_map', label: 'Programme map', plural: 'Programme maps', Icon: Route, tone: 'bg-coral/12 text-coral' },
];

interface Item {
  id: string;
  href: string;
  title: string;
  type: string;
  audience?: string;
  page: { title: string; stage: string; section: string; order: number };
}

/**
 * Teachers: every Scheme of Work, lesson plan and year/weekly planner on the
 * site, grouped by stage and section, each opening on its own page. On a
 * school's sub-domain the school's own plans are included.
 */
export default function TeachersPage() {
  usePageTitle('For teachers');
  const school = useSchool();
  const { isAdmin } = useAdmin();
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState('');
  const [kind, setKind] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'lessons' ? 'lessons' : 'planning';
  const { lessons, error: lessonsError } = useLessons();

  useEffect(() => {
    fetch(`/api/widgets/by-type?types=${KINDS.map((k) => k.type).join(',')}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('The list couldn’t be loaded. Try again shortly.'))))
      .then(setItems)
      .catch((e: Error) => setError(e.message));
  }, []);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const shown = (items ?? []).filter((i) => (kind === 'all' || i.type === kind) && (!q || `${i.title} ${i.page.title} ${i.page.section}`.toLowerCase().includes(q)));
    return STAGES.map((stage) => {
      const inStage = shown.filter((i) => i.page.stage === stage.id).sort((a, b) => a.page.order - b.page.order || a.title.localeCompare(b.title));
      const sections = new Map<string, Item[]>();
      for (const i of inStage) sections.set(i.page.section || stage.tabLabel, [...(sections.get(i.page.section || stage.tabLabel) ?? []), i]);
      return { stage, sections: [...sections.entries()] };
    }).filter((g) => g.sections.length);
  }, [items, kind, query]);

  if (!school && !isAdmin) {
    return (
      <section className="section wrap">
        <h1 className="mt-0 flex items-center gap-2"><Presentation className="text-teal" /> For teachers</h1>
        <p className="max-w-[640px] text-muted">The teachers’ area (schemes of work, lesson plans, planners and lessons) is on your school’s own ByteShaw address, for example <b>dhs-cs.byteshaw.com</b>.</p>
        <Link to="/" className="btn btn-outline min-h-11 px-4">Back to the home page</Link>
      </section>
    );
  }

  const count = (type: string) => (items ?? []).filter((i) => i.type === type).length;

  return (
    <section className="section pt-8">
      <div className="wrap">
        <h1 className="mt-0 mb-1 flex items-center gap-2 text-[clamp(28px,4vw,40px)]"><Presentation className="text-teal" /> For teachers</h1>
        <p className="mt-0 mb-5 max-w-[760px] text-muted">
          Schemes of work, lesson plans, planners and lessons for every stage{school ? `, including ${school.name}’s own` : ''}. Each opens on its page; changes you make stay in your browser.
        </p>

        <div className="mb-5 inline-flex rounded-2xl border border-line bg-surface p-1" role="tablist" aria-label="For teachers">
          {([['planning', 'Planning', Presentation, (items?.length ?? 0)], ['lessons', 'Lessons', BookOpen, (lessons?.length ?? 0)]] as const).map(([id, label, Icon, n]) => (
            <button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => setParams(id === 'lessons' ? { view: 'lessons' } : {}, { replace: true })} className={`flex items-center gap-2 rounded-xl px-4 py-2 text-[15px] font-extrabold ${view === id ? 'bg-card text-teal shadow-sm' : 'text-muted hover:text-ink'}`}>
              <Icon size={17} /> {label} <span className="rounded-full bg-surface2 px-2 text-xs">{n}</span>
            </button>
          ))}
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          {view === 'planning' && <>
          <button type="button" onClick={() => setKind('all')} className={`rounded-full px-3.5 py-2 text-sm font-bold ${kind === 'all' ? 'bg-teal text-white' : 'bg-surface hover:bg-surface2'}`}>All ({items?.length ?? 0})</button>
          {KINDS.map((k) => (
            <button key={k.type} type="button" onClick={() => setKind(k.type)} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold ${kind === k.type ? 'bg-teal text-white' : 'bg-surface hover:bg-surface2'}`}>
              <k.Icon size={15} /> {k.plural} ({count(k.type)})
            </button>
          ))}
          </>}
          <label className="ml-auto flex min-w-[220px] items-center gap-2 rounded-full border border-line bg-card px-3.5 py-2">
            <Search size={16} className="text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={view === 'lessons' ? 'Search lessons' : 'Search plans'} aria-label="Search" className="w-full bg-transparent outline-none" />
          </label>
        </div>

        {view === 'lessons' ? (
          lessonsError ? <p className="font-semibold text-coral" role="alert">{lessonsError}</p> : !lessons ? <p className="text-muted">Loading…</p> : <LessonsList lessons={lessons} query={query} />
        ) : <>
        {error && <p className="font-semibold text-coral" role="alert">{error}</p>}
        {!items && !error && <p className="text-muted">Loading…</p>}
        {items && groups.length === 0 && <p className="text-muted">Nothing matches.</p>}

        {groups.map(({ stage, sections }) => (
          <div key={stage.id} className="mb-10">
            <h2 className="mt-0 mb-4 text-2xl">{stage.tabLabel}</h2>
            {sections.map(([section, list]) => (
              <section key={section} className="mb-6">
                <h3 className="mt-0 mb-2 text-lg">{section}</h3>
                <div className="mb-3 h-[3px] rounded-full bg-line" aria-hidden="true" />
                <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-3 p-0">
                  {list.map((i) => {
                    const k = KINDS.find((x) => x.type === i.type)!;
                    return (
                      <li key={i.id}>
                        <Link to={`${i.href}?open=${encodeURIComponent(i.id)}`} className="group flex h-full items-center gap-3.5 rounded-2xl border border-line bg-card p-3 transition hover:-translate-y-0.5 hover:border-teal hover:shadow-[0_10px_24px_rgba(15,35,66,.10)]">
                          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${k.tone}`} aria-hidden="true"><k.Icon size={22} /></span>
                          <span className="min-w-0 flex-1">
                            <strong className="line-clamp-2 text-[15px] leading-snug">{i.title || k.label}</strong>
                            <span className="mt-0.5 block truncate text-[12.5px] font-semibold text-muted">{k.label} · {i.page.title}{i.audience ? ' · school only' : ''}</span>
                          </span>
                          <ChevronRight size={18} className="shrink-0 text-muted opacity-0 transition group-hover:text-teal group-hover:opacity-100" aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        ))}
        </>}
      </div>
    </section>
  );
}
