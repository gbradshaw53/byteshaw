/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookMarked, X, Loader2, Sparkles, RefreshCw } from 'lucide-react';
import { SyllabusReference } from '../../../../typesWidgetData';
import { API_BASE } from '../../../../utils/api';
import { getFreshIdToken } from '../../../../utils/firebaseClient';

interface SyllabusReferenceInfoPopupProps {
  reference: SyllabusReference;
  onClose: () => void;
  /** Present only in the editor — saves whatever gets auto-fetched below on
   * the reference so it doesn't need re-generating next time. Absent in
   * read-only views, where a fetched explanation only lives for as long as
   * this popup does. */
  onNoteChange?: (note: string) => void;
}

async function fetchSyllabusExplanation(reference: SyllabusReference): Promise<string> {
  const token = await getFreshIdToken();
  const res = await fetch(`${API_BASE}/api/ai/explain-syllabus-reference`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` },
    body: JSON.stringify({ examBoard: reference.examBoard, code: reference.code, label: reference.label }),
  });
  const data = await res.json().catch(() => ({}));
  if (typeof data?.explanation === 'string' && data.explanation.trim()) {
    return data.explanation.trim();
  }
  throw new Error('No explanation returned');
}

/** **bold** inside a line. */
function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4
      ? <strong key={i} className="font-bold text-slate-800 dark:text-slate-100">{part.slice(2, -2)}</strong>
      : <React.Fragment key={i}>{part}</React.Fragment>);
}

/** The AI's explanation, shown as formatted text: headings, bullet lists,
 * bold and paragraphs (the raw markdown symbols are never shown). */
function ExplanationText({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (bullets.length) out.push(<ul key={`u${out.length}`} className="list-disc pl-5 space-y-1">{bullets.map((b, i) => <li key={i}>{inline(b)}</li>)}</ul>);
    bullets = [];
  };
  text.split('\n').forEach((raw) => {
    const line = raw.trim();
    if (!line) { flush(); return; }
    const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) { bullets.push(bullet[1]); return; }
    flush();
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) out.push(<p key={`h${out.length}`} className="font-black text-slate-800 dark:text-slate-100 pt-1">{inline(heading[1])}</p>);
    else out.push(<p key={`p${out.length}`}>{inline(line)}</p>);
  });
  flush();
  return <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{out}</div>;
}

/** Small anchored popup showing what one tagged syllabus reference actually
 * requires — opened by clicking the reference chip/link itself (same
 * pattern as ThemePointInfoPopup.tsx for School Theme tags). A teacher
 * tagging a reference wants to know what the specification point actually
 * covers, not just its short title — so this auto-fetches an AI-generated
 * explanation the moment it opens (unless one's already been saved on the
 * reference) rather than starting blank and waiting for a teacher to type
 * their own "why does this apply here" note. */
export function SyllabusReferenceInfoPopup({ reference, onClose, onNoteChange }: SyllabusReferenceInfoPopupProps) {
  const [explanation, setExplanation] = useState(reference.note || '');
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const runFetch = () => {
    setIsLoading(true);
    setLoadError(false);
    fetchSyllabusExplanation(reference)
      .then((text) => {
        setExplanation(text);
        onNoteChange?.(text);
      })
      .catch(() => setLoadError(true))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    if (!reference.note) runFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A centred window over the page, sized to its content (scrolls only if
  // it's very long), so the whole explanation is always readable — the old
  // small popup inside the lesson card was squashed and got cut off.
  return createPortal(
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40 p-4" onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <div
        className="w-full max-w-xl max-h-[85vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl text-left"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Syllabus reference"
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="min-w-0">
            <span className="text-[11px] font-black uppercase text-sky-600 dark:text-sky-400 flex items-center gap-1">
              <BookMarked className="w-3.5 h-3.5 shrink-0" /> {reference.examBoard}{reference.code ? ` · ${reference.code}` : ''}
            </span>
            <p className="text-base font-bold text-slate-800 dark:text-slate-100 leading-snug mt-1">{reference.label}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={runFetch} disabled={isLoading} className="p-1 text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" title="Regenerate explanation">
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer" title="Close">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-5 py-4 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center gap-2 text-sm text-slate-400 dark:text-slate-500 py-4">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" /> Explaining what this covers…
            </div>
          ) : explanation ? (
            <ExplanationText text={explanation} />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {loadError ? "Couldn't generate an explanation — try the refresh icon above." : 'No explanation available for this reference yet.'}
            </p>
          )}
        </div>

        {!isLoading && explanation && (
          <p className="flex items-center gap-1 text-[10.5px] text-slate-400 dark:text-slate-500 px-5 py-2.5 border-t border-slate-100 dark:border-slate-800">
            <Sparkles className="w-3 h-3 shrink-0" /> AI-generated — check against the official specification.
          </p>
        )}
      </div>
    </div>,
    document.body
  );
}
