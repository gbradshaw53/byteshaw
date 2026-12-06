import { useState } from 'react';
import { Check, ClipboardCopy, CornerDownLeft, FileAudio, FileIcon, FileVideo, Trash2 } from 'lucide-react';
import type { HtmlAsset } from '../../../content/types';
import { formatBytes, isImageName, tagForFile } from './htmlDocument';

interface Props {
  assets: HtmlAsset[];
  onInsertTag: (name: string) => void;
  onDelete: (asset: HtmlAsset) => void;
  busy: boolean;
}

function Thumb({ a }: { a: HtmlAsset }) {
  if (isImageName(a.filename)) return <img src={a.url} alt="" loading="lazy" className="size-10 rounded-md border border-line bg-white object-contain" />;
  const Icon = /\.(mp3|wav|ogg|m4a)$/i.test(a.filename) ? FileAudio : /\.(mp4|webm)$/i.test(a.filename) ? FileVideo : FileIcon;
  return <span className="grid size-10 place-items-center rounded-md border border-line bg-surface"><Icon size={18} className="text-muted" /></span>;
}

/** The widget's uploaded files (V7's assets panel): insert or copy a tag, or delete. */
export default function AssetList({ assets, onInsertTag, onDelete, busy }: Props) {
  const [copied, setCopied] = useState('');
  const total = assets.reduce((n, a) => n + (a.size ?? 0), 0);

  const copy = async (name: string) => {
    await navigator.clipboard?.writeText(tagForFile(name)).catch(() => {});
    setCopied(name);
    setTimeout(() => setCopied(''), 1500);
  };

  if (!assets.length) return null;
  return (
    <details className="group rounded-lg border border-line" open={assets.length <= 12}>
      <summary className="cursor-pointer px-3 py-2 text-xs font-bold">
        Uploaded files ({assets.length}, {formatBytes(total)}) <span className="font-normal text-muted">· use them by name, e.g. src="{assets[0].filename}"</span>
      </summary>
      <ul className="m-0 grid max-h-80 list-none gap-1 overflow-auto border-t border-line p-2">
        {assets.map((a) => (
          <li key={a.filename} className="flex items-center gap-2 rounded-md px-1 py-1 hover:bg-surface">
            <Thumb a={a} />
            <a href={a.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate font-mono text-xs">{a.filename}</a>
            <span className="shrink-0 text-[11px] text-muted">{a.size ? formatBytes(a.size) : ''}</span>
            <button type="button" className="grid size-8 min-h-0 place-items-center rounded-md hover:bg-surface2" onClick={() => onInsertTag(a.filename)} aria-label={`Insert ${a.filename} into index.html`} title="Insert into index.html">
              <CornerDownLeft size={14} />
            </button>
            <button type="button" className="grid size-8 min-h-0 place-items-center rounded-md hover:bg-surface2" onClick={() => copy(a.filename)} aria-label={`Copy tag for ${a.filename}`} title="Copy tag">
              {copied === a.filename ? <Check size={14} className="text-teal" /> : <ClipboardCopy size={14} />}
            </button>
            <button type="button" disabled={busy} className="grid size-8 min-h-0 place-items-center rounded-md text-coral hover:bg-coral-soft disabled:opacity-50" onClick={() => onDelete(a)} aria-label={`Delete ${a.filename}`} title="Delete">
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
