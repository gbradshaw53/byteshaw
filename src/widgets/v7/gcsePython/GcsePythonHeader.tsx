import React, { useState } from 'react';
import { Award, Compass, Users, Settings, GraduationCap, ChevronDown, ChevronUp, Sliders, Info, Sun, Moon, FileDown, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Milestone } from './curriculumData';

interface GcsePythonHeaderProps {
  isTeacher: boolean;
  externalIsTeacherMode: boolean;
  setIsTeacher: (val: boolean) => void;
  activeTab: 'path' | 'milestones' | 'classes' | 'curriculum_editor';
  setActiveTab: (tab: 'path' | 'milestones' | 'classes' | 'curriculum_editor') => void;
  overallProgress: number;
  currentUnit: Milestone | undefined;
  toastMessage: { text: string; type: string } | null;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  theme?: 'dark' | 'light';
  setTheme?: (theme: 'dark' | 'light') => void;
  /** Prints/exports the whole programme (every milestone's targets and labs) as a PDF — see the Options panel button below. Optional: omitted, the button just doesn't render. */
  onExportProgrammePdf?: () => void;
  /** Pupils: opens their My progress window (targets, charts, feedback). */
  onOpenMyProgress?: () => void;
}

export const GcsePythonHeader: React.FC<GcsePythonHeaderProps> = ({
  isTeacher,
  externalIsTeacherMode,
  setIsTeacher,
  activeTab,
  setActiveTab,
  overallProgress,
  currentUnit,
  toastMessage,
  showToast,
  theme = 'dark',
  setTheme,
  onExportProgrammePdf,
  onOpenMyProgress,
}) => {
  const [isOptionsPanelOpen, setIsOptionsPanelOpen] = useState(false);

  return (
    <>
      {/* Central Toast Notifications */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[99999] flex items-center gap-2.5 px-6 py-3 rounded-2xl shadow-2xl border backdrop-blur-md ${
              toastMessage.type === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/60 text-emerald-100 shadow-emerald-950/60'
                : toastMessage.type === 'error'
                  ? 'bg-rose-950/95 border-rose-500/60 text-rose-100 shadow-rose-950/60'
                  : 'bg-blue-950/95 border-blue-500/60 text-blue-100 shadow-blue-950/60'
            }`}
          >
            <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              toastMessage.type === 'success' ? 'bg-emerald-400 animate-pulse' : toastMessage.type === 'error' ? 'bg-rose-400' : 'bg-blue-400'
            }`} />
            <span className="text-xs font-black tracking-wide">{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* COMPACT UNCLUTTERED TOP HEADER BAR */}
      <div className={`${theme === 'light' ? 'bg-white border-slate-200' : 'bg-[#0F172A] border-[#1E293B]'} border-b px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs`}>
        
        {/* Left: Title & Quick Progress Badge */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500 shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-sm font-black tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                🐍 GCSE Python Labs
              </h2>
              <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[9px] font-black rounded-full uppercase tracking-wider">
                {overallProgress}% Complete
              </span>
              {isTeacher && (
                <span className="hidden sm:inline-flex px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-black rounded-full uppercase">
                  Staff
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Clean Navigation Tabs */}
        <div className={`flex items-center gap-1 p-1 rounded-xl border ${theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-[#111C30] border-[#1E293B]'}`}>
          <button
            onClick={() => setActiveTab('path')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'path'
                ? 'bg-blue-600 text-white shadow-md'
                : theme === 'light' ? 'text-slate-600 hover:text-slate-900' : 'text-[#8B96AB] hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Learning Path</span>
          </button>
          <button
            onClick={() => setActiveTab('milestones')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'milestones'
                ? 'bg-blue-600 text-white shadow-md'
                : theme === 'light' ? 'text-slate-600 hover:text-slate-900' : 'text-[#8B96AB] hover:text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Key Milestones</span>
          </button>
          {onOpenMyProgress && (
            <button
              type="button"
              onClick={onOpenMyProgress}
              title="My targets, charts and feedback from my teacher"
              className="px-3.5 py-1.5 rounded-lg text-xs font-black cursor-pointer flex items-center gap-1.5 text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 shadow-md"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>My Progress</span>
            </button>
          )}
          {isTeacher && (
            <>
              <button
                onClick={() => setActiveTab('classes')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'classes'
                    ? 'bg-blue-600 text-white shadow-md'
                    : theme === 'light' ? 'text-slate-600 hover:text-slate-900' : 'text-[#8B96AB] hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Class Submissions</span>
                <span className="sm:hidden">Submissions</span>
              </button>
              <button
                onClick={() => setActiveTab('curriculum_editor')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'curriculum_editor'
                    ? 'bg-amber-600 text-white shadow-md'
                    : theme === 'light' ? 'text-slate-600 hover:text-slate-900' : 'text-[#8B96AB] hover:text-white'
                }`}
              >
                <Settings className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Curriculum Builder</span>
                <span className="sm:hidden">Builder</span>
              </button>
            </>
          )}
        </div>

        {/* Right Actions: Segmented Theme Switcher & Options Panel */}
        <div className="flex items-center gap-2">
          {setTheme && (
            <div className={`flex items-center p-0.5 rounded-xl border ${
              theme === 'light' ? 'bg-slate-200/80 border-slate-300' : 'bg-[#111C30] border-[#1E293B]'
            }`}>
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-[#8B96AB] hover:text-white'
                }`}
                title="Switch to Light Theme"
              >
                <Sun className="w-3 h-3 text-amber-500" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-[#8B96AB] hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Switch to Dark Theme"
              >
                <Moon className="w-3 h-3 text-blue-300" />
                <span>Dark</span>
              </button>
            </div>
          )}

          {externalIsTeacherMode && (
            <button
              type="button"
              onClick={() => setIsOptionsPanelOpen(!isOptionsPanelOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                isOptionsPanelOpen
                  ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                  : theme === 'light'
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                    : 'bg-[#182236] hover:bg-[#243044] text-[#8B96AB] hover:text-[#E4E9F2] border-[#243044]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Options</span>
              {isOptionsPanelOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}
        </div>
      </div>

      {/* EXPANDABLE / SCROLLABLE OPTIONS & COURSE INFO PANEL */}
      <AnimatePresence>
        {externalIsTeacherMode && isOptionsPanelOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-[#0d1424] border-b border-[#243044]"
          >
            <div className="p-5 max-h-[320px] overflow-y-auto space-y-4 text-xs font-sans">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#182236] pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#8B96AB] uppercase tracking-widest text-[10px] font-black">GCSE Computer Science</span>
                    <span className="w-1 h-1 rounded-full bg-[#243044]" />
                    <span className="text-blue-400 font-bold">Python 3 Execution Environment</span>
                  </div>
                  <h3 className="text-sm font-extrabold text-white mt-1">Course Overview & Options Panel</h3>
                  {currentUnit?.description && (
                    <p className="text-xs text-[#8B96AB] mt-1 max-w-2xl leading-relaxed">
                      {currentUnit.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {onExportProgrammePdf && (
                    <button
                      onClick={onExportProgrammePdf}
                      title="Export the full programme (all milestones, targets, and labs) as a PDF"
                      className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl transition-all cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>Export Programme (PDF)</span>
                    </button>
                  )}
                  {externalIsTeacherMode && (
                    <button
                      onClick={() => {
                        setIsTeacher(!isTeacher);
                        showToast(`Switched role to ${!isTeacher ? 'Teacher Mode' : 'Student Mode'}`);
                      }}
                      className="px-4 py-2 bg-[#182236] hover:bg-[#243044] border border-[#243044] text-[#E4E9F2] text-xs font-black rounded-xl transition-all cursor-pointer"
                    >
                      Role: {isTeacher ? 'Teacher' : 'Student'}
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Detail */}
              <div className="bg-[#121A2B] p-4 rounded-2xl border border-[#182236] space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-[#E4E9F2]">
                  <span className="flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-blue-400" />
                    <span>GCSE Pathway Completion Progress</span>
                  </span>
                  <span className="text-blue-400 font-black">{overallProgress}% Complete</span>
                </div>
                <div className="w-full bg-[#182236] rounded-full h-2.5 overflow-hidden border border-[#243044]">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
