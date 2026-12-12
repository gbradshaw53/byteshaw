import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LocateFixed, X } from 'lucide-react';
import type { CurriculumBlock, HtmlAppData, HtmlAsset } from '../../../content/types';
import { usePageSave } from '../../../admin/PageSaveContext';
import { useAdmin } from '../../../admin/AdminContext';
import { TextInput } from '../../shared/fields';
import type { WidgetEditorProps } from '../../types';
import { INDEX_FILE, assetsOfBlock, buildHtmlDocument, filesOfBlock, languageOf, listFiles, removeFileReferences, tagForFile } from './htmlDocument';
import { INSPECTOR_CLICK, INSPECTOR_TOGGLE, buildInspectorScript, type InspectorClick } from './inspectorScript';
import { locateElement, type LocatedElement } from './locateElement';
import { useCodeHistory } from './useCodeHistory';
import CodeEditorPane, { checkNewFileName, selectInEditor } from './CodeEditorPane';
import PreviewPane from './PreviewPane';
import EditorToolbar from './EditorToolbar';
import FilesBar from './FilesBar';
import { appConfirm } from '../../../components/ui/siteDialog';

const SYNC_DELAY = 300;
const AUTO_LIVE_DELAY = 1200;

const TEMPLATES: Record<string, (name: string) => string> = {
  css: (n) => `/* Styles for ${n} */\n`,
  javascript: (n) => `// ${n}\nconsole.log('${n} loaded');\n`,
  json: () => '{\n  "version": "1.0"\n}\n',
  markup: (n) => `<!-- ${n} -->\n<div></div>\n`,
};

function toBlock(base: CurriculumBlock, files: Record<string, string>): CurriculumBlock {
  const { [INDEX_FILE]: html = '', ...rest } = files;
  return { ...base, htmlAppData: { ...base.htmlAppData, html }, codeFiles: Object.keys(rest).length ? rest : undefined };
}

/** Puts `snippet` before </head> (CSS) or </body> (everything else), or at the end. */
function insertIntoHtml(html: string, snippet: string, inHead: boolean): { html: string; at: number } {
  const close = inHead ? /<\/head>/i : /<\/body>/i;
  const m = close.exec(html);
  const at = m ? m.index : html.length;
  return { html: `${html.slice(0, at)}  ${snippet}\n${html.slice(at)}`, at: at + 2 };
}

