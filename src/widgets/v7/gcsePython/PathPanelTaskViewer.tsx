import React from 'react';
import { Edit, CheckCircle2, Circle, Sparkles, RotateCcw, Lightbulb, Bot, Loader2, Send, AlertTriangle } from 'lucide-react';
import { ExamQuestion, Exercise } from './curriculumData';
import { TaskMediaViewer } from './TaskMediaAttachment';
import RichTextRenderer from '../formatRenderer';

interface PathPanelTaskViewerProps {
  theme: 'dark' | 'light';
  activeTaskTab: 'lesson' | 'exercise' | 'challenge' | 'exam';
  activeItem: Exercise | ExamQuestion;
  activeItemId: string;
  handleResetExercise?: () => void;
  isTeacher: boolean;
  setActiveItemEditTitle: (value: string) => void;
  setActiveItemEditText: (value: string) => void;
  setActiveItemEditCode: (value: string) => void;
  setActiveItemEditMedia: (value: string) => void;
  setIsEditingActiveItem: (value: boolean) => void;
  toggleCheckbox: (id: string, currentCode: string) => void;
  codeContent: string;
  completedIds: string[];
  isAiTutorLoading: boolean;
  handleGetAiHint: () => void;
  aiTutorHint: string | null;
  /** Stage the next click asks for (1 nudge, 2 next step, 3 outline). */
  aiTutorStage?: number;
  /** "Submit & check" (exercises and challenges). */
  isChecking?: boolean;
  checkResult?: { passed: boolean; feedback: string; at?: number; checkFailed?: boolean } | null;
  handleSubmitCheck?: () => void;
}

