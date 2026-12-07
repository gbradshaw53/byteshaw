/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Cpu, UploadCloud, Check, ClipboardList, Sparkles, Languages } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { saveAssessmentScore, fetchRecordedScore } from '../../../../utils/assessmentScoreTracking';
import { markWidgetGenuinelyComplete } from '../../../../utils/markWidgetComplete';
import { isStaffRole } from '../../../../utils/userRoles';
import {
  COMPONENTS_QUIZ_MAX, COMPONENTS_MAX, COMPONENTS_QUESTIONS,
  VON_NEUMANN_QUIZ_MAX, VON_NEUMANN_QUESTIONS,
  FETCH_EXECUTE_QUIZ_MAX, FETCH_EXECUTE_STEPS_MAX, FETCH_EXECUTE_QUESTIONS,
  WRITTEN_QUESTION_MAX,
} from './cpuWalkthroughContent';
import { CpuComponentsPage } from './CpuComponentsPage';
import { VonNeumannPage } from './VonNeumannPage';
import { FetchExecutePage } from './FetchExecutePage';
import { CpuWalkthroughTeacherReview } from './CpuWalkthroughTeacherReview';

interface CpuWalkthroughWidgetProps {
  block: CurriculumBlock;
  isTeacherMode?: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange?: (points: number) => void;
  userRole?: string;
  sectionId?: string;
}

type PageKey = 'components' | 'von_neumann' | 'fetch_execute';
// Shared across all three pages' own Section types — Components and Von
// Neumann are structurally identical ('intro' | 'activity' | 'question'),
// Fetch-Execute adds a 4th ('ai_guide') the other two don't have, so this
// is the union of both rather than importing just one page's own alias,
// since this is the one place that needs to talk about all three pages'
// sections interchangeably.
type SectionKey = 'intro' | 'activity' | 'question' | 'ai_guide';

const SECTIONS: { key: SectionKey; label: string }[] = [
  { key: 'intro', label: 'Learn' },
  { key: 'activity', label: 'Activity' },
  { key: 'question', label: 'Exam Questions' },
];

// Fetch-Execute only — the AI Guide mode doesn't exist for Components/Von
// Neumann yet, so it isn't offered as a tab there (CpuComponentsPage/
// VonNeumannPage's own Section types don't even have an 'ai_guide' case to
// render for it).
const FETCH_EXECUTE_SECTIONS: { key: SectionKey; label: string }[] = [
  ...SECTIONS,
  { key: 'ai_guide', label: 'AI Guide' },
];

function getUserKey(): string {
  const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
  return loggedInUser && loggedInUser.trim()
    ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_')
    : 'guest_student';
}

const COMBINED_MAX = COMPONENTS_QUIZ_MAX + COMPONENTS_MAX + COMPONENTS_QUESTIONS.length * WRITTEN_QUESTION_MAX
  + VON_NEUMANN_QUIZ_MAX + VON_NEUMANN_QUESTIONS.length * WRITTEN_QUESTION_MAX
  + FETCH_EXECUTE_QUIZ_MAX + FETCH_EXECUTE_STEPS_MAX + FETCH_EXECUTE_QUESTIONS.length * WRITTEN_QUESTION_MAX;

/** GCSE Computer Science CPU walkthrough — three parts in the order this
 * topic is normally taught (Components, then Von Neumann architecture,
 * then the Fetch-Execute cycle), each broken into three smaller tabs
 * (Learn / Activity / Exam Question) rather than one long scrolling page.
 * Marks from all three parts are combined into one recorded score, same
 * architecture as Block Coding Basics (BlockCodingIntroWidget.tsx) —
 * auto-synced as the student works via saveAssessmentScore, with a floor
 * so a low local total on a fresh device can never undercut an already-
 * recorded mark.
 *
 * All three Page components are always mounted (just hidden when not the
 * active part) rather than swapped in/out, so switching between Learn/
 * Activity/Exam Question sub-tabs never re-triggers their own load effect
 * or loses in-memory state. */
