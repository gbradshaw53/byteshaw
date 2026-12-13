import { useEffect, useState, type MouseEvent } from "react";
import { Link, NavLink, useNavigate, useParams } from "react-router-dom";
import { ChevronDown, ListPlus } from "lucide-react";
import {
  groupBySection,
  type PageSummary,
  type StageKey,
} from "../../content/types";
import { STAGES } from "../../data/stages";
import { useAdmin } from "../../admin/AdminContext";
import { appAlert, appConfirm, appError, appPrompt } from "../ui/siteDialog";
import { apiFetch } from "../../lib/api";
import { placePage } from "../admin/useStageSections";

/**
 * The stage's pages, for moving between lessons. Each section heading opens
 * and closes its pages; the section holding the open page starts open.
 * Warns before leaving unsaved edits.
 */
export default function StageSidebar({
  stage,
  pages,
  onChanged,
}: {
  stage: StageKey;
  pages: PageSummary[] | null;
  /** Admins: after a sub-section is added here (reload the page list and page). */
  onChanged?: () => void;
}) {
  const { hasUnsavedChanges, adminMode } = useAdmin();
  const { slug } = useParams();
  const info = STAGES.find((s) => s.id === stage)!;
  const groups = groupBySection((pages ?? []).filter((p) => !p.unlisted));
  const current = groups.find((g) => g.pages.some((p) => p.slug === slug))?.section;
  const [open, setOpen] = useState<Set<string>>(() => new Set(current ? [current] : []));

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

  /** Admins: a new sub-section in `section`, with the page being viewed put in it (or left empty). */
  const newSubsection = async (section: string) => {
    const name = (await appPrompt(`Name of the new sub-section in “${section}”:`, "", {
      title: "New sub-section",
      placeholder: "e.g. Unit 1: E-safety",
      confirmLabel: "Next",
    }))?.trim();
    if (!name) return;
    const here = (pages ?? []).find((p) => p.slug === slug);
    const putHere =
      !!here &&
      (await appConfirm(`Put this page, “${here.title}”, in “${section} › ${name}” now?`, {
        title: "New sub-section",
        confirmLabel: "Yes, put it there",
        cancelLabel: "No, leave it empty",
      }));
    if (putHere && hasUnsavedChanges) {
      void appAlert("Save or discard this page’s changes first, then add the sub-section again.", { title: "Unsaved changes" });
      return;
    }
    try {
      if (putHere && here) {
        await apiFetch(`/api/pages/${here.id}`, { method: "PATCH", body: { section, subsection: name } });
        await apiFetch(`/api/stages/${stage}/order`, { method: "PUT", body: { ids: placePage(pages ?? [], here.id, section, name) } });
      } else {
        await apiFetch(`/api/stages/${stage}/subsections`, { method: "POST", body: { section, name } });
        await appAlert(
          `“${name}” is ready. Put pages in it with the “Section and sub-section” button at the top of a page, or from “Manage sections, sub-sections and pages”. Visitors see it once it has a page.`,
          { title: "Sub-section added", tone: "success" },
        );
      }
      onChanged?.();
    } catch (e) {
      void appError((e as Error).message);
    }
  };

  return (
    <nav
      aria-label={`${info.tabLabel} pages`}
      className="rounded-2xl border border-line bg-card p-3 lg:sticky lg:top-[90px] lg:max-h-[calc(100vh-110px)] lg:overflow-y-auto"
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
                className={`m-0 grid list-none gap-0.5 p-0 ${group.section ? "mb-1 ml-3 border-l border-line pl-1" : ""}`}
              >
                {group.pages.map((p, i) => (
                  <li key={p.id}>
                    {p.subsection && p.subsection !== group.pages[i - 1]?.subsection && (
                      <span className="mt-1.5 block px-3 pb-0.5 text-[11.5px] font-extrabold tracking-wide text-muted uppercase">{p.subsection}</span>
                    )}
                    <NavLink
                      to={`/learn/${stage}/${p.slug}`}
                      onClick={guard}
                      className={({ isActive }) =>
                        `flex gap-2 rounded-lg px-3 py-1.5 text-[14px] ${isActive ? "bg-teal font-bold text-white" : "hover:bg-surface"}`
                      }
                    >
                      {p.title}
                    </NavLink>
                  </li>
                ))}
                {adminMode && group.section && (
                  <li>
                    <button
                      type="button"
                      onClick={() => newSubsection(group.section)}
                      className="flex min-h-0 w-full items-center gap-1.5 rounded-lg px-3 py-1.5 text-left text-[13px] font-bold text-teal hover:bg-surface"
                    >
                      <ListPlus size={14} aria-hidden="true" /> New sub-section
                    </button>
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
