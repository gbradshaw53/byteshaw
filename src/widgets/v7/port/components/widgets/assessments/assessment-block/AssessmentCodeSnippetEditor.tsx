/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Editor from 'react-simple-code-editor';
import { highlight as prismHighlight, languages } from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/themes/prism-tomorrow.css';

/** A syntax-highlighted code snippet editor for the Assessment Lab's
 * question editors (MCQ/Text/DragDrop) — the same react-simple-code-editor
 * + Prism combination SandboxEditorPanel.tsx already uses for the Python
 * sandbox, reused here instead of a plain textarea so a teacher's Python
 * snippet actually reads as code (coloured keywords/strings, monospace)
 * rather than flat single-colour text. Scratch pseudo-code typed here still
 * displays fine — Prism just won't colour keywords it doesn't recognise. */
const FONT_STYLE = { fontFamily: '"Fira Code", "JetBrains Mono", monospace', fontSize: 12, lineHeight: 1.6 };

const INDENT = '    ';
const DEDENT_AFTER = /^\s*(return|break|continue|pass|raise)\b/;

/** Python-style Enter, like IDLE/VS Code: after a line ending in ":" the
 *  next line is indented one more level; after return/break/continue/pass/
 *  raise it drops back one level. Anything else falls through to the
 *  editor's own Enter (which keeps the current indentation). The text is
 *  inserted as if typed, so Ctrl+Z still undoes it. */
export function pythonAutoIndent(e: React.KeyboardEvent<HTMLTextAreaElement | HTMLDivElement>, onChange: (v: string) => void) {
  if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
  const ta = e.currentTarget as HTMLTextAreaElement;
  if (typeof ta.selectionStart !== 'number' || ta.selectionStart !== ta.selectionEnd) return;
  const before = ta.value.slice(0, ta.selectionStart);
  const line = before.slice(before.lastIndexOf('\n') + 1);
  const indent = line.match(/^[ \t]*/)![0].replace(/\t/g, INDENT);
  const code = line.replace(/#.*$/, '').trimEnd();
  let next: string;
  if (code.endsWith(':')) next = indent + INDENT;
  else if (DEDENT_AFTER.test(line)) next = indent.slice(0, Math.max(0, indent.length - INDENT.length));
  else return;
  e.preventDefault();
  const insert = '\n' + next;
  // execCommand keeps the browser's undo history; fall back to a plain edit.
  if (!document.execCommand?.('insertText', false, insert)) {
    const pos = ta.selectionStart;
    onChange(ta.value.slice(0, pos) + insert + ta.value.slice(ta.selectionEnd));
    requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = pos + insert.length; });
  }
}

export function AssessmentCodeSnippetEditor({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const lineCount = Math.max(value.split('\n').length, 1);
  return (
    <div className="flex rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono overflow-hidden" style={{ minHeight: '160px' }}>
      {/* Line-number gutter — react-simple-code-editor has no gutter of its
          own, so this is a plain synced column: same font/line-height/
          vertical padding as the editor beside it, one number per line. */}
      <div aria-hidden="true" className="select-none text-right text-slate-600 bg-slate-950/40 border-r border-slate-800 py-2 px-2" style={FONT_STYLE}>
        {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <div className="flex-1 min-w-0 px-3 py-2">
        <Editor
          value={value}
          onValueChange={onChange}
          onKeyDown={(e) => pythonAutoIndent(e, onChange)}
          tabSize={4}
          highlight={(code) => prismHighlight(code, languages.python, 'python') || '&nbsp;'}
          placeholder={placeholder}
          padding={0}
          style={{ ...FONT_STYLE, color: '#f1f5f9' }}
          textareaClassName="focus:outline-none w-full resize-none bg-transparent prep-code-caret"
        />
      </div>
    </div>
  );
}
