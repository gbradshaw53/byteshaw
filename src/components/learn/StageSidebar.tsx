import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { Link, NavLink, useNavigate, useParams } from "react-router-dom";
import { ArrowDown, ArrowUp, ChevronDown, ListPlus, Plus } from "lucide-react";
import {
  groupBySection,
  groupBySubsection,
  type PageSummary,
  type StageKey,
} from "../../content/types";
import { STAGES } from "../../data/stages";
import { useAdmin } from "../../admin/AdminContext";
import { appAlert, appConfirm, appError, appPrompt } from "../ui/siteDialog";
import type { Page } from "../../content/types";
import { apiFetch } from "../../lib/api";
import { placePage } from "../admin/useStageSections";
import { entryPlace, moveEntry, pageKey, sectionEntries, subKey } from "../admin/pageOrder";

/** A sub-section heading; admins get a small "+" to add a page to it. */
function SubHeading({ name, onAdd }: { name: string; onAdd?: () => void }) {
  return (
    <span className="mt-1.5 flex items-center gap-1 pr-1 pl-3">
      <span className="flex-1 pb-0.5 text-[11.5px] font-extrabold tracking-wide text-muted uppercase">{name}</span>
      {onAdd && (
        <button type="button" onClick={onAdd} title={`New page in ${name}`} aria-label={`New page in ${name}`} className="grid min-h-0 h-6 w-6 place-items-center rounded-md text-teal hover:bg-surface">
          <Plus size={14} />
        </button>
      )}
    </span>
  );
}

/** Admins: small up/down arrows at the end of a row (shown on hover or keyboard focus). */
function MoveArrows({ name, first, last, onMove }: { name: string; first: boolean; last: boolean; onMove: (dir: -1 | 1) => void }) {
  if (first && last) return null;
  const cls = "grid h-6 min-h-0 w-5 shrink-0 place-items-center rounded-md text-muted opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-surface hover:text-teal disabled:invisible";
  return (
    <>
      <button type="button" disabled={first} onClick={() => onMove(-1)} title={`Move ${name} up`} aria-label={`Move ${name} up`} className={cls}><ArrowUp size={13} /></button>
      <button type="button" disabled={last} onClick={() => onMove(1)} title={`Move ${name} down`} aria-label={`Move ${name} down`} className={cls}><ArrowDown size={13} /></button>
    </>
  );
}

/** A short admin button for the end of a section ("+ Page", "+ Sub-section"). */
function SmallAction({ onClick, icon: Icon, label, title }: { onClick: () => void; icon: typeof Plus; label: string; title: string }) {
  return (
    <button type="button" onClick={onClick} title={title} className="flex min-h-0 items-center gap-1 rounded-md px-2 py-1 text-[12.5px] font-bold text-teal hover:bg-surface">
      <Icon size={14} aria-hidden="true" /> {label}
    </button>
  );
}

/**
 * The stage's pages, for moving between lessons. Each section heading opens
 * and closes its pages; the section holding the open page starts open.
 * Warns before leaving unsaved edits.
 */
