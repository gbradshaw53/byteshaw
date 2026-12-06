import { useCallback, useId, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-json';
import { ArrowDown, ArrowUp, Code2, FileCode2, Hash, ImageIcon, Plus, Redo2, Undo2, X } from 'lucide-react';
import { isValidCodeFileName } from '../../../content/types';
import { INDEX_FILE, type FileEntry, type FileLanguage } from './htmlDocument';
import AssetView from './AssetView';

const MAX_HIGHLIGHT = 60_000;
const LINE_HEIGHT = 20; // 12.5px × 1.6
const FONT = { fontFamily: 'var(--font-mono)', fontSize: 12.5, lineHeight: `${LINE_HEIGHT}px` };

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const GRAMMAR: Partial<Record<FileLanguage, string>> = { markup: 'markup', css: 'css', javascript: 'javascript', json: 'json' };

interface Props {
  files: FileEntry[];
  active: string;
  onSelect: (name: string) => void;
  content: string;
  onChange: (text: string) => void;
  onAddFile: (name: string) => string | null;
  onDeleteFile: (name: string) => void;
  onInsertTag: (name: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  scrollRef: RefObject<HTMLDivElement | null>;
  height: string;
}

/** Selects [start, end) in the editor's textarea and scrolls that line into the middle. */
export function selectInEditor(scroller: HTMLDivElement | null, text: string, start: number, end: number) {
  if (!scroller) return;
  const line = text.slice(0, start).split('\n').length;
  scroller.scrollTo({ top: Math.max(0, (line - 1) * LINE_HEIGHT - scroller.clientHeight / 2 + 40), behavior: 'smooth' });
  const textarea = scroller.querySelector('textarea');
  if (textarea) {
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(start, end);
  }
}

const toolBtn = 'rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35';

/** The left-hand pane of the HTML editor (CompshawV7's "Full IDE Code Editor"). */
export default function CodeEditorPane(p: Props) {
  const entry = p.files.find((f) => f.name === p.active) ?? p.files[0];
  const language = entry.language;
  const [jump, setJump] = useState('');
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [addError, setAddError] = useState('');
  const textareaId = useId();

  const cache = useRef<{ code: string; lang: string; html: string } | null>(null);
  const highlight = useCallback(
    (code: string) => {
      const hit = cache.current;
      if (hit && hit.code === code && hit.lang === language) return hit.html;
      const grammar = GRAMMAR[language];
      const html = grammar && code.length <= MAX_HIGHLIGHT ? Prism.highlight(code, Prism.languages[grammar], grammar) : escape(code);
      cache.current = { code, lang: language, html };
      return html;
    },
    [language],
  );

  const lineCount = Math.max(1, p.content.split('\n').length);
  const gutter = useMemo(() => Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>), [lineCount]);

  const scroll = (top: 'top' | 'bottom') => {
    const el = p.scrollRef.current;
    el?.scrollTo({ top: top === 'top' ? 0 : el.scrollHeight, behavior: 'smooth' });
  };

  const jumpToLine = (e: React.FormEvent) => {
    e.preventDefault();
    const line = parseInt(jump, 10);
    const lines = p.content.split('\n');
    if (!(line > 0) || line > lines.length) return;
    const start = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
    selectInEditor(p.scrollRef.current, p.content, start, start + lines[line - 1].length);
  };

  const add = () => {
    const err = p.onAddFile(newName.trim());
    if (err) return setAddError(err);
    setAdding(false);
    setNewName('');
    setAddError('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'z') {
      e.preventDefault();
      if (e.shiftKey) p.onRedo();
      else p.onUndo();
    } else if (k === 'y') {
      e.preventDefault();
      p.onRedo();
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-bold"><Code2 size={14} className="text-teal" /> Code editor</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex rounded-md bg-code p-0.5">
            <button type="button" className={toolBtn} disabled={!p.canUndo} onClick={p.onUndo} title="Undo (Ctrl+Z)" aria-label="Undo"><Undo2 size={14} /></button>
            <button type="button" className={toolBtn} disabled={!p.canRedo} onClick={p.onRedo} title="Redo (Ctrl+Y)" aria-label="Redo"><Redo2 size={14} /></button>
          </div>
          <div className="flex rounded-md bg-code p-0.5">
            <button type="button" className={toolBtn} onClick={() => scroll('top')} title="Scroll to the top" aria-label="Scroll to the top"><ArrowUp size={14} /></button>
            <button type="button" className={toolBtn} onClick={() => scroll('bottom')} title="Scroll to the bottom" aria-label="Scroll to the bottom"><ArrowDown size={14} /></button>
          </div>
          <form onSubmit={jumpToLine} className="relative flex items-center">
            <Hash size={11} className="pointer-events-none absolute left-1.5 text-slate-400" />
            <input
              type="number"
              min={1}
              value={jump}
              onChange={(e) => setJump(e.target.value)}
              placeholder="Line"
              aria-label="Go to line (press Enter)"
              title="Type a line number and press Enter"
              className="w-[4.5rem] rounded-md border border-code-line bg-code py-0.5 pr-1 pl-5 font-mono text-[11px] text-white"
            />
          </form>
        </div>
      </div>

      <div className="code-panel flex min-w-0 flex-col overflow-hidden rounded-xl border border-code-line bg-code" onKeyDown={onKeyDown}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-code-line bg-navy px-2 py-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-1" role="tablist" aria-label="Files">
            {p.files.map((f) => {
              const on = f.name === entry.name;
              return (
                <div
                  key={f.name}
                  className={`flex items-center rounded-md font-mono text-[11px] font-bold ${on ? 'bg-teal text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'} ${f.missing ? 'italic opacity-70' : ''}`}
                >
                  <button type="button" role="tab" aria-selected={on} onClick={() => p.onSelect(f.name)} className="flex items-center gap-1 py-1 pr-1 pl-2" title={f.missing ? `${f.name} is linked from index.html but empty: type to create it` : f.name}>
                    {f.language === 'image' ? <ImageIcon size={12} /> : <FileCode2 size={12} />}
                    {f.name}
                  </button>
                  {f.name !== INDEX_FILE && !f.missing && (
                    <button type="button" onClick={() => p.onDeleteFile(f.name)} className="mr-1 rounded p-0.5 text-slate-300 hover:bg-coral hover:text-white" aria-label={`Delete ${f.name}`} title={`Delete ${f.name}`}>
                      <X size={11} />
                    </button>
                  )}
                </div>
              );
            })}
            <button type="button" onClick={() => setAdding((a) => !a)} className="flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 font-mono text-[11px] font-bold text-slate-300 hover:bg-white/10" title="Add a CSS, JavaScript, JSON or HTML file">
              <Plus size={12} className="text-teal" /> Add file
            </button>
          </div>
          <span className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-bold uppercase text-slate-200">{language}</span>
            {language !== 'image' && `${lineCount} lines`}
          </span>
        </div>

        {adding && (
          <div className="grid gap-1 border-b border-code-line bg-navy/60 p-2">
            <div className="flex gap-2">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') add();
                  if (e.key === 'Escape') setAdding(false);
                }}
                placeholder="e.g. style.css or script.js"
                aria-label="New file name"
                className="min-w-0 flex-1 rounded-md border border-code-line bg-code px-2 py-1 font-mono text-xs text-white"
              />
              <button type="button" onClick={add} className="rounded-md bg-teal px-3 text-xs font-bold text-white">Create</button>
              <button type="button" onClick={() => setAdding(false)} className="rounded-md bg-white/10 px-3 text-xs font-bold text-slate-200">Cancel</button>
            </div>
            {addError && <span className="text-xs text-coral">{addError}</span>}
          </div>
        )}

        {language === 'image' ? (
          <AssetView name={entry.name} dataUrl={p.content} onInsertTag={() => p.onInsertTag(entry.name)} height={p.height} />
        ) : (
          <div
            ref={p.scrollRef}
            className="relative flex cursor-text overflow-y-auto"
            style={{ height: p.height }}
            onClick={(e) => {
              if (e.target === e.currentTarget) e.currentTarget.querySelector('textarea')?.focus();
            }}
          >
            <div className="shrink-0 select-none border-r border-code-line px-2 pt-3 text-right text-slate-500" style={FONT} aria-hidden="true">
              {gutter}
            </div>
            <label htmlFor={textareaId} className="sr-only">Code of {entry.name}</label>
            <div className="min-w-0 flex-1 p-3" style={{ overflowX: 'auto', overflowY: 'hidden', alignSelf: 'flex-start' }}>
              <Editor
                value={p.content}
                onValueChange={p.onChange}
                highlight={highlight}
                padding={0}
                tabSize={2}
                insertSpaces
                placeholder={entry.missing ? `/* ${entry.name} is empty: type here to create it */` : '<!-- Type or paste HTML, CSS or JavaScript here -->'}
                textareaClassName="code-editor-textarea"
                textareaId={textareaId}
                style={{ ...FONT, color: '#f8fafc', width: 'max-content', minWidth: '100%' }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Checks a name for Add file; returns an error message or null. */
export function checkNewFileName(name: string, existing: string[]): string | null {
  if (!name) return 'Type a file name, e.g. style.css';
  if (!/\.[a-z0-9]+$/i.test(name)) return 'Add an extension: .css, .js, .json or .html';
  if (!isValidCodeFileName(name)) return 'Use letters, numbers, dashes, dots and / for folders.';
  if (existing.includes(name)) return `There is already a file called ${name}.`;
  return null;
}
