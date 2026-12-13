/**
 * Shows a widget copied from CompshawV7 (src/widgets/v7/port/) on a ByteShaw
 * page. V7 widgets take V7's props (isTeacherMode, isEditingSettings,
 * onUpdateBlock, allBlocks…); this supplies them:
 *  - readers: not in teacher mode (or in it, for classroom tools a visiting
 *    teacher uses), and their changes are kept in this browser only
 *    (byteshaw:widget:<id>), dropped when an admin changes the widget;
 *  - admins: the Edit panel shows the widget in V7's own settings mode, and
 *    changes go into the page draft;
 *  - teacher planning widgets (Scheme of Work, lesson plans…): only a signed-in
 *    admin can change them, straight from the page (saved at once, no admin
 *    mode needed); visitors only read them.
 * No markbook: points are not recorded.
 */
import { Component, Suspense, use, useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import type { CurriculumBlock } from '../../content/types';
import { FullWindowButton, frameClass, useFullWindow } from '../scratch/FullWindow';
import { usePageBlocks, usePageId } from '../pageBlocks';
import { useAdmin } from '../../admin/AdminContext';
import { TEACHER_PLANNING_TYPES } from '../../content/school';
import { useDirectSave } from './directSave';
import { useSiteWidgets } from './siteWidgets';
import { saveSchemeAnywhere, useSiteSchemes } from './siteSchemes';
import { TextInput } from '../shared/fields';
import { safeLocalStorageGet, safeLocalStorageSet } from './shims';
import { schoolSections } from '../../theme/schoolStore';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type V7Component = ComponentType<any>;

export interface BridgeOptions {
  /** Classroom tools: everyone gets the teacher controls (their changes stay in their browser). */
  teacherTool?: boolean;
  /** Extra or different props for this widget. */
  props?: (p: Record<string, any>) => Record<string, any>;
  /** The widget shows its own title, so the frame doesn't repeat it. */
  noFrame?: boolean;
}

class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.error('[widget]', err);
  }
  render() {
    return this.state.failed ? <p className="m-0 p-6 text-center text-muted">This activity couldn’t load. Try reloading the page.</p> : this.props.children;
  }
}

