import { useState } from 'react';
import type { QuizQuestion } from '../../../data/types';

export default function QuickCheck({ quiz }: { quiz: QuizQuestion }) {
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === quiz.correctIndex;

  return (
    <div className="mt-4.5 rounded-2xl border border-line bg-surface p-4.5">
      <h4 className="mt-0 mb-2">⚡ Quick check — 30 seconds</h4>
      <p className="m-0 text-muted">
        {quiz.question}
        {quiz.highlight && (
          <>
            {' '}
            <b className="font-mono text-ink">{quiz.highlight}</b>?
          </>
        )}
      </p>
      {quiz.options.map((opt, i) => {
        const state = picked === i ? (correct ? 'correct' : 'wrong') : null;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => setPicked(i)}
            className={`my-2 block w-full rounded-[10px] border px-3.5 py-3 text-left font-semibold ${
              state === 'correct'
                ? 'border-teal bg-correct text-correct-ink'
                : state === 'wrong'
                  ? 'border-coral bg-coral-soft'
                  : 'border-line bg-card'
            }`}
          >
            {opt}
          </button>
        );
      })}
      <div className={`mt-2 min-h-6 font-bold ${correct ? 'text-teal-dark dark:text-gcse-ink' : 'text-coral'}`} aria-live="polite">
        {picked === null ? '' : correct ? quiz.correctFeedback : quiz.wrongFeedback}
      </div>
    </div>
  );
}
