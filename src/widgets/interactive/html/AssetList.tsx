import { useState } from 'react';
import { Check, ClipboardCopy, CloudUpload, CornerDownLeft, FileAudio, FileIcon, FileVideo, Image as ImageIcon, Trash2 } from 'lucide-react';
import type { HtmlAsset } from '../../../content/types';
import { formatBytes, isImageName, tagForFile } from './htmlDocument';

interface Props {
  assets: HtmlAsset[];
  onInsertTag: (name: string) => void;
  onDelete: (asset: HtmlAsset) => void;
  /** Opens the file picker (missing when file storage isn't set up). */
  onUpload?: () => void;
  busy: boolean;
}

function Preview({ a }: { a: HtmlAsset }) {
  if (isImageName(a.filename)) {
    return <img src={a.url} alt="" loading="lazy" className="h-24 w-full rounded-md border border-line bg-white object-contain" />;
  }
  const Icon = /\.(mp3|wav|ogg|m4a)$/i.test(a.filename) ? FileAudio : /\.(mp4|webm)$/i.test(a.filename) ? FileVideo : FileIcon;
  return (
    <span className="grid h-24 w-full place-items-center rounded-md border border-line bg-surface">
      <Icon size={28} className="text-muted" />
    </span>
  );
}

const iconBtn = 'grid size-8 min-h-0 place-items-center rounded-md hover:bg-surface2 cursor-pointer disabled:opacity-50';

/**
 * The widget's pictures and other uploaded files (V7's "Widget Media & Image Assets"):
 * always shown, as a grid of previews; insert or copy a tag, or delete.
 */
export default function AssetList({ assets, onInsertTag, onDelete, onUpload, busy }: Props) {
  const [copied, setCopied] = useState('');
  const total = assets.reduce((n, a) => n + (a.size ?? 0), 0);

  const copy = async (name: string) => {
    await navigator.clipboard?.writeText(tagForFile(name)).catch(() => {});
    setCopied(name);
    setTimeout(() => setCopied(''), 1500);
  };

  return (
    <section className="grid gap-2 border-t border-line pt-3" aria-label="Pictures and files">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="m-0 flex items-center gap-1.5 text-xs font-bold">
            <ImageIcon size={15} className="text-teal" /> Pictures &amp; files
            <span className="rounded-full bg-gcse-soft px-2 py-0.5 text-[10px] font-extrabold text-gcse-ink">
              {assets.length} uploaded{assets.length ? ` · ${formatBytes(total)}` : ''}
            </span>
          </h4>
          <p className="m-0 mt-0.5 text-[11px] text-muted">
            Use them by name in your code, e.g. <code className="font-mono">&lt;img src="logo.png"&gt;</code>, <code className="font-mono">&lt;audio src="sound.mp3"&gt;</code> or <code className="font-mono">url('bg.jpg')</code>.
          </p>
        </div>
        {onUpload && (
          <button type="button" disabled={busy} onClick={onUpload} className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-xs font-bold text-white hover:opacity-90 cursor-pointer disabled:opacity-50">
            <CloudUpload size={14} /> Upload pictures &amp; files
          </button>
        )}
      </div>
      {assets.length === 0 ? (
        <button
          type="button"
          disabled={busy || !onUpload}
          onClick={onUpload}
          className="grid place-items-center gap-1 rounded-lg border-2 border-dashed border-line px-3 py-6 text-xs text-muted hover:bg-surface cursor-pointer disabled:cursor-default"
        >
          <CloudUpload size={22} />
          {onUpload ? 'No pictures or files yet. Click to upload pictures, sounds, videos, fonts or scripts.' : 'File uploads aren’t set up on this server.'}
        </button>
      ) : (
        <ul className="m-0 grid max-h-[28rem] list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2 overflow-auto p-0">
          {assets.map((a) => (
            <li key={a.filename} className="grid gap-1.5 rounded-lg border border-line bg-card p-2">
              <a href={a.url} target="_blank" rel="noreferrer" title={`Open ${a.filename}`}>
                <Preview a={a} />
              </a>
              <span className="truncate font-mono text-[11px]" title={a.filename}>{a.filename}</span>
              <div className="flex items-center gap-0.5">
                <span className="flex-1 text-[10px] text-muted">{a.size ? formatBytes(a.size) : ''}</span>
                <button type="button" className={iconBtn} onClick={() => onInsertTag(a.filename)} aria-label={`Insert ${a.filename} into index.html`} title="Insert into index.html">
                  <CornerDownLeft size={14} />
                </button>
                <button type="button" className={iconBtn} onClick={() => copy(a.filename)} aria-label={`Copy tag for ${a.filename}`} title="Copy tag">
                  {copied === a.filename ? <Check size={14} className="text-teal" /> : <ClipboardCopy size={14} />}
                </button>
                <button type="button" disabled={busy} className={`${iconBtn} text-coral hover:bg-coral-soft`} onClick={() => onDelete(a)} aria-label={`Delete ${a.filename}`} title="Delete">
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
