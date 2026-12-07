import React from 'react';
import { Folder, Globe } from 'lucide-react';
import { WeeklyPlannerItem } from '../../../../types';
import { getWidgetIcon } from '../../../../utils/widgetUtils';
import { WeeklyPlannerState } from './useWeeklyPlannerState';
import RichTextRenderer from '../../../../utils/formatRenderer';

interface WeeklyPlannerLinkedItemsListProps {
  items: WeeklyPlannerItem[];
  getNormalizedLinks: WeeklyPlannerState['getNormalizedLinks'];
  setPosition: WeeklyPlannerState['setPosition'];
  setSelectedUrl: WeeklyPlannerState['setSelectedUrl'];
  setSelectedTitle: WeeklyPlannerState['setSelectedTitle'];
  setIsModalOpen: WeeklyPlannerState['setIsModalOpen'];
}

/** Read-only daily-lesson list for a week whose content is resolved live from a linked Scheme of Work lesson. */
export function WeeklyPlannerLinkedItemsList({
  items,
  getNormalizedLinks,
  setPosition,
  setSelectedUrl,
  setSelectedTitle,
  setIsModalOpen,
}: WeeklyPlannerLinkedItemsListProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 text-xs text-slate-400 font-semibold italic">
        No daily lessons or activities found on the linked Scheme of Work lesson.
      </div>
    );
  }

  return (
    <div className="relative border-l border-slate-300 pl-5.5 ml-4.5 space-y-4">
      {items.map((item) => {
        const itemLinks = getNormalizedLinks(item);
        return (
          <div key={item.id} className="relative bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-3xs space-y-2">
            <div className="absolute -left-[28px] top-4 w-3 h-3 rounded-full bg-indigo-600 border-2 border-white ring-4 ring-indigo-50 shadow-3xs"></div>
            <span className="text-[9px] font-black text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md uppercase tracking-wider">
              {item.day}
            </span>
            <h5 className="text-xs font-bold text-slate-800">{item.title}</h5>
            {item.description && (
              // item.description is composed markdown (weeklyPlannerSowLink.ts
              // builds it with **bold** section labels like "🎯 **Objectives:**")
              // — plain-text interpolation showed those markers literally
              // instead of rendering them.
              <div className="text-[11px] text-slate-600 leading-relaxed">
                <RichTextRenderer compact content={item.description} />
              </div>
            )}
            {itemLinks.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {itemLinks.map((link, linkIdx) => (
                  <div
                    key={item.id + '-' + (link.id || linkIdx)}
                    className="inline-flex items-center gap-1.5 bg-white border border-slate-200 pl-2.5 pr-2 py-1 rounded-xl text-xs font-semibold text-slate-700 shadow-3xs"
                  >
                    {link.type === 'widget' && link.linkToBlockId ? (
                      <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent('jump-to-block', { detail: { blockId: link.linkToBlockId } }))}
                        className="inline-flex items-center gap-1.5 hover:text-indigo-600 transition-colors cursor-pointer"
                        title={`Jump to widget: ${link.title}`}
                      >
                        {React.createElement(getWidgetIcon(link.blockType), { className: "w-3.5 h-3.5 text-indigo-500 shrink-0" })}
                        <span className="max-w-[140px] truncate text-xs font-bold">{link.title}</span>
                      </button>
                    ) : link.type === 'external' && link.externalUrl ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          const url = link.externalUrl!.startsWith('http') ? link.externalUrl! : `https://${link.externalUrl!}`;
                          setPosition({ x: e.clientX, y: e.clientY });
                          setSelectedUrl(url);
                          setSelectedTitle(link.title || 'External Link');
                          setIsModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 hover:text-teal-600 transition-colors cursor-pointer"
                        title={`Preview link: ${link.title}`}
                      >
                        <Globe className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                        <span className="max-w-[140px] truncate text-xs font-bold">{link.title}</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <Folder className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span className="max-w-[140px] truncate text-xs font-bold">{link.title}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-[10px] text-slate-400 italic block">No interactive materials mapped to this lesson.</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
