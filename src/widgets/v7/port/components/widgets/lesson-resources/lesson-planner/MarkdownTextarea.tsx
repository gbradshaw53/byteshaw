/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { Bold, Italic, List, ListOrdered } from 'lucide-react';

interface MarkdownTextareaProps {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  className?: string;
  isLight?: boolean;
}

type WrapStyle = 'bold' | 'italic' | 'bullet' | 'numbered';

/**
 * A plain <textarea> with a small formatting toolbar above it. The Lesson
 * Plan's saved text already renders as markdown (RichTextRenderer, in every
 * section's view mode) — this toolbar is what was missing: a way to apply
 * that formatting without a teacher needing to know the raw markdown syntax
 * (bold/italic/list markers) by hand while typing.
 */
export function MarkdownTextarea({ value, onChange, rows = 4, placeholder, className, isLight = false }: MarkdownTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applyWrap = (style: WrapStyle) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.slice(start, end);

    let inserted: string;
    let cursorOffset: number;

    if (style === 'bold') {
      inserted = `**${selected || 'bold text'}**`;
      cursorOffset = selected ? inserted.length : 2;
    } else if (style === 'italic') {
      inserted = `*${selected || 'italic text'}*`;
      cursorOffset = selected ? inserted.length : 1;
    } else {
      // List styles apply per-line, to whatever's selected (or the current line if nothing is selected).
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const lineEnd = end === start ? (value.indexOf('\n', start) === -1 ? value.length : value.indexOf('\n', start)) : end;
      const block = value.slice(lineStart, lineEnd) || 'List item';
      const lines = block.split('\n');
      const prefixed = style === 'bullet'
        ? lines.map((l) => (l.trim() ? `- ${l.replace(/^[-*]\s+|^\d+\.\s+/, '')}` : l)).join('\n')
        : lines.map((l, i) => (l.trim() ? `${i + 1}. ${l.replace(/^[-*]\s+|^\d+\.\s+/, '')}` : l)).join('\n');

      const next = value.slice(0, lineStart) + prefixed + value.slice(lineEnd);
      onChange(next);
      requestAnimationFrame(() => {
        textarea.focus();
        const newPos = lineStart + prefixed.length;
        textarea.setSelectionRange(newPos, newPos);
      });
      return;
    }

    const next = value.slice(0, start) + inserted + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      textarea.focus();
      const newPos = start + cursorOffset;
      textarea.setSelectionRange(newPos, newPos);
    });
  };

  const buttons: { style: WrapStyle; icon: React.ComponentType<any>; title: string }[] = [
    { style: 'bold', icon: Bold, title: 'Bold (**text**)' },
    { style: 'italic', icon: Italic, title: 'Italic (*text*)' },
    { style: 'bullet', icon: List, title: 'Bullet list' },
    { style: 'numbered', icon: ListOrdered, title: 'Numbered list' },
  ];

  return (
    <div className="space-y-1">
      <div className={`flex items-center gap-0.5 ${isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-900/70 border-slate-800'} rounded-t-lg px-1.5 py-1 border-b-0`}>
        {buttons.map(({ style, icon: Icon, title }) => (
          <button
            key={style}
            type="button"
            onClick={() => applyWrap(style)}
            title={title}
            className={`p-1 rounded ${isLight ? 'text-slate-600 hover:text-amber-700 hover:bg-slate-200' : 'text-slate-400 hover:text-indigo-300 hover:bg-slate-800'} cursor-pointer transition-colors`}
          >
            <Icon className="w-3 h-3" />
          </button>
        ))}
        <span className={`ml-auto text-[9px] font-bold ${isLight ? 'text-slate-400' : 'text-slate-600'} uppercase tracking-wider pr-1`}>Markdown supported</span>
      </div>
      <textarea
        ref={textareaRef}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={className}
      />
    </div>
  );
}
