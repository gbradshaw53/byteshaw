/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ZoomIn, X } from 'lucide-react';
import Prism from 'prismjs';
import 'prismjs/components/prism-python';
import { AssessmentDragDropQuestion } from '../../../../types';

// VS Code Dark+-style palette, by Prism token type — this is a hand-built
// SVG image (not real DOM/CSS), so Prism's own theme CSS classes don't
// apply here; colours have to be picked per token and baked into each
// <tspan fill="..."> directly.
const TOKEN_COLORS: Record<string, string> = {
  keyword: '#c586c0',
  string: '#ce9178',
  number: '#b5cea8',
  boolean: '#569cd6',
  comment: '#6a9955',
  function: '#dcdcaa',
  'class-name': '#4ec9b0',
  builtin: '#4ec9b0',
  operator: '#d4d4d4',
  punctuation: '#d4d4d4',
  decorator: '#dcdcaa',
};
const colorForTokenType = (type: string) => TOKEN_COLORS[type] || '#f1f5f9';

// Common exam-board pseudocode keywords (IF/THEN/ENDWHILE/OUTPUT/...) that
// Prism's Python grammar doesn't recognise at all (it's case-sensitive and
// Python itself doesn't have most of these) — AI-generated snippets for
// younger year groups often use this style rather than real Python, and
// without this they'd render as flat, uncoloured text throughout.
const PSEUDOCODE_KEYWORDS = /\b(IF|THEN|ELSE IF|ELSE|ENDIF|FOR|FOREACH|ENDFOR|WHILE|ENDWHILE|REPEAT|UNTIL|DO|DEF|FUNCTION|ENDFUNCTION|PROCEDURE|ENDPROCEDURE|RETURN|OUTPUT|INPUT|PRINT|BREAK|CONTINUE|NOT|AND|OR|TRUE|FALSE|NULL|NONE|CASE|OF|SWITCH|ENDSWITCH|ENDCASE|ARRAY|CONSTANT|DECLARE)\b/gi;

interface CodeTextPiece { text: string; type: string }

/** Splits a plain (Prism-untokenized) run of text on pseudocode keywords,
    so e.g. "IF x > 5 THEN" still gets IF/THEN coloured even though Prism's
    Python grammar left the whole thing as one plain-text token. */
function splitPlainForPseudocodeKeywords(text: string): CodeTextPiece[] {
  const out: CodeTextPiece[] = [];
  let lastIndex = 0;
  PSEUDOCODE_KEYWORDS.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = PSEUDOCODE_KEYWORDS.exec(text))) {
    if (m.index > lastIndex) out.push({ text: text.slice(lastIndex, m.index), type: 'plain' });
    out.push({ text: m[0], type: 'keyword' });
    lastIndex = m.index + m[0].length;
  }
  if (lastIndex < text.length) out.push({ text: text.slice(lastIndex), type: 'plain' });
  return out.length ? out : [{ text, type: 'plain' }];
}

/** Flattens Prism's (possibly nested) token tree into a flat run of
    {text, type} pieces in source order, then runs the plain runs through
    the pseudocode-keyword splitter above. */
function tokenizeCodeLine(line: string): CodeTextPiece[] {
  let tokens: (string | Prism.Token)[];
  try {
    tokens = Prism.tokenize(line, Prism.languages.python);
  } catch {
    tokens = [line];
  }
  const flat: CodeTextPiece[] = [];
  const walk = (list: (string | Prism.Token)[], outerType?: string) => {
    for (const tok of list) {
      if (typeof tok === 'string') {
        if (tok) flat.push({ text: tok, type: outerType || 'plain' });
      } else if (typeof tok.content === 'string') {
        flat.push({ text: tok.content, type: tok.type });
      } else if (Array.isArray(tok.content)) {
        walk(tok.content, tok.type);
      }
    }
  };
  walk(tokens);
  const out: CodeTextPiece[] = [];
  for (const piece of flat) {
    if (piece.type === 'plain') out.push(...splitPlainForPseudocodeKeywords(piece.text));
    else out.push(piece);
  }
  return out;
}

