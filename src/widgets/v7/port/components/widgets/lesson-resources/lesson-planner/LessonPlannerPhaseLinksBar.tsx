/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link2, Globe, X, Plus, ExternalLink } from 'lucide-react';
import { CurriculumBlock, LessonPlannerPhase, LessonPlannerPhaseLink } from '../../../../types';
import { getPhaseLinks, removePhaseLink } from './lessonPlannerPhaseLinks';

interface LessonPlannerPhaseLinksBarProps {
  phase: LessonPlannerPhase;
  isTeacherMode: boolean;
  allBlocks: CurriculumBlock[];
  updatePhase: (phaseId: string, fields: Partial<LessonPlannerPhase>) => void;
  onViewExternalUrl: (title: string, url: string) => void;
  onAddClick: () => void;
  /** Defaults to every link on the phase (getPhaseLinks) — pass a filtered subset (e.g. only links with appliesTo === 'teacherActivity') to scope this bar to one column instead of the whole phase. */
  links?: LessonPlannerPhaseLink[];
  addLabel?: string;
  emptyText?: string;
  /** A tighter layout for the per-column bars (Teacher/Student/CfU) — the whole-phase bar below the three columns keeps the roomier default. */
  compact?: boolean;
  isLight?: boolean;
}

// A phase (or, scoped via `links`, one column within it) can carry more
// than one linked widget/resource — this renders every one of them as a
// chip (Open/View + remove) plus an "Add Link" button that always adds
// another rather than replacing the existing one.
export function LessonPlannerPhaseLinksBar({
  phase,
  isTeacherMode,
  allBlocks,
  updatePhase,
  onViewExternalUrl,
  onAddClick,
  links: linksOverride,
  addLabel = 'Add Link',
  emptyText = 'No linked widgets or resources for this phase.',
  compact = false,
  isLight = false,
}: LessonPlannerPhaseLinksBarProps) {
  const links = linksOverride ?? getPhaseLinks(phase);

  return (
    <div className={`${isLight ? 'bg-slate-100/90 border-slate-200 shadow-2xs' : 'bg-slate-950/90 border-slate-800'} rounded-xl border flex flex-wrap items-center justify-between gap-3 ${compact ? 'p-2' : 'p-3'}`}>
      <div className="flex flex-wrap items-center gap-2">
        {links.map((link) => {
          if (link.type === 'widget' && link.linkToBlockId) {
            const linkedWidget = allBlocks.find((b) => b.id === link.linkToBlockId);
            return (
              <div key={link.id} className={`inline-flex items-center gap-2 ${isLight ? 'bg-indigo-50 border-indigo-200 text-indigo-900' : 'bg-indigo-950/70 border-indigo-500/40 text-indigo-200'} border rounded-xl px-3 py-1.5 text-xs`}>
                <Link2 className={`w-3.5 h-3.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'} shrink-0`} />
                <span className={`font-extrabold ${isLight ? 'text-indigo-950' : 'text-indigo-200'} truncate max-w-[160px]`}>{linkedWidget?.title || link.title || 'Linked Widget'}</span>
                <div className="flex items-center gap-1 ml-1">
                  <button
                    onClick={() => {
                      const activeTheme = localStorage.getItem('cs_theme_mode') || (isLight ? 'light' : 'dark');
                      const url = `${window.location.origin}${window.location.pathname === '/index.html' ? '/' : window.location.pathname}?widget=${link.linkToBlockId}&theme=${activeTheme}`;
                      window.open(url, '_blank', 'noopener,noreferrer');
                    }}
                    className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                    title="Open widget in a new browser tab"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </button>
                  {isTeacherMode && (
                    <button
                      onClick={() => removePhaseLink(phase, updatePhase, link)}
                      className={`p-1 ${isLight ? 'text-slate-400 hover:text-rose-600' : 'text-slate-400 hover:text-rose-400'} transition-all cursor-pointer`}
                      title="Remove widget link"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          }

          if (link.type === 'external' && link.externalUrl) {
            const rawUrl = link.externalUrl.trim();
            const validUrl = /^[a-z][a-z0-9+.-]*:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
            return (
              <div key={link.id} className={`inline-flex items-center gap-2 ${isLight ? 'bg-white border-slate-300 text-slate-800 shadow-2xs' : 'bg-slate-900 border-slate-700 text-slate-300'} border rounded-xl px-3 py-1.5 text-xs`}>
                <Globe className={`w-3.5 h-3.5 ${isLight ? 'text-teal-600' : 'text-teal-400'} shrink-0`} />
                <span className={`font-medium ${isLight ? 'text-slate-800' : 'text-slate-300'} max-w-[220px] truncate`} title={rawUrl}>{rawUrl}</span>
                <div className="flex items-center gap-1 ml-1">
                  <a
                    href={validUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2 py-1 bg-teal-600/40 hover:bg-teal-600/70 text-teal-200 hover:text-white rounded-lg text-[10px] font-bold cursor-pointer transition-all inline-flex items-center gap-1 no-underline"
                    title="Open website in a new browser tab"
                  >
                    <span>Open Link</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  {isTeacherMode && (
                    <button
                      onClick={() => removePhaseLink(phase, updatePhase, link)}
                      className={`p-1 ${isLight ? 'text-slate-400 hover:text-rose-600' : 'text-slate-400 hover:text-rose-400'} transition-all cursor-pointer`}
                      title="Remove URL link"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          }

          return null;
        })}

        {links.length === 0 && !isTeacherMode && (
          <span className={`text-xs ${isLight ? 'text-slate-400' : 'text-slate-500'} italic`}>{emptyText}</span>
        )}
      </div>

      {isTeacherMode && (
        <button
          onClick={onAddClick}
          className={`flex items-center gap-1.5 ${isLight ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300' : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'} border rounded-xl font-bold transition-all cursor-pointer shrink-0 ${compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'}`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{addLabel}</span>
        </button>
      )}
    </div>
  );
}
