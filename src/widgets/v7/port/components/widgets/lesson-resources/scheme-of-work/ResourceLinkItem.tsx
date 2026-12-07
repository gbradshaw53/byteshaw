/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Globe, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { getResourceTypeInfo, buildWidgetDeepLink } from './sowExportHelpers';
import { NormalizedLink } from './types';

interface ResourceLinkItemProps {
  key?: React.Key;
  link: NormalizedLink;
  lIdx: number;
  allBlocks: CurriculumBlock[];
  isTeacherMode: boolean;
  currentActiveUnitId?: string;
  lessonId: string;
  handleRemoveLessonLink: (unitId: string, lessonId: string, link: NormalizedLink) => void;
  canMoveEarlier: boolean;
  canMoveLater: boolean;
  onMoveEarlier: () => void;
  onMoveLater: () => void;
  sowBlockId?: string;
}

// One resource/widget chip in a lesson's Resources column, with optional
// reorder arrows (teacher mode only) to move it earlier/later in the list.
export function ResourceLinkItem({
  link,
  lIdx,
  allBlocks,
  isTeacherMode,
  currentActiveUnitId,
  lessonId,
  handleRemoveLessonLink,
  canMoveEarlier,
  canMoveLater,
  onMoveEarlier,
  onMoveLater,
  sowBlockId,
}: ResourceLinkItemProps) {
  const typeInfo = getResourceTypeInfo(link, allBlocks);
  const IconComp = typeInfo.Icon;

  const reorderControls = isTeacherMode && currentActiveUnitId && (canMoveEarlier || canMoveLater) && (
    <span className="flex items-center shrink-0 border-l border-black/10 dark:border-white/10 pl-0.5 ml-0.5">
      <button
        type="button"
        onClick={onMoveEarlier}
        disabled={!canMoveEarlier}
        className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-25 disabled:cursor-not-allowed rounded transition-colors cursor-pointer"
        title="Move earlier"
      >
        <ChevronLeft className="w-3 h-3" />
      </button>
      <button
        type="button"
        onClick={onMoveLater}
        disabled={!canMoveLater}
        className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-25 disabled:cursor-not-allowed rounded transition-colors cursor-pointer"
        title="Move later"
      >
        <ChevronRight className="w-3 h-3" />
      </button>
    </span>
  );

  if (link.type === 'widget' && link.linkToBlockId) {
    const liveBlock = allBlocks.find(b => b.id === link.linkToBlockId);
    const resolvedBlockTitle = liveBlock
      ? (liveBlock.type === 'lesson_planner' && liveBlock.lessonPlannerData?.subjectTopic?.trim()
          ? liveBlock.lessonPlannerData.subjectTopic.trim()
          : liveBlock.title)
      : '';
    const displayTitle = resolvedBlockTitle || link.title || typeInfo.label;

    const handleWidgetClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (e.ctrlKey || e.metaKey) {
        window.open(buildWidgetDeepLink(link.linkToBlockId!, { sowId: sowBlockId }), '_blank');
        return;
      }
      const targetId = link.linkToBlockId!;
      window.dispatchEvent(new CustomEvent('open-standalone-widget', { detail: { blockId: targetId, returnToBlockId: sowBlockId, returnToTitle: 'Scheme of Work' } }));
    };

    const locationInfo = liveBlock?.subSection ? ` (Category: ${liveBlock.subSection})` : '';

    return (
      <div
        key={link.id || lIdx}
        onClick={handleWidgetClick}
        title={`Open ${displayTitle}${locationInfo}`}
        className={`group inline-flex items-center gap-1 ${typeInfo.containerClass} border rounded-lg p-0.5 shadow-3xs max-w-full cursor-pointer hover:brightness-95 dark:hover:brightness-125 transition-all`}
      >
        <span className={`inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider ${typeInfo.badgeClass} px-1.5 py-0.5 rounded shrink-0`}>
          <IconComp className="w-3 h-3 shrink-0" />
          <span>{typeInfo.label}</span>
        </span>
        <span className={`inline-flex items-center gap-1 px-1 py-0.5 ${typeInfo.textClass} text-[10px] font-semibold truncate`}>
          <span className="truncate max-w-[120px]">{displayTitle}</span>
        </span>
        {isTeacherMode && currentActiveUnitId && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleRemoveLessonLink(currentActiveUnitId, lessonId, link); }}
            className="p-0.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100/80 dark:hover:bg-rose-950 rounded transition-colors cursor-pointer shrink-0 ml-0.5"
            title="Remove resource link"
          >
            <X className="w-3 h-3" />
          </button>
        )}
        <span onClick={(e) => e.stopPropagation()}>{reorderControls}</span>
      </div>
    );
  } else if (link.type === 'external' && link.externalUrl) {
    const externalHref = link.externalUrl.startsWith('http') ? link.externalUrl : `https://${link.externalUrl}`;
    return (
      <div
        key={link.id || lIdx}
        onClick={() => window.open(externalHref, '_blank', 'noopener,noreferrer')}
        title={`Open link: ${link.externalUrl}`}
        className={`group inline-flex items-center gap-1 ${typeInfo.containerClass} border rounded-lg p-0.5 shadow-3xs max-w-full cursor-pointer hover:brightness-95 dark:hover:brightness-125 transition-all`}
      >
        <span className={`inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider ${typeInfo.badgeClass} px-1.5 py-0.5 rounded shrink-0`}>
          <Globe className="w-3 h-3 shrink-0" />
          <span>WEB LINK</span>
        </span>
        <span className={`inline-flex items-center gap-1 px-1 py-0.5 ${typeInfo.textClass} text-[10px] font-semibold truncate`}>
          <span className="truncate max-w-[120px]">{link.title || link.externalUrl}</span>
        </span>
        {isTeacherMode && currentActiveUnitId && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleRemoveLessonLink(currentActiveUnitId, lessonId, link); }}
            className="p-0.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100/80 dark:hover:bg-rose-950 rounded transition-colors cursor-pointer shrink-0 ml-0.5"
            title="Remove external link"
          >
            <X className="w-3 h-3" />
          </button>
        )}
        <span onClick={(e) => e.stopPropagation()}>{reorderControls}</span>
      </div>
    );
  }

  return null;
}
