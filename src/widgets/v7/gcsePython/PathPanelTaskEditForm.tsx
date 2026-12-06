import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { Milestone, ExamQuestion, Exercise } from './curriculumData';
import { TaskMediaEditor } from './TaskMediaAttachment';
import TaskMarkdownEditor from './TaskMarkdownEditor';
import PythonCodeEditor from '../python/PythonCodeEditor';

interface PathPanelTaskEditFormProps {
  theme: 'dark' | 'light';
  activeItemEditTitle: string;
  setActiveItemEditTitle: (value: string) => void;
  activeItemEditText: string;
  setActiveItemEditText: (value: string) => void;
  activeItemEditCode: string;
  setActiveItemEditCode: (value: string) => void;
  activeItemEditMedia: string;
  setActiveItemEditMedia: (value: string) => void;
  isSavingLive: boolean;
  setIsSavingLive: (value: boolean) => void;
  setIsEditingActiveItem: (value: boolean) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  milestones: Milestone[];
  currentUnit: Milestone | undefined;
  activeMilestoneId: string;
  activeTaskTab: 'lesson' | 'exercise' | 'challenge' | 'exam';
  activeItemId: string;
  activeItem: Exercise | ExamQuestion | undefined;
  saveCurriculumState: (updated: Milestone[]) => Promise<void>;
  setCodeContent: (val: string) => void;
  saveDraft: (val: string) => void;
}

/** "Live Task Template Architect" inline editor shown when a teacher edits the currently selected lesson/exercise/exam task. */
export function PathPanelTaskEditForm({
  theme,
  activeItemEditTitle,
  setActiveItemEditTitle,
  activeItemEditText,
  setActiveItemEditText,
  activeItemEditCode,
  setActiveItemEditCode,
  activeItemEditMedia,
  setActiveItemEditMedia,
  isSavingLive,
  setIsSavingLive,
  setIsEditingActiveItem,
  showToast,
  milestones,
  currentUnit,
  activeMilestoneId,
  activeTaskTab,
  activeItemId,
  activeItem,
  saveCurriculumState,
  setCodeContent,
  saveDraft,
}: PathPanelTaskEditFormProps) {
  return (
    <div className={`border-2 rounded-2xl p-5 space-y-4 shadow-xl ${
      theme === 'light'
        ? 'bg-white border-amber-500/60 shadow-amber-500/10'
        : 'bg-[#0F172A] border-amber-500/50'
    }`}>
      <div className="flex justify-between items-center border-b border-[#243044]/40 pb-3">
        <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" /> Live Task Template Architect
        </span>
        <button
          onClick={() => setIsEditingActiveItem(false)}
          className={`text-xs font-bold px-3 py-1 rounded-lg border transition-all cursor-pointer ${
            theme === 'light'
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
              : 'bg-[#182236] hover:bg-[#243044] text-slate-300 hover:text-white border-[#243044]'
          }`}
        >
          Cancel
        </button>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className={`text-[10px] font-black uppercase tracking-widest block ${
            theme === 'light' ? 'text-slate-700' : 'text-slate-300'
          }`}>Task Title</label>
          <input
            type="text"
            value={activeItemEditTitle}
            onChange={(e) => setActiveItemEditTitle(e.target.value)}
            className={`w-full rounded-xl p-3 text-xs font-bold transition-all border focus:outline-none focus:ring-2 focus:ring-amber-500/40 caret-amber-400 ${
              theme === 'light'
                ? 'bg-slate-50 text-slate-900 border-slate-300 placeholder-slate-400 focus:bg-white'
                : 'bg-[#1E293B] text-white border-slate-700 placeholder-slate-400 focus:border-amber-400'
            }`}
            style={{ color: theme === 'light' ? '#0f172a' : '#ffffff', backgroundColor: theme === 'light' ? '#f8fafc' : '#1e293b', caretColor: theme === 'light' ? '#0f172a' : '#fbbf24' }}
          />
        </div>

        <TaskMarkdownEditor
          value={activeItemEditText}
          onChange={setActiveItemEditText}
          label="Instructions & Description (Markdown & Python Supported)"
          rows={5}
          theme={theme}
        />

        <div className="space-y-1.5">
          <label className={`text-[10px] font-black uppercase tracking-widest block ${
            theme === 'light' ? 'text-slate-700' : 'text-slate-300'
          }`}>Starter Python Code Template</label>
          <PythonCodeEditor
            value={activeItemEditCode}
            onChange={setActiveItemEditCode}
            theme={theme}
          />
        </div>

        {/* Media & Video Walkthrough Attachment */}
        <TaskMediaEditor
          mediaUrl={activeItemEditMedia}
          onChange={setActiveItemEditMedia}
          theme={theme}
          showToast={showToast}
        />
      </div>

      <div className="flex justify-end gap-2 pt-3 border-t border-[#243044]/40">
        <button
          type="button"
          disabled={isSavingLive}
          onClick={() => setIsEditingActiveItem(false)}
          className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
            theme === 'light'
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
              : 'bg-[#1B2438] hover:bg-[#243044] text-slate-300 hover:text-white border-[#243044]'
          }`}
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={isSavingLive}
          onClick={async () => {
            setIsSavingLive(true);
            try {
              const trimmedMedia = activeItemEditMedia.trim() || undefined;
              const targetUnitId = currentUnit?.id || activeMilestoneId;

              const next = milestones.map(m => {
                if (m.id === targetUnitId || m === currentUnit) {
                  if (activeTaskTab === 'exam') {
                    const updatedExamQuestions = (m.examQuestions || []).map(q => {
                      if (q.id === activeItemId || (activeItem && q.id === activeItem.id) || q.title === activeItem?.title) {
                        return {
                          ...q,
                          title: activeItemEditTitle.trim() || q.title,
                          questionText: activeItemEditText.trim(),
                          initialCode: activeItemEditCode,
                          videoUrl: trimmedMedia,
                          mediaUrl: trimmedMedia
                        };
                      }
                      return q;
                    });
                    return { ...m, examQuestions: updatedExamQuestions };
                  } else {
                    const updatedExercises = (m.exercises || []).map(e => {
                      if (e.id === activeItemId || (activeItem && e.id === activeItem.id) || e.title === activeItem?.title) {
                        return {
                          ...e,
                          title: activeItemEditTitle.trim() || e.title,
                          instructions: activeItemEditText.trim(),
                          initialCode: activeItemEditCode,
                          videoUrl: trimmedMedia,
                          mediaUrl: trimmedMedia
                        };
                      }
                      return e;
                    });
                    return { ...m, exercises: updatedExercises };
                  }
                }
                return m;
              });

              await saveCurriculumState(next);
              setIsEditingActiveItem(false);
              setCodeContent(activeItemEditCode);
              if (saveDraft) {
                saveDraft(activeItemEditCode);
              }
              showToast('Saved and synced live to school syllabus!', 'success');
            } catch (err) {
              console.error('Error saving live task:', err);
              showToast('Failed to save changes.', 'error');
            } finally {
              setIsSavingLive(false);
            }
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-black rounded-xl transition-all shadow-md shadow-blue-600/30 flex items-center gap-1.5 cursor-pointer active:scale-95"
        >
          {isSavingLive ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving & Syncing...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Save & Sync Live</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