export function generateCodeBlockSVG(codeSnippet: string, compact = false): string {
  const lines = codeSnippet.split('\n').filter(l => l.trim().length > 0);
  const isScratch = codeSnippet.toLowerCase().includes('when') || 
                    codeSnippet.toLowerCase().includes('clicked') || 
                    codeSnippet.toLowerCase().includes('flag') || 
                    codeSnippet.toLowerCase().includes('repeat') ||
                    codeSnippet.toLowerCase().includes('forever') ||
                    codeSnippet.toLowerCase().includes('move') ||
                    codeSnippet.toLowerCase().includes('say') ||
                    codeSnippet.toLowerCase().includes('think') ||
                    codeSnippet.toLowerCase().includes('scratch') ||
                    codeSnippet.toLowerCase().includes('touching') ||
                    codeSnippet.toLowerCase().includes('space');

  if (isScratch) {
    let blockY = compact || lines.length === 1 ? 12 : 50;
    let svgBlocks = '';
    let maxBlockWidth = 240;

    lines.forEach((line) => {
      const trimmed = line.trim();
      const indent = (line.length - line.trimStart().length) * 14;
      let color = '#4c97ff'; // motion blue
      let textColor = '#ffffff';
      
      if (trimmed.toLowerCase().includes('when') || trimmed.toLowerCase().includes('flag') || trimmed.toLowerCase().includes('clicked') || trimmed.toLowerCase().includes('pressed')) {
        color = '#ffbf00'; // hat yellow
      } else if (trimmed.toLowerCase().startsWith('if') || trimmed.toLowerCase().startsWith('repeat') || trimmed.toLowerCase().startsWith('forever') || trimmed.toLowerCase().startsWith('else') || trimmed.toLowerCase().startsWith('end')) {
        color = '#ffab19'; // control orange
      } else if (trimmed.toLowerCase().startsWith('say') || trimmed.toLowerCase().startsWith('think') || trimmed.toLowerCase().startsWith('switch costume') || trimmed.toLowerCase().startsWith('show')) {
        color = '#9966ff'; // looks purple
      } else if (trimmed.toLowerCase().includes('set') || trimmed.toLowerCase().includes('change')) {
        color = '#ff8c1a'; // variables orange
      }

      const blockWidth = Math.max(180, trimmed.length * 8 + 36);
      if (blockWidth + indent + 40 > maxBlockWidth) {
        maxBlockWidth = blockWidth + indent + 40;
      }

      svgBlocks += `
        <g transform="translate(${20 + indent}, ${blockY})">
          <rect width="${blockWidth}" height="32" rx="7" fill="${color}" stroke="rgba(0,0,0,0.2)" stroke-width="1.5" />
          <text x="12" y="20" font-family="Segoe UI, Roboto, sans-serif" font-weight="800" font-size="12" fill="${textColor}">${trimmed.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text>
        </g>
      `;
      blockY += 38;
    });

    const isSingleLine = lines.length === 1;
    const svgHeight = isSingleLine ? 56 : Math.max(130, blockY + 15);
    const svgWidth = Math.max(340, maxBlockWidth + 30);

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgWidth} ${svgHeight}" width="100%" height="100%">
      <rect width="100%" height="100%" fill="#f8fafc" rx="10" stroke="#cbd5e1" stroke-width="1.5"/>
      ${!isSingleLine ? `
        <rect x="16" y="12" width="130" height="22" rx="11" fill="#ffab19"/>
        <text x="81" y="27" font-family="sans-serif" font-weight="900" font-size="10" fill="#ffffff" text-anchor="middle">SCRATCH CODE BLOCK</text>
      ` : ''}
      ${svgBlocks}
    </svg>
    `;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  } else {
    // Syntax highlighted code snippet IDE block image
    let lineY = compact || lines.length === 1 ? 32 : 54;
    let codeLinesSvg = '';
    let maxLineWidth = 480;
    const CHAR_W = 7.2; // ~0.6 * font-size 12, monospace
    lines.forEach((line, idx) => {
      // Preserve leading indentation (tabs/spaces) as a horizontal offset,
      // since SVG <text> otherwise collapses all leading whitespace and
      // Python code loses its structure entirely.
      const leading = line.match(/^[ \t]*/)![0];
      const indentChars = leading.replace(/\t/g, '    ').length;
      const code = line.slice(leading.length);
      const indentDx = indentChars * CHAR_W;
      const pieces = tokenizeCodeLine(code);
      const codeTspans = pieces.map((piece, pIdx) => {
        const escaped = piece.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const dxAttr = pIdx === 0 ? ` dx="${indentDx}"` : '';
        return `<tspan fill="${colorForTokenType(piece.type)}"${dxAttr}>${escaped}</tspan>`;
      }).join('');
      codeLinesSvg += `
        <text x="36" y="${lineY}" font-family="Consolas, Monaco, monospace" font-size="12">
          <tspan fill="#64748b" font-size="10">${String(idx + 1).padStart(2, ' ')} </tspan>
          ${codeTspans}
        </text>
      `;
      const lineWidth = 36 + 20 + indentDx + code.length * CHAR_W + 20;
      if (lineWidth > maxLineWidth) maxLineWidth = lineWidth;
      lineY += 20;
    });

    const isSingleLine = lines.length === 1;
    const svgHeight = isSingleLine ? 50 : Math.max(120, lineY + 15);
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${maxLineWidth} ${svgHeight}" width="100%" height="100%">
      <rect width="100%" height="100%" fill="#0f172a" rx="10" stroke="#334155" stroke-width="1.5"/>
      ${!isSingleLine ? `
        <circle cx="16" cy="18" r="4" fill="#ef4444"/>
        <circle cx="28" cy="18" r="4" fill="#f59e0b"/>
        <circle cx="40" cy="18" r="4" fill="#10b981"/>
        <text x="${maxLineWidth / 2}" y="22" font-family="sans-serif" font-weight="bold" font-size="10" fill="#94a3b8" text-anchor="middle">PROGRAM CODE BLOCK</text>
        <line x1="0" y1="32" x2="${maxLineWidth}" y2="32" stroke="#1e293b" stroke-width="1.5"/>
      ` : ''}
      ${codeLinesSvg}
    </svg>
    `;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
}

