import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderPlus, Plus, Search } from 'lucide-react';
import type { Page, PageSummary, StageKey } from '../../content/types';
import { apiFetch } from '../../lib/api';
import { inputClass } from '../../widgets/shared/fields';
import { appChoose, appConfirm, appError, appPrompt } from '../ui/siteDialog';
import { moveToHeading } from './moveToHeading';
import StageSectionGroup, { type SectionActions } from './StageSectionGroup';
import { moveHeading, placePage, useStageSections } from './useStageSections';
import { moveEntry } from './pageOrder';

interface Props {
  stage: StageKey;
  pages: PageSummary[];
  onChanged: () => void;
}

/**
 * Admin tools on a stage page: pages grouped by section and sub-section (each
 * section folds away), with search, add, move, change section, "Shown to" and
 * delete. Pages opened from lesson cards are tucked away until asked for.
 */
export default function StagePageManager({ stage, pages, onChanged }: Props) {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [section, setSection] = useState('');
  const [subsection, setSubsection] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [showLessons, setShowLessons] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const { groups, sections, subsectionsOf, api } = useStageSections(stage, pages);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      void appError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const openSection = (name: string) => setOpen((o) => new Set(o).add(name || '-'));
  const toggle = (set: Set<string>, key: string) => {
    const next = new Set(set);
    if (!next.delete(key)) next.add(key);
    return next;
  };

  const create = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const sec = section.trim();
    const sub = sec ? subsection.trim() : '';
    run(async () => {
      const page = await apiFetch<Page>('/api/pages', { method: 'POST', body: { stage, title: title.trim(), section: sec, subsection: sub } });
      // New pages go to the end of the stage: put this one at the end of its section / sub-section instead.
      await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids: placePage(pages, page.id, sec, sub) } });
      setTitle('');
      navigate(`/learn/${stage}/${page.slug}`);
    });
  };

  const addPage = (sec: string, sub = '') => {
    setSection(sec);
    setSubsection(sub);
    titleRef.current?.focus();
    titleRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  const newSection = async () => {
    const raw = await appPrompt('Name of the new section. Visitors see it once it has a page; you can add pages or move pages into it now.', '', { title: 'New section', placeholder: 'e.g. Year 8: Networks', confirmLabel: 'Add section' });
    const name = raw?.trim();
    if (!name) return;
    if (!sections.includes(name)) await run(() => api.addSection(name));
    openSection(name);
  };

  /** After pages change heading: puts each at the end of its new heading in the stage's order, so headings stay together. */
  const reorder = async (changed: PageSummary[]) => {
    let list = pages.map((p) => changed.find((c) => c.id === p.id) ?? p);
    let ids = list.map((p) => p.id);
    for (const c of changed) {
      ids = placePage(list, c.id, c.section || '', c.subsection || '');
      list = ids.map((id) => list.find((p) => p.id === id)!);
    }
    await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids } });
  };

  const act: SectionActions = {
    busy,
    addPage,
    renameSection: async (from) => {
      const to = (await appPrompt(`New name for the section “${from}”:`, from, { title: 'Rename section', confirmLabel: 'Rename' }))?.trim();
      if (to && to !== from) run(async () => { await api.renameSection(from, to); onChanged(); });
    },
    /** Removes a section heading; its pages move to the section chosen (or no section), so no page is deleted. */
    removeSection: async (name) => {
      const moving = pages.filter((p) => p.section === name);
      let moveTo = '';
      if (moving.length) {
        const choice = await appChoose(
          `Remove the section “${name}”? Its ${moving.length} page${moving.length === 1 ? '' : 's'} (and any sub-sections) move to:`,
          '',
          {
            title: 'Remove section',
            tone: 'danger',
            choices: [...sections.filter((s) => s !== name).map((s) => ({ value: s, label: s })), { value: '', label: 'No section' }],
            confirmLabel: 'Remove section',
          },
        );
        if (choice === null) return;
        moveTo = choice;
      } else if (!(await appConfirm(`Remove the empty section “${name}”?`, { title: 'Remove section', confirmLabel: 'Remove' }))) return;
      run(async () => {
        await api.removeSection(name, moveTo);
        if (moving.length) await reorder(moving.map((p) => ({ ...p, section: moveTo, subsection: moveTo ? p.subsection : '' })));
        onChanged();
      });
    },
    addSubsection: async (sec) => {
      const name = (await appPrompt(`Name of the new sub-section in “${sec}”:`, '', { title: 'New sub-section', placeholder: 'e.g. Unit 1: E-safety', confirmLabel: 'Add sub-section' }))?.trim();
      if (!name) return;
      if (!subsectionsOf(sec).includes(name)) await run(() => api.addSubsection(sec, name));
      openSection(sec);
    },
    renameSubsection: async (sec, from) => {
      const to = (await appPrompt(`New name for the sub-section “${from}”:`, from, { title: 'Rename sub-section', confirmLabel: 'Rename' }))?.trim();
      if (to && to !== from) run(async () => { await api.renameSubsection(sec, from, to); onChanged(); });
    },
    /** Removes a sub-section heading; its pages stay in the section. */
    removeSubsection: async (sec, name) => {
      const moving = pages.filter((p) => p.section === sec && p.subsection === name);
      const text = moving.length
        ? `Remove the sub-section “${name}”? Its ${moving.length} page${moving.length === 1 ? '' : 's'} stay in “${sec}”.`
        : `Remove the empty sub-section “${name}”?`;
      if (!(await appConfirm(text, { title: 'Remove sub-section', confirmLabel: 'Remove' }))) return;
      run(async () => {
        await api.removeSubsection(sec, name);
        if (moving.length) await reorder(moving.map((p) => ({ ...p, subsection: '' })));
        onChanged();
      });
    },
    setAudience: (sec, sub, audience) => run(async () => { await api.setAudience(sec, sub, audience); onChanged(); }),
    /** Puts a page under another heading (or a new one), at the end of it, so headings stay together. */
    changeSection: (p) =>
      run(async () => {
        const moved = await moveToHeading(stage, p, pages, groups);
        if (!moved) return;
        openSection(moved.section);
        onChanged();
      }),
    moveHeading: (sec, sub, dir) =>
      run(async () => {
        const ids = moveHeading(pages, sec, sub, dir);
        if (!ids) return;
        await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids } });
        onChanged();
      }),
    moveEntry: (sec, key, dir) =>
      run(async () => {
        const ids = moveEntry(pages, sec, key, dir);
        if (!ids) return;
        await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids } });
        onChanged();
      }),
    /** Moves a page before/after another (its visible neighbour), keeping every other page's place. */
    moveNextTo: (page, neighbour, dir) =>
      run(async () => {
        const ids = pages.map((p) => p.id).filter((id) => id !== page.id);
        ids.splice(ids.indexOf(neighbour.id) + (dir === 1 ? 1 : 0), 0, page.id);
        await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids } });
        onChanged();
      }),
    remove: async (p) => {
      if (!(await appConfirm(`Delete the page “${p.title}” and all its widgets? This can’t be undone.`, { title: 'Delete page', confirmLabel: 'Delete' }))) return;
      run(async () => {
        await apiFetch(`/api/pages/${p.id}`, { method: 'DELETE' });
        onChanged();
      });
    },
  };

  const q = query.trim().toLowerCase();
  const subChoices = section.trim() ? subsectionsOf(section.trim()) : [];

  return (
    <div className="mb-6 rounded-2xl border-2 border-amber bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h2 className="m-0 flex-1 text-lg">Admin: manage pages</h2>
        <button type="button" className="btn btn-outline min-h-9" disabled={busy} onClick={newSection}>
          <FolderPlus size={16} /> New section
        </button>
        <label className="relative">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input className={`${inputClass} min-h-9 w-[220px] py-1.5 pl-8`} placeholder="Find a page…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Find a page" />
        </label>
      </div>
      <p className="-mt-1 mb-3 text-[13px] text-muted">
        On each section: “Shown to”, rename (pencil), add a sub-section (list +) and add a page (+). The folder button on a page moves it to another section or sub-section.
      </p>

      <form onSubmit={create} className="mb-4 flex flex-wrap gap-2">
        <input ref={titleRef} className={`${inputClass} min-w-[220px] flex-[2]`} placeholder="New page title, e.g. Binary & hexadecimal" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="New page title" />
        <input className={`${inputClass} min-w-[160px] flex-1`} placeholder="Section (optional)" value={section} onChange={(e) => setSection(e.target.value)} aria-label="Section for the new page" list="stage-sections" />
        <datalist id="stage-sections">{sections.map((s) => <option key={s} value={s} />)}</datalist>
        {section.trim() && (
          <>
            <input className={`${inputClass} min-w-[160px] flex-1`} placeholder="Sub-section (optional)" value={subsection} onChange={(e) => setSubsection(e.target.value)} aria-label="Sub-section for the new page" list="stage-subsections" />
            <datalist id="stage-subsections">{subChoices.map((s) => <option key={s} value={s} />)}</datalist>
          </>
        )}
        <button type="submit" className="btn btn-teal min-h-11" disabled={busy || !title.trim()}>
          <Plus size={16} /> Add page
        </button>
      </form>
      {section.trim() && !sections.includes(section.trim()) && (
        <p className="-mt-2 mb-4 text-sm text-muted">“{section.trim()}” is a new section: adding this page creates it.</p>
      )}

      <div className="grid gap-2">
        {groups.map((g, _i, all) => {
          const withPages = all.filter((x) => x.pages.length).map((x) => x.section);
          const key = g.section || '-';
          if (q && !g.pages.some((p) => p.title.toLowerCase().includes(q))) return null;
          return (
            <StageSectionGroup
              key={key}
              stage={stage}
              group={g}
              expanded={open.has(key) || !!q}
              onToggle={() => setOpen((o) => toggle(o, key))}
              lessonsShown={showLessons.has(key) || !!q}
              onToggleLessons={() => setShowLessons((s) => toggle(s, key))}
              query={q}
              act={act}
              place={{ index: withPages.indexOf(g.section), count: withPages.length }}
            />
          );
        })}
      </div>
    </div>
  );
}
