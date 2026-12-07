// Split out of AiDataExplorerWidget.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Database, Sparkles, ShieldAlert, Loader2, Download, RotateCcw, BookOpen } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';


export interface AiDataExplorerWidgetProps {
  block: CurriculumBlock;
  isTeacherMode?: boolean;
  isEditingSettings?: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

export interface Dataset {
  message: string;
  datasetTitle: string;
  columns: string[];
  rows: (string | number)[][];
  sources: string[];
}

export const EXAMPLE_TOPICS = ['Tallest mountains in the world', 'Populations of countries', 'Planets in the solar system', 'Olympic host cities', 'Fastest animals'];

export function getUserKey(): string {
  const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
  return loggedInUser && loggedInUser.trim()
    ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_')
    : 'guest_student';
}

// Minimal CSV writer — quotes any field containing a comma, quote, or
// newline (doubling embedded quotes per the CSV spec), same escaping rule
// Markbook's own CSV export already uses.
export function toCsv(columns: string[], rows: (string | number)[][]): string {
  const quote = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns, ...rows].map((r) => r.map(quote).join(',')).join('\n');
}

// Parses a cell that SHOULD be numeric but, per the deliberate messiness
// this widget's data always contains, sometimes isn't stored as a clean
// number (e.g. "1,400,000", "8,516 m", "1.4 million", or "44.0M" next to
// another row's "1,400,000" for the same kind of figure — exactly the
// inconsistent-formatting example this widget's own AI prompt asks for).
// Strips thousands-separator commas, but — critically — a "million"/
// "billion"/"thousand" word (or its M/B/K shorthand) is a MAGNITUDE, not
// decoration: naively grabbing just the leading digits out of "16.3
// million" gives 16.3, three orders of magnitude off from the real
// ~16,300,000 and wrong enough to make a whole chart meaningless (root-
// caused live: a UK population chart mixed raw counts against un-scaled
// "16.3"/"44.0M"-style values from exactly this). Only an UPPERCASE M/B/K
// directly after the number counts as that shorthand — a lowercase letter
// in the same spot ("8,516 m", "200 km") is almost always a physical UNIT
// instead, not a magnitude, and must never be multiplied. A cell that
// still doesn't parse at all (genuinely blank, or too irregular to read a
// number out of) is left out of the chart rather than guessed at — that
// gap is itself a hint something needs cleaning, which wrong scaling is not.
export function parseLooseNumber(v: string | number): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const cleaned = v.replace(/,/g, '').trim();
  const match = cleaned.match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  const n = Number(match[0]);
  if (!Number.isFinite(n)) return null;
  const lower = cleaned.toLowerCase();
  if (/\bbillion\b/.test(lower)) return n * 1_000_000_000;
  if (/\bmillion\b/.test(lower)) return n * 1_000_000;
  if (/\bthousand\b/.test(lower)) return n * 1_000;
  const afterNumber = cleaned.slice((match.index || 0) + match[0].length).trimStart();
  if (/^B\b/.test(afterNumber)) return n * 1_000_000_000;
  if (/^M\b/.test(afterNumber)) return n * 1_000_000;
  if (/^K\b/.test(afterNumber)) return n * 1_000;
  return n;
}

export interface ChartColumn { index: number; label: string }

// Picks whichever non-first column has the most values that actually
// parse as numbers — the first column is always the row's real-world
// name/identifier (see aiDataExplorerRoutes.ts's system prompt), never
// the thing to chart. Requires at least 3 usable values so a mostly-blank
// or mostly-mis-formatted column doesn't produce a near-empty chart.
export function pickChartColumn(columns: string[], rows: (string | number)[][]): ChartColumn | null {
  let best: ChartColumn | null = null;
  let bestCount = 2;
  for (let i = 1; i < columns.length; i++) {
    const count = rows.reduce((n, r) => n + (parseLooseNumber(r[i]) !== null ? 1 : 0), 0);
    if (count > bestCount) {
      bestCount = count;
      best = { index: i, label: columns[i] };
    }
  }
  return best;
}

