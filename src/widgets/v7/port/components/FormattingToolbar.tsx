/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Bold, Italic, Heading1, Heading2, Code, Terminal, List, Quote, Link as LinkIcon, HelpCircle, Eye, EyeOff, X } from 'lucide-react';
import RichTextRenderer from '../utils/formatRenderer';

interface FormattingToolbarProps {
  textareaId: string;
  value: string;
  onChange: (newValue: string) => void;
}

export default function FormattingToolbar({
  textareaId,
  value,
  onChange,
}: FormattingToolbarProps) {
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);

  useEffect(() => {
    const textarea = document.getElementById(textareaId);
    if (!textarea) return;
    if (showPreview) {
      textarea.style.display = 'none';
    } else {
      textarea.style.display = '';
    }
    return () => {
      const el = document.getElementById(textareaId);
      if (el) el.style.display = '';
    };
  }, [showPreview, textareaId]);

  const insertFormat = (formatType: 'bold' | 'italic' | 'h1' | 'h2' | 'inline-code' | 'code-block' | 'list' | 'quote' | 'link') => {
    const textarea = document.getElementById(textareaId) as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    const beforeText = value.substring(0, start);
    const afterText = value.substring(end);

    const hasLeadingNewline = start === 0 || beforeText.endsWith('\n');
    const hasTrailingNewline = end === value.length || afterText.startsWith('\n');

    const prefix = hasLeadingNewline ? '' : '\n';
    const suffix = hasTrailingNewline ? '' : '\n';

    let replacement = '';

    switch (formatType) {
      case 'bold':
        replacement = `**${selectedText || 'bold text'}**`;
        break;
      case 'italic':
        replacement = `*${selectedText || 'italic text'}*`;
        break;
      case 'h1':
        replacement = `${prefix}# ${selectedText || 'Heading 1'}${suffix}`;
        break;
      case 'h2':
        replacement = `${prefix}## ${selectedText || 'Heading 2'}${suffix}`;
        break;
      case 'inline-code':
        replacement = `\`${selectedText || 'code'}\``;
        break;
      case 'code-block':
        replacement = `${prefix}\`\`\`javascript\n${selectedText || '// write code here'}\n\`\`\`${suffix}`;
        break;
      case 'list':
        replacement = `${prefix}- ${selectedText || 'list item'}${suffix}`;
        break;
      case 'quote':
        replacement = `${prefix}> ${selectedText || 'blockquote'}${suffix}`;
        break;
      case 'link':
        replacement = `[${selectedText || 'link text'}](https://example.com)`;
        break;
      default:
        break;
    }

    const newValue = value.substring(0, start) + replacement + value.substring(end);
    onChange(newValue);

    // Re-focus and set selection bounds
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + replacement.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 50);
  };

  const formats = [
    { type: 'bold', icon: Bold, label: 'Bold (**text**)', title: 'Bold Text' },
    { type: 'italic', icon: Italic, label: 'Italic (*text*)', title: 'Italic Text' },
    { type: 'h1', icon: Heading1, label: '# Heading 1', title: 'Large Heading' },
    { type: 'h2', icon: Heading2, label: '## Heading 2', title: 'Section Heading' },
    { type: 'inline-code', icon: Code, label: '`code`', title: 'Inline Code' },
    { type: 'code-block', icon: Terminal, label: '```code```', title: 'Preformatted Code Block' },
    { type: 'list', icon: List, label: '- Bullet Item', title: 'Unordered List' },
    { type: 'quote', icon: Quote, label: '> Quote', title: 'Blockquote' },
    { type: 'link', icon: LinkIcon, label: '[text](url)', title: 'Insert Hyperlink' },
  ] as const;

  return (
    <>
      <div className="flex flex-wrap items-center gap-1 bg-slate-900 text-slate-300 border border-slate-800 rounded-t-xl px-2 py-1.5" id={`formatting-toolbar-${textareaId}`}>
        <span className="text-[9px] uppercase font-bold text-indigo-400 bg-indigo-950/40 px-2 py-1 rounded-md border border-indigo-900/30 mr-1 shrink-0">
          Markdown / HTML Tools
        </span>
        <div className="flex items-center gap-1 overflow-x-auto shrink-0">
          {formats.map((fmt) => {
            const Icon = fmt.icon;
            return (
              <button
                key={fmt.type}
                type="button"
                disabled={showPreview}
                onClick={() => insertFormat(fmt.type)}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  showPreview
                    ? 'text-slate-600 cursor-not-allowed'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title={fmt.label}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>
        
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsHelpOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-900 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 border border-slate-700/80 transition-all cursor-pointer"
            title="Markdown Syntax & Custom Visuals Guide"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Guide</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
              showPreview
                ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 shadow-xs'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-800 hover:text-white'
            }`}
            title={showPreview ? "Back to Edit" : "Preview Markdown"}
          >
            {showPreview ? <EyeOff size={12} /> : <Eye size={12} />}
            <span>{showPreview ? "Edit" : "Preview"}</span>
          </button>
        </div>
      </div>

      {showPreview && (
        <div className="w-full border border-t-0 border-gray-300 dark:border-slate-800 rounded-b-xl px-4 py-3 bg-slate-50 dark:bg-slate-900 overflow-y-auto max-h-[320px] prose prose-slate dark:prose-invert max-w-none text-xs md:text-sm leading-relaxed text-gray-800 dark:text-slate-100 shadow-inner">
          {value.trim() ? (
            <RichTextRenderer content={value} />
          ) : (
            <p className="text-gray-400 dark:text-slate-500 italic text-xs">No markdown entered yet. Start typing to see a preview!</p>
          )}
        </div>
      )}

      {/* Formatting Help Guide Modal Overlay */}
      {isHelpOpen && createPortal(
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in" id="markdown-help-modal">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800/80 overflow-hidden flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-200 animate-pulse" />
                <span className="font-extrabold text-sm tracking-wide uppercase">Curriculum Formatting Guide</span>
              </div>
              <button 
                type="button" 
                onClick={() => setIsHelpOpen(false)} 
                className="text-white/80 hover:text-white hover:bg-white/15 p-1.5 rounded-lg transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 overflow-y-auto space-y-6 text-slate-800 dark:text-slate-200">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                This curriculum builder renders standard Markdown and custom visual components. Use this interactive cheat-sheet to format curriculum text, reference code, and console outputs.
              </p>

              {/* Grid sections */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Basic Text */}
                <div className="border border-slate-200 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/40 p-4 rounded-xl space-y-2">
                  <h4 className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">Basic Formatting</h4>
                  <ul className="text-xs space-y-2">
                    <li className="flex justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-1.5">
                      <span className="font-mono text-[10px] bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">**text**</span>
                      <span className="font-bold text-slate-900 dark:text-white">Bold text</span>
                    </li>
                    <li className="flex justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-1.5">
                      <span className="font-mono text-[10px] bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">*text*</span>
                      <span className="italic text-slate-800 dark:text-slate-400">Italic text</span>
                    </li>
                    <li className="flex justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-1.5">
                      <span className="font-mono text-[10px] bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700"># Header</span>
                      <span className="font-extrabold text-slate-900 dark:text-white">Main Title</span>
                    </li>
                    <li className="flex justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-1.5">
                      <span className="font-mono text-[10px] bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">## Header</span>
                      <span className="font-bold text-slate-800 dark:text-slate-300">Section Header</span>
                    </li>
                  </ul>
                </div>

                {/* Structure */}
                <div className="border border-slate-200 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/40 p-4 rounded-xl space-y-2">
                  <h4 className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">Lists & Helpers</h4>
                  <ul className="text-xs space-y-2">
                    <li className="flex justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-1.5">
                      <span className="font-mono text-[10px] bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">- item</span>
                      <span>Bullet point list</span>
                    </li>
                    <li className="flex justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-1.5">
                      <span className="font-mono text-[10px] bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">&gt; message</span>
                      <span className="italic text-slate-500">Note Callout block</span>
                    </li>
                    <li className="flex justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-1.5">
                      <span className="font-mono text-[10px] bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">[name](url)</span>
                      <span className="text-indigo-500 dark:text-indigo-400 underline">Interactive Link</span>
                    </li>
                    <li className="flex justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-1.5">
                      <span className="font-mono text-[10px] bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">`code`</span>
                      <span className="font-mono text-pink-600 dark:text-pink-400 font-bold">Inline snippet</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Reference Code Blocks */}
              <div className="border border-indigo-100 dark:border-indigo-950/40 bg-indigo-50/15 dark:bg-indigo-950/10 p-4 rounded-xl space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs">📝</span>
                  <h4 className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400">Reference Textbook Code</h4>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Generate textbook-styled readonly code panels by declaring the programming language (e.g., <code className="font-mono text-indigo-600 bg-white dark:bg-slate-800 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-800">python</code>, <code className="font-mono text-indigo-600 bg-white dark:bg-slate-800 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-800">javascript</code>, or <code className="font-mono text-indigo-600 bg-white dark:bg-slate-800 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-800">html</code>) right after the triple backticks:
                </p>
                <div className="bg-slate-950 text-slate-100 p-3 rounded-lg text-[11px] font-mono space-y-1 border border-slate-900 shadow-inner">
                  <p className="text-slate-600">```python</p>
                  <p className="text-emerald-400">user_name = input("Enter name: ")</p>
                  <p className="text-cyan-400">print("Hello", user_name)</p>
                  <p className="text-slate-600">```</p>
                </div>
              </div>

              {/* Console Output Blocks */}
              <div className="border border-emerald-100 dark:border-emerald-950/40 bg-emerald-50/15 dark:bg-emerald-950/10 p-4 rounded-xl space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs">📟</span>
                  <h4 className="text-xs font-black uppercase text-emerald-600 dark:text-emerald-400">Console / Terminal Output Panels</h4>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  To display standard computer outputs, logs, or terminal screen examples, use the <code className="font-mono text-emerald-600 bg-white dark:bg-slate-800 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-800">output</code> flag. This triggers our gorgeous, realistic green terminal layout:
                </p>
                <div className="bg-zinc-950 text-zinc-100 p-3 rounded-lg text-[11px] font-mono space-y-1 border border-zinc-900 shadow-inner">
                  <p className="text-zinc-600">```output</p>
                  <p className="text-emerald-400">Enter name: Bob</p>
                  <p className="text-emerald-400">Hello Bob</p>
                  <p className="text-zinc-600">```</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-50 dark:bg-slate-950/50 px-5 py-3.5 flex justify-end border-t border-slate-200 dark:border-slate-900/80">
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                className="py-1.5 px-4 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white text-xs shadow-md transition-all cursor-pointer"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
