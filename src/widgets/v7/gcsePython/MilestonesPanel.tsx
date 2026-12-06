import React, { useState } from 'react';
import { Award, Lock, Edit, X } from 'lucide-react';
import { Milestone } from './curriculumData';

interface MilestonesPanelProps {
  milestones: Milestone[];
  isTeacher: boolean;
  theme?: 'light' | 'dark';
  getUnitProgress: (m: Milestone) => number;
  saveCurriculumState: (updated: Milestone[]) => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export default function MilestonesPanel({
  milestones,
  isTeacher,
  theme = 'dark',
  getUnitProgress,
  saveCurriculumState,
  showToast
}: MilestonesPanelProps) {
  // Inline editing states for Milestone Cards
  const [editingMilestoneCardId, setEditingMilestoneCardId] = useState<string | null>(null);
  const [editMilestoneCardTitle, setEditMilestoneCardTitle] = useState<string>('');
  const [editMilestoneCardTimePlan, setEditMilestoneCardTimePlan] = useState<string>('');
  const [editMilestoneCardTargets, setEditMilestoneCardTargets] = useState<string>('');

  return (
    <div className={`p-6 space-y-6 ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#0B1220] text-white'}`} id="milestones-dashboard-panel">
      <div className={`border-b ${theme === 'light' ? 'border-slate-300' : 'border-[#243044]'} pb-3 flex justify-between items-center`}>
        <div>
          <h3 className={`text-base font-black ${theme === 'light' ? 'text-slate-900' : 'text-[#E4E9F2]'}`}>🐍 Earned Key Milestones</h3>
          <p className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-[#8B96AB]'} mt-1`}>
            Your accomplishments on the GCSE path are calculated automatically as you complete activities and pass Mock Exam items.
          </p>
        </div>
        {isTeacher && (
          <span className="px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-black rounded-lg">
            Teacher Authoring Enabled
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {milestones.map((m, idx) => {
          const percent = getUnitProgress(m);
          const isEarned = percent === 100;
          const isEditingCard = editingMilestoneCardId === m.id;

          if (isEditingCard && isTeacher) {
            return (
              <div key={m.id} className={`p-5 rounded-2xl border ${theme === 'light' ? 'bg-white border-blue-500 text-slate-900' : 'bg-[#182236] border-blue-500/50 text-white'} shadow-xl space-y-4`}>
                <div className={`flex justify-between items-center border-b ${theme === 'light' ? 'border-slate-200' : 'border-[#243044]'} pb-2`}>
                  <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">
                    Edit Milestone {idx + 1}
                  </span>
                  <button onClick={() => setEditingMilestoneCardId(null)} className={theme === 'light' ? 'text-slate-400 hover:text-slate-700' : 'text-gray-400 hover:text-white'}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className={`text-[9px] font-black uppercase ${theme === 'light' ? 'text-slate-500' : 'text-[#8B96AB]'} tracking-widest block`}>Milestone Title</label>
                    <input
                      type="text"
                      value={editMilestoneCardTitle}
                      onChange={(e) => setEditMilestoneCardTitle(e.target.value)}
                      className={`w-full ${theme === 'light' ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-[#0A0F1C] border-[#243044] text-white'} border rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className={`text-[9px] font-black uppercase ${theme === 'light' ? 'text-slate-500' : 'text-[#8B96AB]'} tracking-widest block`}>Time Plan Schedule</label>
                    <input
                      type="text"
                      value={editMilestoneCardTimePlan}
                      onChange={(e) => setEditMilestoneCardTimePlan(e.target.value)}
                      className={`w-full ${theme === 'light' ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-[#0A0F1C] border-[#243044] text-white'} border rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none`}
                      placeholder="e.g., Weeks 1–2"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className={`text-[9px] font-black uppercase ${theme === 'light' ? 'text-slate-500' : 'text-[#8B96AB]'} tracking-widest block`}>Targets (One per line)</label>
                    <textarea
                      value={editMilestoneCardTargets}
                      onChange={(e) => setEditMilestoneCardTargets(e.target.value)}
                      rows={4}
                      className={`w-full ${theme === 'light' ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-[#0A0F1C] border-[#243044] text-white'} border rounded-xl p-2.5 text-xs focus:border-blue-500 focus:outline-none font-sans`}
                      placeholder="Add core goals..."
                    />
                  </div>
                </div>

                <div className={`flex justify-end gap-2 pt-2 border-t ${theme === 'light' ? 'border-slate-200' : 'border-[#243044]/40'}`}>
                  <button
                    onClick={() => setEditingMilestoneCardId(null)}
                    className={`px-3 py-1.5 ${theme === 'light' ? 'bg-slate-200 hover:bg-slate-300 text-slate-700' : 'bg-[#121A2B] hover:bg-[#1A253D] text-gray-400 hover:text-white'} text-[11px] font-bold rounded-lg`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      const next = [...milestones];
                      const mIdx = next.findIndex(x => x.id === m.id);
                      if (mIdx > -1) {
                        next[mIdx] = {
                          ...next[mIdx],
                          title: editMilestoneCardTitle.trim(),
                          timePlan: editMilestoneCardTimePlan.trim(),
                          targets: editMilestoneCardTargets.split('\n').map(t => t.trim()).filter(Boolean)
                        };
                        await saveCurriculumState(next);
                        setEditingMilestoneCardId(null);
                        showToast('Milestone card saved & synced successfully!');
                      }
                    }}
                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-extrabold rounded-lg shadow-md"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div 
              key={m.id}
              className={`p-5 rounded-2xl border transition-all shadow-xs hover:shadow-md ${
                isEarned 
                  ? theme === 'light'
                    ? 'bg-gradient-to-br from-emerald-50/80 to-white border-emerald-300 text-slate-900 shadow-md ring-1 ring-emerald-500/20'
                    : 'bg-[#182236] border-[#243044] text-white shadow-xl' 
                  : theme === 'light'
                    ? 'bg-white border-slate-200 text-slate-900'
                    : 'bg-[#111C30]/80 border-[#1E293B] text-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black border ${
                  isEarned 
                    ? theme === 'light' ? 'bg-emerald-100 border-emerald-200 text-emerald-600' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                    : theme === 'light' ? 'bg-blue-50 border-blue-100 text-blue-600' : 'bg-[#182236] border-[#243044] text-[#8B96AB]'
                }`}>
                  {isEarned ? <Award className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                </div>
                
                <div className="flex items-center gap-2">
                  {isTeacher && (
                    <button
                      onClick={() => {
                        setEditingMilestoneCardId(m.id);
                        setEditMilestoneCardTitle(m.title);
                        setEditMilestoneCardTimePlan(m.timePlan);
                        setEditMilestoneCardTargets((m.targets || []).join('\n'));
                      }}
                      className={`p-1.5 rounded-lg transition-all cursor-pointer border ${
                        theme === 'light'
                          ? 'bg-blue-50 hover:bg-blue-600 hover:text-white border-blue-200 text-blue-600'
                          : 'bg-blue-500/10 hover:bg-blue-600 hover:text-white border-blue-500/20 text-blue-400'
                      }`}
                      title="Edit Milestone Title, Schedule, and Objectives"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                  )}
                  <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                    theme === 'light'
                      ? 'bg-slate-100 border-slate-200 text-slate-600'
                      : 'bg-[#182236] border-[#243044] text-[#8B96AB]'
                  } tracking-wider`}>
                    Level {idx + 1}
                  </span>
                </div>
              </div>

              <h4 className={`text-sm font-black ${theme === 'light' ? 'text-slate-900' : 'text-[#E4E9F2]'}`}>{m.title} Badge</h4>
              
              <div className="mt-2.5 space-y-1">
                <span className={`text-[10px] uppercase font-black ${theme === 'light' ? 'text-slate-400' : 'text-[#64748B]'} block tracking-wider`}>Core Objectives:</span>
                <ul className={`list-disc pl-4 space-y-0.5 text-xs ${theme === 'light' ? 'text-slate-600' : 'text-[#94A3B8]'} line-clamp-3 leading-relaxed`}>
                  {m.targets.map((tgt, tIdx) => (
                    <li key={tIdx} title={tgt}>{tgt}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1E293B] space-y-1.5">
                <div className="flex justify-between text-[11px] font-extrabold">
                  <span className={isEarned ? 'text-emerald-600 dark:text-emerald-400' : theme === 'light' ? 'text-slate-500' : 'text-[#8B96AB]'}>
                    {isEarned ? 'Earned & Verified ✓' : 'Requirements In Progress'}
                  </span>
                  <span className={isEarned ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'}>{percent}% Done</span>
                </div>
                <div className={`w-full ${theme === 'light' ? 'bg-slate-100 border border-slate-200' : 'bg-[#0A0F1C]'} rounded-full h-2 overflow-hidden`}>
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${
                      isEarned 
                        ? 'bg-emerald-500' 
                        : theme === 'light' ? 'bg-blue-600' : 'bg-blue-500'
                    }`} 
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