/** The HTML widget's editor: CompshawV7's "HTML App Sandbox & IDE Editor". */
export default function HtmlEditor({ block, onChange }: WidgetEditorProps) {
  const pageSave = usePageSave();
  const { uploadsReady } = useAdmin();
  const folder = block.htmlAppData?.assetFolder || `widgets/${block.id.replace(/[^A-Za-z0-9_-]/g, '')}`;
  const history = useCodeHistory();
  const [files, setFiles] = useState(() => filesOfBlock(block));
  const [active, setActive] = useState(INDEX_FILE);
  const [showPreview, setShowPreview] = useState(true);
  const [autoLive, setAutoLive] = useState(false);
  const [inspector, setInspector] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [previewFiles, setPreviewFiles] = useState(files);
  const [previewVersion, setPreviewVersion] = useState(0);
  const [pending, setPending] = useState(false);
  const [located, setLocated] = useState<LocatedElement | null>(null);
  const [syncPending, setSyncPending] = useState(false);
  const [saveRequested, setSaveRequested] = useState(false);

  const filesRef = useRef(files);
  const blockRef = useRef(block);
  blockRef.current = block;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const inspectorRef = useRef(inspector);
  inspectorRef.current = inspector;

  /** Sends any edits still waiting for the debounce to the page draft now. */
  const flush = useCallback(() => {
    if (!syncTimer.current) return;
    clearTimeout(syncTimer.current);
    syncTimer.current = null;
    setSyncPending(false);
    onChangeRef.current(toBlock(blockRef.current, filesRef.current));
  }, []);

  useEffect(() => () => {
    flush();
    if (liveTimer.current) clearTimeout(liveTimer.current);
  }, [flush]);

  const refreshPreview = useCallback(() => {
    if (liveTimer.current) clearTimeout(liveTimer.current);
    setPreviewFiles(filesRef.current);
    setPreviewVersion((v) => v + 1);
    setPending(false);
  }, []);

  /** Every change to the files goes through here. */
  const applyFiles = useCallback((next: Record<string, string>, immediate = false) => {
    filesRef.current = next;
    setFiles(next);
    setPending(true);
    if (syncTimer.current) clearTimeout(syncTimer.current);
    if (immediate) {
      syncTimer.current = null;
      setSyncPending(false);
      onChangeRef.current(toBlock(blockRef.current, next));
    } else {
      setSyncPending(true);
      syncTimer.current = setTimeout(flush, SYNC_DELAY);
    }
  }, [flush]);

  useEffect(() => {
    if (!pending || !autoLive) return;
    liveTimer.current = setTimeout(refreshPreview, AUTO_LIVE_DELAY);
    return () => {
      if (liveTimer.current) clearTimeout(liveTimer.current);
    };
  }, [files, pending, autoLive, refreshPreview]);

  const content = files[active] ?? '';
  const editFile = (text: string) => {
    history.record(active, content, text);
    applyFiles({ ...filesRef.current, [active]: text });
  };
  const restore = (text: string | null) => text !== null && applyFiles({ ...filesRef.current, [active]: text });

  const setMeta = (patch: Partial<CurriculumBlock>, data?: Partial<HtmlAppData>) => {
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = null;
    setSyncPending(false);
    const base = toBlock(blockRef.current, filesRef.current);
    onChange({ ...base, ...patch, htmlAppData: { ...base.htmlAppData, ...data } });
  };

  /** Saves the list of uploaded files (and the folder they're in) to the widget. */
  const setAssets = (list: HtmlAsset[]) => {
    setMeta({ htmlImages: list.length ? list : undefined }, { assetFolder: folder });
    setTimeout(refreshPreview, 0);
  };

  const addFile = (raw: string): string | null => {
    const err = checkNewFileName(raw, Object.keys(filesRef.current));
    if (err) return err;
    const lang = languageOf(raw);
    const make = TEMPLATES[lang];
    if (!make) return 'Add a .css, .js, .json or .html file (use Add pictures for images).';
    let html = filesRef.current[INDEX_FILE] ?? '';
    // Link new CSS/JS from index.html straight away so it takes effect.
    if (lang === 'css' || lang === 'javascript') html = insertIntoHtml(html, tagForFile(raw), lang === 'css').html;
    applyFiles({ ...filesRef.current, [INDEX_FILE]: html, [raw]: make(raw) }, true);
    setActive(raw);
    return null;
  };

  const deleteFile = async (name: string) => {
    if (!(await appConfirm(`Delete ${name}? Any <link> or <script> tag that loads it is removed from index.html too.`, { title: 'Delete file', confirmLabel: 'Delete' }))) return;
    const current = filesRef.current;
    const next = { ...current, [INDEX_FILE]: removeFileReferences(current[INDEX_FILE] ?? '', current, name) };
    delete next[name];
    applyFiles(next, true);
    if (active === name) setActive(INDEX_FILE);
  };

  const insertTag = (name: string) => {
    const { html, at } = insertIntoHtml(filesRef.current[INDEX_FILE] ?? '', tagForFile(name), languageOf(name) === 'css');
    history.record(INDEX_FILE, filesRef.current[INDEX_FILE] ?? '', html);
    applyFiles({ ...filesRef.current, [INDEX_FILE]: html }, true);
    setActive(INDEX_FILE);
    setTimeout(() => selectInEditor(scrollRef.current, html, at, at + tagForFile(name).length), 60);
  };

  const toggleInspector = () => {
    const next = !inspector;
    setInspector(next);
    iframeRef.current?.contentWindow?.postMessage({ type: INSPECTOR_TOGGLE, active: next }, '*');
  };

  // Clicks in the preview: find that element in index.html and select it.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== iframeRef.current?.contentWindow || e.data?.type !== INSPECTOR_CLICK) return;
      const html = filesRef.current[INDEX_FILE] ?? '';
      const found = locateElement(html, e.data as InspectorClick);
      setLocated(found);
      if (!found) return;
      setActive(INDEX_FILE);
      setTimeout(() => selectInEditor(scrollRef.current, html, found.start, found.end), 60);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Save: push pending edits into the draft first, then save once that render has happened.
  useEffect(() => {
    if (!saveRequested || !pageSave) return;
    setSaveRequested(false);
    pageSave.save();
  }, [saveRequested, pageSave]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setExpanded(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  // The inspector's starting state is read when the preview loads; later toggles are sent as messages.
  const assets = useMemo(() => assetsOfBlock(block), [block.htmlImages, block.htmlAppData?.assetFolder]);
  const srcDoc = useMemo(
    () => buildHtmlDocument(previewFiles, buildInspectorScript(inspectorRef.current), assets),
    [previewFiles, previewVersion, assets],
  );
  const fileList = useMemo(() => listFiles(files), [files]);
  const data = block.htmlAppData ?? {};
  const paneHeight = expanded ? 'calc(100vh - 19rem)' : '32rem';
  const save = pageSave && { ...pageSave, dirty: pageSave.dirty || syncPending };

  const panel = (
    <div className="@container grid min-w-0 gap-4" onBlur={flush}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wider text-teal uppercase">HTML activity editor</span>
        <EditorToolbar
          showPreview={showPreview}
          onTogglePreview={() => setShowPreview((v) => !v)}
          pending={pending}
          onUpdatePreview={refreshPreview}
          autoLive={autoLive}
          onToggleAutoLive={() => setAutoLive((v) => !v)}
          inspector={inspector}
          onToggleInspector={toggleInspector}
          expanded={expanded}
          onToggleExpanded={() => setExpanded((v) => !v)}
          pageSave={save}
          onSave={() => {
            flush();
            setSaveRequested(true);
          }}
        />
      </div>
      {pageSave?.error && <p className="m-0 rounded-lg bg-coral-soft px-3 py-2 text-sm text-coral" role="alert">{pageSave.error}</p>}

      <div className="grid gap-3 @2xl:grid-cols-[1fr_10rem]">
        <TextInput label="Title (optional)" value={block.title} onChange={(title) => setMeta({ title })} placeholder="e.g. Binary flashcards" />
        <TextInput label="Height (pixels)" value={String(data.height ?? 420)} onChange={(v) => setMeta({}, { height: Number(v.replace(/\D/g, '')) || 420 })} />
      </div>
      <label className="flex items-start gap-2 text-sm font-semibold">
        <input type="checkbox" className="mt-1 accent-teal" checked={!!data.defaultFullWindow} onChange={(e) => setMeta({}, { defaultFullWindow: e.target.checked })} />
        <span>
          Open full window by default
          <span className="block text-xs font-normal text-muted">For an app made to fill the whole screen: readers get the full-window view straight away instead of pressing Full window.</span>
        </span>
      </label>

      {located && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-navy px-3 py-2 text-xs text-white">
          <span className="flex flex-wrap items-center gap-2">
            <LocateFixed size={14} className="text-amber" /> Found in index.html:
            <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-teal">
              &lt;{located.tag}{located.id ? `#${located.id}` : ''}{located.className.trim() ? `.${located.className.trim().split(/\s+/)[0]}` : ''}&gt;
            </code>
            line <strong className="text-amber">{located.line}</strong>
          </span>
          <span className="flex gap-1">
            <button type="button" className="rounded-md bg-teal px-2 py-1 font-bold" onClick={() => { setActive(INDEX_FILE); setTimeout(() => selectInEditor(scrollRef.current, filesRef.current[INDEX_FILE] ?? '', located.start, located.end), 60); }}>
              Select code
            </button>
            <button type="button" className="rounded-md px-2 py-1 hover:bg-white/10" aria-label="Close" onClick={() => setLocated(null)}><X size={14} /></button>
          </span>
        </div>
      )}

      <div className={`grid min-w-0 gap-4 ${showPreview ? '@4xl:grid-cols-2' : ''}`}>
        <CodeEditorPane
          files={fileList}
          active={active}
          onSelect={setActive}
          content={content}
          onChange={editFile}
          onAddFile={addFile}
          onDeleteFile={deleteFile}
          onInsertTag={insertTag}
          canUndo={history.canUndo(active, content)}
          canRedo={history.canRedo(active, content)}
          onUndo={() => restore(history.undo(active, content))}
          onRedo={() => restore(history.redo(active, content))}
          scrollRef={scrollRef}
          height={paneHeight}
        />
        {showPreview && (
          <PreviewPane
            title={block.title}
            srcDoc={srcDoc}
            version={previewVersion}
            iframeRef={iframeRef}
            inspector={inspector}
            onToggleInspector={toggleInspector}
            onRefresh={refreshPreview}
            height={`calc(${paneHeight} + 2.25rem)`}
          />
        )}
      </div>

      <FilesBar
        files={files}
        title={block.title}
        assets={block.htmlImages ?? []}
        uploadsReady={uploadsReady}
        folder={folder}
        onAssetsChange={setAssets}
        onInsertTag={insertTag}
        onReplaceAll={(next, uploaded) => {
          applyFiles(next, true);
          if (uploaded) setAssets(uploaded);
          setActive(INDEX_FILE);
          setTimeout(refreshPreview, 0);
        }}
        onAddFiles={(added) => applyFiles({ ...filesRef.current, ...added }, true)}
        onRemoveFiles={(names) => {
          const next = { ...filesRef.current };
          names.forEach((n) => delete next[n]);
          applyFiles(next, true);
          if (names.includes(active)) setActive(INDEX_FILE);
        }}
      />
    </div>
  );

  if (!expanded) return panel;
  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-auto bg-page p-4 sm:p-6" role="dialog" aria-modal="true" aria-label="HTML activity editor (full window)">
      {panel}
    </div>,
    document.body,
  );
}