export function QuestionVisual({ imageUrl, codeSnippet }: { imageUrl?: string; codeSnippet?: string }) {
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  if (!imageUrl && !codeSnippet) return null;

  const displayImage = imageUrl || (codeSnippet ? generateCodeBlockSVG(codeSnippet) : undefined);

  return (
    <div className="my-2 space-y-2">
      {displayImage && (
        <>
          <div className="relative group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-1.5 max-w-lg overflow-hidden shadow-2xs">
            <img 
              src={displayImage} 
              alt="Code / Diagram Image" 
              referrerPolicy="no-referrer"
              className="max-h-60 rounded-lg object-contain mx-auto cursor-zoom-in group-hover:scale-[1.01] transition-transform" 
              onClick={() => setZoomedImage(displayImage)}
            />
            <button
              type="button"
              onClick={() => setZoomedImage(displayImage)}
              className="absolute top-2 right-2 p-1 rounded-lg bg-slate-900/80 text-white opacity-0 group-hover:opacity-100 transition-opacity text-xs flex items-center gap-1 shadow-md cursor-pointer"
              title="Click to zoom image"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {zoomedImage && createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 animate-fadeIn" onClick={() => setZoomedImage(null)}>
              <div className="relative max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl p-4 overflow-auto shadow-2xl border border-slate-200 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setZoomedImage(null)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="p-2">
                  <img src={zoomedImage} alt="Enlarged diagram" referrerPolicy="no-referrer" className="max-h-[80vh] mx-auto object-contain rounded-xl" />
                </div>
              </div>
            </div>,
            document.body
          )}
        </>
      )}
    </div>
  );
}

