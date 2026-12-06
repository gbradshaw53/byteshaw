import React, { useState, useEffect } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Milestone, TimePlanRow, ExamQuestion, Submission } from './curriculumData';
import { ModuleListColumn } from './ModuleListColumn';
import { PathPanelIde } from './PathPanelIde';
import { copyCodeForOneNote } from './pythonClipboardUtils';
import { PathPanelTaskEditForm } from './PathPanelTaskEditForm';
import { PathPanelTaskViewer } from './PathPanelTaskViewer';
import { getSchoolId } from './gcsePythonUtils';

export interface GradingResult {
  score: number;
  max: number;
  feedback: string;
  suggestions: string;
  // Set when the AI examiner API couldn't actually be reached — score/
  // feedback are meaningless placeholders in that case (previously a
  // fabricated near-full mark with generic praise, regardless of what the
  // student actually wrote) and must NOT be shown as a real grade.
  isError?: boolean;
}

/** A rough stand-in for the real AI judgement, used only when the AI check
 *  itself couldn't be reached at all — not a replacement for it. Tries the
 *  task's sample output and hints as regex/substring patterns against what
 *  the program actually printed, then falls back to the lenient "did it
 *  print something real, with no error" heuristic — good enough to not
 *  leave a student whose device can't reach the checker right now looking
 *  completely stuck. See pyBasicsApi.ts's regexFallbackCheck for the same
 *  shape used in the Python Basics widget. */
function regexFallbackCheck(sampleOutput: string | undefined, hints: string[] | undefined, output: string): boolean {
  const trimmed = (output || '').trim();
  if (!trimmed) return false;
  if (/error|traceback/i.test(trimmed)) return false;
  for (const pattern of [sampleOutput, ...(hints || [])]) {
    if (!pattern) continue;
    try {
      if (new RegExp(pattern.trim(), 'i').test(trimmed)) return true;
    } catch { /* not a valid pattern — expected, these are prose hints */ }
  }
  return true;
}

interface PathPanelProps {
  isFullscreen?: boolean;
  theme?: 'dark' | 'light';
  milestones: Milestone[];
  timePlan: TimePlanRow[];
  submissions: Submission[];
  loggedInUser: string;
  activeMilestoneId: string;
  setActiveMilestoneId: (id: string) => void;
  activeTaskTab: 'lesson' | 'exercise' | 'challenge' | 'exam';
  setActiveTaskTab: (tab: 'lesson' | 'exercise' | 'challenge' | 'exam') => void;
  activeItemId: string;
  setActiveItemId: (id: string) => void;
  completedIds: string[];
  toggleCheckbox: (id: string, currentCode: string) => void;
  getUnitProgress: (m: Milestone) => number;
  isTeacher: boolean;
  codeContent: string;
  setCodeContent: (val: string) => void;
  saveDraft: (val: string) => void;
  errorLine: number | null;
  setErrorLine: (line: number | null) => void;

  terminalOutput: string;
  setTerminalOutput: React.Dispatch<React.SetStateAction<string>>;
  isWaitingForInput: boolean;
  currentTypedInput: string;
  setCurrentTypedInput: (val: string) => void;
  inputsToUse: string[];
  setInputsToUse: React.Dispatch<React.SetStateAction<string[]>>;
  inputsToUseRef: React.MutableRefObject<string[]>;
  isWaitingForInputRef: React.MutableRefObject<boolean>;
  handleInputSubmit?: (val: string) => void;
  handleResetExercise?: () => void;
  runPythonScript: (currentInputs: string[]) => Promise<void>;
  isRunning: boolean;
  handleRunClick: () => Promise<void>;
  isGrading: boolean;
  handleExamGrading: () => Promise<void>;
  gradingResult: GradingResult | null;

  virtualFiles?: Record<string, string>;
  setVirtualFiles?: React.Dispatch<React.SetStateAction<Record<string, string>>>;