function themeMode(): 'light' | 'dark' {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** A short fingerprint of the widget as the admin saved it. */
function fingerprint(block: CurriculumBlock): string {
  const s = JSON.stringify(block);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return `${s.length}-${(h >>> 0).toString(36)}`;
}

/** The reader's own copy of a widget: their changes, kept in this browser until the admin changes the widget. */
function useReaderCopy(block: CurriculumBlock): [CurriculumBlock, (b: CurriculumBlock) => void] {
  const key = `byteshaw:widget:${block.id}`;
  const base = useMemo(() => fingerprint(block), [block]);
  const [copy, setCopy] = useState<CurriculumBlock>(block);
  useEffect(() => {
    try {
      const saved = JSON.parse(safeLocalStorageGet(key) || 'null') as { base: string; block: CurriculumBlock } | null;
      setCopy(saved && saved.base === base ? { ...saved.block, id: block.id, type: block.type } : block);
    } catch {
      setCopy(block);
    }
  }, [key, base, block]);
  const update = (next: CurriculumBlock) => {
    setCopy(next);
    safeLocalStorageSet(key, JSON.stringify({ base, block: next }));
  };
  return [copy, update];
}

function baseProps(block: CurriculumBlock, teacher: boolean, editing: boolean, update: (b: CurriculumBlock) => void, full: boolean, setFull: (v: boolean) => void, allBlocks: CurriculumBlock[]) {
  return {
    block,
    blockId: block.id,
    isTeacherMode: teacher,
    isAdmin: false,
    isEditingSettings: editing,
    setIsEditingSettings: () => {},
    onUpdateBlock: update,
    onStudentScoreChange: () => {},
    themeMode: themeMode(),
    userRole: teacher ? 'teacher' : 'student',
    layoutMode: 'list',
    isFullscreen: full,
    setIsFullscreen: setFull,
    isStandalone: false,
    allBlocks,
    sections: schoolSections(),
    allPages: {},
    getBlockPathInfo: () => '',
    curriculumActions: undefined,
  };
}

/** Widgets whose link pickers list every widget on the site (curriculum/programme maps use allPages differently). */
const LINKING_TYPES = new Set(['scheme_of_work', 'lesson_planner', 'weekly_planner']);

/** Widgets that look up Schemes of Work (by id, anywhere on the site) and may change them. */
const SOW_USERS = new Set(['year_planner', 'weekly_planner', 'lesson_planner', 'what_now']);

const defaultsCache = new Map<string, Promise<Record<string, unknown>>>();

/** V7's starting data for a widget type (loaded only when needed), so a new or partly filled widget still works. */
function defaultsFor(type: string): Promise<Record<string, unknown>> {
  let p = defaultsCache.get(type);
  if (!p) {
    p = import('./port/utils/defaultBlockFactory')
      .then((m) => {
        const { id: _i, type: _t, title: _ti, content: _c, subSection: _s, ...data } = m.createDefaultBlock(type as never, 'all') as unknown as Record<string, unknown>;
        return data;
      })
      .catch(() => ({}));
    defaultsCache.set(type, p);
  }
  return p;
}

/** The widget with V7's starting data filled in where the block has none. */
function Filled({ Widget, p, opts }: { Widget: V7Component; p: Record<string, any>; opts: BridgeOptions }) {
  const defaults = use(defaultsFor(p.block.type));
  // Admins changing a planning widget can link to any widget on the site, not just this page's.
  const site = useSiteWidgets(Boolean(p.isTeacherMode) && LINKING_TYPES.has(p.block.type));
  // Planners find each topic's real Scheme of Work (on whichever page it's on); an admin's changes to it are saved there.
  const usesSchemes = SOW_USERS.has(p.block.type);
  const schemes = useSiteSchemes(usesSchemes);
  const onPage = new Set((p.allBlocks as CurriculumBlock[]).map((b) => b.id));
  const q = {
    ...p,
    block: { ...defaults, ...p.block },
    ...(site.paths.size ? { allPages: site.pages, getBlockPathInfo: (id: string) => site.paths.get(id) ?? '' } : {}),
    ...(usesSchemes ? { allBlocks: [...p.allBlocks, ...schemes.filter((b) => !onPage.has(b.id))] } : {}),
    ...(usesSchemes && p.isTeacherMode && p.canSaveAnywhere ? { curriculumActions: { handleUpdateBlockAnywhere: saveSchemeAnywhere } } : {}),
  };
  return <Widget {...q} {...(opts.props?.(q) ?? {})} />;
}

function Frame({ title, full, setFull, children, bare, status }: { title: string; full: boolean; setFull: (v: boolean) => void; children: ReactNode; bare?: boolean; status?: ReactNode }) {
  return (
    <div className={frameClass(full)} role={full ? 'dialog' : undefined} aria-modal={full || undefined} aria-label={full ? title : undefined}>
      <div className="flex items-center justify-between gap-3 border-b border-line bg-card px-4 py-2.5">
        <strong className="truncate">{bare ? '' : title}</strong>
        {status && <span className="ml-auto text-xs font-semibold text-muted">{status}</span>}
        <FullWindowButton full={full} onChange={setFull} />
      </div>
      <div className="p-3 sm:p-5">
        <Guard>
          <Suspense fallback={<p className="m-0 p-6 text-center text-muted">Loading…</p>}>{children}</Suspense>
        </Guard>
      </div>
    </div>
  );
}

/** Readers' (and admins' page-preview) view of a V7 widget. */
export function makeV7View(Widget: V7Component, fallbackTitle: string, opts: BridgeOptions = {}) {
  return function V7View({ block, adminMode, onChange }: { block: CurriculumBlock; adminMode: boolean; onChange: (b: CurriculumBlock) => void }) {
    const [full, setFull] = useFullWindow();
    const allBlocks = usePageBlocks();
    const [copy, updateCopy] = useReaderCopy(block);
    const { isAdmin } = useAdmin();
    const planning = TEACHER_PLANNING_TYPES.has(block.type);
    // Teacher planning: a signed-in admin edits it where it is (saved straight away); visitors only read it.
    const direct = useDirectSave(block, usePageId(), planning && isAdmin && !adminMode);
    const p = adminMode
      ? { ...baseProps(block, true, false, onChange, full, setFull, allBlocks), canSaveAnywhere: true }
      : planning
        ? { ...baseProps(direct.block, isAdmin, false, isAdmin ? direct.update : () => {}, full, setFull, allBlocks), canSaveAnywhere: isAdmin }
        : baseProps(copy, Boolean(opts.teacherTool), false, updateCopy, full, setFull, allBlocks);
    return (
      <Frame title={block.title || fallbackTitle} full={full} setFull={setFull} bare={opts.noFrame} status={direct.status}>
        <Filled Widget={Widget} p={p} opts={opts} />
      </Frame>
    );
  };
}

/** The Edit panel: the widget in V7's own settings mode, saving into the page draft. */
export function makeV7Editor(Widget: V7Component, fallbackTitle: string, opts: BridgeOptions = {}) {
  return function V7Editor({ block, onChange }: { block: CurriculumBlock; onChange: (b: CurriculumBlock) => void }) {
    const [full, setFull] = useFullWindow();
    const allBlocks = usePageBlocks();
    const p = { ...baseProps(block, true, true, onChange, full, setFull, allBlocks), canSaveAnywhere: true };
    return (
      <div className="grid gap-3">
        <TextInput label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Frame title={block.title || fallbackTitle} full={full} setFull={setFull}>
          <Filled Widget={Widget} p={p} opts={opts} />
        </Frame>
      </div>
    );
  };
}

/** Edit panel for widgets with no settings of their own. */
export function V7TitleEditor({ block, onChange }: { block: CurriculumBlock; onChange: (b: CurriculumBlock) => void }) {
  return <TextInput label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />;
}
