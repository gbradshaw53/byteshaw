import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronDown, FolderInput, ListPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import type { PageSummary, StageKey } from '../../content/types';
import { IconButton } from '../../widgets/shared/fields';
import type { SectionGroup, Shown } from './useStageSections';
import AudienceSelect from './AudienceSelect';
import { entryPlace, pageKey, sectionEntries, subKey, type SectionEntry } from './pageOrder';

export interface SectionActions {
  busy: boolean;
  addPage: (section: string, subsection?: string) => void;
  renameSection: (section: string) => void;
  removeSection: (section: string) => void;
  addSubsection: (section: string) => void;
  renameSubsection: (section: string, name: string) => void;
  removeSubsection: (section: string, name: string) => void;
  setAudience: (section: string, subsection: string, audience: string | undefined) => void;
  changeSection: (page: PageSummary) => void;
  moveNextTo: (page: PageSummary, neighbour: PageSummary, dir: -1 | 1) => void;
  /** Moves a whole section (subsection null) or a sub-section inside it, with all its pages. */
  moveHeading: (section: string, subsection: string | null, dir: -1 | 1) => void;
  /** Moves a sub-section (`sub:<name>`) or a page with no sub-section (`page:<id>`) one step in its section. */
  moveEntry: (section: string, key: string, dir: -1 | 1) => void;
  remove: (page: PageSummary) => void;
}

interface Props {
  stage: StageKey;
  group: SectionGroup;
  expanded: boolean;
  onToggle: () => void;
  lessonsShown: boolean;
  onToggleLessons: () => void;
  query: string;
  act: SectionActions;
  /** Where this section is among those with pages (for its up/down arrows); -1 when it has none. */
  place: { index: number; count: number };
}

/** "Shown to" for a section or sub-section, with a note when its pages differ. */
function HeadingAudience({ shown, label, onChange, busy }: { shown: Shown; label: string; onChange: (a: string | undefined) => void; busy: boolean }) {
  return (
    <span className="flex shrink-0 items-center gap-1" title={`Who sees the pages in ${label}`}>
      {shown.mixed && <span className="chip bg-amber-soft px-2 py-0.5 text-[11px]" title="Its pages are not all shown to the same people">Mixed</span>}
      <fieldset disabled={busy} className="contents">
        <AudienceSelect compact value={shown.audience} onChange={onChange} className="rounded-lg border border-line bg-surface px-2 py-1 text-xs" />
      </fieldset>
    </span>
  );
}

/** Pages one list shows: lesson-card pages only when asked for, and only search matches. */
const visible = (pages: PageSummary[], lessonsShown: boolean, q: string) =>
  pages.filter((p) => (lessonsShown || !p.unlisted) && (!q || p.title.toLowerCase().includes(q)));

/** A run of pages; `loose` when they have no sub-section (each then moves past sub-sections too). */
function PageRows({ stage, rows, act, loose }: { stage: StageKey; rows: PageSummary[]; act: SectionActions; loose?: { section: string; entries: SectionEntry[] } }) {
  return (
    <ol className="m-0 grid list-none gap-1 p-0">
      {rows.map((p, i) => {
        const place = loose ? entryPlace(loose.entries, pageKey(p.id)) : { first: i === 0, last: i === rows.length - 1 };
        const move = (dir: -1 | 1) => (loose ? act.moveEntry(loose.section, pageKey(p.id), dir) : act.moveNextTo(p, rows[i + dir], dir));
        return (
        <li key={p.id} className={`flex items-center gap-2 rounded-lg px-2.5 py-1 ${p.unlisted ? 'bg-surface/60' : 'bg-surface'}`}>
          <Link to={`/learn/${stage}/${p.slug}`} className="min-w-0 flex-1 truncate font-semibold hover:text-teal">
            {p.title}
          </Link>
          {p.unlisted && <span className="shrink-0 text-xs font-bold text-amber-ink">lesson card</span>}
          <IconButton label="Change section or sub-section" disabled={act.busy} onClick={() => act.changeSection(p)}><FolderInput size={15} /></IconButton>
          <IconButton label="Move up" disabled={act.busy || place.first} onClick={() => move(-1)}><ArrowUp size={15} /></IconButton>
          <IconButton label="Move down" disabled={act.busy || place.last} onClick={() => move(1)}><ArrowDown size={15} /></IconButton>
          <IconButton label="Delete page" disabled={act.busy} onClick={() => act.remove(p)}><Trash2 size={15} /></IconButton>
        </li>
        );
      })}
    </ol>
  );
}