export default function StageSidebar({
  stage,
  pages,
  onChanged,
  onReordered,
}: {
  stage: StageKey;
  pages: PageSummary[] | null;
  /** Admins: after a sub-section is added here (reload the page list and page). */
  onChanged?: () => void;
  /** Admins: after pages or sub-sections change order (reload the page list only). */
  onReordered?: () => void;
}) {
  const { hasUnsavedChanges, adminMode } = useAdmin();
  const { slug } = useParams();
  const info = STAGES.find((s) => s.id === stage)!;
  const groups = groupBySection((pages ?? []).filter((p) => !p.unlisted));
  const current = groups.find((g) => g.pages.some((p) => p.slug === slug))?.section;
  const [open, setOpen] = useState<Set<string>>(() => new Set(current ? [current] : []));
  // Admins also see sub-sections that have no pages yet (saved on the server).
  const [savedSubs, setSavedSubs] = useState<{ section: string; name: string }[]>([]);
  const loadSaved = useCallback(() => {
    if (!adminMode) return setSavedSubs([]);
    apiFetch<{ subsections?: { section: string; name: string }[] }>(`/api/stages/${stage}/sections`)
      .then((r) => setSavedSubs(r.subsections ?? []))
      .catch(() => setSavedSubs([]));
  }, [adminMode, stage]);
  useEffect(() => {
    loadSaved();
  }, [loadSaved]);
  const emptySubs = (section: string) =>
    savedSubs.filter((x) => x.section === section && !(pages ?? []).some((p) => p.section === section && p.subsection === x.name));
  const here = (pages ?? []).find((p) => p.slug === slug);

  // Moving to a page in another section opens that section too.
  useEffect(() => {
    if (current) setOpen((o) => (o.has(current) ? o : new Set(o).add(current)));
  }, [current]);

  const toggle = (section: string) =>
    setOpen((o) => {
      const next = new Set(o);
      if (!next.delete(section)) next.add(section);
      return next;
    });

  const navigate = useNavigate();
  const guard = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!hasUnsavedChanges) return;
    e.preventDefault();
    const href = e.currentTarget.getAttribute("href") || "/";
    appConfirm("You have unsaved changes on this page. Leave without saving?", {
      title: "Unsaved changes",
      confirmLabel: "Leave without saving",
      cancelLabel: "Stay",
    }).then((ok) => ok && navigate(href));
  };

  /** Admins: moves the page being viewed into a section's sub-section. */
  const putHere = async (section: string, name: string) => {
    if (!here) return;
    if (hasUnsavedChanges) {
      void appAlert("Save or discard this page’s changes first, then try again.", { title: "Unsaved changes" });
      return;
    }
    try {
      await apiFetch(`/api/pages/${here.id}`, { method: "PATCH", body: { section, subsection: name } });
      await apiFetch(`/api/stages/${stage}/order`, { method: "PUT", body: { ids: placePage(pages ?? [], here.id, section, name) } });
      onChanged?.();
      loadSaved();
    } catch (e) {
      void appError((e as Error).message);
    }
  };

  /** Admins: saves a new page order (a sub-section or page moved up or down). */
  const reorder = async (ids: string[] | null) => {
    if (!ids) return;
    try {
      await apiFetch(`/api/stages/${stage}/order`, { method: "PUT", body: { ids } });
      (onReordered ?? onChanged)?.();
    } catch (e) {
      void appError((e as Error).message);
    }
  };

  /** Admins: a new page in a section (and sub-section), then opens it. */
  const newPage = async (section: string, subsection = "") => {
    const where = subsection ? `${section} › ${subsection}` : section;
    const title = (await appPrompt(`Title of the new page in “${where}”:`, "", {
      title: "New page",
      placeholder: "e.g. Binary & hexadecimal",
      confirmLabel: "Make page",
    }))?.trim();
    if (!title) return;
    if (hasUnsavedChanges && !(await appConfirm("You have unsaved changes on this page. Leave without saving?", { title: "Unsaved changes", confirmLabel: "Leave without saving", cancelLabel: "Stay" }))) return;
    try {
      const page = await apiFetch<Page>("/api/pages", { method: "POST", body: { stage, title, section, subsection } });
      await apiFetch(`/api/stages/${stage}/order`, { method: "PUT", body: { ids: placePage(pages ?? [], page.id, section, subsection) } });
      onChanged?.();
      loadSaved();
      navigate(`/learn/${stage}/${page.slug}`);
    } catch (e) {
      void appError((e as Error).message);
    }
  };

  /** Admins: a new sub-section in `section`, with the page being viewed put in it (or left empty for now). */
  const newSubsection = async (section: string) => {
    const name = (await appPrompt(`Name of the new sub-section in “${section}”:`, "", {
      title: "New sub-section",
      placeholder: "e.g. Unit 1: E-safety",
      confirmLabel: "Next",
    }))?.trim();
    if (!name) return;
    const move =
      !!here &&
      (await appConfirm(`Put this page, “${here.title}”, in “${section} › ${name}” now?`, {
        title: "New sub-section",
        confirmLabel: "Yes, put it there",
        cancelLabel: "No, leave it empty",
      }));
    if (move) return putHere(section, name);
    try {
      await apiFetch(`/api/stages/${stage}/subsections`, { method: "POST", body: { section, name } });
      setOpen((o) => new Set(o).add(section));
      loadSaved();
    } catch (e) {
      void appError((e as Error).message);
    }
  };

  return (
    <nav
      aria-label={`${info.tabLabel} pages`}
      className="rounded-2xl border border-line bg-card p-3 lg:sticky lg:top-[90px] lg:max-h-[calc(100vh-110px)] lg:overflow-y-auto lg:overflow-x-hidden no-scrollbar"
    >
      <Link
        to={`/learn/${stage}`}
        onClick={guard}
        className="mb-1 block rounded-lg px-3 py-2 font-extrabold hover:bg-surface"
      >
        {info.tabLabel}
        <span className="block text-xs font-semibold text-muted">
          {info.years}
        </span>
      </Link>
      {adminMode && (
        <Link
          to={`/learn/${stage}`}
          onClick={guard}
          className="mb-1 block rounded-lg border border-dashed border-amber px-3 py-1.5 text-[13px] font-bold text-amber-ink hover:bg-amber-soft"
        >
          Manage sections, sub-sections and pages →
        </Link>
      )}
      {groups.map((group) => {
        const shown = !group.section || open.has(group.section);
        const listId = `sidebar-${stage}-${group.section.replace(/\W+/g, "-")}`;
        return (
          <div key={group.section || "-"} className="mt-1">
            {group.section && (
              <button
                type="button"
                onClick={() => toggle(group.section)}
                aria-expanded={shown}
                aria-controls={listId}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-extrabold text-muted hover:bg-surface hover:text-ink"
              >
                <span className="flex-1">{group.section}</span>
                <span className="text-xs font-semibold">{group.pages.length}</span>
                <ChevronDown
                  size={15}
                  aria-hidden="true"
                  className={`shrink-0 transition-transform ${shown ? "rotate-180" : ""}`}
                />
              </button>
            )}
            {shown && (
              <ol
                id={listId}
                className={`m-0 grid min-w-0 grid-cols-1 list-none gap-0.5 p-0 ${group.section ? "mb-1 ml-3 border-l border-line pl-1" : ""}`}
              >
                {groupBySubsection(group.pages).map((sub, si) =>
                  sub.subsection ? (
                    // A sub-section is one entry (its first page); its pages are tabs on the page itself.
                    <li key={`sub-${sub.subsection}-${si}`} className="group flex min-w-0 items-center">
                      <NavLink
                        to={`/learn/${stage}/${sub.pages[0].slug}`}
                        onClick={guard}
                        className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-1.5 text-[14px] ${sub.pages.some((p) => p.slug === slug) ? "bg-teal font-bold text-white" : "hover:bg-surface"}`}
                      >
                        <span className="min-w-0 flex-1 truncate">{sub.subsection}</span>
                        {sub.pages.length > 1 && <span className="shrink-0 text-xs font-semibold opacity-75">{sub.pages.length}</span>}
                      </NavLink>
                      {adminMode && (
                        <MoveArrows name={sub.subsection} {...entryPlace(sectionEntries(pages ?? [], group.section), subKey(sub.subsection))} onMove={(dir) => reorder(moveEntry(pages ?? [], group.section, subKey(sub.subsection), dir))} />
                      )}
                      {adminMode && (
                        <button type="button" onClick={() => newPage(group.section, sub.subsection)} title={`New page in ${sub.subsection}`} aria-label={`New page in ${sub.subsection}`} className="grid h-6 min-h-0 w-6 shrink-0 place-items-center rounded-md text-teal hover:bg-surface">
                          <Plus size={14} />
                        </button>
                      )}
                    </li>
                  ) : (
                    sub.pages.map((p) => (
                      <li key={p.id} className="group flex min-w-0 items-center">
                        <NavLink
                          to={`/learn/${stage}/${p.slug}`}
                          onClick={guard}
                          className={({ isActive }) =>
                            `flex min-w-0 flex-1 gap-2 rounded-lg px-3 py-1.5 text-[14px] ${isActive ? "bg-teal font-bold text-white" : "hover:bg-surface"}`
                          }
                        >
                          {p.title}
                        </NavLink>
                        {adminMode && (
                          <MoveArrows name={p.title} {...entryPlace(sectionEntries(pages ?? [], group.section), pageKey(p.id))} onMove={(dir) => reorder(moveEntry(pages ?? [], group.section, pageKey(p.id), dir))} />
                        )}
                      </li>
                    ))
                  ),
                )}
                {adminMode &&
                  emptySubs(group.section).map((x) => (
                    <li key={`empty-${x.name}`}>
                      <SubHeading name={x.name} onAdd={() => newPage(group.section, x.name)} />
                      <span className="block px-3 pb-0.5 text-[12.5px] text-muted">No pages yet</span>
                    </li>
                  ))}
                {adminMode && group.section && (
                  <li className="mt-0.5 flex flex-wrap gap-0.5 pl-1">
                    <SmallAction icon={Plus} label="Page" title={`New page in ${group.section}`} onClick={() => newPage(group.section)} />
                    <SmallAction icon={ListPlus} label="Sub-section" title={`New sub-section in ${group.section}`} onClick={() => newSubsection(group.section)} />
                  </li>
                )}
              </ol>
            )}
          </div>
        );
      })}
    </nav>
  );
}