export function CpuWalkthroughWidget({ block, isTeacherMode, onStudentScoreChange, userRole, sectionId }: CpuWalkthroughWidgetProps) {
  const [activePage, setActivePage] = useState<PageKey>('components');
  const [activeSection, setActiveSection] = useState<SectionKey>('intro');
  const [componentsScore, setComponentsScore] = useState(0);
  const [vonNeumannScore, setVonNeumannScore] = useState(0);
  const [fetchExecuteScore, setFetchExecuteScore] = useState(0);
  const [showReview, setShowReview] = useState(false);

  const baseStorageKey = `cs_cpu_walkthrough_${block.id}_${getUserKey()}`;
  // Chinese Support (Fetch-Execute page only for now — see FetchExecutePage.tsx's
  // own doc comments on why it's scoped there) — persisted per-student per-
  // widget so it stays on across visits once a student turns it on, same
  // "remember this student's own UI choice" pattern as other widgets'
  // localStorage toggles.
  const zhSupportKey = `${baseStorageKey}_zh_support`;
  const [showChineseSupport, setShowChineseSupport] = useState(() => safeLocalStorageGet(zhSupportKey) === 'true');
  const toggleChineseSupport = () => {
    setShowChineseSupport((prev) => {
      const next = !prev;
      safeLocalStorageSet(zhSupportKey, String(next));
      return next;
    });
  };
  const title = block.title || 'CPU Walkthrough: Components, Von Neumann & Fetch-Execute';
  const combinedEarned = componentsScore + vonNeumannScore + fetchExecuteScore;

  const marksSubmittedKey = `${baseStorageKey}_marksSubmitted`;
  const [marksSubmitted, setMarksSubmitted] = useState(() => safeLocalStorageGet(marksSubmittedKey) === 'true');
  // Real, awaited confirmation of the "Submit Marks" click — previously
  // syncMarks was fire-and-forget and marksSubmitted was set unconditionally
  // right after calling it, so the button flipped to "Marks Submitted" even
  // if the save itself silently failed (stale auth token, network issue),
  // identical to the QuizStudentView/BlockCodingIntroWidget/Flowchart
  // Practice fix earlier this session — same root cause class (the
  // isStaffRole checks below used to be a fragile userRole === 'student'/
  // !== 'student' comparison, which is what got this reported in the first
  // place: "CPU Walkthrough not recording marks").
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const highWaterMarkRef = useRef(0);
  const [floorLoaded, setFloorLoaded] = useState(false);
  useEffect(() => {
    if (isStaffRole(userRole)) { setFloorLoaded(true); return; }
    let active = true;
    fetchRecordedScore(block.id).then((existing) => {
      if (!active) return;
      if (existing) highWaterMarkRef.current = existing.earned;
      setFloorLoaded(true);
    });
    return () => { active = false; };
  }, [block.id, userRole]);

  const syncMarks = (markComplete?: boolean): Promise<{ success: boolean; error?: string }> => {
    if (isStaffRole(userRole)) return Promise.resolve({ success: false, error: 'Not signed in as a student' });
    if (combinedEarned < highWaterMarkRef.current) return Promise.resolve({ success: false, error: 'Not higher than your best recorded score' });
    highWaterMarkRef.current = combinedEarned;
    return saveAssessmentScore({
      blockId: block.id,
      blockTitle: title,
      blockType: 'quiz',
      sectionId,
      earned: combinedEarned,
      max: COMBINED_MAX,
      markComplete,
    });
  };

  useEffect(() => {
    if (isStaffRole(userRole) || marksSubmitted || !floorLoaded) return;
    if (combinedEarned <= highWaterMarkRef.current) return;
    const timer = setTimeout(() => syncMarks(), 1500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combinedEarned, userRole, marksSubmitted, floorLoaded]);

  const handleSubmitMarks = async () => {
    if (marksSubmitted || !floorLoaded) return;
    setSubmitStatus('submitting');
    setSubmitError(null);
    const result = await syncMarks(true);
    if (!result.success) {
      setSubmitStatus('error');
      setSubmitError(result.error || null);
      return;
    }
    setSubmitStatus('idle');
    setMarksSubmitted(true);
    safeLocalStorageSet(marksSubmittedKey, 'true');
    // The generic Mark Complete checkbox is permanently disabled for this
    // type (see useInteractiveBlockData.ts) — submitting marks here is the
    // ONLY moment this widget can ever count as "done" for the Rank
    // Profile / progress % / badges.
    markWidgetGenuinelyComplete(block, sectionId, userRole);
  };

  const pages: { key: PageKey; label: string }[] = [
    { key: 'components', label: '1. Components' },
    { key: 'von_neumann', label: '2. Von Neumann' },
    { key: 'fetch_execute', label: '3. Fetch-Execute' },
  ];

  return (
    <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl overflow-hidden" id={`cpu-walkthrough-${block.id}`}>
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-indigo-400 shrink-0" />
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">GCSE Computer Science</span>
            <h2 className="text-base font-black text-white mt-0.5">{title}</h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isTeacherMode && (
            <button
              type="button"
              onClick={() => setShowReview(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wide bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
            >
              <ClipboardList className="w-4 h-4" />
              Review Student Work
            </button>
          )}
          <button
            type="button"
            onClick={toggleChineseSupport}
            title="Show Chinese translations of the Fetch-Execute content alongside the English, and ask the AI Guide for Chinese feedback too"
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wide border cursor-pointer transition-colors ${
              showChineseSupport ? 'bg-amber-600 hover:bg-amber-500 text-white border-amber-500' : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Languages className="w-4 h-4" />
            中文 {showChineseSupport ? 'On' : 'Off'}
          </button>
          {!isStaffRole(userRole) && (
            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                onClick={handleSubmitMarks}
                disabled={marksSubmitted || !floorLoaded || submitStatus === 'submitting'}
                title={marksSubmitted ? 'Your marks have already been submitted — this only shows your final score, it stays recorded' : !floorLoaded ? 'Checking your existing record…' : `Record your current combined mark (${combinedEarned}/${COMBINED_MAX}) in Markbook right now`}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black uppercase tracking-wide transition-colors ${
                  marksSubmitted
                    ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-800 cursor-default'
                    : !floorLoaded || submitStatus === 'submitting'
                    ? 'bg-slate-800 text-slate-500 cursor-wait'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-lg shadow-emerald-600/20'
                }`}
              >
                {marksSubmitted ? <Check className="w-4 h-4" /> : <UploadCloud className="w-4 h-4" />}
                {marksSubmitted ? `Marks Submitted — ${combinedEarned}/${COMBINED_MAX}` : submitStatus === 'submitting' ? 'Submitting…' : 'Submit Marks'}
              </button>
              {submitStatus === 'error' && (
                <p className="text-[10px] text-rose-400 font-semibold max-w-[220px] text-right">
                  ⚠ Could not save{submitError ? ` (${submitError})` : ''} — try again.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Topic tabs (Components / Von Neumann / Fetch-Execute) */}
      <div className="px-5 pt-4 flex items-center gap-1 bg-slate-900/60 border-b border-slate-800">
        {pages.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => { setActivePage(p.key); setActiveSection('intro'); }}
            className={`px-3.5 py-2 rounded-t-lg text-xs font-bold cursor-pointer transition-colors ${
              activePage === p.key ? 'bg-slate-950 text-white border-x border-t border-slate-800' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {p.label}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-slate-500 pb-2 pr-1">Combined score: {combinedEarned}/{COMBINED_MAX}</span>
      </div>

      {/* Section sub-tabs (Learn / Activity / Exam Question[/ AI Guide]) for whichever topic is active */}
      <div className="px-5 pt-3 flex items-center gap-2 bg-slate-950 border-b border-slate-800">
        {(activePage === 'fetch_execute' ? FETCH_EXECUTE_SECTIONS : SECTIONS).map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setActiveSection(s.key)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors mb-2 ${
              activeSection === s.key
                ? s.key === 'ai_guide' ? 'bg-fuchsia-600 text-white' : 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {s.key === 'ai_guide' && <Sparkles className="w-3 h-3" />}
            {s.label}
          </button>
        ))}
      </div>

      <div className="p-5">
        <div className={activePage === 'components' ? '' : 'hidden'}>
          <CpuComponentsPage
            section={activePage === 'components' && activeSection !== 'ai_guide' ? activeSection : 'intro'}
            storageKey={`${baseStorageKey}_components`}
            progressKey={`${block.id}_cpu_components`}
            userRole={userRole}
            onScoreChange={setComponentsScore}
          />
        </div>
        <div className={activePage === 'von_neumann' ? '' : 'hidden'}>
          <VonNeumannPage
            section={activePage === 'von_neumann' && activeSection !== 'ai_guide' ? activeSection : 'intro'}
            storageKey={`${baseStorageKey}_von_neumann`}
            progressKey={`${block.id}_cpu_von_neumann`}
            userRole={userRole}
            onScoreChange={setVonNeumannScore}
          />
        </div>
        <div className={activePage === 'fetch_execute' ? '' : 'hidden'}>
          <FetchExecutePage
            section={activePage === 'fetch_execute' ? activeSection : 'intro'}
            storageKey={`${baseStorageKey}_fetch_execute`}
            progressKey={`${block.id}_cpu_fetch_execute`}
            userRole={userRole}
            onScoreChange={setFetchExecuteScore}
            showChineseSupport={showChineseSupport}
          />
        </div>
      </div>

      {showReview && <CpuWalkthroughTeacherReview blockId={block.id} onClose={() => setShowReview(false)} />}
    </div>
  );
}