export function ItemVisual({ item }: { item: { text: string; imageUrl?: string; codeSnippet?: string } }) {
  if (item.imageUrl) {
    return <QuestionVisual imageUrl={item.imageUrl} />;
  }

  if (item.codeSnippet) {
    return <QuestionVisual codeSnippet={item.codeSnippet} />;
  }

  // Auto-detect code expressions or Scratch syntax in item text
  const isCodeLike = /when|clicked|flag|repeat|forever|say|think|if|else|while|print\(|def\s|set\s|change\s|touching|space/i.test(item.text);
  if (isCodeLike) {
    return <QuestionVisual codeSnippet={item.text} />;
  }

  return null;
}

export function getZoneExplanation(zone: string, q?: AssessmentDragDropQuestion): string {
  if (q?.zoneExplanations?.[zone]) {
    return q.zoneExplanations[zone];
  }

  const zoneLower = zone.toLowerCase();
  
  if (zoneLower.includes('events')) {
    return 'Blocks that trigger code execution when a specific event occurs (e.g. green flag clicked, key pressed).';
  }
  if (zoneLower.includes('control')) {
    return 'Blocks that govern execution flow, loops, delays, and conditional branching (e.g. repeat, if-then-else).';
  }
  if (zoneLower.includes('mutable')) {
    return 'Data structures whose internal values or elements can be modified or appended after creation.';
  }
  if (zoneLower.includes('immutable')) {
    return 'Data structures whose values are fixed and cannot be modified once instantiated.';
  }
  if (zoneLower.includes('primary storage') || zoneLower.includes('primary memory')) {
    return 'Fast, volatile or temporary memory directly accessible by the CPU to hold active program instructions.';
  }
  if (zoneLower.includes('secondary storage')) {
    return 'Non-volatile long-term storage used to retain files, applications, and operating systems permanently.';
  }
  if (zoneLower.includes('input')) {
    return 'Hardware devices used to enter raw data, instructions, or control signals into a computer system.';
  }
  if (zoneLower.includes('output')) {
    return 'Hardware devices that communicate processed results, visual displays, or audio back to the user.';
  }
  if (zoneLower.includes('technical control')) {
    return 'Hardware or software technological safeguards designed to protect computer networks and data.';
  }
  if (zoneLower.includes('human') || zoneLower.includes('policy')) {
    return 'Administrative rules, security protocols, and staff awareness training that govern user behavior.';
  }
  if (zoneLower.includes('smaller than 1 mb') || zoneLower.includes('less than 1 mb')) {
    return 'Data storage units that measure under 1,024 Kilobytes (1 Megabyte).';
  }
  if (zoneLower.includes('1 mb or larger') || zoneLower.includes('1 mb+')) {
    return 'Data storage units equal to or greater than 1 Megabyte (1,024 KB / Megabytes, Gigabytes, Terabytes).';
  }
  if (zoneLower.includes('valid python') || zoneLower.includes('valid syntax')) {
    return 'Code statements that strictly adhere to Python grammatical rules and syntax structure.';
  }
  if (zoneLower.includes('syntax error')) {
    return 'Code statements containing missing symbols or invalid formatting that prevent execution.';
  }
  if (zoneLower.includes('local network') || zoneLower.includes('lan')) {
    return 'Networking hardware operating within a single physical location or building.';
  }
  if (zoneLower.includes('wide network') || zoneLower.includes('wan') || zoneLower.includes('internet')) {
    return 'Telecommunication infrastructure spanning large geographical distances across regions or globally.';
  }
  if (zoneLower.includes('structuring')) {
    return 'Analyzing and breaking down complex problems into clear, logical sub-tasks.';
  }
  if (zoneLower.includes('representation')) {
    return 'Formal visual or written diagrams and scripts expressing algorithmic steps.';
  }

  return `Items classified under ${zone} based on key technical definitions.`;
}
