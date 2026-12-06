import React, { useRef, useEffect, useState } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  errorLine?: number | null;
  isFullscreen?: boolean;
  theme?: 'dark' | 'light';
  /** Defaults match the GCSE Python widget's own look exactly — pass a
   *  larger size for a younger/first-time audience (see PyBasicsIde.tsx)
   *  without touching GCSE Python's existing appearance. fontSize and
   *  lineHeight drive three separately-rendered rows (line-number gutter,
   *  the highlighted-code overlay, and the real textarea underneath) that
   *  must stay pixel-identical or the cursor/line numbers drift out of
   *  sync with the visible text. */
  fontSize?: string;
  lineHeight?: string;
  gutterFontSize?: string;
}

// Simple but highly effective Python tokenizer
const PY_KEYWORDS = [
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 
  'import', 'from', 'as', 'True', 'False', 'None', 'class', 'try', 'except', 
  'finally', 'with', 'break', 'continue', 'pass', 'is', 'lambda', 'global', 'yield'
];

const PY_BUILTINS = [
  'print', 'input', 'len', 'range', 'str', 'int', 'float', 'bool', 'list', 'dict', 
  'set', 'tuple', 'open', 'enumerate', 'sum', 'min', 'max', 'sorted', 'abs', 'type', 
  'append', 'split', 'upper', 'lower', 'find', 'replace', 'write', 'read'
];

const PY_TOKEN_RE = new RegExp(
  '(#[^\\n]*)' +                                         // comment (Group 1)
  '|("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\')' +   // string (Group 2)
  '|(\\b\\d+\\.?\\d*\\b)' +                               // number (Group 3)
  '|(\\b(?:' + PY_KEYWORDS.join('|') + ')\\b)' +          // keyword (Group 4)
  '|(\\b(?:' + PY_BUILTINS.join('|') + ')\\b)',           // builtin (Group 5)
  'g'
);

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightPython(code: string, theme: 'dark' | 'light' = 'dark'): string {
  const esc = escapeHtml(code);
  return esc.replace(PY_TOKEN_RE, (m, comment, string, number, keyword, builtin) => {
    if (theme === 'light') {
      if (comment) return `<span style="color: #16a34a; font-style: italic; font-weight: 500;">${comment}</span>`;
      if (string) return `<span style="color: #d97706; font-weight: 600;">${string}</span>`;
      if (number) return `<span style="color: #0284c7; font-weight: 600;">${number}</span>`;
      if (keyword) return `<span style="color: #7c3aed; font-weight: 700;">${keyword}</span>`;
      if (builtin) return `<span style="color: #2563eb; font-weight: 700;">${builtin}</span>`;
    } else {
      if (comment) return `<span style="color: #4ade80; font-style: italic; font-weight: 500;">${comment}</span>`;
      if (string) return `<span style="color: #fbbf24; font-weight: 600;">${string}</span>`;
      if (number) return `<span style="color: #38bdf8; font-weight: 600;">${number}</span>`;
      if (keyword) return `<span style="color: #c084fc; font-weight: 700;">${keyword}</span>`;
      if (builtin) return `<span style="color: #60a5fa; font-weight: 700;">${builtin}</span>`;
    }
    return m;
  });
}

// Same tokenizer/colours as highlightPython above, but with inline style=""
// for Word / OneNote clipboard pasting.
export function highlightPythonForClipboard(code: string): string {
  const esc = escapeHtml(code);
  return esc.replace(PY_TOKEN_RE, (m, comment, string, number, keyword, builtin) => {
    if (comment) return `<span style="color:#16a34a;font-style:italic">${comment}</span>`;
    if (string) return `<span style="color:#d97706;font-weight:600">${string}</span>`;
    if (number) return `<span style="color:#0284c7;font-weight:600">${number}</span>`;
    if (keyword) return `<span style="color:#7c3aed;font-weight:700">${keyword}</span>`;
    if (builtin) return `<span style="color:#2563eb;font-weight:700">${builtin}</span>`;
    return m;
  });
}

