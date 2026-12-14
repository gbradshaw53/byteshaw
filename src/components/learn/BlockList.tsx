import { useMemo, useState } from 'react';
import { ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import type { CurriculumBlock, PageLayout } from '../../content/types';
import { WidgetTiles } from './WidgetTiles';
import type { PageDraft } from '../../hooks/usePageDraft';
import { getWidget } from '../../widgets/registry';
import BlockFrame from '../admin/BlockFrame';
import AddWidgetButton from '../admin/AddWidgetButton';
import MoveWidgetDialog from '../admin/MoveWidgetDialog';
import { PageSaveContext } from '../../admin/PageSaveContext';

const noop = () => {};
const COMPACT_KEY = 'byteshaw:admin-compact';

/** A page's widgets as readers see them: as icon tiles (the default) or all at full size. */
export function BlockView({ blocks, layout = 'icons' }: { blocks: CurriculumBlock[]; layout?: PageLayout }) {
  if (blocks.length === 0) return <p className="text-muted">This page doesn’t have any content yet.</p>;
  if (layout === 'icons') return <WidgetTiles blocks={blocks} />;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-7">
      {blocks.map((b) => {
        const def = getWidget(b.type);
        if (!def) return null;
        const View = def.View;
        return (
          <div key={b.id} className="min-w-0">
            <View block={b} adminMode={false} onChange={noop} />
          </div>
        );
      })}
    </div>
  );
}

/** A page's widgets in admin mode, with toolbars and "Add widget" between them. */
export function BlockEditor({ draft: d }: { draft: PageDraft }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [moving, setMoving] = useState<CurriculumBlock | null>(null);
  // Compact (the default): each widget is a one-line summary; previews open one at a time.
  const [compact, setCompactState] = useState(() => localStorage.getItem(COMPACT_KEY) !== 'off');
  const [shown, setShown] = useState<Set<string>>(new Set());
  const setCompact = (on: boolean) => {
    localStorage.setItem(COMPACT_KEY, on ? 'on' : 'off');
    setCompactState(on);
    setShown(new Set());
  };
  const toggleShown = (id: string) =>
    setShown((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const blocks = d.draft?.blocks ?? [];
  const pageSave = useMemo(() => ({ save: d.save, saving: d.saving, dirty: d.dirty, error: d.error }), [d.save, d.saving, d.dirty, d.error]);

  const add = (index: number, type: Parameters<PageDraft['insertBlock']>[1]) => setEditingId(d.insertBlock(index, type));

  if (blocks.length === 0) {
    return (
      <div className="rounded-[22px] border-2 border-dashed border-line p-8 text-center">
        <p className="mt-0 text-muted">This page is empty. Add the first widget:</p>
        <AddWidgetButton prominent onAdd={(t) => add(0, t)} />
      </div>
    );
  }

  return (
    <PageSaveContext.Provider value={pageSave}>
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-muted">{blocks.length} widget{blocks.length === 1 ? '' : 's'}{compact ? ' · press Show or Edit on a widget to open it' : ''}</span>
        <button type="button" className="btn btn-outline min-h-9 px-3 py-1.5 text-sm" onClick={() => setCompact(!compact)}>
          {compact ? <ChevronsUpDown size={15} /> : <ChevronsDownUp size={15} />} {compact ? 'Show all previews' : 'Hide all previews'}
        </button>
      </div>
      <AddWidgetButton onAdd={(t) => add(0, t)} />
      {blocks.map((b, i) => (
        <div key={b.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1">
          <BlockFrame
            block={b}
            index={i}
            count={blocks.length}
            editing={editingId === b.id}
            onToggleEdit={() => setEditingId((id) => (id === b.id ? null : b.id))}
            onChange={d.updateBlock}
            onMove={(dir) => d.moveBlock(b.id, dir)}
            onDuplicate={() => d.duplicateBlock(b.id)}
            onRemove={() => d.removeBlock(b.id)}
            onToggleLock={() => d.toggleLock(b.id)}
            onMoveToPage={() => setMoving(b)}
            collapsed={compact && !shown.has(b.id)}
            onToggleCollapsed={compact ? () => toggleShown(b.id) : undefined}
          />
          <AddWidgetButton onAdd={(t) => add(i + 1, t)} />
        </div>
      ))}
    </div>
    {moving && d.draft && <MoveWidgetDialog block={moving} pageId={d.draft.id} dirty={d.dirty} onClose={() => setMoving(null)} onMoved={d.reload} />}
    </PageSaveContext.Provider>
  );
}
