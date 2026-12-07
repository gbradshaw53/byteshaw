import React from 'react';
import { 
  Sparkles, CheckCircle2, XCircle, ChevronDown, ChevronUp, HelpCircle, AlertCircle 
} from 'lucide-react';
import { PastExamQuestion } from '../../../../types';
import { PastExamDiagram } from './PastExamDiagrams';

interface PastExamQuestionItemProps {
  q: PastExamQuestion;
  qIndex: number;
  mode: 'practice' | 'exam';
  examSubmitted: boolean;
  mcqAnswers: Record<string, number>;
  setMcqAnswers: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  textAnswers: Record<string, string>;
  setTextAnswers: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  drawingImages?: Record<string, string>;
  setDrawingImages?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  aiGrades: Record<string, { score: number; feedback: string; loading: boolean }>;
  revealedMarkSchemes: Record<string, boolean>;
  setRevealedMarkSchemes: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  tickedMarks: Record<string, boolean>;
  setTickedMarks: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onGradeWrittenAnswer: (q: PastExamQuestion) => void;
}

export const PastExamQuestionItem: React.FC<PastExamQuestionItemProps> = ({
  q,
  qIndex,
  mode,
  examSubmitted,
  mcqAnswers,
  setMcqAnswers,
  textAnswers,
  setTextAnswers,
  drawingImages = {},
  setDrawingImages,
  aiGrades,
  revealedMarkSchemes,
  setRevealedMarkSchemes,
  tickedMarks,
  setTickedMarks,
  onGradeWrittenAnswer
}) => {
  const isRevealed = revealedMarkSchemes[q.id];
  const studentText = textAnswers[q.id] || '';
  const hasDrawing = Boolean(drawingImages[q.id]);
  const aiGrade = aiGrades[q.id];

  return (
    <div
      key={q.id || `q_${qIndex}`}
      id={`past-exam-question-${q.id}`}
      draggable={false}
      onDragStart={(e) => e.stopPropagation()}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative space-y-4 text-left"
    >
      {/* Question Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
            {q.questionNumber || `Q${qIndex + 1}`}
          </span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
            {q.questionType === 'multiple_choice' ? 'Multiple Choice' : q.questionType === 'extended_response' ? 'Extended Response' : 'Structured Answer'}
          </span>
        </div>

        <div className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-800/40">
          [{q.marks || 1} {q.marks === 1 ? 'Mark' : 'Marks'}]
        </div>
      </div>

      {/* Formatted Question Text (handles embedded code blocks, bold, lists) */}
      <FormattedQuestionText text={q.questionText} />

      {/* Optional Diagram or Table Component */}
      {(q.diagramImageUrl || q.diagramType || q.diagramSvg || q.diagramData) && (
        <PastExamDiagram
          type={q.diagramType || 'custom_svg'}
          data={q.diagramData || q.tableData}
          svg={q.diagramSvg}
          imageUrl={q.diagramImageUrl}
          onDrawingChange={(dataUrl) => setDrawingImages && setDrawingImages(prev => ({ ...prev, [q.id]: dataUrl || '' }))}
        />
      )}

      {/* Optional Code Snippet Block */}
      {q.codeSnippet && q.codeSnippet.trim().length > 0 && (
        <div className="my-3 rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-md">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block"></span>
              <span className="uppercase font-bold text-[11px] tracking-wider text-slate-300">
                Code / Algorithm
              </span>
            </div>
            <span className="text-[10px] text-slate-500 uppercase">Exam Snippet</span>
          </div>
          <div className="p-4 overflow-x-auto">
            <pre className="font-mono text-xs sm:text-sm text-emerald-400 leading-relaxed">
              <code>{q.codeSnippet}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Interactive Question Input */}
      {q.questionType === 'multiple_choice' && q.options && (
        <div className="space-y-2 pt-2">
          {q.options.map((option, optIdx) => {
            const isSelected = mcqAnswers[q.id] === optIdx;
            const isCorrect = optIdx === q.correctAnswerIndex;
            const showResult = mode === 'practice' ? isSelected : examSubmitted;

            return (
              <button
                key={optIdx}
                onClick={() => setMcqAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                className={`w-full text-left p-3.5 rounded-xl border text-sm font-medium transition-all flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? showResult && isCorrect
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                      : showResult && !isCorrect
                      ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-500 text-rose-900 dark:text-rose-200'
                      : 'bg-amber-500/10 border-amber-500 text-slate-900 dark:text-slate-100'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span>{option}</span>
                </div>

                {showResult && isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                {showResult && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {q.questionType !== 'multiple_choice' && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Your Structured / Extended Answer:
            </label>
            {q.questionText.includes('•') && !studentText && (
              <button
                type="button"
                onClick={() => {
                  const templateLines = q.questionText
                    .split('\n')
                    .filter(l => l.trim().startsWith('•'))
                    .map(l => l.trim())
                    .join('\n');
                  if (templateLines) {
                    setTextAnswers(prev => ({ ...prev, [q.id]: templateLines + ' ' }));
                  }
                }}
                className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
              >
                📝 Insert Answer Template
              </button>
            )}
          </div>
          <textarea
            rows={4}
            value={studentText}
            onChange={(e) => setTextAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
            placeholder={
              q.questionText.includes('•')
                ? "Enter your answer for each row (e.g. Line 1: result, Line 2: result), or click 'Insert Answer Template' above."
                : "Type your exam response here... Use technical terminology (e.g. protocols, IP/MAC addresses, headers, bandwidth)."
            }
            className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />

          <div className="flex items-center justify-between flex-wrap gap-2">
            <button
              onClick={() => onGradeWrittenAnswer(q)}
              disabled={aiGrade?.loading || (!studentText.trim() && !hasDrawing)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl text-xs shadow-md shadow-amber-500/20 disabled:opacity-50 cursor-pointer transition-all"
            >
              <Sparkles className={`w-3.5 h-3.5 ${aiGrade?.loading ? 'animate-spin' : ''}`} />
              {aiGrade?.loading ? 'AI Examiner Evaluating...' : '🤖 AI Examiner Grade Response'}
            </button>

            <div className="flex items-center gap-2">
              {hasDrawing && (
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                  ✏️ Diagram Annotation Included
                </span>
              )}
              <span className="text-[11px] text-slate-400 italic">
                AI grader evaluates text &amp; diagram drawings against official {q.marks}-mark criteria.
              </span>
            </div>
          </div>

          {/* AI Feedback Banner */}
          {aiGrade && !aiGrade.loading && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> AI Examiner Evaluation
                </span>
                <span className="font-mono text-xs font-black text-amber-700 dark:text-amber-400">
                  Awarded: {aiGrade.score} / {q.marks} Marks
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {aiGrade.feedback}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Mark Scheme & Self-Assessment Drawer (Practice Mode) */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
        <button
          onClick={() => setRevealedMarkSchemes(prev => ({ ...prev, [q.id]: !isRevealed }))}
          className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
        >
          {isRevealed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span>{isRevealed ? 'Hide Official Mark Scheme & Marking Points' : '🔍 View Official Mark Scheme & Self-Check'}</span>
        </button>

        {isRevealed && (
          <div className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 animate-fade-in">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-amber-500" /> Official Mark Scheme (Tick criteria met):
            </div>

            <div className="space-y-2">
              {q.markScheme && q.markScheme.map((point, pIdx) => {
                const tickKey = `${q.id}_m_${pIdx}`;
                const isTicked = tickedMarks[tickKey];

                return (
                  <label
                    key={pIdx}
                    className={`flex items-start gap-3 p-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      isTicked
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500/60 text-emerald-900 dark:text-emerald-200'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!!isTicked}
                      onChange={(e) => {
                        setTickedMarks(prev => ({ ...prev, [tickKey]: e.target.checked }));
                      }}
                      className="mt-0.5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                    />
                    <span className="leading-relaxed">{point}</span>
                  </label>
                );
              })}
            </div>

            {q.sampleAnswer && (
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Exemplar Student Response:</span>
                <p className="text-xs font-mono bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {q.sampleAnswer}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Parses markdown code fences (```lang ... ```), bold text (**bold**), and inline code (`code`)
 * rendering them with high-fidelity formatting and language badges.
 */
const FormattedQuestionText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;

  if (!text.includes('```')) {
    return (
      <div className="text-base text-slate-800 dark:text-slate-200 leading-relaxed font-medium whitespace-pre-line">
        {renderInlineMarkdown(text)}
      </div>
    );
  }

  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const elements: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    const textBefore = text.slice(lastIdx, match.index);
    if (textBefore.trim()) {
      elements.push(
        <div key={`text-${lastIdx}`} className="text-base text-slate-800 dark:text-slate-200 leading-relaxed font-medium whitespace-pre-line mb-3">
          {renderInlineMarkdown(textBefore)}
        </div>
      );
    }

    const language = match[1]?.trim() || 'python';
    const codeContent = match[2]?.trimEnd() || '';

    elements.push(
      <div key={`code-${match.index}`} className="my-3 rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-md">
        <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block"></span>
            <span className="uppercase font-bold text-[11px] tracking-wider text-slate-300">
              {language}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 uppercase">Exam Snippet</span>
        </div>
        <div className="p-4 overflow-x-auto">
          <pre className="font-mono text-xs sm:text-sm text-emerald-400 leading-relaxed">
            <code>{codeContent}</code>
          </pre>
        </div>
      </div>
    );

    lastIdx = match.index + match[0].length;
  }

  const remaining = text.slice(lastIdx);
  if (remaining.trim()) {
    elements.push(
      <div key={`text-${lastIdx}`} className="text-base text-slate-800 dark:text-slate-200 leading-relaxed font-medium whitespace-pre-line mt-3">
        {renderInlineMarkdown(remaining)}
      </div>
    );
  }

  return <div className="space-y-2">{elements}</div>;
};

function renderInlineMarkdown(str: string): React.ReactNode {
  const lines = str.split('\n');
  return lines.map((line, lIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <React.Fragment key={lIdx}>
        {tokens.map((token, tIdx) => {
          if (token.startsWith('**') && token.endsWith('**')) {
            return (
              <strong key={tIdx} className="font-bold text-slate-900 dark:text-white">
                {token.slice(2, -2)}
              </strong>
            );
          }
          if (token.startsWith('`') && token.endsWith('`')) {
            return (
              <code key={tIdx} className="font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-pink-600 dark:text-pink-400 text-xs font-semibold border border-slate-200 dark:border-slate-700">
                {token.slice(1, -1)}
              </code>
            );
          }
          return token;
        })}
        {lIdx < lines.length - 1 && '\n'}
      </React.Fragment>
    );
  });
}
