import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Shapes, Wand2, X } from 'lucide-react';
import type { CurriculumBlock } from '../../content/types';
import { TILE_ICONS } from '../../content/tileIcons';
import { extensionOf } from '../../content/uploads';
import { shortId, uploadFile } from '../../lib/uploads';
import { TileIcon, tileInfo } from '../learn/WidgetTiles';

interface Props {
  block: CurriculumBlock;
  onChange: (block: CurriculumBlock) => void;
  onClose: () => void;
}

/** Admins: choose the icon (or upload a picture) shown on a widget's tile; "Automatic" goes back to ByteShaw's choice. */
export default function TileIconDialog({ block, onChange, onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const info = tileInfo(block);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const set = (patch: Partial<CurriculumBlock>) => {
    const next = { ...block, ...patch };
    if (!next.tileIcon) delete next.tileIcon;
    if (!next.tilePicture) delete next.tilePicture;
    onChange(next);
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const saved = await uploadFile(`images/tiles/${shortId()}.${extensionOf(file.name) || 'png'}`, file);
      set({ tilePicture: saved.url, tileIcon: undefined });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const auto = !block.tileIcon && !block.tilePicture;
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-navy/55 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Widget icon" onClick={onClose}>
      <div className="flex max-h-[min(680px,calc(100vh-48px))] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border-2 border-line bg-card text-ink shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-center gap-3 border-b border-line px-4 py-3">
          <TileIcon block={block} Icon={info.Icon} colour={info.colour} />
          <span className="min-w-0 flex-1">
            <strong className="block truncate">Icon for “{block.title || info.kind}”</strong>
            <span className="text-xs text-muted">{block.tilePicture ? 'Your picture' : block.tileIcon ? 'Chosen icon' : 'Automatic (ByteShaw chooses)'}</span>
          </span>
          <button type="button" onClick={onClose} aria-label="Close" className="grid min-h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink"><X size={18} /></button>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2 border-b border-line p-3">
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="btn btn-outline min-h-10 px-3 py-1.5 text-sm">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />} Upload a picture
          </button>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => upload(e.target.files?.[0]).finally(() => { e.target.value = ''; })} />
          <button type="button" disabled={auto} onClick={() => set({ tileIcon: undefined, tilePicture: undefined })} className="btn btn-outline min-h-10 px-3 py-1.5 text-sm">
            <Wand2 size={15} /> Automatic
          </button>
          <span className="flex items-center gap-1.5 text-xs text-muted"><Shapes size={14} aria-hidden="true" /> or choose an icon:</span>
        </div>
        {error && <p className="mx-4 mb-0 font-semibold text-coral" role="alert">{error}</p>}
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2 p-0">
            {Object.entries(TILE_ICONS).map(([key, { icon: Icon, label }]) => {
              const on = block.tileIcon === key && !block.tilePicture;
              return (
                <li key={key}>
                  <button type="button" onClick={() => set({ tileIcon: key, tilePicture: undefined })} aria-pressed={on} title={label}
                    className={`flex min-h-0 w-full flex-col items-center gap-1 rounded-xl border-2 px-1 py-2 text-[11.5px] font-semibold ${on ? 'border-teal bg-teal/10' : 'border-line hover:border-teal'}`}>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${info.colour}`}><Icon size={20} /></span>
                    <span className="truncate">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line px-4 py-2.5">
          <span className="text-xs text-muted">Changes go live when you press Save on the page.</span>
          <button type="button" onClick={onClose} className="btn btn-teal min-h-10 px-4 py-1.5 text-sm">Done</button>
        </div>
      </div>
    </div>
  );
}
