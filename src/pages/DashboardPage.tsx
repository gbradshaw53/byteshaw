import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookMarked, CalendarDays, LayoutDashboard, Palette, School as SchoolIcon, Sparkles, Users } from 'lucide-react';
import { useAdmin } from '../admin/AdminContext';
import type { School } from '../content/school';
import SchoolsTab from '../components/dashboard/SchoolsTab';
import SchoolBrandingTab from '../components/dashboard/SchoolBrandingTab';
import YearGroupsTab from '../components/dashboard/YearGroupsTab';
import { useSchools } from '../components/dashboard/useSchools';
import { usePageTitle } from '../hooks/usePageTitle';
import '../components/dashboard/v7Dashboard.css';

// V7's own dashboard tabs (copied into the port), loaded only when opened.
const SchoolCalendarTab = lazy(() => import('../widgets/v7/port/components/dashboard/SchoolCalendarTab').then((m) => ({ default: m.SchoolCalendarTab })));
const SchoolThemeTab = lazy(() => import('../widgets/v7/port/components/dashboard/SchoolThemeTab').then((m) => ({ default: m.SchoolThemeTab })));
const SkillsLibraryTab = lazy(() => import('../widgets/v7/port/components/dashboard/SkillsLibraryTab').then((m) => ({ default: m.SkillsLibraryTab })));

type Tab = 'schools' | 'branding' | 'years' | 'calendar' | 'theme' | 'skills';
const TABS: { id: Tab; label: string; Icon: typeof Palette }[] = [
  { id: 'schools', label: 'Schools', Icon: SchoolIcon },
  { id: 'branding', label: 'Branding & theme', Icon: Palette },
  { id: 'years', label: 'Year groups', Icon: Users },
  { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { id: 'theme', label: 'School theme', Icon: Sparkles },
  { id: 'skills', label: 'Skills library', Icon: BookMarked },
];

/** V7's calendar tab keeps term dates on "year groups"; ByteShaw keeps them on the school. */
function calendarSections(s: School) {
  const c = s.calendar;
  return [{ id: 'school-calendar', title: s.name, termDates: c?.termDates, halfTerms: c?.halfTerms, dateTypes: c?.dateTypes }];
}

function Loading() {
  return <p className="text-muted">Loading…</p>;
}

/**
 * Admins: the dashboard (like CompshawV7's, without staff, pupils or classes).
 * Schools are reached at their own sub-domain; each has branding, a calendar,
 * a school theme and a skills library. Nothing here is personal data.
 */
export default function DashboardPage() {
  usePageTitle('Dashboard');
  const { isAdmin } = useAdmin();
  const [tab, setTab] = useState<Tab>('schools');
  const { schools, error, selected, selectedId, setSelectedId, changed } = useSchools();
  // V7's tabs read the year names from browser storage: give them the chosen school's.
  useEffect(() => {
    if (!selected) return;
    try {
      if (selected.yearGroups?.length) localStorage.setItem(`cs_year_group_names_${selected.id}`, JSON.stringify(selected.yearGroups));
      else localStorage.removeItem(`cs_year_group_names_${selected.id}`);
    } catch {
      /* private browsing */
    }
  }, [selected]);
  // V7's pop-ups (date pickers, import previews) open outside the page: give them the site's colours too (v7Dashboard.css).
  useEffect(() => {
    document.body.classList.add('v7-dash-open');
    return () => document.body.classList.remove('v7-dash-open');
  }, []);

  if (!isAdmin) {
    return (
      <section className="section wrap">
        <h1>Dashboard</h1>
        <p className="text-muted">Only ByteShaw admins can use the dashboard. <Link to="/login" className="text-teal underline">Log in</Link></p>
      </section>
    );
  }

  let body: ReactNode;
  if (error) body = <p className="font-semibold text-coral" role="alert">{error}</p>;
  else if (!schools) body = <Loading />;
  else if (tab === 'schools') body = <SchoolsTab schools={schools} onChanged={changed} onOpen={(id) => { setSelectedId(id); setTab('branding'); }} />;
  else if (!selected) body = <p className="text-muted">Add a school on the Schools tab first.</p>;
  else {
    const props = { schoolId: selected.id };
    body = (
      <Suspense fallback={<Loading />}>
        {tab === 'years' && <YearGroupsTab key={`${selected.id}-${selected.updatedAt}`} school={selected} onChanged={changed} />}
        {tab === 'branding' && <SchoolBrandingTab key={`${selected.id}-${selected.updatedAt}`} school={selected} onChanged={changed} />}
        {/* V7's tabs read their starting data once, so a different school gets a fresh copy (key). */}
        {tab === 'calendar' && <div className="v7-themed rounded-2xl border border-line bg-card p-4"><SchoolCalendarTab key={selected.id} {...props} sections={calendarSections(selected) as never} setYearGroups={() => { changed(selected.id); }} /></div>}
        {tab === 'theme' && <div className="v7-themed rounded-2xl border border-line bg-card p-4"><SchoolThemeTab key={selected.id} {...props} /></div>}
        {tab === 'skills' && <div className="v7-themed rounded-2xl border border-line bg-card p-4"><SkillsLibraryTab key={selected.id} {...props} /></div>}
      </Suspense>
    );
  }

  return (
    <section className="section pt-8">
      <div className="wrap">
        <h1 className="mt-0 mb-1 flex items-center gap-2 text-[clamp(28px,4vw,40px)]"><LayoutDashboard className="text-teal" /> Dashboard</h1>
        <p className="mt-0 mb-5 text-muted">Schools, each at its own sub-domain, with their branding, calendar, school theme and skills library. <Link to="/admin/appearance" className="text-teal underline">Site appearance</Link> sets the main site’s look.</p>

        <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-line pb-3" role="tablist" aria-label="Dashboard">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold ${tab === id ? 'bg-teal text-white' : 'bg-surface hover:bg-surface2'}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
          {tab !== 'schools' && schools && schools.length > 0 && (
            <label className="ml-auto flex items-center gap-2 text-sm font-bold">
              School
              <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="rounded-lg border border-line bg-card px-2.5 py-1.5">
                {schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          )}
        </div>
        {body}
      </div>
    </section>
  );
}