export default function PythonCodeEditor({ value, onChange, readOnly = false, errorLine = null, isFullscreen = false, theme = 'dark', fontSize = '13px', lineHeight = '22px', gutterFontSize = '11px' }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const [caretFocused, setCaretFocused] = useState(false);
  const lineHeightPx = parseFloat(lineHeight);

  const syncCaretPosition = () => {
    const ta = textareaRef.current;
    const caretEl = caretRef.current;
    if (!ta || !caretEl) return;
    const before = ta.value.slice(0, ta.selectionStart ?? 0);
    const lines = before.split('\n');
    const row = lines.length - 1;
    const col = lines[lines.length - 1].length;
    caretEl.style.top = `calc(1rem + ${row * lineHeightPx}px)`;
    caretEl.style.left = `calc(1rem + ${col}ch)`;
  };

  // Sync scroll between textarea, pre highlight layer, and gutter
  const handleScroll = () => {
    if (textareaRef.current) {
      const { scrollTop, scrollLeft } = textareaRef.current;
      if (highlightRef.current) {
        highlightRef.current.scrollTop = scrollTop;
        highlightRef.current.scrollLeft = scrollLeft;
      }
      if (gutterRef.current) {
        gutterRef.current.scrollTop = scrollTop;
      }
    }
  };

  // Intelligent Python auto-indentation, Tab, Shift+Tab, and smart Backspace
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    // 1. Enter key: auto-indent and add +4 spaces after lines ending with ':'
    if (e.key === 'Enter') {
      e.preventDefault();
      const textBefore = value.substring(0, start);
      const textAfter = value.substring(end);
      const lineStart = textBefore.lastIndexOf('\n') + 1;
      const currentLine = textBefore.substring(lineStart);

      // Match existing leading whitespace
      const match = currentLine.match(/^(\s*)/);
      let indent = match ? match[1] : '';

      // Check if current line ends with ':' (ignoring comments and trailing whitespace)
      const codeOnly = currentLine.split('#')[0].trimEnd();
      if (codeOnly.endsWith(':')) {
        indent += '    ';
      }

      const insertText = '\n' + indent;
      const newValue = textBefore + insertText + textAfter;
      onChange(newValue);

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + insertText.length;
        }
        syncCaretPosition();
      }, 0);
      return;
    }

    // 2. Tab & Shift+Tab key: Indent / Unindent by 4 spaces
    if (e.key === 'Tab') {
      e.preventDefault();

      if (e.shiftKey) {
        // Shift+Tab: Unindent
        const textBefore = value.substring(0, start);
        const lineStart = textBefore.lastIndexOf('\n') + 1;
        const currentLine = value.substring(lineStart);

        if (currentLine.startsWith('    ')) {
          const newValue = value.substring(0, lineStart) + value.substring(lineStart + 4);
          onChange(newValue);
          setTimeout(() => {
            if (textareaRef.current) {
              const newPos = Math.max(lineStart, start - 4);
              textareaRef.current.selectionStart = textareaRef.current.selectionEnd = newPos;
            }
            syncCaretPosition();
          }, 0);
        } else if (currentLine.startsWith('  ')) {
          const newValue = value.substring(0, lineStart) + value.substring(lineStart + 2);
          onChange(newValue);
          setTimeout(() => {
            if (textareaRef.current) {
              const newPos = Math.max(lineStart, start - 2);
              textareaRef.current.selectionStart = textareaRef.current.selectionEnd = newPos;
            }
            syncCaretPosition();
          }, 0);
        }
        return;
      }

      // Normal Tab: Insert 4 spaces
      const newValue = value.substring(0, start) + '    ' + value.substring(end);
      onChange(newValue);

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
        syncCaretPosition();
      }, 0);
      return;
    }

    // 3. Smart Backspace: Delete 4 spaces at once when on an indentation block
    if (e.key === 'Backspace' && start === end && start >= 4) {
      const textBefore = value.substring(0, start);
      const lineStart = textBefore.lastIndexOf('\n') + 1;
      const lineBeforeCursor = textBefore.substring(lineStart);

      if (/^\s+$/.test(lineBeforeCursor) && lineBeforeCursor.endsWith('    ')) {
        e.preventDefault();
        const newValue = value.substring(0, start - 4) + value.substring(end);
        onChange(newValue);
        setTimeout(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start - 4;
          }
          syncCaretPosition();
        }, 0);
        return;
      }
    }
  };

  useEffect(() => {
    handleScroll();
  }, [value]);

  // Native caret-color is correct here, but the browser doesn't reliably
  // paint a visible blinking caret in this editor — so draw our own.
  // Position updates are imperative DOM writes (no setState per keystroke),
  // so typing in this shared, widely-used editor can never be affected.
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    const onFocus = () => setCaretFocused(true);
    const onBlur = () => setCaretFocused(false);
    ta.addEventListener('keyup', syncCaretPosition);
    ta.addEventListener('click', syncCaretPosition);
    ta.addEventListener('input', syncCaretPosition);
    ta.addEventListener('focus', onFocus);
    ta.addEventListener('blur', onBlur);
    return () => {
      ta.removeEventListener('keyup', syncCaretPosition);
      ta.removeEventListener('click', syncCaretPosition);
      ta.removeEventListener('input', syncCaretPosition);
      ta.removeEventListener('focus', onFocus);
      ta.removeEventListener('blur', onBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (caretFocused) syncCaretPosition();
  }, [caretFocused]);

  const lines = React.useMemo(() => value.split('\n'), [value]);
  const lineCount = Math.max(lines.length, 1);
  const highlightedCode = React.useMemo(() => highlightPython(value, theme), [value, theme]);
  const highlightedLines = React.useMemo(() => highlightedCode.split('\n'), [highlightedCode]);

  const editorStyles: React.CSSProperties = {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    fontSize,
    lineHeight,
    letterSpacing: '0px',
    tabSize: 4,
  };

  return (
    <div 
      style={{ backgroundColor: theme === 'light' ? '#ffffff' : '#080C14' }}
      className={`relative flex font-mono gcsepy-code-editor ${theme} ${isFullscreen ? 'flex-1 h-full min-h-[340px]' : 'min-h-[260px] max-h-[450px]'} rounded-xl overflow-hidden ${
        theme === 'light'
          ? 'border-slate-300 shadow-sm'
          : 'border-[#1E293B]'
      } border no-scrollbar scrollbar-none`}
    >
      <style>{`
        .gcsepy-code-textarea {
          color: transparent !important;
          -webkit-text-fill-color: transparent !important;
        }
        /* overrides.css has a higher-specificity rule
           (.gcsepy-code-editor textarea.gcsepy-code-textarea) forcing a
           visible caret-color — match its specificity to actually win. */
        .dark .gcsepy-code-editor textarea.gcsepy-code-textarea,
        .gcsepy-code-editor textarea.gcsepy-code-textarea,
        .gcsepy-code-textarea,
        .dark .gcsepy-code-editor.light textarea.gcsepy-code-textarea,
        .gcsepy-code-editor.light textarea.gcsepy-code-textarea,
        .gcsepy-light .gcsepy-code-textarea,
        .gcsepy-code-textarea.light {
          caret-color: transparent !important;
        }
        @keyframes gcsepy-caret-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
        .gcsepy-synthetic-caret {
          width: 2px;
          background-color: ${theme === 'light' ? '#1d4ed8' : '#38bdf8'};
          animation: gcsepy-caret-blink 1s step-end infinite;
          pointer-events: none;
        }
      `}</style>
      {/* Line Numbers Gutter */}
      <div 
        ref={gutterRef}
        className={`w-12 select-none text-right pr-3 border-r ${
          theme === 'light'
            ? 'border-slate-200 text-slate-400 bg-slate-100'
            : 'border-[#1E293B] text-[#64748B] bg-[#050810]'
        } py-4 overflow-hidden shrink-0 flex flex-col no-scrollbar scrollbar-none`}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {Array.from({ length: lineCount }).map((_, i) => {
          const isError = errorLine === i + 1;
          return (
            <div 
              key={i} 
              className={`font-mono flex items-center justify-end gap-1 px-1 transition-all duration-150 ${
                isError 
                  ? 'text-red-500 font-bold bg-red-500/10 border-r-2 border-red-500' 
                  : theme === 'light' ? 'text-slate-400 font-medium' : 'text-[#64748B] font-bold'
              }`}
              style={{ height: lineHeight, lineHeight, fontSize: gutterFontSize }}
            >
              {isError && (
                <span className="text-red-500 text-[10px] animate-pulse">⚠️</span>
              )}
              <span>{i + 1}</span>
            </div>
          );
        })}
      </div>

      {/* Editor Viewport */}
      <div 
        onClick={() => textareaRef.current?.focus()}
        className="relative flex-1 h-full min-h-[260px] overflow-hidden no-scrollbar scrollbar-none cursor-text"
      >
        {/* Syntax Highlight Layer */}
        <pre 
          ref={highlightRef}
          className="absolute inset-0 p-4 m-0 overflow-auto whitespace-pre pointer-events-none select-none no-scrollbar scrollbar-none z-[1]"
          aria-hidden="true"
          style={{ 
            ...editorStyles,
            color: theme === 'light' ? '#0f172a' : '#f8fafc',
            scrollbarWidth: 'none', 
            msOverflowStyle: 'none', 
            boxSizing: 'border-box' 
          }}
        >
          <code 
            className="block"
            style={editorStyles}
          >
            {highlightedLines.map((line, idx) => {
              const isError = errorLine === idx + 1;
              return (
                <div 
                  key={idx} 
                  className={`min-h-[22px] px-4 -mx-4 transition-all duration-150 ${
                    isError ? 'bg-red-500/20 border-l-2 border-red-500 font-bold' : ''
                  }`}
                  style={{ height: lineHeight, lineHeight }}
                  dangerouslySetInnerHTML={{ __html: line || ' ' }}
                />
              );
            })}
          </code>
        </pre>

        {/* Real Transparent Editable Textarea Layer with Guaranteed Visible Caret */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          wrap="off"
          placeholder="# Write your Python 3 code here..."
          className={`gcsepy-code-textarea ${theme} absolute inset-0 w-full h-full p-4 m-0 bg-transparent font-mono focus:outline-none resize-none selection:bg-blue-500/30 selection:text-transparent no-scrollbar scrollbar-none cursor-text z-[2]`}
          style={{
            ...editorStyles,
            // A plain <textarea> soft-wraps long lines by default — both
            // the HTML `wrap` attribute above and this CSS override are
            // needed, since a textarea's default visual wrapping isn't
            // fully governed by white-space alone in every browser. The
            // highlight <pre> above never wraps (whitespace-pre, one row
            // per source line, matching the fixed-height line-number
            // gutter) — without this, a long line wrapped onto 2+ visual
            // rows in the (invisible, color:transparent) textarea while
            // staying on its one row in the pre, so every line after it
            // drifted further out of vertical sync between the two
            // layers on scroll. Once badly enough out of sync, what's
            // actually visible in the viewport is a mix of the pre's
            // colour-coded rows and gaps where the container's own plain
            // background (white in light theme) shows through — read as
            // "the text goes white" once a line wrapped or ran long.
            whiteSpace: 'pre',
            overflowX: 'auto',
            color: 'transparent',
            caretColor: theme === 'light' ? '#1d4ed8' : '#38bdf8',
            cursor: 'text',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            boxSizing: 'border-box'
          }}
        />

        {caretFocused && (
          <div
            ref={caretRef}
            aria-hidden="true"
            className="gcsepy-synthetic-caret absolute z-[3]"
            style={{ height: lineHeight, fontFamily: editorStyles.fontFamily, fontSize }}
          />
        )}
      </div>
    </div>
  );
}
