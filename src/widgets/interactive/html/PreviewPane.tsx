import type { RefObject } from 'react';
import { Crosshair, Eye, RefreshCw } from 'lucide-react';

/** No allow-same-origin: the page's scripts run, but can't reach ByteShaw's sign-in, storage or this page. */
export const HTML_SANDBOX = 'allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads';
export const HTML_ALLOW = 'fullscreen; clipboard-write';

interface Props {
  title: string;
  srcDoc: string;
  version: number;
  iframeRef: RefObject<HTMLIFrameElement | null>;
  inspector: boolean;
  onToggleInspector: () => void;
  onRefresh: () => void;
  height: string;
}

/** Right-hand pane of the HTML editor (V7's "Interactive Live Preview & Visual Picker"). */
export default function PreviewPane(p: Props) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-bold"><Eye size={14} className="text-teal" /> Live preview</span>
        <button type="button" onClick={p.onRefresh} className="flex items-center gap-1 rounded-md border border-line bg-card px-2 py-0.5 text-[11px] font-bold hover:bg-surface2" title="Reload the preview from scratch">
          <RefreshCw size={12} /> Refresh preview
        </button>
      </div>
      <div className="flex flex-col overflow-hidden rounded-xl border border-code-line bg-code">
        <div className="flex items-center justify-between gap-2 bg-navy px-3 py-1.5">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-coral/80" />
            <span className="size-2.5 rounded-full bg-amber/80" />
            <span className="size-2.5 rounded-full bg-teal/80" />
            <span className="ml-1 truncate font-mono text-[11px] font-bold text-slate-300">{p.title || 'Live preview'}</span>
          </span>
          <button
            type="button"
            onClick={p.onToggleInspector}
            aria-pressed={p.inspector}
            className={`flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${p.inspector ? 'border-teal bg-teal text-white' : 'border-white/20 text-slate-300 hover:bg-white/10'}`}
            title="When on, clicking something in the preview finds its code (the page still works as normal)"
          >
            <Crosshair size={11} /> {p.inspector ? 'Click to find code: on' : 'Click to find code: off'}
          </button>
        </div>
        <iframe
          ref={p.iframeRef}
          key={p.version}
          title={`${p.title || 'HTML activity'} – live preview`}
          sandbox={HTML_SANDBOX}
          allow={HTML_ALLOW}
          srcDoc={p.srcDoc}
          className="w-full border-0 bg-white"
          style={{ height: p.height }}
        />
      </div>
    </div>
  );
}
