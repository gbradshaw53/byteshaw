/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface MarkdownStoryTextProps {
  text: string;
  className?: string;
}

/**
 * Safely parses inline markdown (bold, italic, code) into React elements
 */
function renderInlineMarkdown(text: string): React.ReactNode[] {
  // Tokenize regex matching bold (**text**), italic (*text* or _text_), and code (`code`)
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_|`[^`]+`)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={index} className="font-bold text-white tracking-wide">
          {inner}
        </strong>
      );
    }
    if ((part.startsWith('*') && part.endsWith('*') && part.length >= 2) ||
        (part.startsWith('_') && part.endsWith('_') && part.length >= 2)) {
      const inner = part.slice(1, -1);
      return (
        <em key={index} className="italic text-slate-300">
          {inner}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 rounded bg-slate-800/90 text-amber-300 font-mono text-xs border border-slate-700/80"
        >
          {inner}
        </code>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

/**
 * Renders multi-line AI story logs, dialogs, and descriptions with full markdown support
 */
export function MarkdownStoryText({ text, className = '' }: MarkdownStoryTextProps) {
  if (!text) return null;

  // Split into paragraphs / lines
  const lines = text.split('\n');

  return (
    <div className={`space-y-2 text-sm leading-relaxed font-sans ${className}`}>
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={lineIdx} className="h-1.5" />;
        }

        // Heading: ### Heading
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={lineIdx} className="text-sm font-bold text-amber-400 mt-2 mb-1 uppercase tracking-wider">
              {renderInlineMarkdown(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
          return (
            <h3 key={lineIdx} className="text-base font-black text-amber-300 mt-2 mb-1">
              {renderInlineMarkdown(trimmed.replace(/^#+\s*/, ''))}
            </h3>
          );
        }

        // Blockquote: > text
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={lineIdx}
              className="border-l-2 border-amber-400/80 pl-3 py-1 my-1 italic text-slate-300 bg-slate-900/40 rounded-r-lg text-xs"
            >
              {renderInlineMarkdown(trimmed.slice(2))}
            </blockquote>
          );
        }

        // Bullet Item: - item or * item
        if (/^[-*•]\s+/.test(trimmed)) {
          const itemText = trimmed.replace(/^[-*•]\s+/, '');
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-2 my-0.5">
              <span className="text-amber-400 text-xs mt-0.5">•</span>
              <span className="flex-1">{renderInlineMarkdown(itemText)}</span>
            </div>
          );
        }

        // Numbered Item: 1. item
        if (/^\d+\.\s+/.test(trimmed)) {
          const match = trimmed.match(/^(\d+)\.\s+(.*)$/);
          if (match) {
            return (
              <div key={lineIdx} className="flex items-start gap-2 pl-2 my-0.5">
                <span className="text-cyan-400 font-bold text-xs mt-0.5">{match[1]}.</span>
                <span className="flex-1">{renderInlineMarkdown(match[2])}</span>
              </div>
            );
          }
        }

        // Regular paragraph line
        return (
          <p key={lineIdx} className="my-0">
            {renderInlineMarkdown(line)}
          </p>
        );
      })}
    </div>
  );
}
