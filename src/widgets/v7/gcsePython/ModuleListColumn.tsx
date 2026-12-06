import React from 'react';
import { Milestone, TimePlanRow, Submission } from './curriculumData';
import { CheckCircle2, ClipboardCopy } from 'lucide-react';
import { copyModuleCodeForOneNote } from './pythonClipboardUtils';

interface ModuleListColumnProps {
  isFullscreen?: boolean;
  theme?: 'dark' | 'light';
  milestones: Milestone[];
  timePlan: TimePlanRow[];
  activeMilestoneId: string;
  setActiveMilestoneId: (id: string) => void;
  setActiveTaskTab: (tab: 'lesson' | 'exercise' | 'challenge' | 'exam') => void;
  setActiveItemId: (id: string) => void;
  getUnitProgress: (m: Milestone) => number;
  setIsEditingActiveItem: (val: boolean) => void;
  submissions: Submission[];
  loggedInUser: string;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export const ModuleListColumn: React.FC<ModuleListColumnProps> = ({
  isFullscreen = false,
  theme = 'dark',
  milestones,
  timePlan,
  activeMilestoneId,
  setActiveMilestoneId,
  setActiveTaskTab,
  setActiveItemId,
  getUnitProgress,
  setIsEditingActiveItem,
  submissions,
  loggedInUser,
  showToast,
}) => {
  // A finished module's exercises' code (student's own submission where
  // one exists, falling back to the starter code otherwise) all copied to
  // the clipboard in one go — see pythonClipboardUtils.ts for the same
  // syntax-highlighted-HTML mechanism the single "Copy for OneNote" button
  // uses per exercise.
  const handleCopyModule = async (m: Milestone, e: React.MouseEvent) => {
    e.stopPropagation();
    const findCode = (itemId: string, initialCode: string) =>
      submissions.find((s) => s.studentEmail === loggedInUser && s.itemId === itemId)?.code || initialCode || '';

    const items = [
      ...(m.exercises || []).map((ex) => ({ title: ex.title, code: findCode(ex.id, ex.initialCode) })),
      ...(m.examQuestions || []).map((q) => ({ title: q.title, code: findCode(q.id, q.initialCode) })),
    ];

    const success = await copyModuleCodeForOneNote(m.title, items);
    if (success) {
      showToast(`Copied all "${m.title}" code — paste into OneNote!`, 'success');
    } else {
      showToast('Could not copy module code to the clipboard.', 'error');
    }
  };
  return (
    <div className={`${isFullscreen ? 'lg:col-span-2' : 'lg:col-span-3'} ${
      theme === 'light' ? 'bg-slate-100/80 border-r border-slate-300' : 'bg-[#0D1527] border-r border-[#1E293B]'
    } p-4 space-y-3 overflow-y-auto`}>
      <span className={`text-[10px] font-black uppercase tracking-widest block mb-1 ${theme === 'light' ? 'text-slate-500' : 'text-[#8B96AB]'}`}>
        🎓 Python Modules ({milestones.length})
      </span>
      
      <div className="relative pl-0.5 pr-0.5 space-y-2">
        <div className={`absolute left-[19px] top-3 bottom-3 w-0.5 ${theme === 'light' ? 'bg-slate-300' : 'bg-[#1E293B]'}`} />

        {milestones.map((m, idx) => {
          const isActive = activeMilestoneId === m.id;
          const percent = getUnitProgress(m);
          const isDone = percent === 100;

          const matchingTimePlanRow = timePlan[idx] || timePlan.find(tp => tp.unit.toLowerCase() === m.title.toLowerCase());
          const checkpointText = matchingTimePlanRow?.checkpoint;

          return (
            <div 
              key={m.id}
              onClick={() => {
                setActiveMilestoneId(m.id);
                const firstL = (m.exercises || [])[0];
                if (firstL) {
                  setActiveItemId(firstL.id);
                  setActiveTaskTab('lesson');
                } else if (m.examQuestions?.[0]) {
                  setActiveItemId(m.examQuestions[0].id);
                  setActiveTaskTab('exam');
                }
                setIsEditingActiveItem(false);
              }}
              className={`relative flex gap-3 p-2.5 rounded-xl transition-all cursor-pointer border shadow-xs ${
                isActive 
                  ? theme === 'light' 
                    ? 'bg-white border-blue-500 shadow-md ring-1 ring-blue-500/20' 
                    : 'bg-[#1E293B] border-blue-500 shadow-xl ring-1 ring-blue-500/30' 
                  : theme === 'light'
                    ? 'bg-white/60 hover:bg-white border-slate-200 hover:border-slate-300'
                    : 'bg-[#111C30]/70 hover:bg-[#15233D] border-[#1E293B]'
              }`}
            >
              <div className="relative z-10 shrink-0">
                {isDone ? (
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500 text-emerald-500 flex items-center justify-center font-bold text-[11px]">
                    ✓
                  </div>
                ) : (
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-[11px] border ${
                    isActive 
                      ? 'bg-blue-600 text-white border-blue-400 shadow-sm' 
                      : theme === 'light'
                        ? 'bg-slate-200 text-slate-700 border-slate-300'
                        : 'bg-[#182236] text-[#8B96AB] border-[#243044]'
                  }`}>
                    {idx + 1}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex justify-between items-center gap-1">
                  <h4 className={`text-xs font-black truncate ${theme === 'light' ? 'text-slate-900' : 'text-[#E4E9F2]'}`}>{m.title}</h4>
                  <span className="text-[9px] font-bold text-blue-500 shrink-0">{m.timePlan}</span>
                </div>
                
                {checkpointText && (
                  <div className="mt-0.5">
                    <span className="inline-block px-1.5 py-0.5 bg-indigo-500/20 text-indigo-500 dark:text-indigo-300 border border-indigo-500/30 text-[8px] font-black rounded-md uppercase tracking-wider">
                      ⛳️ {checkpointText}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 mt-1.5">
                  <div className={`flex-1 rounded-full h-1 overflow-hidden border ${theme === 'light' ? 'bg-slate-200 border-slate-300' : 'bg-[#182236] border-[#243044]'}`}>
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: `${percent}%` }} />
                  </div>
                  <span className={`text-[8px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-[#8B96AB]'}`}>{percent}%</span>
                </div>

                {isDone && (
                  <button
                    type="button"
                    onClick={(e) => handleCopyModule(m, e)}
                    className="mt-2 w-full flex items-center justify-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer"
                    title={`Copy all "${m.title}" code — paste into OneNote`}
                  >
                    <ClipboardCopy className="w-3 h-3" />
                    <span>Copy for OneNote</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
