import React from 'react';
import { createPortal } from 'react-dom';
import { X, Check, Sparkles, Globe, ExternalLink } from 'lucide-react';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { getWidgetIcon, getWidgetTypeName } from '../../../../utils/widgetUtils';
import { StudentWeeklyPlannerData } from './useStudentWeeklyPlannerData';

export function LessonDetailsModal({ data }: { data: StudentWeeklyPlannerData }) {
  const {
    t, selectedLessonItem, setSelectedLessonItem, completedPlannerItems, saveCompletedItems,
    onStudentScoreChange, getNormalizedLinks, allBlocks, setPosition, setSelectedUrl,
    setSelectedTitle, setIsUrlModalOpen,
  } = data;

  if (!selectedLessonItem) return null;

  const item = selectedLessonItem.item;
  const isDone = completedPlannerItems.includes(item.id);
  const itemLinks = getNormalizedLinks(item);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center p-4 sm:py-8 bg-slate-950/75 backdrop-blur-md animate-fade-in overflow-y-auto"
      id="lesson-modal-overlay"
      onClick={() => setSelectedLessonItem(null)}
    >
      <div
        className={`${t.modalContent || "bg-white border border-slate-200 rounded-2xl text-slate-800 shadow-2xl p-6 relative w-full max-w-5xl animate-scale-up"} my-auto max-h-[calc(100vh-4rem)] overflow-y-auto`}
        id="lesson-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setSelectedLessonItem(null)}
          className={t.modalCloseBtn || "absolute top-4 right-4 text-slate-400 hover:text-slate-600 hover:bg-slate-200 p-2 rounded-xl transition-all cursor-pointer"}
          title="Close Window"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className={t.modalHeaderBorder || "space-y-2 text-left border-b border-slate-100 pb-4 pr-10"}>
          <div className="flex items-center gap-2">
            <span className={t.modalWeekBadge || "text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-md"}>
              {selectedLessonItem.weekTitle}
            </span>
            <span className={t.modalDayBadge || "text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-100 px-2.5 py-1 rounded-md"}>
              {item.day}
            </span>
          </div>
          <h3 className={t.modalTitle || "text-xl font-black text-slate-900 tracking-tight leading-tight"}>
            {item.title}
          </h3>
        </div>

        {/* Modal Body */}
        <div className="py-5 text-left space-y-4">
          <div className="space-y-1.5">
            <h4 className={t.modalSectionHeading || "text-[10px] font-black uppercase text-slate-400 tracking-wider"}>Lesson Description & Content</h4>
            <div className={t.modalDescBox || "text-sm text-slate-600 leading-relaxed font-semibold bg-slate-50/50 p-4 border border-slate-100 rounded-xl"}>
              <RichTextRenderer content={item.description} />
            </div>
          </div>

          {/* Quick complete block inside modal */}
          <div className={t.modalCompleteBox || "flex items-center justify-between p-3.5 bg-emerald-50/20 border border-emerald-100 rounded-xl"}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  const alreadyDone = completedPlannerItems.includes(item.id);
                  if (alreadyDone) {
                    const updated = completedPlannerItems.filter(id => id !== item.id);
                    saveCompletedItems(updated);
                    onStudentScoreChange(-10); // Deduct 10 XP
                  } else {
                    const updated = [...completedPlannerItems, item.id];
                    saveCompletedItems(updated);
                    onStudentScoreChange(10); // Award 10 XP
                  }
                }}
                className={t.checkBtnDone && t.checkBtnOff ? (isDone ? t.checkBtnDone : t.checkBtnOff) : `p-1.5 rounded-xl border-2 transition-all cursor-pointer ${
                  isDone
                    ? 'bg-emerald-500 border-emerald-600 text-white shadow-xs'
                    : 'border-slate-300 hover:border-slate-400 text-transparent hover:bg-slate-50'
                }`}
              >
                <Check className={t.checkIcon || "w-4 h-4 stroke-[3.5px]"} />
              </button>
              <div>
                <span className={t.modalCompleteTitle || "text-xs font-black text-slate-800 block"}>Mark Lesson as Completed</span>
                <span className={t.modalCompleteSub || "text-[10px] font-semibold text-slate-400 block"}>Gain +10 XP for completing this session</span>
              </div>
            </div>
            {isDone && (
              <span className={t.modalCompleteXpBadge || "text-xs font-black text-emerald-700 bg-emerald-100 px-3 py-1 rounded-lg uppercase animate-fade-in"}>
                +10 XP Earned
              </span>
            )}
          </div>
          {/* Interactive Widgets & Resources Section */}
          {itemLinks.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <h4 className={t.modalSectionHeading || "text-[10px] font-black uppercase text-indigo-500 tracking-wider"}>
                  Interactive Widgets & Resources ({itemLinks.length})
                </h4>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                {itemLinks.map((link, linkIdx) => {
                  if (link.type === 'widget' && link.linkToBlockId) {
                    const targetBlock = allBlocks.find(b => b.id === link.linkToBlockId);
                    const blockType = targetBlock?.type || link.blockType;
                    const WidgetIcon = getWidgetIcon(blockType);
                    const typeName = targetBlock ? getWidgetTypeName(targetBlock.type) : getWidgetTypeName(link.blockType);
                    const widgetTitle = targetBlock?.title || link.title || 'Interactive Widget';

                    return (
                      <div
                        key={item.id + '-modal-widget-' + (link.id || linkIdx)}
                        className="flex items-center justify-between p-3 bg-gradient-to-r from-indigo-50/80 to-purple-50/40 border border-indigo-200 rounded-2xl hover:border-indigo-300 transition-all shadow-3xs text-left"
                      >
                        <div className="flex items-center gap-3 overflow-hidden pr-2">
                          <div className="p-2.5 bg-indigo-600 text-white rounded-xl shrink-0 shadow-xs">
                            <WidgetIcon className="w-4 h-4" />
                          </div>
                          <div className="truncate text-left">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 text-xs truncate">
                                {widgetTitle}
                              </span>
                              <span className="text-[9px] font-black text-indigo-600 bg-indigo-100/90 px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0">
                                {typeName}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500 font-medium block truncate mt-0.5">
                              Click to launch this interactive tool on your curriculum page
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const activeTheme = localStorage.getItem('cs_theme_mode') || 'light';
                              const url = `${window.location.origin}${window.location.pathname === '/index.html' ? '/' : window.location.pathname}?widget=${link.linkToBlockId}&theme=${activeTheme}`;
                              window.open(url, '_blank');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                            title="Open widget in new standalone window"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-indigo-300" />
                            <span>New Window ↗️</span>
                          </button>
                        </div>
                      </div>
                    );
                  } else if (link.type === 'external' && link.externalUrl) {
                    return (
                      <div
                        key={item.id + '-modal-ext-' + (link.id || linkIdx)}
                        className="flex items-center justify-between p-3 bg-gradient-to-r from-teal-50/80 to-cyan-50/40 border border-teal-200 rounded-2xl hover:border-teal-300 transition-all shadow-3xs text-left"
                      >
                        <div className="flex items-center gap-3 overflow-hidden pr-2">
                          <div className="p-2.5 bg-teal-600 text-white rounded-xl shrink-0 shadow-xs">
                            <Globe className="w-4 h-4" />
                          </div>
                          <div className="truncate text-left">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 text-xs truncate">
                                {link.title || link.externalUrl}
                              </span>
                              <span className="text-[9px] font-black text-teal-600 bg-teal-100/90 px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0">
                                External Link
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500 font-medium block truncate mt-0.5">
                              {link.externalUrl}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            const url = link.externalUrl!.startsWith('http') ? link.externalUrl : `https://${link.externalUrl}`;
                            setPosition({ x: e.clientX, y: e.clientY });
                            setSelectedUrl(url);
                            setSelectedTitle(link.title || 'External Link');
                            setIsUrlModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Open 🌐</span>
                        </button>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer / Actions */}
        <div className={t.modalFooterBorder || "flex items-center justify-end border-t border-slate-100 pt-4 mt-2"}>
          <button
            onClick={() => setSelectedLessonItem(null)}
            className={t.modalCloseFooterBtn || "px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition-colors cursor-pointer border border-slate-200/50 shrink-0"}
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