/** Read-only view of the currently selected lesson/exercise/exam task, plus the AI tutor hint panel. */
export function PathPanelTaskViewer({
  theme,
  activeTaskTab,
  activeItem,
  activeItemId,
  handleResetExercise,
  isTeacher,
  setActiveItemEditTitle,
  setActiveItemEditText,
  setActiveItemEditCode,
  setActiveItemEditMedia,
  setIsEditingActiveItem,
  toggleCheckbox,
  codeContent,
  completedIds,
  isAiTutorLoading,
  handleGetAiHint,
  aiTutorHint,
  aiTutorStage = 1,
  isChecking = false,
  checkResult = null,
  handleSubmitCheck,
}: PathPanelTaskViewerProps) {
  const canCheck = !!handleSubmitCheck && (activeTaskTab === 'exercise' || activeTaskTab === 'challenge');
  const light = theme === 'light';
  const hintButtonLabel = !aiTutorHint ? 'Ask AI Tutor for a Hint' : aiTutorStage === 2 ? 'Still stuck? Next step' : 'Show me an outline';
  return (
    <div className={`border rounded-2xl p-5 space-y-3.5 shadow-sm ${
      theme === 'light'
        ? 'bg-white border-slate-200'
        : 'bg-[#121A2B]/60 border-[#243044]'
    }`}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-[9px] font-black bg-blue-500/10 text-blue-500 border border-blue-500/20 px-3 py-1 rounded-full uppercase tracking-wider">
          {activeTaskTab === 'exam' ? 'GCSE MOCK BOARD QUESTION' : `${activeTaskTab.toUpperCase()} LABS`}
        </span>
        <div className="flex items-center gap-2">
          {handleResetExercise && (
            <button
              onClick={handleResetExercise}
              className={`px-2.5 py-1 text-[10px] font-black rounded-lg border flex items-center gap-1 transition-all cursor-pointer shadow-xs ${
                theme === 'light'
                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200'
                  : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20'
              }`}
              title="Reset this exercise to the starting code template"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Code</span>
            </button>
          )}
          {isTeacher && (
            <button
              onClick={() => {
                setActiveItemEditTitle(activeItem.title);
                setActiveItemEditText('instructions' in activeItem ? activeItem.instructions : (activeItem as ExamQuestion).questionText);
                setActiveItemEditCode(activeItem.initialCode || '');
                setActiveItemEditMedia(activeItem.videoUrl || activeItem.mediaUrl || '');
                setIsEditingActiveItem(true);
              }}
              className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-white text-[10px] font-black rounded-lg border border-amber-500/20 flex items-center gap-1 transition-all cursor-pointer"
            >
              <Edit className="w-3 h-3" />
              <span>Edit Task</span>
            </button>
          )}
          <button
            onClick={() => toggleCheckbox(activeItemId, codeContent)}
            className="text-xs font-black text-blue-500 hover:text-blue-600 flex items-center gap-1.5 cursor-pointer px-2.5 py-1 rounded-lg hover:bg-blue-500/10 transition-all"
          >
            {completedIds.includes(activeItemId) ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Task Done</span>
              </>
            ) : (
              <>
                <Circle className="w-4 h-4 text-blue-400/60" />
                <span>Mark Done</span>
              </>
            )}
          </button>
        </div>
      </div>

      <h4 className={`text-sm sm:text-base font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{activeItem.title}</h4>

      {/* Optional Attached Instructional Video / Walkthrough */}
      {(activeItem.videoUrl || activeItem.mediaUrl) && (
        <TaskMediaViewer
          mediaUrl={activeItem.videoUrl || activeItem.mediaUrl}
          theme={theme}
          title="Video Walkthrough & Instructions"
        />
      )}

      <div className={`text-xs sm:text-sm leading-relaxed p-4 rounded-xl border ${
        theme === 'light'
          ? 'bg-slate-50 border-slate-200 text-slate-700 font-sans'
          : 'bg-[#0B1220] border-[#243044]/40 text-[#8B96AB]'
      }`}>
        <RichTextRenderer content={'instructions' in activeItem ? activeItem.instructions : (activeItem as ExamQuestion).questionText} />
      </div>

      {/* Submit & check: the AI checks the program against the task; a pass
          ticks it off, a miss offers targeted help. */}
      {canCheck && (
        <div className={`p-3.5 rounded-xl border ${light ? 'bg-emerald-50/50 border-emerald-200' : 'bg-[#0F1A17]/80 border-emerald-500/30'}`}>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <span className={`block text-xs font-black uppercase tracking-wide ${light ? 'text-emerald-950' : 'text-emerald-200'}`}>Finished? Submit it to be checked</span>
              <span className={`block text-[11px] ${light ? 'text-emerald-900/70' : 'text-emerald-200/60'}`}>Run your code first so the checker can see what it prints.</span>
            </div>
            <button type="button" onClick={handleSubmitCheck} disabled={isChecking}
              className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50 bg-emerald-600 hover:bg-emerald-700 text-white">
              {isChecking ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span>Checking…</span></>
                : <><Send className="w-3.5 h-3.5" /><span>{checkResult ? 'Check again' : 'Submit & check'}</span></>}
            </button>
          </div>
          {checkResult && !isChecking && (
            <div className={`mt-3 p-3 rounded-lg border text-xs leading-relaxed animate-in fade-in duration-200 ${
              checkResult.checkFailed
                ? light ? 'bg-white border-slate-300 text-slate-700' : 'bg-[#10141F] border-slate-600/40 text-slate-200'
                : checkResult.passed
                ? light ? 'bg-white border-emerald-300 text-emerald-950' : 'bg-[#0B1512] border-emerald-500/40 text-emerald-100'
                : light ? 'bg-white border-amber-300 text-amber-950' : 'bg-[#16130B] border-amber-500/40 text-amber-100'
            }`}>
              <strong className={`flex items-center gap-1.5 text-[11px] font-black uppercase mb-1 ${checkResult.checkFailed ? 'text-slate-500' : checkResult.passed ? 'text-emerald-600' : 'text-amber-600'}`}>
                {checkResult.checkFailed
                  ? <><AlertTriangle className="w-4 h-4" /> Couldn't check</>
                  : checkResult.passed ? <><CheckCircle2 className="w-4 h-4" /> Task complete</> : <><AlertTriangle className="w-4 h-4" /> Not quite yet</>}
              </strong>
              <div className="break-words"><RichTextRenderer content={checkResult.feedback} /></div>
              {!checkResult.passed && !checkResult.checkFailed && (
                <button type="button" onClick={handleGetAiHint} disabled={isAiTutorLoading}
                  className="mt-2.5 px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 bg-indigo-600 hover:bg-indigo-700 text-white">
                  {isAiTutorLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lightbulb className="w-3.5 h-3.5 text-amber-300" />}
                  <span>{!aiTutorHint ? 'Help me fix this' : 'More help'}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Interactive AI Code Tutor & Problem-Solving Hints */}
      <div className={`p-3.5 rounded-xl border transition-all ${
        theme === 'light'
          ? 'bg-indigo-50/50 border-indigo-200'
          : 'bg-[#0F172A]/80 border-indigo-500/30'
      }`}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-indigo-400" />
            <span className={`text-xs font-black uppercase tracking-wide ${
              theme === 'light' ? 'text-indigo-950' : 'text-indigo-200'
            }`}>
              Stuck or Unsure How to Start?
            </span>
          </div>

          <button
            type="button"
            onClick={handleGetAiHint}
            disabled={isAiTutorLoading}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50 ${
              theme === 'light'
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {isAiTutorLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing Code...</span>
              </>
            ) : (
              <>
                <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
                <span>{hintButtonLabel}</span>
              </>
            )}
          </button>
        </div>

        {/* AI Tutor Hint Output */}
        {aiTutorHint && (
          <div className={`mt-3 p-3 rounded-lg border text-xs leading-relaxed animate-in fade-in duration-200 ${
            theme === 'light'
              ? 'bg-white border-indigo-200 text-indigo-950 shadow-xs'
              : 'bg-[#0B101E] border-indigo-500/40 text-indigo-200'
          }`}>
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div className="min-w-0 break-words">
                <strong className="block text-[11px] font-black uppercase text-indigo-400 mb-0.5">
                  Tutor Guidance & Next Step:
                </strong>
                <RichTextRenderer content={aiTutorHint} />
              </div>
            </div>
          </div>
        )}
      </div>

      {'markScheme' in activeItem && (
        <div className={`rounded-xl p-4 border ${
          theme === 'light'
            ? 'bg-slate-100/60 border-slate-200 text-slate-700'
            : 'bg-[#182236]/30 border-[#243044] text-[#8B96AB]'
        }`}>
          <span className="text-[10px] font-bold block uppercase mb-1.5 text-blue-500">Mark Scheme:</span>
          <ul className="text-xs space-y-1 list-disc pl-4 font-mono">
            {(activeItem as ExamQuestion).markScheme.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
