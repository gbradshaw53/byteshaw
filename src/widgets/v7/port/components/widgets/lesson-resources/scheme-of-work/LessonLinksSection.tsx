// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link as LinkIcon, Link2, Globe, ExternalLink, ArrowUp, ArrowDown, Trash2, ClipboardList } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { NormalizedLink } from './types';
import { buildWidgetDeepLink } from './sowExportHelpers';

interface LessonLinksSectionProps {
  label: string;
  links: NormalizedLink[];
  allBlocks?: CurriculumBlock[];
  onAddLink: (anchorEl: HTMLElement) => void;
  onMove: (linkId: string, direction: 'earlier' | 'later') => void;
  onRemove: (link: NormalizedLink) => void;
  extraHeaderButton?: React.ReactNode;
  sowBlockId?: string;
}

// Shared "linked widgets/URLs" list + Add Link button used by both the
// Resources and Assessment columns in the Scheme of Work editor — same
// chip styling, move-up/down, open-in-new-window and remove actions.
export function LessonLinksSection({ label, links, allBlocks = [], onAddLink, onMove, onRemove, extraHeaderButton, sowBlockId }: LessonLinksSectionProps) {
  return (
    <div className="flex flex-col gap-2 pt-1">
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-2">
        <span className="text-[10px] font-bold text-slate-500">{label}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => onAddLink(e.currentTarget)}
            className="inline-flex items-center gap-1 text-[10px] bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 hover:text-indigo-700 font-bold px-2 py-1 rounded-md shadow-2xs transition-colors cursor-pointer"
          >
            <LinkIcon className="w-3 h-3" />
            Add Link
          </button>
          {extraHeaderButton}
        </div>
      </div>
      {links.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {links.map((link, lIdx) => {
            const linkedBlock = allBlocks.find(b => b.id === link.linkToBlockId);
            const isLessonPlan = link.type === 'widget' && (linkedBlock?.type === 'lesson_planner' || (link.title || '').toLowerCase().includes('lesson plan'));
            const resolvedBlockTitle = linkedBlock
              ? (linkedBlock.type === 'lesson_planner' && linkedBlock.lessonPlannerData?.subjectTopic?.trim()
                  ? linkedBlock.lessonPlannerData.subjectTopic.trim()
                  : linkedBlock.title)
              : '';
            const displayTitle = (link.type === 'widget' && resolvedBlockTitle) ? resolvedBlockTitle : (link.title || link.externalUrl);

            const openResource = (e: React.MouseEvent) => {
              e.stopPropagation();
              if (link.type === 'widget' && link.linkToBlockId) {
                if (e.ctrlKey || e.metaKey) {
                  window.open(buildWidgetDeepLink(link.linkToBlockId, { edit: true, sowId: sowBlockId, sowEdit: true }), '_blank');
                  return;
                }
                const targetId = link.linkToBlockId;
                // This chip only renders inside the Scheme of Work *editor*
                // (SchemeOfWorkEditor.tsx) — so "Back" should reopen the SOW
                // in edit mode too, not drop back to its plain read view.
                window.dispatchEvent(new CustomEvent('open-standalone-widget', { detail: { blockId: targetId, returnToBlockId: sowBlockId, returnToTitle: 'Scheme of Work', returnToEditMode: true } }));
              } else if (link.type === 'external' && link.externalUrl) {
                const url = link.externalUrl.startsWith('http') ? link.externalUrl : `https://${link.externalUrl}`;
                window.open(url, '_blank', 'noopener,noreferrer');
              }
            };

            return (
              <div
                key={link.id || lIdx}
                onClick={openResource}
                title={`Open ${displayTitle || 'this resource'} in a new window`}
                className={`flex items-center justify-between border rounded-lg p-1.5 cursor-pointer transition-colors ${isLessonPlan ? 'bg-amber-50/80 border-amber-200 dark:bg-amber-950/60 dark:border-amber-800 hover:bg-amber-100' : link.type === 'widget' ? 'bg-indigo-50/60 border-indigo-100 dark:bg-indigo-950/40 dark:border-indigo-800 hover:bg-indigo-100' : 'bg-teal-50/60 border-teal-100 dark:bg-teal-950/40 dark:border-teal-800 hover:bg-teal-100'}`}
              >
                <div className={`flex items-center gap-1.5 text-xs font-semibold truncate ${isLessonPlan ? 'text-amber-900 dark:text-amber-100 font-extrabold' : link.type === 'widget' ? 'text-indigo-700 dark:text-indigo-300' : 'text-teal-700 dark:text-teal-300'}`}>
                  {isLessonPlan ? (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase tracking-wider bg-amber-500 text-white px-1.5 py-0.5 rounded shrink-0">
                      <ClipboardList className="w-3 h-3" />
                      LESSON PLAN
                    </span>
                  ) : link.type === 'widget' ? (
                    <Link2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">{displayTitle}</span>
                  <ExternalLink className="w-3 h-3 shrink-0 opacity-40" />
                </div>
                <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => onMove(link.id, 'earlier')}
                    disabled={lIdx === 0}
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-25 disabled:cursor-not-allowed p-0.5 cursor-pointer transition-colors"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMove(link.id, 'later')}
                    disabled={lIdx === links.length - 1}
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-25 disabled:cursor-not-allowed p-0.5 cursor-pointer transition-colors"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(link)}
                    className="text-slate-400 hover:text-rose-500 p-0.5 cursor-pointer transition-colors"
                    title="Remove link"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
