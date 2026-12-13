import { useState } from 'react';
import { ListChecks, RotateCcw } from 'lucide-react';
import type { QuizData, QuizQuestion } from '../../content/types';
import { ItemList, TextArea, TextInput, inputClass, newId } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';
import ResultsExport from '../shared/results/ResultsExport';
import type { ResultsReport } from '../shared/results/resultsReport';

function blankQuestion(): QuizQuestion {
  return { id: newId(), question: 'New question?', options: ['Answer A', 'Answer B', 'Answer C'], correctAnswer: 0, explanation: '' };
}

function QuestionCard({ q, n, picked, onPick }: { q: QuizQuestion; n: number; picked: number | undefined; onPick: (i: number) => void }) {
  const answered = picked !== undefined;
  const right = picked === q.correctAnswer;
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <p className="mt-0 mb-2 font-bold">
        <span className="mr-1.5 font-mono text-teal">Q{n}.</span>
        {q.question}
      </p>
      {q.options.map((opt, i) => {
        const state = answered && i === picked ? (right ? 'right' : 'wrong') : answered && i === q.correctAnswer && !right ? 'reveal' : null;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onPick(i)}
            className={`my-1.5 block w-full rounded-[10px] border px-3.5 py-2.5 text-left font-semibold ${
              state === 'right' ? 'border-teal bg-correct text-correct-ink'
                : state === 'wrong' ? 'border-coral bg-coral-soft'
                  : state === 'reveal' ? 'border-dashed border-teal'
                    : 'border-line bg-page'
            }`}
          >
            {opt}
          </button>
        );
      })}
      {answered && (
        <p className={`mt-2 mb-0 font-bold ${right ? 'text-teal-dark dark:text-gcse-ink' : 'text-coral'}`} aria-live="polite">
          {right ? '✓ Correct' : 'Not quite — have another go.'}
          {q.explanation && <span className="block font-normal text-muted">{q.explanation}</span>}
        </p>
      )}
    </div>
  );
}

function View({ block }: WidgetViewProps) {
  const quiz: QuizData = block.quizData ?? { title: '', questions: [] };
  const [picked, setPicked] = useState<Record<string, number>>({});
  const total = quiz.questions.length;
  const score = quiz.questions.filter((q) => picked[q.id] === q.correctAnswer).length;
  const done = total > 0 && quiz.questions.every((q) => picked[q.id] !== undefined);

  return (
    <div className="rounded-[20px] bg-surface p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-xl">⚡ {quiz.title || block.title || 'Quick check'}</h3>
        {total > 0 && (
          <span className="chip bg-card" aria-live="polite">
            {score} / {total} correct
          </span>
        )}
      </div>
      <div className="grid gap-3">
        {quiz.questions.map((q, i) => (
          <QuestionCard key={q.id} q={q} n={i + 1} picked={picked[q.id]} onPick={(opt) => setPicked((p) => ({ ...p, [q.id]: opt }))} />
        ))}
      </div>
      {total === 0 && <p className="text-muted">No questions yet — add some in Edit.</p>}
      {done && (
        <button type="button" className="btn btn-outline mt-3 min-h-10 py-2 text-sm" onClick={() => setPicked({})}>
          <RotateCcw size={16} /> Try again
        </button>
      )}
      {total > 0 && Object.keys(picked).length > 0 && (
        <div className="mt-3">
          <ResultsExport getReport={(): ResultsReport => ({
            title: quiz.title || block.title || 'Quick check',
            activity: 'Quick-check quiz',
            score: { got: score, of: total },
            sections: [{
              heading: 'Questions',
              summary: `${score} / ${total} correct`,
              items: quiz.questions.map((q) => ({
                question: q.question,
                answer: picked[q.id] !== undefined ? q.options[picked[q.id]] : '',
                correct: picked[q.id] === q.correctAnswer,
                expected: q.options[q.correctAnswer],
                expectedLabel: 'Correct answer',
                feedback: q.explanation,
              })),
            }],
          })} />
        </div>
      )}
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const quiz: QuizData = block.quizData ?? { title: '', questions: [] };
  const set = (patch: Partial<QuizData>) => onChange({ ...block, quizData: { ...quiz, ...patch } });
  return (
    <>
      <TextInput label="Quiz title" value={quiz.title} onChange={(title) => set({ title })} />
      <ItemList
        items={quiz.questions}
        onChange={(questions) => set({ questions })}
        create={blankQuestion}
        addLabel="Add question"
        renderItem={(q, update) => (
          <>
            <TextInput label="Question" value={q.question} onChange={(question) => update({ question })} />
            <TextArea
              label="Answers (one per line)"
              rows={4}
              value={q.options.join('\n')}
              onChange={(v) => {
                const options = v.split('\n');
                update({ options, correctAnswer: Math.min(q.correctAnswer, Math.max(0, options.length - 1)) });
              }}
            />
            <label className="grid gap-1 text-sm font-semibold">
              Correct answer
              <select className={inputClass} value={q.correctAnswer} onChange={(e) => update({ correctAnswer: Number(e.target.value) })}>
                {q.options.map((o, i) => (
                  <option key={i} value={i}>{o || `(answer ${i + 1})`}</option>
                ))}
              </select>
            </label>
            <TextInput label="Explanation (shown after answering)" value={q.explanation} onChange={(explanation) => update({ explanation })} />
          </>
        )}
      />
    </>
  );
}

export const quizWidget: WidgetDefinition = {
  type: 'quiz',
  label: 'Quick-check quiz',
  description: 'Multiple-choice questions with instant feedback.',
  category: 'Learning',
  icon: ListChecks,
  create: () => ({
    title: 'Quick check',
    content: '',
    quizData: {
      title: 'Quick check',
      questions: [{ id: newId(), question: 'What is the denary value of binary 00101001?', options: ['37', '41', '43'], correctAnswer: 1, explanation: '32 + 8 + 1 = 41.' }],
    },
  }),
  View,
  Editor,
};
