/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { highlight as prismHighlight, languages } from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

interface RichTextRendererProps {
  content: string;
  className?: string;
  compact?: boolean;
}

function CodeSnippetBox({
  rawCode,
  lang,
  isOutputBlock
}: {
  rawCode: string;
  lang: string;
  isOutputBlock: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const isPythonRef = lang === 'python' || lang === 'py' || !lang;
  let highlightedHtml = '';
  let isHighlighted = false;

  if (!isOutputBlock) {
    try {
      if (lang === 'python' || lang === 'py' || !lang) {
        highlightedHtml = prismHighlight(rawCode, languages.python, 'python');
        isHighlighted = true;
      } else if (lang === 'javascript' || lang === 'js') {
        highlightedHtml = prismHighlight(rawCode, languages.javascript, 'javascript');
        isHighlighted = true;
      } else if (lang === 'html') {
        highlightedHtml = prismHighlight(rawCode, languages.markup || languages.javascript, 'html');
        isHighlighted = true;
      }
    } catch (err) {
      console.warn('Prism highlight failed', err);
    }
  }

  if (isOutputBlock) {
    return (
      <div className="my-3.5 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-zinc-950 shadow-xs">
        <div className="bg-zinc-900 px-3.5 py-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-zinc-800/85 select-none">
          <span className="flex items-center gap-2">
            <span className="flex gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500/80" />
              <span className="w-2 h-2 rounded-full bg-amber-500/80" />
              <span className="w-2 h-2 rounded-full bg-emerald-500/80" />
            </span>
            <span className="font-mono text-zinc-400 text-xs">📟</span>
            <span className="text-zinc-300 font-mono tracking-wide">Python Output</span>
          </span>
          <span className="text-[9px] text-zinc-500 font-mono tracking-wide">stdout</span>
        </div>
        <pre className="p-3.5 overflow-x-auto text-xs font-mono leading-relaxed text-emerald-400 dark:text-emerald-300 bg-zinc-950 font-medium">
          <code>{rawCode}</code>
        </pre>
      </div>
    );
  }

  const borderLClass = isPythonRef ? 'border-l-sky-500' : 'border-l-indigo-500';
  const outerBorderClass = isPythonRef ? 'border-sky-100 dark:border-slate-800/60' : 'border-indigo-100 dark:border-slate-800/60';
  const accentTextClass = isPythonRef ? 'text-sky-400' : 'text-indigo-400';

  return (
    <div className={`my-3.5 overflow-hidden rounded-xl border ${outerBorderClass} bg-slate-900 shadow-xs border-l-4 ${borderLClass}`}>
      <div className="bg-slate-950/80 px-3.5 py-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/50 select-none">
        <span className="flex items-center gap-1.5">
          <span className={`${accentTextClass} text-xs`}>🐍</span>
          <span className="text-slate-200">{lang ? lang.toUpperCase() : 'PYTHON'} Code</span>
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer border border-slate-700/60"
          title="Copy code to clipboard"
        >
          {copied ? (
            <span className="text-emerald-400 font-bold">✓ Copied</span>
          ) : (
            <span>Copy</span>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs font-mono leading-relaxed text-slate-100 bg-slate-950/45">
        {isHighlighted ? (
          <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
        ) : (
          <code>{rawCode}</code>
        )}
      </pre>
    </div>
  );
}

/**
 * A robust, lightweight parser that converts basic Markdown and simple HTML tags 
 * into fully-styled React nodes with beautiful Tailwind styling and Python code highlighting.
 */
export default function RichTextRenderer({ content, className, compact }: RichTextRendererProps) {
  if (!content) return null;

  const lines = content.split('\n');
  const renderedElements: React.ReactNode[] = [];
  
  let currentList: { type: 'ul' | 'ol'; items: React.ReactNode[] } | null = null;
  let inCodeBlock = false;
  let codeBlockLines: string[] = [];
  let codeBlockLang = '';

  const parseInline = (text: string): React.ReactNode[] => {
    let currentText = text;
    const regex = /(\*\*.*?\*\*|&lt;.*?&gt;|<.*?>|\*.*?\*|`.*?`|\[.*?\]\(.*?\)|https?:\/\/[^\s<]+)/g;
    const tokens = currentText.split(regex);

    return tokens.map((token, idx) => {
      if (!token) return null;

      // Bold
      if (token.startsWith('**') && token.endsWith('**')) {
        return <strong key={idx} className="font-extrabold">{token.slice(2, -2)}</strong>;
      }
      if ((token.startsWith('<b>') && token.endsWith('</b>')) || (token.startsWith('<strong>') && token.endsWith('</strong>'))) {
        const clean = token.replace(/<\/?(b|strong)>/g, '');
        return <strong key={idx} className="font-extrabold">{clean}</strong>;
      }

      // Italic
      if (token.startsWith('*') && token.endsWith('*')) {
        return <em key={idx} className="italic">{token.slice(1, -1)}</em>;
      }
      if ((token.startsWith('<i>') && token.endsWith('</i>')) || (token.startsWith('<em>') && token.endsWith('</em>'))) {
        const clean = token.replace(/<\/?(i|em)>/g, '');
        return <em key={idx} className="italic">{clean}</em>;
      }

      // Inline Code
      if (token.startsWith('`') && token.endsWith('`')) {
        return <code key={idx} className="px-1.5 py-0.5 bg-slate-800/80 border border-slate-700 text-sky-300 font-mono text-xs rounded">{token.slice(1, -1)}</code>;
      }
      if (token.startsWith('<code>') && token.endsWith('</code>')) {
        const clean = token.replace(/<\/?code>/g, '');
        return <code key={idx} className="px-1.5 py-0.5 bg-slate-800/80 border border-slate-700 text-sky-300 font-mono text-xs rounded">{clean}</code>;
      }

      // Highlight/Mark
      if (token.startsWith('<mark>') && token.endsWith('</mark>')) {
        const clean = token.replace(/<\/?mark>/g, '');
        return <mark key={idx} className="bg-amber-100 text-amber-950 font-semibold px-1 rounded">{clean}</mark>;
      }

      // Links
      if (token.startsWith('[') && token.includes('](')) {
        const match = token.match(/\[(.*?)\]\((.*?)\)/);
        if (match) {
          return (
            <a key={idx} href={match[2]} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-semibold underline decoration-2 transition-all">
              {match[1]}
            </a>
          );
        }
      }
      // Plain URLs
      if (token.startsWith('http://') || token.startsWith('https://')) {
        return (
          <a key={idx} href={token} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-semibold underline decoration-2 transition-all">
            {token}
          </a>
        );
      }

      if (token.startsWith('<a ') && token.endsWith('</a>')) {
        const hrefMatch = token.match(/href=["'](.*?)["']/);
        const textMatch = token.match(/>(.*?)<\/a>/);
        const url = hrefMatch ? hrefMatch[1] : '#';
        const linkText = textMatch ? textMatch[1] : url;
        return (
          <a key={idx} href={url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-semibold underline decoration-2 transition-all">
            {linkText}
          </a>
        );
      }

      // HTML standalone tags
      if (token === '<br>' || token === '<br/>' || token === '<br />') {
        return <br key={idx} />;
      }

      if (token.startsWith('<') && token.endsWith('>')) {
        const textInside = token.replace(/<[^>]*>/g, '');
        return textInside ? <span key={idx}>{textInside}</span> : null;
      }

      return <span key={idx}>{token}</span>;
    }).filter(Boolean);
  };

  const flushList = (key: number) => {
    if (!currentList) return null;
    const ListTag = currentList.type;
    const listClasses = compact
      ? (currentList.type === 'ul' 
          ? 'list-disc pl-4 space-y-0.5 my-1 text-xs' 
          : 'list-decimal pl-4 space-y-0.5 my-1 text-xs')
      : (currentList.type === 'ul' 
          ? 'list-disc pl-6 space-y-1 my-3 text-sm md:text-base' 
          : 'list-decimal pl-6 space-y-1 my-3 text-sm md:text-base');
    
    const element = (
      <ListTag key={`list-${key}`} className={listClasses}>
        {currentList.items}
      </ListTag>
    );
    currentList = null;
    return element;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. Code Block state handler
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        // End of code block
        inCodeBlock = false;
        const rawCode = codeBlockLines.join('\n');
        const lang = (codeBlockLang || 'python').toLowerCase().trim();
        const isOutputBlock = ['output', 'python-output', 'stdout', 'terminal', 'shell'].includes(lang);

        renderedElements.push(
          <CodeSnippetBox
            key={`codeblock-${i}`}
            rawCode={rawCode}
            lang={lang}
            isOutputBlock={isOutputBlock}
          />
        );
        codeBlockLines = [];
        codeBlockLang = '';
      } else {
        // Start of code block
        inCodeBlock = true;
        codeBlockLang = trimmed.slice(3).trim();
        if (currentList) {
          const listElem = flushList(i);
          if (listElem) renderedElements.push(listElem);
        }
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(line);
      continue;
    }

    // HTML Preformatted blocks (like <pre><code>)
    if (trimmed.startsWith('<pre>') || trimmed.startsWith('<code>')) {
      if (currentList) {
        const listElem = flushList(i);
        if (listElem) renderedElements.push(listElem);
      }
      const contentInside = line.replace(/<\/?(pre|code)>/g, '').trim();
      renderedElements.push(
        <CodeSnippetBox
          key={`pre-${i}`}
          rawCode={contentInside}
          lang="python"
          isOutputBlock={false}
        />
      );
      continue;
    }

    // 2. Blockquotes & Alerts (> [!NOTE], > [!TIP], > [!WARNING], > text)
    if (trimmed.startsWith('>')) {
      if (currentList) {
        const listElem = flushList(i);
        if (listElem) renderedElements.push(listElem);
      }
      const quoteText = trimmed.replace(/^>+\s*/, '');
      const isAlert = quoteText.startsWith('[!');
      
      let alertType = 'note';
      let cleanText = quoteText;
      if (isAlert) {
        const match = quoteText.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)/i);
        if (match) {
          alertType = match[1].toLowerCase();
          cleanText = match[2];
        }
      }

      let alertStyles = 'bg-blue-50/50 dark:bg-blue-950/20 border-l-4 border-blue-500 text-blue-900 dark:text-blue-200';
      let icon = 'ℹ️';
      if (alertType === 'tip') {
        alertStyles = 'bg-emerald-50/50 dark:bg-emerald-950/20 border-l-4 border-emerald-500 text-emerald-900 dark:text-emerald-200';
        icon = '💡';
      } else if (alertType === 'warning' || alertType === 'caution') {
        alertStyles = 'bg-amber-50/50 dark:bg-amber-950/20 border-l-4 border-amber-500 text-amber-900 dark:text-amber-200';
        icon = '⚠️';
      } else if (alertType === 'important') {
        alertStyles = 'bg-purple-50/50 dark:bg-purple-950/20 border-l-4 border-purple-500 text-purple-900 dark:text-purple-200';
        icon = '📌';
      }

      renderedElements.push(
        <div key={`quote-${i}`} className={`p-3 my-2 rounded-r-xl ${alertStyles} text-xs leading-relaxed flex items-start gap-2`}>
          <span className="shrink-0 mt-0.5">{icon}</span>
          <div className="flex-1">{parseInline(cleanText)}</div>
        </div>
      );
      continue;
    }

    // 3. Headings (# H1, ## H2, ### H3)
    if (trimmed.startsWith('#')) {
      if (currentList) {
        const listElem = flushList(i);
        if (listElem) renderedElements.push(listElem);
      }
      const match = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (match) {
        const level = match[1].length;
        const text = match[2];
        if (level === 1) {
          renderedElements.push(<h1 key={`h1-${i}`} className="text-lg md:text-xl font-black text-slate-900 dark:text-white mt-4 mb-2">{parseInline(text)}</h1>);
        } else if (level === 2) {
          renderedElements.push(<h2 key={`h2-${i}`} className="text-base md:text-lg font-black text-slate-900 dark:text-white mt-3.5 mb-1.5">{parseInline(text)}</h2>);
        } else {
          renderedElements.push(<h3 key={`h3-${i}`} className="text-sm md:text-base font-bold text-slate-800 dark:text-slate-200 mt-3 mb-1">{parseInline(text)}</h3>);
        }
        continue;
      }
    }

    // 4. Bullet lists (- item, * item, • item)
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ')) {
      const text = trimmed.replace(/^[-*•]\s+/, '');
      if (!currentList || currentList.type !== 'ul') {
        if (currentList) {
          const listElem = flushList(i);
          if (listElem) renderedElements.push(listElem);
        }
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(
        <li key={`li-${i}-${currentList.items.length}`} className="leading-relaxed">
          {parseInline(text)}
        </li>
      );
      continue;
    }

    // 5. Ordered lists (1. item, 2. item)
    if (/^\d+\.\s+/.test(trimmed)) {
      const text = trimmed.replace(/^\d+\.\s+/, '');
      if (!currentList || currentList.type !== 'ol') {
        if (currentList) {
          const listElem = flushList(i);
          if (listElem) renderedElements.push(listElem);
        }
        currentList = { type: 'ol', items: [] };
      }
      currentList.items.push(
        <li key={`li-${i}-${currentList.items.length}`} className="leading-relaxed">
          {parseInline(text)}
        </li>
      );
      continue;
    }

    // 6. Plain text paragraphs
    if (trimmed === '') {
      if (currentList) {
        const listElem = flushList(i);
        if (listElem) renderedElements.push(listElem);
      }
      renderedElements.push(<div key={`space-${i}`} className="h-2" />);
    } else {
      if (currentList) {
        const listElem = flushList(i);
        if (listElem) renderedElements.push(listElem);
      }
      renderedElements.push(
        <p key={`p-${i}`} className={compact ? "text-xs leading-relaxed mb-1" : "text-sm md:text-base leading-relaxed mb-2"}>
          {parseInline(trimmed)}
        </p>
      );
    }
  }

  // Gracefully handle unclosed code blocks at EOF
  if (inCodeBlock && codeBlockLines.length > 0) {
    const rawCode = codeBlockLines.join('\n');
    renderedElements.push(
      <CodeSnippetBox
        key="codeblock-eof"
        rawCode={rawCode}
        lang={codeBlockLang || 'python'}
        isOutputBlock={['output', 'python-output', 'stdout', 'terminal', 'shell'].includes((codeBlockLang || '').toLowerCase().trim())}
      />
    );
  }

  // Final flush of active lists
  if (currentList) {
    const listElem = flushList(lines.length);
    if (listElem) renderedElements.push(listElem);
  }

  const defaultTextColor = (className && (className.includes('text-') || className.includes('dark:text-')))
    ? ''
    : 'text-slate-700 dark:text-slate-200';

  return <div className={`rich-formatted-output-wrapper ${defaultTextColor} ${compact ? 'space-y-0.5 text-xs' : 'space-y-1'} ${className || ''}`}>{renderedElements}</div>;
}
