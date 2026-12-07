import { widgetShortLink } from '../../../../../widgetWhere';
import React from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Folder, Globe, Link2, Plus, Trash2, X } from 'lucide-react';
import { WeeklyPlannerItem } from '../../../../types';
import FormattingToolbar from '../../../FormattingToolbar';
import { getWidgetIcon } from '../../../../utils/widgetUtils';
import { WeeklyPlannerState } from './useWeeklyPlannerState';
import { WeeklyPlannerItemHandlers } from './useWeeklyPlannerItemHandlers';

interface WeeklyPlannerEditableItemsListProps {
  weekId: string;
  items: WeeklyPlannerItem[];
  handleUpdatePlannerItem: WeeklyPlannerItemHandlers['handleUpdatePlannerItem'];
  handleDeletePlannerItem: WeeklyPlannerItemHandlers['handleDeletePlannerItem'];
  handleMovePlannerItem: WeeklyPlannerItemHandlers['handleMovePlannerItem'];
  getNormalizedLinks: WeeklyPlannerState['getNormalizedLinks'];
  setLinkingItemInfo: WeeklyPlannerState['setLinkingItemInfo'];
  setPosition: WeeklyPlannerState['setPosition'];
  setSelectedUrl: WeeklyPlannerState['setSelectedUrl'];
  setSelectedTitle: WeeklyPlannerState['setSelectedTitle'];
  setIsModalOpen: WeeklyPlannerState['setIsModalOpen'];
}

