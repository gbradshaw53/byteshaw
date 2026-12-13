/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { RotateCcw, BookOpen } from 'lucide-react';
import { CurriculumBlock, PastExamQuestion, PastExamsData } from '../../../types';
import { getDefaultQuestionsForTopic } from './past-exams/defaultQuestions';
import { PastExamQuestionItem } from './past-exams/PastExamQuestionItem';
import { PastExamsConfigBanner } from './past-exams/PastExamsConfigBanner';
import { TOPIC_SUGGESTIONS_BY_BOARD } from './past-exams/pastExamsTopicSuggestions';
import { apiFetch } from '../../../utils/api';
import { EDEXCEL_PAPER1_QUESTIONS } from '../../../data/edexcelPaper1QuestionBank';
import { awardXpOnce } from '../../../utils/studentXpOnce';
import { isStaffRole } from '../../../utils/userRoles';
import { saveAssessmentScore, fetchRecordedScore } from '../../../utils/assessmentScoreTracking';
import { aiAuthHeaders } from '../../../utils/aiAuthHeaders';
import ResultsExport from '../../../../../shared/results/ResultsExport';
import { pastExamsReport } from './past-exams/pastExamsReport';

function shuffled<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface PastExamsWidgetProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings?: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange?: (points: number) => void;
  themeMode?: 'light' | 'dark' | 'sepia';
  sectionId?: string;
  userRole?: string;
}

