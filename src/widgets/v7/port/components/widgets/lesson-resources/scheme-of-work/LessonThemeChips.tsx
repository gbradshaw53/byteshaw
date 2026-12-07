/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Info } from 'lucide-react';
import { ThemePointInfoPopup } from '../../../shared/ThemePointInfoPopup';
import { SchoolTheme, parseThemeTag } from '../../../../utils/schoolThemeUtils';

interface LessonThemeChipsProps {
  themeTags?: string[];
  themeTagNotes?: Record<string, string>;
  schoolTheme?: SchoolTheme;
  themeName?: string;
  className?: string;
}

/**
 * Renders a lesson's tagged School Theme strands in a two-row table:
 * - Row 1 (Header row): The Theme / Strand names
 * - Row 2 (2nd row): The AI suggested explanations
 */
export function LessonThemeChips({
  themeTags,
  themeTagNotes,
  schoolTheme,
  themeName = 'School Theme',
  className = '',
}: LessonThemeChipsProps) {
  const [openInfoFor, setOpenInfoFor] = useState<string | null>(null);

  if (!themeTags || themeTags.length === 0) return null;

  return (
    <div className={`mt-2 space-y-1 ${className}`}>
      <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
        <Sparkles className="w-2.5 h-2.5 text-amber-500" /> {themeName}
      </div>

      <div className="overflow-x-auto border border-amber-200/90 dark:border-amber-800/60 rounded-lg shadow-2xs">
        <table className="w-full text-left text-[10px] border-collapse min-w-full">
          <thead>
            <tr className="bg-amber-100/90 dark:bg-amber-950/80 text-amber-950 dark:text-amber-200 border-b border-amber-200 dark:border-amber-800/60">
              {themeTags.map((tag) => {
                const { point } = parseThemeTag(tag);
                return (
                  <th
                    key={tag}
                    className="py-1.5 px-2 font-black border-r border-amber-200 dark:border-amber-800/60 last:border-r-0 whitespace-nowrap min-w-[120px]"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate">{point}</span>
                      {schoolTheme && (
                        <button
                          type="button"
                          onClick={() => setOpenInfoFor(openInfoFor === point ? null : point)}
                          className="text-amber-700 dark:text-amber-400 hover:opacity-80 p-0.5 cursor-pointer"
                          title="View theme elaboration"
                        >
                          <Info className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                    {openInfoFor === point && schoolTheme && (
                      <div className="mt-1 relative font-normal text-left z-20">
                        <ThemePointInfoPopup
                          point={point}
                          description={schoolTheme.descriptions?.[point] || ''}
                          aiNote={themeTagNotes?.[point] || themeTagNotes?.[tag]}
                          onClose={() => setOpenInfoFor(null)}
                        />
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            <tr className="bg-amber-50/40 dark:bg-slate-900/90 text-slate-700 dark:text-amber-100/90 font-medium">
              {themeTags.map((tag) => {
                const { point, rationale } = parseThemeTag(tag);
                const explanation = themeTagNotes?.[point] || themeTagNotes?.[tag] || rationale || 'Applied in lesson tasks';
                return (
                  <td
                    key={tag}
                    className="py-1.5 px-2 border-r border-amber-200/60 dark:border-slate-800 last:border-r-0 align-top leading-tight"
                  >
                    {explanation}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