/** Editable daily-lesson list for a week not linked to a Scheme of Work lesson: title/day, description, and linked materials per lesson session. */
export function WeeklyPlannerEditableItemsList({
  weekId,
  items,
  handleUpdatePlannerItem,
  handleDeletePlannerItem,
  handleMovePlannerItem,
  getNormalizedLinks,
  setLinkingItemInfo,
  setPosition,
  setSelectedUrl,
  setSelectedTitle,
  setIsModalOpen,
}: WeeklyPlannerEditableItemsListProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 text-xs text-slate-400 font-semibold italic">
        No daily lessons or activities specified for this week. Click "Add Lesson Session" to start.
      </div>
    );
  }

  return (
    <div className="relative border-l border-slate-300 pl-5.5 ml-4.5 space-y-6">
      {items.map((item, idx) => (
        <div key={item.id} className="relative bg-white border border-slate-200 rounded-2xl p-4.5 shadow-3xs space-y-4 hover:border-slate-400 transition-all">
          {/* Chronology connector node */}
          <div className="absolute -left-[28px] top-4.5 w-3 h-3 rounded-full bg-indigo-600 border-2 border-white ring-4 ring-indigo-50 shadow-3xs"></div>

          {/* Top row title, timeline order index, and delete button */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[9px] font-black text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md uppercase tracking-wider">
                Lesson #{idx + 1}
              </span>
              <span className="text-slate-300 font-bold text-xs">|</span>
              <input
                type="text"
                value={item.day}
                onChange={(e) => handleUpdatePlannerItem(weekId, item.id, { day: e.target.value })}
                className="border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-lg px-2.5 py-0.5 text-xs font-bold bg-slate-50 text-slate-700 focus:outline-none w-32"
                placeholder="e.g. Mon, Period 2"
              />
            </div>
            <div className="flex items-center gap-1">
               <button
                 type="button"
                 onClick={() => handleMovePlannerItem(weekId, item.id, 'up')}
                 disabled={idx === 0}
                 className={`p-1.5 rounded-lg transition-colors ${idx === 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer'}`}
                 title="Move Lesson Up"
               >
                 <ArrowUp className="w-4 h-4" />
               </button>
               <button
                 type="button"
                 onClick={() => handleMovePlannerItem(weekId, item.id, 'down')}
                 disabled={idx === items.length - 1}
                 className={`p-1.5 rounded-lg transition-colors ${idx === items.length - 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer'}`}
                 title="Move Lesson Down"
               >
                 <ArrowDown className="w-4 h-4" />
               </button>
               <button
                 type="button"
                 onClick={() => handleDeletePlannerItem(weekId, item.id)}
                 className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                 title="Delete Lesson"
               >
                 <Trash2 className="w-4 h-4" />
               </button>
             </div>
          </div>

          {/* Activity Title */}
          <div className="space-y-1">
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Lesson Title</label>
            <input
              type="text"
              value={item.title}
              onChange={(e) => handleUpdatePlannerItem(weekId, item.id, { title: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="e.g. Variable Scopes & Data Types Laboratory"
            />
          </div>

          {/* Activity Description */}
          <div className="space-y-1">
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Lesson Focus, Plan, & Homework Instruction</label>
            <div className="bg-slate-50/50 border border-slate-200 rounded-xl overflow-hidden shadow-3xs">
              <FormattingToolbar
                textareaId={`textarea-desc-${item.id}`}
                value={item.description}
                onChange={(val) => handleUpdatePlannerItem(weekId, item.id, { description: val })}
              />
              <textarea
                id={`textarea-desc-${item.id}`}
                value={item.description}
                onChange={(e) => handleUpdatePlannerItem(weekId, item.id, { description: e.target.value })}
                rows={3}
                className="w-full border-t border-slate-200 px-3 py-2 text-xs bg-white text-slate-700 leading-relaxed focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                placeholder="List reading chapters, classroom prompts, core slides, worksheets, or student challenges..."
              />
            </div>
          </div>

          {/* Connected Widgets & Materials */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3 shadow-3xs">
            <div className="flex items-center gap-1.5 border-b border-slate-200/50 pb-1.5">
              <Link2 className="w-3.5 h-3.5 text-indigo-500" />
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Interactive Lesson Materials & Widgets</span>
            </div>

            {/* Custom Link Badge Render */}
            {(() => {
              const itemLinks = getNormalizedLinks(item);
              return (
                <div className="space-y-2.5">
                  {itemLinks.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {itemLinks.map((link, linkIdx) => (
                        <div
                          key={item.id + '-' + (link.id || linkIdx)}
                          className="inline-flex items-center gap-1.5 bg-white border border-slate-200 pl-2.5 pr-1.5 py-1 rounded-xl text-xs font-semibold text-slate-700 shadow-3xs"
                        >
                          {link.type === 'widget' && link.linkToBlockId ? (
                            <button
                              type="button"
                              onClick={() => {
                                const event = new CustomEvent('jump-to-block', {
                                  detail: { blockId: link.linkToBlockId }
                                });
                                window.dispatchEvent(event);
                              }}
                              className="inline-flex items-center gap-1.5 hover:text-indigo-600 transition-colors cursor-pointer"
                              title={`Jump to widget: ${link.title}`}
                            >
                              {React.createElement(getWidgetIcon(link.blockType), { className: "w-3.5 h-3.5 text-indigo-500 shrink-0" })}
                              <span className="max-w-[120px] truncate text-slate-700 hover:text-indigo-600 text-xs font-bold">
                                {link.title}
                              </span>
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
                              <span className="max-w-[120px] truncate text-slate-700 hover:text-teal-600 text-xs font-bold">
                                {link.title}
                              </span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <Folder className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                              <span className="max-w-[120px] truncate text-slate-700 text-xs font-bold">{link.title}</span>
                            </div>
                          )}

                          {link.type === 'widget' && link.linkToBlockId && (
                            <button
                              type="button"
                              onClick={() => {
                                const rawPath = typeof window !== 'undefined' ? window.location.pathname : '/';
                                 const pathname = rawPath === '/index.html' ? '/' : rawPath;
                                 const cleanPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
                                 const origin = typeof window !== 'undefined' ? window.location.origin : '';
                                 const activeTheme = localStorage.getItem("cs_theme_mode") || "light";
                                  const url = widgetShortLink(link.linkToBlockId);
                                window.open(url, '_blank');
                              }}
                              className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-1 rounded transition-colors cursor-pointer"
                              title="Open widget in new window ↗️"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const currentLinks = item.links || [];
                              if (link.id.startsWith('legacy-widget-')) {
                                handleUpdatePlannerItem(weekId, item.id, { linkToBlockId: undefined });
                              } else if (link.id.startsWith('legacy-external-')) {
                                handleUpdatePlannerItem(weekId, item.id, { externalUrl: undefined });
                              } else {
                                const updatedLinks = currentLinks.filter(l => l.id !== link.id);
                                handleUpdatePlannerItem(weekId, item.id, { links: updatedLinks });
                              }
                            }}
                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-0.5 rounded transition-colors cursor-pointer"
                            title="Remove material"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-400 italic block text-left">No active interactive materials or resources mapped to this lesson.</span>
                  )}

                  {/* Attachment Tray controls */}
                  <div className="flex flex-col sm:flex-row items-stretch gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        setLinkingItemInfo({
                          weekId,
                          itemId: item.id,
                          title: item.title || 'Lesson Resource',
                          position: { x: e.clientX, y: e.clientY }
                        });
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-800 rounded-xl text-xs font-bold transition-all shadow-3xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-slate-400" />
                      <span>Link Learning Widget</span>
                    </button>

                    <div className="flex-1 flex gap-1">
                      <input
                        type="text"
                        id={`new-url-input-${item.id}`}
                        placeholder="Or paste external resource web URL..."
                        className="flex-1 border border-slate-200 rounded-xl px-2.5 py-1 text-xs bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const target = e.currentTarget;
                            const urlValue = target.value.trim();
                            if (urlValue) {
                              const currentLinks = item.links || [];
                              const newLinkItem = {
                                id: `pl-${Date.now()}`,
                                type: 'external' as const,
                                title: urlValue.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || urlValue,
                                externalUrl: urlValue
                              };
                              const updated = [...currentLinks, newLinkItem];
                              const extraFields: Partial<WeeklyPlannerItem> = {};
                              if (!item.externalUrl) {
                                extraFields.externalUrl = urlValue;
                              }
                              handleUpdatePlannerItem(weekId, item.id, {
                                links: updated,
                                ...extraFields
                              });
                              target.value = '';
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const inputEl = document.getElementById(`new-url-input-${item.id}`) as HTMLInputElement;
                          const urlValue = inputEl?.value.trim();
                          if (urlValue) {
                            const currentLinks = item.links || [];
                            const newLinkItem = {
                              id: `pl-${Date.now()}`,
                              type: 'external' as const,
                              title: urlValue.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || urlValue,
                              externalUrl: urlValue
                            };
                            const updated = [...currentLinks, newLinkItem];
                            const extraFields: Partial<WeeklyPlannerItem> = {};
                            if (!item.externalUrl) {
                              extraFields.externalUrl = urlValue;
                            }
                            handleUpdatePlannerItem(weekId, item.id, {
                              links: updated,
                              ...extraFields
                            });
                            inputEl.value = '';
                          }
                        }}
                        className="px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-3xs cursor-pointer shrink-0"
                      >
                        Link URL
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      ))}
    </div>
  );
}
