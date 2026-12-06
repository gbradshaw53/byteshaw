import { useState } from 'react';
import type { CurriculumBlock } from '../../../content/types';
import { setGcsePythonConfig, useCurriculum } from './useCurriculum';
import { useGcsePythonRunner } from './useGcsePythonRunner';
import PathPanel from './PathPanel';
import MilestonesPanel from './MilestonesPanel';
import { GcsePythonHeader } from './GcsePythonHeader';
import ProgressBackupBar from '../progress/ProgressBackupBar';

const THEME_KEY = 'gcse_python_theme';
/** There are no pupil accounts on ByteShaw: progress is kept in this browser under this name. */
const PUPIL = 'you';

/**
 * CompshawV7's "GCSE Python Milestone Labs", pupils' view only: units of
 * lessons, exercises, challenges and exam questions with a Python editor
 * (Skulpt, served by ByteShaw). Exercises are checked in the browser and exam
 * answers are self-marked against the mark scheme; nothing is sent anywhere.
 */
export default function GcsePythonApp({ block }: { block: CurriculumBlock }) {
  const instanceId = block.id;
  // Before useCurriculum loads: the school's own units, if the widget has them.
  setGcsePythonConfig(instanceId, block.gcsePythonData);

  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const setTheme = (next: 'dark' | 'light') => {
    setThemeState(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private browsing */
    }
  };
  const [activeTab, setActiveTab] = useState<'path' | 'milestones' | 'classes' | 'curriculum_editor'>('path');
  const [activeMilestoneId, setActiveMilestoneId] = useState('u1');
  const [activeTaskTab, setActiveTaskTab] = useState<'lesson' | 'exercise' | 'challenge' | 'exam'>('lesson');
  const [activeItemId, setActiveItemId] = useState('u1_ex1');

  const { milestones, timePlan, submissions, setSubmissions, completedIds, setCompletedIds, toastMessage, showToast, saveCurriculumState, saveDraft, toggleCheckbox, getUnitProgress, overallProgress } =
    useCurriculum(PUPIL, activeMilestoneId, activeItemId, activeTaskTab, false, instanceId);

  const currentUnit = milestones.find((m) => m.id === activeMilestoneId) || milestones[0];
  const activeItem = !currentUnit
    ? null
    : activeTaskTab === 'exam'
      ? (currentUnit.examQuestions || []).find((q) => q.id === activeItemId)
      : (currentUnit.exercises || []).find((e) => e.id === activeItemId);

  const runner = useGcsePythonRunner({
    instanceId,
    loggedInUser: PUPIL,
    activeMilestoneId,
    activeItemId,
    activeTaskTab,
    currentUnit,
    activeItem,
    submissions,
    setSubmissions,
    completedIds,
    setCompletedIds,
    saveDraft,
    showToast,
  });

  return (
    <div className={theme}>
      <section className={`gcsepy-widget w-full font-sans ${theme === 'light' ? 'gcsepy-light text-slate-900' : 'gcsepy-dark text-white'}`}>
        <div className={`${theme === 'light' ? 'border-slate-300 bg-slate-50' : 'border-[#1E293B] bg-[#0B1220]'} overflow-hidden rounded-2xl border`}>
          <div className="px-4 pt-4">
            <ProgressBackupBar />
          </div>
          <GcsePythonHeader
            isTeacher={false}
            externalIsTeacherMode={false}
            setIsTeacher={() => {}}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            overallProgress={overallProgress}
            currentUnit={currentUnit}
            toastMessage={toastMessage}
            showToast={showToast}
            theme={theme}
            setTheme={setTheme}
          />
          {activeTab === 'path' && (
            <PathPanel
              isFullscreen={false}
              theme={theme}
              milestones={milestones}
              timePlan={timePlan}
              submissions={submissions}
              loggedInUser={PUPIL}
              activeMilestoneId={activeMilestoneId}
              setActiveMilestoneId={setActiveMilestoneId}
              activeTaskTab={activeTaskTab}
              setActiveTaskTab={setActiveTaskTab}
              activeItemId={activeItemId}
              setActiveItemId={setActiveItemId}
              completedIds={completedIds}
              toggleCheckbox={toggleCheckbox}
              getUnitProgress={getUnitProgress}
              isTeacher={false}
              codeContent={runner.codeContent}
              setCodeContent={runner.setCodeContent}
              saveDraft={saveDraft}
              errorLine={runner.errorLine}
              setErrorLine={runner.setErrorLine}
              terminalOutput={runner.terminalOutput}
              setTerminalOutput={runner.setTerminalOutput}
              isWaitingForInput={runner.isWaitingForInput}
              currentTypedInput={runner.currentTypedInput}
              setCurrentTypedInput={runner.setCurrentTypedInput}
              inputsToUse={runner.inputsToUse}
              setInputsToUse={runner.setInputsToUse}
              inputsToUseRef={runner.inputsToUseRef}
              isWaitingForInputRef={runner.isWaitingForInputRef}
              handleInputSubmit={runner.handleInputSubmit}
              runPythonScript={runner.runPythonScript}
              isRunning={runner.isRunning}
              handleRunClick={runner.handleRunClick}
              handleResetExercise={runner.handleResetExercise}
              isGrading={runner.isGrading}
              handleExamGrading={runner.handleExamGrading}
              gradingResult={runner.gradingResult}
              virtualFiles={runner.virtualFiles}
              setVirtualFiles={runner.setVirtualFiles}
              saveCurriculumState={saveCurriculumState}
              showToast={showToast}
            />
          )}
          {activeTab === 'milestones' && (
            <MilestonesPanel milestones={milestones} theme={theme} getUnitProgress={getUnitProgress} saveCurriculumState={saveCurriculumState} isTeacher={false} showToast={showToast} />
          )}
        </div>
      </section>
    </div>
  );
}