// A single-hue horizontal bar per row for the auto-picked numeric column —
// same "plain HTML/CSS bar width as a %, always-visible end value, native
// title tooltip" language as Markbook's own bar chart (MarkbookBarChart.tsx),
// just built fresh here since that one is hardcoded to a 0-100% scale.
// Deliberately no chart for a row whose value didn't parse (see
// parseLooseNumber) — a shorter bar list than the table's row count is
// itself a visible clue, not a bug to paper over.
export function DatasetBarChart({ nameColumn, chartColumn, rows }: { nameColumn: string; chartColumn: ChartColumn; rows: (string | number)[][] }) {
  const points = rows
    .map((r) => ({ name: String(r[0] ?? ''), value: parseLooseNumber(r[chartColumn.index]) }))
    .filter((p): p is { name: string; value: number } => p.value !== null && !!p.name);
  if (points.length === 0) return null;

  const max = Math.max(...points.map((p) => p.value));

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3.5">
      <h4 className="text-[11px] font-bold text-slate-300 mb-2.5">{chartColumn.label} by {nameColumn}</h4>
      <div className="space-y-1.5">
        {points.map((p, i) => (
          <div key={i} className="flex items-center gap-2" title={`${p.name}: ${p.value.toLocaleString()}`}>
            <div className="w-28 shrink-0 text-[10.5px] text-slate-400 truncate text-right">{p.name}</div>
            <div className="flex-1 flex items-center h-4">
              <div
                className="h-4 max-h-6 rounded-r bg-sky-500 transition-all"
                style={{ width: `${Math.max(2, (p.value / max) * 100)}%` }}
              />
              <span className="ml-1.5 text-[10.5px] font-mono font-bold text-slate-300 shrink-0">{p.value.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// One dataset's title/message/chart/table/sources block — shared between
// the main dataset and the optional second "comparison" dataset so neither
// copy of this markup can drift from the other. headerActions is whatever
// buttons belong in THIS panel's header (Regenerate, Download, Compare…),
// left to the caller since the two panels need slightly different ones.
export function DatasetPanel({ dataset, chartColumn, headerActions }: { dataset: Dataset; chartColumn: ChartColumn | null; headerActions: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-sm font-black text-white">{dataset.datasetTitle}</h3>
          {dataset.message && <p className="text-xs text-slate-400 mt-0.5">{dataset.message}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0">{headerActions}</div>
      </div>

      {chartColumn && <DatasetBarChart nameColumn={dataset.columns[0]} chartColumn={chartColumn} rows={dataset.rows} />}

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-900">
              {dataset.columns.map((c, i) => (
                <th key={i} className="text-left font-bold text-slate-300 px-3 py-2 border-b border-slate-800 whitespace-nowrap">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dataset.rows.map((row, ri) => (
              <tr key={ri} className={ri % 2 === 0 ? 'bg-slate-950' : 'bg-slate-900/40'}>
                {row.map((cell, ci) => (
                  // A genuinely empty cell renders as just that — an
                  // empty bounded cell, exactly like a real blank
                  // spreadsheet cell — rather than a "(blank)" label
                  // that would hand the student the answer to the
                  // exact thing this exercise asks them to spot.
                  <td key={ci} className="px-3 py-1.5 border-b border-slate-800/60 text-slate-200 whitespace-nowrap min-w-[3rem]">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[10px] text-slate-500">{dataset.rows.length} rows — look for blanks, inconsistent formatting, and duplicate rows to clean up before analysing.</p>

      {dataset.sources.length > 0 && (
        <div className="flex items-start gap-2 bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <div className="text-[10px] text-slate-400">
            <span className="font-bold text-slate-300">Sources: </span>
            {dataset.sources.join(' · ')}
          </div>
        </div>
      )}
    </div>
  );
}

/** Year 8 AI Data Explorer — a student names a topic and the AI returns a
 * table of REAL, genuine facts/statistics on it (populations, mountains,
 * planets, sport records, ...), deliberately presented with a handful of
 * realistic messy-data problems (never touching the truth of the facts
 * themselves — see aiDataExplorerRoutes.ts), sized for downloading into a
 * spreadsheet and cleaning/analysing there. Deliberately NOT a general
 * chatbot: every request goes to a strictly topic-scoped, safety-filtered
 * endpoint that only ever returns real, harmless, age-appropriate data and
 * explicitly redirects (never silently ignores) anything else — same
 * pattern as SpreadsheetQaWidget.tsx, this app's other fully open-ended AI
 * surface for this age group. */
