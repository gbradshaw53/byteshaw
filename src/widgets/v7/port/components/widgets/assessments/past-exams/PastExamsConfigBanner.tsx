import React from 'react';
import {
  FileText, Sparkles, CheckCircle2,
  BookOpen, AlertCircle, Search, Shuffle, BookMarked
} from 'lucide-react';
import { PastExamQuestion, PastExamsData } from '../../../../types';
import { EDEXCEL_PAPER1_TOPICS, EDEXCEL_PAPER1_PAST_PAPER_YEARS, EDEXCEL_PAPER1_QUESTIONS } from '../../../../data/edexcelPaper1QuestionBank';

interface PastExamsConfigBannerProps {
  examBoard: 'Edexcel' | 'AQA' | 'OCR' | 'CIE';
  setExamBoard: (board: 'Edexcel' | 'AQA' | 'OCR' | 'CIE') => void;
  level: string;
  data: PastExamsData;
  subjectTopic: string;
  setSubjectTopic: (topic: string) => void;
  numQuestions: number;
  setNumQuestions: React.Dispatch<React.SetStateAction<number>>;
  isGenerating: boolean;
  genError: string | null;
  genSuccess: boolean;
  questionSource: 'ai' | 'bank';
  setQuestionSource: (source: 'ai' | 'bank') => void;
  bankTopic: string;
  setBankTopic: (topic: string) => void;
  bankYear: string;
  setBankYear: (year: string) => void;
  bankSearch: string;
  setBankSearch: (search: string) => void;
  bankError: string | null;
  bankPool: PastExamQuestion[];
  handleGrabBankQuestions: (loadAll?: boolean) => void;
  handleGenerateQuestions: () => void;
  topicSuggestions: { label: string; value: string }[];
  studentEarnedScore: number;
  totalPossibleMarks: number;
  getBoardBadgeStyle: (board: string) => string;
}

