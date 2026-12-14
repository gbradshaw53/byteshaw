import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, Maximize2, RotateCw, X } from 'lucide-react';
import type { WidgetViewProps } from '../types';
import { appAddress, useAppsConfig, useTeacherPass } from './serverAppApi';

/** The app's pages run on the app runner's own address, so it may keep its own storage there (allow-same-origin is safe). */
const SANDBOX = 'allow-scripts allow-forms allow-same-origin allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads';
const ALLOW = 'fullscreen; clipboard-write';

/** What readers see: the uploaded app in a frame, like the HTML widget (restart, full window, new tab). */
export default function ServerAppView({ block, adminMode, opened }: WidgetViewProps) {
  const data = block.serverAppData ?? {};
  const config = useAppsConfig();
  const teacherPass = useTeacherPass(block.id);
  const [restarts, setRestarts] = useState(0);
  const [full, setFull] = useState(() => !!data.defaultFullWindow && !adminMode);
  const height = Math.max(200, Math.min(2000, data.height || 600));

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

  if (!data.version) {
    return (
      <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">
        No server app yet. In admin mode, press Edit to upload one or start from an example.
      </p>
    );
  }
  if (!config || teacherPass === null) return <div className="rounded-2xl border border-line bg-surface p-6 text-center text-sm text-muted">Loading…</div>;
  if (!config.url) {
    return (
      <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">
        This activity needs ByteShaw’s app server, which isn’t switched on here yet.
      </p>
    );
  }

  const title = block.title || 'Live activity';
  const src = appAddress(config.url, block.id, data.startPath, teacherPass);
  const frame = (fill: boolean) => (
    <iframe
      // A new upload (version) or Restart reloads the frame.
      key={`${data.version}-${restarts}-${fill}`}
      title={title}
      src={src}
      sandbox={SANDBOX}
      allow={ALLOW}
      allowFullScreen
      loading={fill ? undefined : 'lazy'}
      className={`block w-full border-0 bg-white ${fill ? 'h-full' : 'rounded-b-2xl'}`}
      style={fill ? undefined : { height, minHeight: opened ? 'calc(100dvh - 12rem)' : undefined }}
    />
  );
  const iconBtn = 'grid size-8 place-items-center rounded-lg hover:bg-surface2';
  const tools = (
    <>
      <button type="button" className={iconBtn} onClick={() => setRestarts((n) => n + 1)} aria-label="Reload" title="Reload">
        <RotateCw size={15} />
      </button>
      <a className={iconBtn} href={src} target="_blank" rel="noopener" aria-label="Open in a new tab" title="Open in a new tab">
        <ExternalLink size={15} />
      </a>
    </>
  );

  return (
    <div>
      {block.title && <h3 className="mt-0 mb-3 text-xl">{block.title}</h3>}
      <div className="overflow-hidden rounded-2xl border border-line">
        <div className="flex items-center justify-end gap-1 border-b border-line bg-surface px-2 py-1">
          {tools}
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
              <div className="flex items-center gap-2 border-b border-line bg-surface px-3 py-2">
                <strong className="mr-auto truncate text-sm">{title}</strong>
                {tools}
                <button type="button" onClick={() => setFull(false)} className="flex items-center gap-1 rounded-lg bg-coral px-3 py-1.5 text-xs font-bold text-white" title="Close (Esc)">
                  <X size={14} /> Close
                </button>
              </div>
              <div className="min-h-0 flex-1 bg-white">{frame(true)}</div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