  saveCurriculumState: (updated: Milestone[]) => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export default function PathPanel({
  isFullscreen = false,
  theme = 'dark',
  milestones,
  timePlan,
  submissions,
  loggedInUser,
  activeMilestoneId,
  setActiveMilestoneId,
  activeTaskTab,
  setActiveTaskTab,
  activeItemId,
  setActiveItemId,
  completedIds,
  toggleCheckbox,
  getUnitProgress,
  isTeacher,
  codeContent,
  setCodeContent,
  saveDraft,
  errorLine,
  setErrorLine,
  terminalOutput,
  setTerminalOutput,
  isWaitingForInput,
  currentTypedInput,
  setCurrentTypedInput,
  inputsToUse,
  setInputsToUse,
  inputsToUseRef,
  isWaitingForInputRef,
  handleInputSubmit,
  handleResetExercise,
  runPythonScript,
  isRunning,
  handleRunClick,
  isGrading,
  handleExamGrading,
  gradingResult,
  virtualFiles,
  setVirtualFiles,
  saveCurriculumState,
  showToast
}: PathPanelProps) {
  const [isEditingActiveItem, setIsEditingActiveItem] = useState<boolean>(false);
  const [isSavingLive, setIsSavingLive] = useState<boolean>(false);
  const [activeItemEditTitle, setActiveItemEditTitle] = useState<string>('');
  const [activeItemEditText, setActiveItemEditText] = useState<string>('');
  const [activeItemEditCode, setActiveItemEditCode] = useState<string>('');
  const [activeItemEditMedia, setActiveItemEditMedia] = useState<string>('');
  const [justCopiedForOneNote, setJustCopiedForOneNote] = useState(false);
  const [isAiTutorLoading, setIsAiTutorLoading] = useState(false);
  const [aiTutorHint, setAiTutorHint] = useState<string | null>(null);
  // Which help stage the next click asks for: 1 nudge, 2 next step, 3 outline.
  const [aiTutorStage, setAiTutorStage] = useState(1);
  const [isGuidanceOpen, setIsGuidanceOpen] = useState(false);
  const [isInstructionPreview, setIsInstructionPreview] = useState(false);

  // "Submit & check": the AI's verdict on this task (restored from the
  // student's saved submission when they come back to it).
  const [isChecking, setIsChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{ passed: boolean; feedback: string; at?: number; checkFailed?: boolean } | null>(null);

  useEffect(() => {
    setAiTutorHint(null);
    setAiTutorStage(1);
    setIsGuidanceOpen(false);
    setIsInstructionPreview(false);
    const saved = submissions.find((s) => s.studentEmail === loggedInUser && s.itemId === activeItemId && s.milestoneId === activeMilestoneId);
    setCheckResult(saved && typeof saved.aiPassed === 'boolean' && saved.feedback
      ? { passed: saved.aiPassed, feedback: saved.feedback, at: saved.aiCheckedAt }
      : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeItemId]);

  const handleSubmitCheck = async () => {
    if (!activeItem || !('instructions' in activeItem)) return;
    if (!codeContent.trim()) { setCheckResult({ passed: false, feedback: 'Write your program first, run it to test it, then submit it to be checked.' }); return; }
    setIsChecking(true);
    try {
      // ByteShaw: checked here in the browser (no AI marking yet; AI must run in London).
      const passed = regexFallbackCheck(activeItem.sampleOutput, activeItem.hints, terminalOutput);
      const feedback = passed
        ? 'Your program runs and prints output. Compare it with the sample output: if it matches, the task is done.'
        : 'Run your program first (and fix any errors), then check again.';
      setCheckResult({ passed, feedback, at: Date.now() });
      if (passed) {
        showToast('✅ Checked - task complete!', 'success');
        if (!completedIds.includes(activeItemId)) toggleCheckbox(activeItemId, codeContent);
      }
    } catch (err) {
      setCheckResult({ passed: regexFallbackCheck(activeItem.sampleOutput, activeItem.hints, terminalOutput), checkFailed: true, feedback: err instanceof Error ? err.message : 'Could not check your work just now.' });
    } finally {
      setIsChecking(false);
    }
  };

  const handleGetAiHint = async () => {
    if (!activeItem) return;
    setIsAiTutorLoading(true);
    try {
      // ByteShaw: no AI tutor yet; show the task's own hints, one more each time.
      const hints = activeItem.hints || [];
      const shown = hints.slice(0, aiTutorStage);
      setAiTutorHint(shown.length ? shown.map((h, i) => `Hint ${i + 1}: ${h}`).join('\n\n') : 'There are no hints for this task. Read the instructions again, and compare your output with the sample output.');
      setAiTutorStage((s) => Math.min(Math.max(hints.length, 1), s + 1));
      setIsGuidanceOpen(true);
    } catch (err) {
      setAiTutorHint(err instanceof Error && err.message ? err.message : 'The tutor could not answer just now - try again in a moment.');
      setIsGuidanceOpen(true);
    } finally {
      setIsAiTutorLoading(false);
    }
  };

  const handleCopyForOneNote = async () => {
    const success = await copyCodeForOneNote(codeContent);
    if (success) {
      setJustCopiedForOneNote(true);
      showToast('Code copied — paste into OneNote to keep the formatting!', 'success');
      setTimeout(() => setJustCopiedForOneNote(false), 2000);
    } else {
      showToast('Could not copy code to the clipboard.', 'error');
    }
  };

  const currentUnit = milestones.find(m => m.id === activeMilestoneId) || milestones[0];

  const activeTasks = (() => {
    if (!currentUnit) return [];
    const exercises = currentUnit.exercises || [];
    if (activeTaskTab === 'lesson') return exercises.filter(e => e.type === 'lesson');
    if (activeTaskTab === 'exercise') return exercises.filter(e => e.type === 'exercise');
    if (activeTaskTab === 'challenge') return exercises.filter(e => e.type === 'challenge');
    return currentUnit.examQuestions || [];
  })();

  const activeItem = (() => {
    if (!currentUnit) return null;
    if (activeTaskTab === 'exam') {
      return (currentUnit.examQuestions || []).find(q => q.id === activeItemId);
    }
    return (currentUnit.exercises || []).find(e => e.id === activeItemId);
  })();

  return (
    <div className={`grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x ${theme === 'light' ? 'divide-slate-200 bg-slate-50/50' : 'divide-[#243044] bg-transparent'} ${isFullscreen ? 'min-h-[calc(100vh-140px)]' : ''}`} id="path-3col-layout">

      <ModuleListColumn
        isFullscreen={isFullscreen}
        theme={theme}
        milestones={milestones}
        timePlan={timePlan}
        activeMilestoneId={activeMilestoneId}
        setActiveMilestoneId={setActiveMilestoneId}
        setActiveTaskTab={setActiveTaskTab}
        setActiveItemId={setActiveItemId}
        getUnitProgress={getUnitProgress}
        setIsEditingActiveItem={setIsEditingActiveItem}
        submissions={submissions}
        loggedInUser={loggedInUser}
        showToast={showToast}
      />

      {/* COLUMN 2: Sandbox Workspace */}
      <div className={`${isFullscreen ? 'lg:col-span-10 p-6 lg:p-8 space-y-6 lg:space-y-7 flex flex-col' : 'lg:col-span-9 p-6 lg:p-8 space-y-6 lg:space-y-7'}`}>
        <div className={`flex items-center justify-between border-b pb-4 ${theme === 'light' ? 'border-slate-200' : 'border-[#243044]'}`}>
          <div>
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest block">Selected Lesson Module</span>
            <h3 className={`text-base sm:text-lg font-black mt-1 ${theme === 'light' ? 'text-slate-900' : 'text-[#E4E9F2]'}`}>{currentUnit?.title || 'Module'}</h3>
           {currentUnit?.targets && currentUnit.targets.length > 0 && (
              <ul className={`list-disc pl-4 mt-2 space-y-1 text-xs font-medium ${theme === 'light' ? 'text-slate-600' : 'text-[#8B96AB]'}`}>
                {currentUnit.targets.map((target, idx) => (
                  <li key={idx}>{target}</li>
                ))}
              </ul>
            )}
          </div>

          <div className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold ${
            theme === 'light'
              ? 'bg-slate-100 border-slate-200 text-slate-700'
              : 'bg-[#121A2B] border-[#243044] text-[#8B96AB]'
          }`}>
            Unit Completion: <strong className={`font-black ml-1 ${theme === 'light' ? 'text-blue-600' : 'text-[#E4E9F2]'}`}>{currentUnit ? getUnitProgress(currentUnit) : 0}%</strong>
          </div>
        </div>

        {/* Tasks Subtabs selection */}
        <div className={`inline-flex flex-wrap p-1.5 rounded-xl border gap-1 shadow-sm ${
          theme === 'light'
            ? 'bg-slate-200/80 border-slate-300'
            : 'bg-[#0F172A] border-[#1E293B]'
        }`}>
          {(['lesson', 'exercise', 'challenge', 'exam'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setActiveTaskTab(tab);
                const list = tab === 'exam'
                  ? (currentUnit?.examQuestions || [])
                  : (currentUnit?.exercises || []).filter(e => e.type === tab);
                if (list && list.length > 0) {
                  setActiveItemId(list[0].id);
                }
                setIsEditingActiveItem(false);
              }}
              className={`px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeTaskTab === tab
                  ? 'bg-blue-600 text-white shadow-md'
                  : theme === 'light'
                    ? 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                    : 'text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/60'
              }`}
            >
              {tab === 'lesson' && 'Lesson Practice'}
              {tab === 'exercise' && 'Follow-Up'}
              {tab === 'challenge' && 'Gold Challenges'}
              {tab === 'exam' && 'Exam Practice'}
            </button>
          ))}
        </div>

        {/* Active Tasks select grid */}
        {activeTasks.length === 0 ? (
          <div className={`p-5 text-center border rounded-xl text-xs ${
            theme === 'light'
              ? 'bg-white border-slate-200 text-slate-500'
              : 'bg-[#0F172A] border-[#1E293B] text-[#94A3B8]'
          }`}>
            No activities configured under this sub-category.
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2.5">
            {activeTasks.map(item => {
              const isSelected = activeItemId === item.id;
              const isComplete = completedIds.includes(item.id);

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveItemId(item.id);
                    setIsEditingActiveItem(false);
                  }}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 shadow-sm ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-500 font-bold shadow-md'
                      : theme === 'light'
                        ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                        : 'bg-[#0F172A] hover:bg-[#152033] border-[#1E293B] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  <span className="text-xs font-extrabold truncate">{item.title}</span>
                  {isComplete ? (
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-emerald-500'}`} />
                  ) : (
                    <div className={`w-3.5 h-3.5 rounded-full border shrink-0 ${isSelected ? 'border-white/60' : 'border-slate-500/50'}`} />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Instruction Panel */}
        {activeItem && (
          isEditingActiveItem && isTeacher ? (
            <PathPanelTaskEditForm
              theme={theme}
              activeItemEditTitle={activeItemEditTitle}
              setActiveItemEditTitle={setActiveItemEditTitle}
              activeItemEditText={activeItemEditText}
              setActiveItemEditText={setActiveItemEditText}
              activeItemEditCode={activeItemEditCode}
              setActiveItemEditCode={setActiveItemEditCode}
              activeItemEditMedia={activeItemEditMedia}
              setActiveItemEditMedia={setActiveItemEditMedia}
              isSavingLive={isSavingLive}
              setIsSavingLive={setIsSavingLive}
              setIsEditingActiveItem={setIsEditingActiveItem}
              showToast={showToast}
              milestones={milestones}
              currentUnit={currentUnit}
              activeMilestoneId={activeMilestoneId}
              activeTaskTab={activeTaskTab}
              activeItemId={activeItemId}
              activeItem={activeItem}
              saveCurriculumState={saveCurriculumState}
              setCodeContent={setCodeContent}
              saveDraft={saveDraft}
            />
          ) : (
            <PathPanelTaskViewer
              theme={theme}
              activeTaskTab={activeTaskTab}
              activeItem={activeItem}
              activeItemId={activeItemId}
              handleResetExercise={handleResetExercise}
              isTeacher={isTeacher}
              setActiveItemEditTitle={setActiveItemEditTitle}
              setActiveItemEditText={setActiveItemEditText}
              setActiveItemEditCode={setActiveItemEditCode}
              setActiveItemEditMedia={setActiveItemEditMedia}
              setIsEditingActiveItem={setIsEditingActiveItem}
              toggleCheckbox={toggleCheckbox}
              codeContent={codeContent}
              completedIds={completedIds}
              isAiTutorLoading={isAiTutorLoading}
              handleGetAiHint={handleGetAiHint}
              aiTutorHint={aiTutorHint}
              aiTutorStage={aiTutorStage}
              isChecking={isChecking}
              checkResult={checkResult}
              handleSubmitCheck={handleSubmitCheck}
            />
          )
        )}

        {/* IDE Container */}
        <PathPanelIde
          isFullscreen={isFullscreen}
          theme={theme}
          activeTaskTab={activeTaskTab}
          taskBadge={activeTaskTab === 'exam' ? 'GCSE MOCK BOARD QUESTION' : `${activeTaskTab.toUpperCase()} LABS`}
          taskTitle={activeItem?.title}
          taskDescription={activeItem ? ('instructions' in activeItem ? activeItem.instructions : (activeItem as ExamQuestion).questionText) : undefined}
          taskMarkScheme={activeItem && 'markScheme' in activeItem ? (activeItem as ExamQuestion).markScheme : undefined}
          codeContent={codeContent}
          setCodeContent={setCodeContent}
          saveDraft={saveDraft}
          errorLine={errorLine}
          setErrorLine={setErrorLine}
          terminalOutput={terminalOutput}
          isWaitingForInput={isWaitingForInput}
          currentTypedInput={currentTypedInput}
          setCurrentTypedInput={setCurrentTypedInput}
          inputsToUse={inputsToUse}
          setInputsToUse={setInputsToUse}
          inputsToUseRef={inputsToUseRef}
          isWaitingForInputRef={isWaitingForInputRef}
          runPythonScript={runPythonScript}
          isRunning={isRunning}
          handleRunClick={handleRunClick}
          isGrading={isGrading}
          handleExamGrading={handleExamGrading}
          handleCopyForOneNote={handleCopyForOneNote}
          justCopiedForOneNote={justCopiedForOneNote}
          virtualFiles={virtualFiles}
          setVirtualFiles={setVirtualFiles}
          showToast={showToast}
          activeMilestoneId={activeMilestoneId}
          handleInputSubmit={handleInputSubmit}
          handleResetExercise={handleResetExercise}
        />

        {/* AI report board */}
        {gradingResult && gradingResult.isError && (
          <div className="bg-red-950/20 border border-red-500/30 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-red-400" />
              <span className="font-black text-xs text-red-300 uppercase tracking-widest">Grading unavailable</span>
            </div>
            <p className="text-xs text-[#E4E9F2]">
              Couldn't reach the GCSE examiner AI, so your code was <strong>not graded</strong> — no mark has been recorded for this attempt.
              Check your connection and click Submit for AI Grading again.
            </p>
          </div>
        )}

        {gradingResult && !gradingResult.isError && (
          <div className="bg-gradient-to-br from-indigo-950/20 to-purple-950/20 border border-purple-500/20 rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-center border-b border-purple-500/10 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                <span className="font-black text-xs text-purple-300 uppercase tracking-widest">Mock examiner grade report</span>
              </div>
              <span className="px-2.5 py-0.5 bg-purple-500/20 text-purple-300 rounded-full font-black text-xs border border-purple-500/30 font-mono">
                {gradingResult.score < 0 ? `Mark it yourself (${gradingResult.max} marks)` : `${gradingResult.score} / ${gradingResult.max} marks`}
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="text-[#E4E9F2]">
                <strong className="text-purple-300">Detailed Board Feedback: </strong>
                {gradingResult.feedback}
              </div>
              {gradingResult.suggestions && (
                <div className="text-[#8B96AB] bg-[#0A0F1C]/40 p-2.5 rounded-lg border border-[#243044]">
                  <strong className="text-amber-400">GCSE Improvement Pointer: </strong>
                  {gradingResult.suggestions}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
