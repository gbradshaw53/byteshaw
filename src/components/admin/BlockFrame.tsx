import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, ChevronDown, ChevronUp, Copy, FolderInput, Lock, LockOpen, Pencil, Shapes, Trash2 } from 'lucide-react';
import type { CurriculumBlock } from '../../content/types';
import { getWidget } from '../../widgets/registry';
import { IconButton } from '../../widgets/shared/fields';
import AudienceSelect, { audienceLabel } from './AudienceSelect';
import { appConfirm } from '../ui/siteDialog';
import { TileIcon, tileInfo } from '../learn/WidgetTiles';
import TileIconDialog from './TileIconDialog';

interface Props {
  block: CurriculumBlock;
  index: number;
  count: number;
  editing: boolean;
  onToggleEdit: () => void;
  onChange: (block: CurriculumBlock) => void;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  onToggleLock: () => void;
  /** Move to another page (any stage or section). */
  onMoveToPage?: () => void;
  /** Compact: only a one-line summary until the preview is shown (or the widget is being edited). */
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
}

/** One widget in admin mode: its toolbar, its settings panel, and a live preview. */
export default function BlockFrame(p: Props) {
  const def = getWidget(p.block.type);
  const Icon = def?.icon;
  const Editor = def?.Editor;
  const View = def?.View;

  const [choosingIcon, setChoosingIcon] = useState(false);
  const collapsed = !!p.collapsed && !p.editing;
  const tile = tileInfo(p.block);

  const remove = async () => {
    if (await appConfirm(`Delete this ${def?.label ?? 'widget'}? (You can still press Discard before saving.)`, { title: 'Delete widget', confirmLabel: 'Delete' })) p.onRemove();
  };

  return (
    <div className={`rounded-[22px] border-2 ${p.editing ? 'border-teal' : 'border-dashed border-line'} bg-card`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
        <span className="flex items-center gap-2 text-sm font-bold">
          {Icon && <Icon size={16} className="text-teal" />}
          {def?.label ?? p.block.type}
          {!collapsed && p.block.title && <span className="max-w-[40ch] truncate font-semibold text-muted">· {p.block.title}</span>}
          {p.block.locked && <span className="chip bg-amber-soft px-2 py-0.5 text-[11px]">Locked</span>}
          {p.block.audience && <span className="chip bg-amber-soft px-2 py-0.5 text-[11px]">{audienceLabel(p.block.audience) === 'teachers only' ? 'Teachers only' : 'School only'}</span>}
        </span>
        <div className="flex flex-wrap items-center gap-1">
          {p.onToggleCollapsed && !p.editing && !collapsed && (
            <button type="button" onClick={p.onToggleCollapsed} aria-expanded="true" className="mr-1 inline-flex min-h-9 items-center gap-1 rounded-lg border border-line bg-surface px-2.5 text-sm font-bold text-teal hover:border-teal">
              Hide <ChevronUp size={15} aria-hidden="true" />
            </button>
          )}
          <AudienceSelect compact value={p.block.audience} onChange={(audience) => p.onChange({ ...p.block, audience })} className="mr-1 rounded-lg border border-line bg-surface px-2 py-1 text-xs" />
          {Editor &&
            (p.editing ? (
              // While editing, say plainly how to close the editor.
              <button type="button" onClick={p.onToggleEdit} title="Close the editor (your changes stay; Save keeps them)" className="mr-1 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-teal bg-teal px-3 text-sm font-bold text-white hover:brightness-110">
                <Check size={15} aria-hidden="true" /> Done
              </button>
            ) : (
              <IconButton label="Edit" onClick={p.onToggleEdit}>
                <Pencil size={15} />
              </IconButton>
            ))}
          <IconButton label="Move up" disabled={p.index === 0} onClick={() => p.onMove(-1)}><ArrowUp size={15} /></IconButton>
          <IconButton label="Move down" disabled={p.index === p.count - 1} onClick={() => p.onMove(1)}><ArrowDown size={15} /></IconButton>
          {p.onMoveToPage && <IconButton label="Move to another page or section" onClick={p.onMoveToPage}><FolderInput size={15} /></IconButton>}
          <IconButton label="Icon or picture on the widget’s tile" active={!!(p.block.tileIcon || p.block.tilePicture)} onClick={() => setChoosingIcon(true)}><Shapes size={15} /></IconButton>
          <IconButton label="Duplicate" onClick={p.onDuplicate}><Copy size={15} /></IconButton>
          <IconButton label={p.block.locked ? 'Unlock (allow deleting)' : 'Lock (stop it being deleted)'} active={p.block.locked} onClick={p.onToggleLock}>
            {p.block.locked ? <Lock size={15} /> : <LockOpen size={15} />}
          </IconButton>
          <IconButton label={p.block.locked ? 'Unlock it before deleting' : 'Delete'} disabled={p.block.locked} onClick={remove}>
            <Trash2 size={15} />
          </IconButton>
        </div>
      </div>

      {p.editing && Editor && (
        <div className={`grid min-w-0 gap-3 bg-surface p-4 ${def?.editorReplacesView ? 'rounded-b-[20px]' : 'border-b border-line'}`}>
          <Editor block={p.block} onChange={p.onChange} />
        </div>
      )}

      {collapsed && (
        <button type="button" onClick={p.onToggleCollapsed} className="flex w-full items-center gap-3 rounded-b-[20px] px-4 py-3 text-left hover:bg-surface">
          <TileIcon block={p.block} Icon={tile.Icon} colour={tile.colour} />
          <span className="min-w-0 flex-1">
            <strong className="block truncate">{p.block.title || tile.kind}</strong>
            {tile.description && <span className="block truncate text-sm text-muted">{tile.description}</span>}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-teal">Show <ChevronDown size={15} aria-hidden="true" /></span>
        </button>
      )}

      {!collapsed && !(p.editing && def?.editorReplacesView) && <div className="p-4">
        {View ? (
          <View block={p.block} adminMode onChange={p.onChange} />
        ) : (
          <p className="text-coral">This widget type (“{p.block.type}”) isn’t available in ByteShaw yet.</p>
        )}
        {p.onToggleCollapsed && !p.editing && (
          <div className="mt-3 flex justify-center">
            <button type="button" onClick={p.onToggleCollapsed} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-line bg-surface px-3 text-sm font-bold text-teal hover:border-teal">
              <ChevronUp size={15} aria-hidden="true" /> Hide preview
            </button>
          </div>
        )}
      </div>}
      {choosingIcon && <TileIconDialog block={p.block} onChange={p.onChange} onClose={() => setChoosingIcon(false)} />}
    </div>
  );
}
