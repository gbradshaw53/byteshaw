import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Monitor, RotateCw, Smartphone, Tablet, X } from 'lucide-react';
import type { WidgetViewProps } from '../../types';
import { assetsOfBlock, buildHtmlDocument, filesOfBlock } from './htmlDocument';
import { HTML_ALLOW, HTML_SANDBOX } from './PreviewPane';

const WIDTHS = [
  { label: 'Desktop', value: '100%', icon: Monitor },
  { label: 'Laptop', value: '1024px', icon: Monitor },
  { label: 'Tablet', value: '768px', icon: Tablet },
  { label: 'Mobile', value: '480px', icon: Smartphone },
];

/** What readers see: the activity in a locked-down frame, with V7's full-window view. */
export default function HtmlViewer({ block, adminMode }: WidgetViewProps) {
  const data = block.htmlAppData ?? {};
  const height = Math.max(150, Math.min(1600, data.height || 420));
  const srcDoc = useMemo(() => buildHtmlDocument(filesOfBlock(block), '', assetsOfBlock(block)), [block]);
  const [version, setVersion] = useState(0);
  // "Open full window by default" applies to readers, not while an admin is arranging the page.
  const [full, setFull] = useState(() => !!data.defaultFullWindow && !adminMode);
  const [width, setWidth] = useState('100%');

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [full]);

  if (!data.html?.trim()) {
    return <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">No HTML yet. In admin mode, press Edit to write or upload a page.</p>;
  }

  const title = block.title || 'Interactive activity';
  const frame = (fill: boolean) => (
    <iframe
      key={`${version}-${fill}`}
      title={title}
      sandbox={HTML_SANDBOX}
      allow={HTML_ALLOW}
      srcDoc={srcDoc}
      loading={fill ? undefined : 'lazy'}
      className={`block w-full border-0 bg-white ${fill ? 'h-full' : 'rounded-b-2xl'}`}
      style={fill ? undefined : { height }}
    />
  );

  const iconBtn = 'grid size-8 place-items-center rounded-lg hover:bg-surface2';

  return (
    <div>
      {block.title && <h3 className="mt-0 mb-3 text-xl">{block.title}</h3>}
      <div className="overflow-hidden rounded-2xl border border-line">
        <div className="flex items-center justify-end gap-1 border-b border-line bg-surface px-2 py-1">
          <button type="button" className={iconBtn} onClick={() => setVersion((v) => v + 1)} aria-label="Restart activity" title="Restart activity">
            <RotateCw size={15} />
          </button>
          <button type="button" className={`${iconBtn} w-auto gap-1.5 px-2 text-xs font-bold`} onClick={() => setFull(true)} title="Fill the whole window">
            <Maximize2 size={15} /> Full window
          </button>
        </div>
        {full ? <div className="grid place-items-center text-sm text-muted" style={{ height }}>Showing in the full window</div> : frame(false)}
      </div>

      {full &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/60 p-2 backdrop-blur-sm sm:p-5" role="dialog" aria-modal="true" aria-label={title}>
            <div className="absolute inset-0" onClick={() => setFull(false)} />
            <div className="relative flex h-full w-full max-w-[98vw] flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl">
              <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-3 py-2">
                <strong className="mr-auto truncate text-sm">{title}</strong>
                <div className="flex flex-wrap gap-1" role="group" aria-label="Width">
                  {WIDTHS.map((w) => (
                    <button
                      key={w.value}
                      type="button"
                      onClick={() => setWidth(w.value)}
                      aria-pressed={width === w.value}
                      className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-bold ${width === w.value ? 'border-navy bg-navy text-white' : 'border-line bg-card hover:bg-surface2'}`}
                      title={`${w.label} (${w.value})`}
                    >
                      <w.icon size={12} /> <span className="hidden sm:inline">{w.label}</span>
                    </button>
                  ))}
                </div>
                <button type="button" className={iconBtn} onClick={() => setVersion((v) => v + 1)} aria-label="Restart activity" title="Restart activity">
                  <RotateCw size={15} />
                </button>
                <button type="button" onClick={() => setFull(false)} className="flex items-center gap-1 rounded-lg bg-coral px-3 py-1.5 text-xs font-bold text-white" title="Close (Esc)">
                  <X size={14} /> Close
                </button>
              </div>
              <div className="flex min-h-0 flex-1 justify-center overflow-auto bg-surface2">
                <div className="h-full bg-white" style={{ width, maxWidth: '100%' }}>
                  {frame(true)}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