/** One section in the page manager: its heading and tools, its pages, and its sub-sections. */
export default function StageSectionGroup({ stage, group: g, expanded, onToggle, lessonsShown, onToggleLessons, query: q, act, place }: Props) {
  const lessons = g.pages.filter((p) => p.unlisted);
  const listed = g.pages.length - lessons.length;
  const subCount = g.subs.filter((s) => s.subsection).length;
  const empty = !g.pages.length;
  // Sub-sections and pages with no sub-section move one step at a time inside the section.
  const entries = sectionEntries(g.pages, g.section);

  return (
    <section className="rounded-xl border border-line">
      <div className="flex items-center gap-2 px-3 py-2">
        <button type="button" onClick={onToggle} aria-expanded={expanded} className="flex min-w-0 flex-1 items-center gap-2 text-left font-extrabold">
          <ChevronDown size={16} aria-hidden="true" className={`shrink-0 transition-transform ${expanded ? '' : '-rotate-90'}`} />
          <span className="truncate">{g.section || 'No section'}</span>
          <span className="shrink-0 text-xs font-semibold text-muted">
            {listed} page{listed === 1 ? '' : 's'}
            {lessons.length > 0 && ` + ${lessons.length} lesson page${lessons.length === 1 ? '' : 's'}`}
            {subCount > 0 && ` · ${subCount} sub-section${subCount === 1 ? '' : 's'}`}
          </span>
        </button>
        {place.index >= 0 && place.count > 1 && (
          <>
            <IconButton label={`Move the section ${g.section || 'No section'} up`} disabled={act.busy || place.index === 0} onClick={() => act.moveHeading(g.section, null, -1)}><ArrowUp size={15} /></IconButton>
            <IconButton label={`Move the section ${g.section || 'No section'} down`} disabled={act.busy || place.index === place.count - 1} onClick={() => act.moveHeading(g.section, null, 1)}><ArrowDown size={15} /></IconButton>
          </>
        )}
        {g.section && <HeadingAudience shown={g.shown} label={g.section} busy={act.busy} onChange={(a) => act.setAudience(g.section, '', a)} />}
        {g.section && <IconButton label={`Rename the section ${g.section}`} disabled={act.busy} onClick={() => act.renameSection(g.section)}><Pencil size={15} /></IconButton>}
        {g.section && <IconButton label={`Add a sub-section to ${g.section}`} disabled={act.busy} onClick={() => act.addSubsection(g.section)}><ListPlus size={15} /></IconButton>}
        {g.section && <IconButton label={`Remove the section ${g.section}`} disabled={act.busy} onClick={() => act.removeSection(g.section)}><Trash2 size={15} /></IconButton>}
        <IconButton label={`Add a page to ${g.section || 'no section'}`} disabled={act.busy} onClick={() => act.addPage(g.section)}><Plus size={15} /></IconButton>
      </div>
      {expanded && (
        <div className="grid gap-2 border-t border-line px-2 py-2">
          {empty && <p className="m-0 px-2.5 py-1 text-sm text-muted">No pages yet. Use + to add one, or the folder button on any page to move it here.</p>}
          {g.subs.map((sub, j) => {
            const rows = visible(sub.pages, lessonsShown, q);
            if (!sub.subsection) return rows.length ? <PageRows key={`-${j}`} stage={stage} rows={rows} act={act} loose={{ section: g.section, entries }} /> : null;
            if (q && !rows.length) return null;
            return (
              <div key={`${sub.subsection}-${j}`} className="ml-3 border-l-2 border-line pl-2">
                <div className="flex items-center gap-2 px-1 py-1">
                  <span className="min-w-0 flex-1 truncate text-sm font-extrabold text-muted">{sub.subsection}</span>
                  <HeadingAudience shown={sub.shown} label={sub.subsection} busy={act.busy} onChange={(a) => act.setAudience(g.section, sub.subsection, a)} />
                  {sub.pages.length > 0 && (() => {
                    const place = entryPlace(entries, subKey(sub.subsection));
                    return place.first && place.last ? null : (
                      <>
                        <IconButton label={`Move the sub-section ${sub.subsection} up`} disabled={act.busy || place.first} onClick={() => act.moveEntry(g.section, subKey(sub.subsection), -1)}><ArrowUp size={14} /></IconButton>
                        <IconButton label={`Move the sub-section ${sub.subsection} down`} disabled={act.busy || place.last} onClick={() => act.moveEntry(g.section, subKey(sub.subsection), 1)}><ArrowDown size={14} /></IconButton>
                      </>
                    );
                  })()}
                  <IconButton label={`Rename the sub-section ${sub.subsection}`} disabled={act.busy} onClick={() => act.renameSubsection(g.section, sub.subsection)}><Pencil size={14} /></IconButton>
                  {<IconButton label={`Remove the sub-section ${sub.subsection}`} disabled={act.busy} onClick={() => act.removeSubsection(g.section, sub.subsection)}><Trash2 size={14} /></IconButton>}
                  <IconButton label={`Add a page to ${sub.subsection}`} disabled={act.busy} onClick={() => act.addPage(g.section, sub.subsection)}><Plus size={14} /></IconButton>
                </div>
                {rows.length ? <PageRows stage={stage} rows={rows} act={act} /> : <p className="m-0 px-2.5 py-1 text-sm text-muted">No pages yet.</p>}
              </div>
            );
          })}
          {lessons.length > 0 && !q && (
            <button type="button" onClick={onToggleLessons} className="ml-1 text-left text-[13px] font-bold text-teal hover:underline">
              {lessonsShown ? 'Hide' : 'Show'} the {lessons.length} page{lessons.length === 1 ? '' : 's'} opened from lesson cards
            </button>
          )}
        </div>
      )}
    </section>
  );
}
