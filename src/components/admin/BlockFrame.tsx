import { ArrowDown, ArrowUp, Copy, FolderInput, Lock, LockOpen, Pencil, Trash2 } from 'lucide-react';
import type { CurriculumBlock } from '../../content/types';
import { getWidget } from '../../widgets/registry';
import { IconButton } from '../../widgets/shared/fields';
import AudienceSelect from './AudienceSelect';
import { appConfirm } from '../ui/siteDialog';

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
}

/** One widget in admin mode: its toolbar, its settings panel, and a live preview. */
export default function BlockFrame(p: Props) {
  const def = getWidget(p.block.type);
  const Icon = def?.icon;
  const Editor = def?.Editor;
  const View = def?.View;

  const remove = async () => {
    if (await appConfirm(`Delete this ${def?.label ?? 'widget'}? (You can still press Discard before saving.)`, { title: 'Delete widget', confirmLabel: 'Delete' })) p.onRemove();
  };

  return (
    <div className={`rounded-[22px] border-2 ${p.editing ? 'border-teal' : 'border-dashed border-line'} bg-card`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
        <span className="flex items-center gap-2 text-sm font-bold">
          {Icon && <Icon size={16} className="text-teal" />}
          {def?.label ?? p.block.type}
          {p.block.locked && <span className="chip bg-amber-soft px-2 py-0.5 text-[11px]">Locked</span>}
          {p.block.audience && <span className="chip bg-amber-soft px-2 py-0.5 text-[11px]">School only</span>}
        </span>
        <div className="flex flex-wrap items-center gap-1">
          <AudienceSelect compact value={p.block.audience} onChange={(audience) => p.onChange({ ...p.block, audience })} className="mr-1 rounded-lg border border-line bg-surface px-2 py-1 text-xs" />
          {Editor && (
            <IconButton label={p.editing ? 'Close settings' : 'Edit'} active={p.editing} onClick={p.onToggleEdit}>
              <Pencil size={15} />
            </IconButton>
          )}
          <IconButton label="Move up" disabled={p.index === 0} onClick={() => p.onMove(-1)}><ArrowUp size={15} /></IconButton>
          <IconButton label="Move down" disabled={p.index === p.count - 1} onClick={() => p.onMove(1)}><ArrowDown size={15} /></IconButton>
          {p.onMoveToPage && <IconButton label="Move to another page or section" onClick={p.onMoveToPage}><FolderInput size={15} /></IconButton>}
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

      {!(p.editing && def?.editorReplacesView) && <div className="p-4">
        {View ? (
          <View block={p.block} adminMode onChange={p.onChange} />
        ) : (
          <p className="text-coral">This widget type (“{p.block.type}”) isn’t available in ByteShaw yet.</p>
        )}
      </div>}
    </div>
  );
}