export function PastExamsWidget({
  block,
  isTeacherMode,
  isEditingSettings = false,
  onUpdateBlock,
  onStudentScoreChange,
  themeMode = 'light',
  sectionId,
  userRole,
}: PastExamsWidgetProps) {
  // Infer topic from block context or sectionId if not set or legacy
  const inferredTopic = useMemo(() => {
    if (block.pastExamsData?.subjectTopic && block.pastExamsData.subjectTopic !== 'GCSE Networks & Protocols') {
      return block.pastExamsData.subjectTopic;
    }
    if (block.subSection && block.subSection !== 'all' && block.subSection !== 'unassigned') {
      return block.subSection.replace(/[_-]/g, ' ');
    }
    if (block.title && !block.title.toLowerCase().includes('past exam')) {
      return block.title;
    }
    return 'Algorithms & Python Programming';
  }, [block.pastExamsData?.subjectTopic, block.subSection, block.title]);

  // Config / Generation State
  const data: PastExamsData = useMemo(() => {
    return block.pastExamsData || {
      title: 'Edexcel GCSE Computer Science Exam Practice',
      examBoard: 'Edexcel',
      level: 'GCSE',
      subjectTopic: inferredTopic,
      numQuestions: 4,
      questions: getDefaultQuestionsForTopic(inferredTopic, 'Edexcel'),
    };
  }, [block.pastExamsData, inferredTopic]);

  const [examBoard, setExamBoard] = useState<'Edexcel' | 'AQA' | 'OCR' | 'CIE'>(data.examBoard || 'Edexcel');
  const level = 'GCSE';
  const [subjectTopic, setSubjectTopic] = useState<string>(data.subjectTopic || inferredTopic);
  const [numQuestions, setNumQuestions] = useState<number>(data.numQuestions || 4);

  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [genSuccess, setGenSuccess] = useState(false);

  // 'ai' generates synthetic questions via Gemini; 'bank' pulls real Edexcel Paper 1 questions
  const [questionSource, setQuestionSource] = useState<'ai' | 'bank'>(data.source || 'bank');
  const [bankTopic, setBankTopic] = useState<string>('All Topics');
  const [bankYear, setBankYear] = useState<string>('Summer 2024');
  const [bankSearch, setBankSearch] = useState('');
  const [bankError, setBankError] = useState<string | null>(null);

  const bankPool = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    return EDEXCEL_PAPER1_QUESTIONS.filter((item) => {
      if (bankYear !== 'Any Year' && item.year !== bankYear) return false;
      if (q) return (item.topic || '').toLowerCase().includes(q) || item.questionText.toLowerCase().includes(q);
      return bankTopic === 'All Topics' || item.topic === bankTopic;
    });
  }, [bankTopic, bankYear, bankSearch]);

  const handleGrabBankQuestions = (loadAll: boolean = false) => {
    setBankError(null);
    const pool = bankPool;

    if (pool.length === 0) {
      setBankError(bankSearch.trim() ? `No questions match "${bankSearch.trim()}" — try a different topic or keyword.` : 'No questions available for this topic/year combination.');
      return;
    }

    // Respect the user's chosen question count
    let picked: PastExamQuestion[];
    if (loadAll) {
      picked = [...pool];
    } else if (bankYear !== 'Any Year') {
      picked = pool.slice(0, Math.min(numQuestions, pool.length));
    } else {
      picked = shuffled<PastExamQuestion>(pool).slice(0, Math.min(numQuestions, pool.length));
    }

    const pickedTopic = bankSearch.trim() ? `"${bankSearch.trim()}"` : bankTopic;
    const yearSuffix = bankYear !== 'Any Year' ? ` (${bankYear})` : '';
    const newTitle = `Edexcel GCSE Computer Science Paper 1: ${pickedTopic}${yearSuffix}`;
    const updatedData: PastExamsData = {
      title: newTitle,
      examBoard: 'Edexcel',
      level: 'GCSE',
      subjectTopic: `${pickedTopic}${yearSuffix}`,
      numQuestions: picked.length,
      questions: picked,
      source: 'bank',
    };
    onUpdateBlock({ ...block, title: newTitle, pastExamsData: updatedData });
    setMcqAnswers({});
    setTextAnswers({});
    setAiGrades({});
    setRevealedMarkSchemes({});
    setTickedMarks({});
  };

  // Student Practice States
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [drawingImages, setDrawingImages] = useState<Record<string, string>>({});
  const [aiGrades, setAiGrades] = useState<Record<string, { score: number; feedback: string; loading: boolean }>>({});
  const [revealedMarkSchemes, setRevealedMarkSchemes] = useState<Record<string, boolean>>({});
  const [tickedMarks, setTickedMarks] = useState<Record<string, boolean>>({});

  // Mode: 'practice' (study step-by-step) vs 'exam' (timed simulation)
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [examSubmitted, setExamSubmitted] = useState(false);

  // Recomputed live as examBoard changes, so the "Quick Topics" chips
  // below switch to match whichever board's spec is now selected.
  const topicSuggestions = TOPIC_SUGGESTIONS_BY_BOARD[examBoard];

  const questions: PastExamQuestion[] = useMemo(() => {
    if (Array.isArray(data.questions) && data.questions.length > 0) {
      return data.questions;
    }
    return getDefaultQuestionsForTopic(subjectTopic, examBoard);
  }, [data.questions, subjectTopic, examBoard]);

  const totalPossibleMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);

  // Calculate current student earned score
  const calculateScore = () => {
    let earned = 0;

    questions.forEach((q) => {
      if (q.questionType === 'multiple_choice') {
        if (mcqAnswers[q.id] === q.correctAnswerIndex) {
          earned += q.marks || 1;
        }
      } else {
        if (aiGrades[q.id]?.score !== undefined) {
          earned += aiGrades[q.id].score;
        } else {
          const markPoints = q.markScheme || [];
          let tickedForQ = 0;
          markPoints.forEach((_, idx) => {
            if (tickedMarks[`${q.id}_m_${idx}`]) {
              tickedForQ++;
            }
          });
          earned += Math.min(tickedForQ, q.marks || 1);
        }
      }
    });

    return earned;
  };

  const studentEarnedScore = calculateScore();
  const questionsAnswered = questions.filter((q) =>
    q.questionType === 'multiple_choice' ? mcqAnswers[q.id] !== undefined : (aiGrades[q.id]?.score !== undefined && !aiGrades[q.id].loading)
  ).length;

  // Syncs the current mark to Markbook as the student works, debounced —
  // previously this widget never called saveAssessmentScore at all, so
  // nothing here ever reached the server no matter how much of the paper
  // a student completed. highWaterMarkRef floors it at whatever's already
  // recorded server-side (fetched once on mount), so opening this on a
  // different device with fresh local state can't overwrite an
  // already-higher recorded mark — same reasoning as every other widget
  // this was just added to (QuizStudentView.tsx, useQaGrading.ts, ...).
  const highWaterMarkRef = useRef(0);
  useEffect(() => {
    if (isStaffRole(userRole)) return;
    let active = true;
    fetchRecordedScore(block.id).then((existing) => {
      if (active && existing) highWaterMarkRef.current = existing.earned;
    });
    return () => { active = false; };
  }, [block.id, userRole]);

  useEffect(() => {
    if (isStaffRole(userRole) || questionsAnswered === 0 || totalPossibleMarks === 0) return;
    if (studentEarnedScore < highWaterMarkRef.current) return;
    const timeoutId = setTimeout(() => {
      highWaterMarkRef.current = studentEarnedScore;
      saveAssessmentScore({
        blockId: block.id,
        blockTitle: data.title || block.title,
        blockType: 'assessment',
        sectionId,
        earned: studentEarnedScore,
        max: totalPossibleMarks,
      });
    }, 800);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole, block.id, sectionId, data.title, studentEarnedScore, totalPossibleMarks, questionsAnswered]);

  // Generate Questions via Server / AI
  const handleGenerateQuestions = async () => {
    setIsGenerating(true);
    setGenError(null);
    setGenSuccess(false);

    try {
      const res = await apiFetch('/api/generate-past-exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examBoard, level, subjectTopic, numQuestions })
      });

      if (!res.ok) {
        throw new Error('Failed to generate exam questions from server AI');
      }

      const responseJson = await res.json();
      const newQuestions: PastExamQuestion[] = Array.isArray(responseJson)
        ? responseJson
        : (Array.isArray(responseJson.questions) ? responseJson.questions : []);

      if (newQuestions.length === 0) {
        throw new Error('No questions returned from generator');
      }

      const generatedTitle = responseJson.title || `${examBoard} ${level} Computer Science: ${subjectTopic} Practice`;
      const updatedData: PastExamsData = {
        title: generatedTitle,
        examBoard,
        level,
        subjectTopic,
        numQuestions: newQuestions.length,
        questions: newQuestions
      };

      // Keep the widget CARD title (block.title, shown on the curriculum
      // page) in sync with what was actually generated — same drift bug
      // as the Assessment widget's title used to have, where the card
      // kept showing whatever board it was created with instead of the
      // one it was last regenerated for.
      onUpdateBlock({
        ...block,
        title: generatedTitle,
        pastExamsData: updatedData
      });

      setGenSuccess(true);
      setMcqAnswers({});
      setTextAnswers({});
      setAiGrades({});
      setRevealedMarkSchemes({});
      setTickedMarks({});
    } catch (err) {
      console.error('Exam generation error:', err);
      // Generate topic-tailored local questions on error
      const fallbackQuestions = getDefaultQuestionsForTopic(subjectTopic, examBoard);
      const fallbackTitle = `${examBoard} ${level} Computer Science: ${subjectTopic} Practice`;
      const fallbackData: PastExamsData = {
        title: fallbackTitle,
        examBoard,
        level,
        subjectTopic,
        numQuestions: fallbackQuestions.length,
        questions: fallbackQuestions
      };
      onUpdateBlock({
        ...block,
        title: fallbackTitle,
        pastExamsData: fallbackData
      });
      setGenSuccess(true);
    } finally {
      setIsGenerating(false);
    }
  };

  // Grade Written Answer using Gemini AI (Multimodal Vision + Text)
  const handleGradeWrittenAnswer = async (question: PastExamQuestion) => {
    const responseText = textAnswers[question.id] || '';
    const drawingImage = drawingImages[question.id] || null;
    if (!responseText.trim() && !drawingImage) return;

    setAiGrades(prev => ({
      ...prev,
      [question.id]: { score: 0, feedback: '', loading: true }
    }));

    try {
      const res = await apiFetch('/api/grade-written-response', {
        method: 'POST',
        headers: await aiAuthHeaders(),
        body: JSON.stringify({
          question: question.questionText,
          studentResponse: responseText,
          sampleAnswer: question.sampleAnswer || question.markScheme?.join('; '),
          drawingImage: drawingImage || undefined
        })
      });

      if (!res.ok) throw new Error('Failed to evaluate answer');

      const result = await res.json();
      const maxPossibleMarks = question.marks || 1;
      const scaledScore = Math.min(maxPossibleMarks, Math.round((result.score / 5) * maxPossibleMarks));

      setAiGrades(prev => ({
        ...prev,
        [question.id]: {
          score: scaledScore,
          feedback: result.feedback || 'Great effort! Review the mark scheme points below.',
          loading: false
        }
      }));

      setRevealedMarkSchemes(prev => ({ ...prev, [question.id]: true }));

      awardXpOnce(block.id, `past_exam_q_${question.id}`, scaledScore * 5, onStudentScoreChange);
    } catch (err) {
      console.error('AI grading error:', err);
      setAiGrades(prev => ({
        ...prev,
        [question.id]: {
          score: Math.min(question.marks, 1),
          feedback: 'Self-assess your answer against the official mark scheme criteria below!',
          loading: false
        }
      }));
      setRevealedMarkSchemes(prev => ({ ...prev, [question.id]: true }));
    }
  };

  const getBoardBadgeStyle = (board: string) => {
    switch (board) {
      case 'Edexcel':
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/40';
      case 'OCR':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/40';
      case 'AQA':
        return 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800/40';
      case 'CIE':
        return 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800/40';
      default:
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/40';
    }
  };

  return (
    <div
      id={`past-exams-widget-${block.id}`}
      className="w-full space-y-6"
      draggable={false}
      onDragStart={(e) => e.stopPropagation()}
    >
      <PastExamsConfigBanner
        examBoard={examBoard}
        setExamBoard={setExamBoard}
        level={level}
        data={data}
        subjectTopic={subjectTopic}
        setSubjectTopic={setSubjectTopic}
        numQuestions={numQuestions}
        setNumQuestions={setNumQuestions}
        isGenerating={isGenerating}
        genError={genError}
        genSuccess={genSuccess}
        questionSource={questionSource}
        setQuestionSource={setQuestionSource}
        bankTopic={bankTopic}
        setBankTopic={setBankTopic}
        bankYear={bankYear}
        setBankYear={setBankYear}
        bankSearch={bankSearch}
        setBankSearch={setBankSearch}
        bankError={bankError}
        bankPool={bankPool}
        handleGrabBankQuestions={handleGrabBankQuestions}
        handleGenerateQuestions={handleGenerateQuestions}
        topicSuggestions={topicSuggestions}
        studentEarnedScore={studentEarnedScore}
        totalPossibleMarks={totalPossibleMarks}
        getBoardBadgeStyle={getBoardBadgeStyle}
      />

      {/* Mode Switcher & Filter Bar */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode('practice')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'practice'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Practice Mode (Guided)
          </button>
          <button
            onClick={() => setMode('exam')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'exam'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Exam Conditions Mode
          </button>
        </div>

        <button
          onClick={() => {
            setMcqAnswers({});
            setTextAnswers({});
            setAiGrades({});
            setRevealedMarkSchemes({});
            setTickedMarks({});
            setExamSubmitted(false);
          }}
          className="text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Paper
        </button>
      </div>

      {/* Question List */}
      <div className="space-y-6">
        {questions.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 space-y-3">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No Exam Questions Yet</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Click the "Generate Past Exam Paper" button above to create authentic {examBoard} practice questions!
            </p>
          </div>
        ) : (
          questions.map((q, qIndex) => (
            <PastExamQuestionItem
              key={q.id || `q_${qIndex}`}
              q={q}
              qIndex={qIndex}
              mode={mode}
              examSubmitted={examSubmitted}
              mcqAnswers={mcqAnswers}
              setMcqAnswers={setMcqAnswers}
              textAnswers={textAnswers}
              setTextAnswers={setTextAnswers}
              drawingImages={drawingImages}
              setDrawingImages={setDrawingImages}
              aiGrades={aiGrades}
              revealedMarkSchemes={revealedMarkSchemes}
              setRevealedMarkSchemes={setRevealedMarkSchemes}
              tickedMarks={tickedMarks}
              setTickedMarks={setTickedMarks}
              onGradeWrittenAnswer={handleGradeWrittenAnswer}
            />
          ))
        )}
      </div>
      {questions.length > 0 && <ResultsExport getReport={() => pastExamsReport(data.title || block.title || 'Past exam questions', examBoard, questions, { mcqAnswers, textAnswers, drawingImages, aiGrades, tickedMarks }, studentEarnedScore, totalPossibleMarks)} />}
    </div>
  );
}
