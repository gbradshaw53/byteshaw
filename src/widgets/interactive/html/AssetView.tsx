import { useState } from 'react';
import { Check, ClipboardCopy, CornerDownLeft } from 'lucide-react';
import { formatBytes, tagForFile } from './htmlDocument';

interface Props {
  name: string;
  dataUrl: string;
  onInsertTag: () => void;
  height: string;
}

/** A picture file's tab in the HTML editor: preview plus "insert / copy tag" (V7's assets panel). */
export default function AssetView({ name, dataUrl, onInsertTag, height }: Props) {
  const [copied, setCopied] = useState(false);
  const tag = tagForFile(name);
  const bytes = Math.round(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);

  const copy = async () => {
    await navigator.clipboard?.writeText(tag).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid content-start gap-3 overflow-auto p-4 text-slate-200" style={{ height }}>
      <div className="grid place-items-center rounded-lg bg-[repeating-conic-gradient(#1d3358_0_25%,#162a4a_0_50%)] bg-[length:20px_20px] p-4">
        <img src={dataUrl} alt={name} className="max-h-72 max-w-full object-contain" />
      </div>
      <p className="m-0 font-mono text-xs text-slate-400">{name} · {formatBytes(bytes)}</p>
      <code className="block rounded-md bg-black/30 px-2 py-1.5 font-mono text-xs break-all text-teal">{tag}</code>
      <p className="m-0 text-xs text-slate-400">
        Use the file name in <code>src</code>, <code>href</code> or CSS <code>url()</code>; the frame swaps in the picture.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onInsertTag} className="flex items-center gap-1.5 rounded-md bg-teal px-3 py-1.5 text-xs font-bold text-white">
          <CornerDownLeft size={13} /> Insert into index.html
        </button>
        <button type="button" onClick={copy} className="flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1.5 text-xs font-bold">
          {copied ? <Check size={13} /> : <ClipboardCopy size={13} />} {copied ? 'Copied' : 'Copy tag'}
        </button>
      </div>
    </div>
  );
}