/** Top banner of the Past Exams widget: title/marks summary, and the "real question bank" vs "AI generated" config panels. */
export function PastExamsConfigBanner({
  examBoard,
  setExamBoard,
  level,
  data,
  subjectTopic,
  setSubjectTopic,
  numQuestions,
  setNumQuestions,
  isGenerating,
  genError,
  genSuccess,
  questionSource,
  setQuestionSource,
  bankTopic,
  setBankTopic,
  bankYear,
  setBankYear,
  bankSearch,
  setBankSearch,
  bankError,
  bankPool,
  handleGrabBankQuestions,
  handleGenerateQuestions,
  topicSuggestions,
  studentEarnedScore,
  totalPossibleMarks,
  getBoardBadgeStyle,
}: PastExamsConfigBannerProps) {
  return (
    <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 shadow-xl border border-slate-800 relative overflow-hidden text-left">
      <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 blur-3xl rounded-full pointer-events-none" />

      <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2">
            {/* Badge + title track the LIVE dropdown selection (examBoard/
                subjectTopic state), not the persisted data.examBoard from
                whatever was last actually generated — so picking a
                different board updates the title straight away instead of
                only after the next "Generate" click. */}
            <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${getBoardBadgeStyle(examBoard)}`}>
              {examBoard}
            </span>
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {data.level || 'GCSE'}
            </span>
            <span className="text-xs text-amber-400 font-medium flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" /> Exam Board Practice
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            {examBoard} GCSE Computer Science Exam Practice
          </h2>

          <p className="text-sm text-slate-400">
            {questionSource === 'bank'
              ? <>Real Edexcel Paper 1 exam questions on <strong className="text-slate-200">{subjectTopic}</strong>.</>
              : <>Targeted past exam paper questions on <strong className="text-slate-200">{subjectTopic}</strong>.</>}
          </p>
        </div>

        <div className="bg-slate-800/80 backdrop-blur border border-slate-700/80 rounded-xl p-4 text-center min-w-[140px]">
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
            Marks Earned
          </div>
          <div className="text-2xl font-black text-amber-400 flex items-center justify-center gap-1">
            <span>{studentEarnedScore}</span>
            <span className="text-slate-500 text-lg">/ {totalPossibleMarks}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {totalPossibleMarks > 0 ? Math.round((studentEarnedScore / totalPossibleMarks) * 100) : 0}% Achieved
          </div>
        </div>
      </div>

      {/* Source Mode Toggle — real question bank vs AI generation */}
      <div className="mt-6 pt-6 border-t border-slate-800/80 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setQuestionSource('bank')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            questionSource === 'bank' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <BookMarked className="w-3.5 h-3.5" /> Real Exam Questions (Edexcel Paper 1)
        </button>
        <button
          type="button"
          onClick={() => setQuestionSource('ai')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            questionSource === 'ai' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> AI Generated
        </button>
      </div>

      {/* Real Question Bank Picker */}
      {questionSource === 'bank' && (
        <div className="pt-4 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-400 uppercase tracking-wider">
            <span className="flex items-center gap-2">
              <BookMarked className="w-4 h-4" /> Real Question Bank
            </span>
            <span className="text-slate-400 font-normal normal-case">Genuine Edexcel Paper 1 questions — pick a topic, or type one to search</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-400 font-medium mr-1">Quick Topics:</span>
            {EDEXCEL_PAPER1_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { setBankTopic(t); setBankSearch(''); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                  !bankSearch.trim() && bankTopic === t
                    ? 'bg-purple-600 border-purple-400 text-white shadow-sm'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Topic</label>
              <select
                value={bankTopic}
                onChange={(e) => { setBankTopic(e.target.value); setBankSearch(''); }}
                className="w-full bg-slate-800 text-slate-100 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                <option value="All Topics">All Topics</option>
                {EDEXCEL_PAPER1_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Year</label>
              <select
                value={bankYear}
                onChange={(e) => {
                  const nextYear = e.target.value;
                  setBankYear(nextYear);
                  if (nextYear !== 'Any Year') {
                    const count = EDEXCEL_PAPER1_QUESTIONS.filter(q => q.year === nextYear).length;
                    if (count > 0) setNumQuestions(count);
                  }
                }}
                className="w-full bg-slate-800 text-slate-100 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                <option value="Any Year">Any Year</option>
                {EDEXCEL_PAPER1_PAST_PAPER_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-300">Number of Questions</label>
                <button
                  type="button"
                  onClick={() => setNumQuestions(Math.max(1, bankPool.length))}
                  className="text-[11px] font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  Max ({bankPool.length})
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setNumQuestions(prev => Math.max(1, prev - 1))}
                  disabled={numQuestions <= 1}
                  className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-base flex items-center justify-center cursor-pointer shrink-0 transition-colors shadow-xs"
                  title="Decrease count"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, bankPool.length)}
                  value={numQuestions}
                  style={{ color: '#ffffff', backgroundColor: '#0f172a' }}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (isNaN(val)) {
                      setNumQuestions(1);
                    } else {
                      setNumQuestions(Math.min(Math.max(1, val), Math.max(1, bankPool.length)));
                    }
                  }}
                  className="w-full bg-slate-900 text-white text-base text-center font-extrabold rounded-lg px-2 py-2 border-2 border-slate-700 focus:border-amber-500 focus:outline-none shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setNumQuestions(prev => Math.min(Math.max(1, bankPool.length), prev + 1))}
                  disabled={numQuestions >= bankPool.length}
                  className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-base flex items-center justify-center cursor-pointer shrink-0 transition-colors shadow-xs"
                  title="Increase count"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Or type a topic/keyword to search</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                  placeholder="e.g. binary, CPU, worms..."
                  className="w-full pl-8 pr-3 py-2 bg-slate-800 text-slate-100 text-sm rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="grab-bank-questions-btn"
                type="button"
                onClick={() => handleGrabBankQuestions(false)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-md shadow-amber-500/20 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                Grab {numQuestions} Question{numQuestions === 1 ? '' : 's'} on "{bankSearch.trim() || bankTopic}"{bankYear !== 'Any Year' ? ` (${bankYear})` : ''}
              </button>

              {bankYear !== 'Any Year' && (
                <button
                  type="button"
                  onClick={() => handleGrabBankQuestions(true)}
                  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  Load Full {bankYear} Paper ({bankPool.length} Qs in order)
                </button>
              )}
            </div>
            <span className="text-xs font-medium text-slate-400">{bankPool.length} available question{bankPool.length === 1 ? '' : 's'}</span>
          </div>

          {bankError && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {bankError}
            </div>
          )}
        </div>
      )}

      {/* Exam Generator Configuration */}
      {questionSource === 'ai' && (
      <div className="pt-4 space-y-4">
        <div className="flex items-center justify-between text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Custom Exam Selection & AI Generator
          </span>
          <span className="text-slate-400 font-normal normal-case">Select board & topic to generate targeted GCSE exam questions</span>
        </div>

        {/* Quick Topic Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-slate-400 font-medium mr-1">Quick Topics ({examBoard}):</span>
          {topicSuggestions.map((sug) => (
            <button
              key={sug.value}
              type="button"
              onClick={() => setSubjectTopic(sug.value)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                subjectTopic === sug.value
                  ? 'bg-purple-600 border-purple-400 text-white shadow-sm'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {sug.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Exam Board (Defaults to Edexcel)</label>
            <select
              value={examBoard}
              onChange={(e) => setExamBoard(e.target.value as 'Edexcel' | 'AQA' | 'OCR' | 'CIE')}
              className="w-full bg-slate-800 text-slate-100 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
            >
              <option value="Edexcel">Edexcel (Default)</option>
              <option value="AQA">AQA</option>
              <option value="OCR">OCR</option>
              <option value="CIE">CIE (Cambridge)</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-slate-300">Number of Questions</label>
              <span className="text-[11px] text-slate-400">(1–20)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setNumQuestions(prev => Math.max(1, prev - 1))}
                disabled={numQuestions <= 1}
                className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-base flex items-center justify-center cursor-pointer shrink-0 transition-colors shadow-xs"
                title="Decrease count"
              >
                −
              </button>
              <input
                type="number"
                min={1}
                max={20}
                value={numQuestions}
                style={{ color: '#ffffff', backgroundColor: '#0f172a' }}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (isNaN(val)) {
                    setNumQuestions(1);
                  } else {
                    setNumQuestions(Math.min(Math.max(1, val), 20));
                  }
                }}
                className="w-full bg-slate-900 text-white text-base text-center font-extrabold rounded-lg px-2 py-2 border-2 border-slate-700 focus:border-amber-500 focus:outline-none shadow-inner"
              />
              <button
                type="button"
                onClick={() => setNumQuestions(prev => Math.min(20, prev + 1))}
                disabled={numQuestions >= 20}
                className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-base flex items-center justify-center cursor-pointer shrink-0 transition-colors shadow-xs"
                title="Increase count"
              >
                +
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Topic / Focus Area</label>
            <input
              type="text"
              value={subjectTopic}
              onChange={(e) => setSubjectTopic(e.target.value)}
              placeholder="e.g. Algorithms, Python, Binary, CPU"
              className="w-full bg-slate-800 text-slate-100 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            id="generate-past-exams-btn"
            onClick={handleGenerateQuestions}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? 'Generating Exam Questions...' : `⚡ Generate ${examBoard} ${level} Exam Paper on "${subjectTopic}"`}
          </button>

          {genSuccess && (
            <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> New Exam Paper Generated Successfully!
            </span>
          )}
        </div>

        {genError && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {genError}
          </div>
        )}
      </div>
      )}
    </div>
  );
}
