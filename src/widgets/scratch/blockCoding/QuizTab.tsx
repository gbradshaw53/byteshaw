import { useId } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { MAZE_TOTAL, QUIZ_QUESTIONS, QUIZ_TOTAL, REFLECTION_CHECKLIST, REFLECTION_QUESTION, REFLECTION_SAMPLE_ANSWER, SORT_TOTAL } from './content';

export interface QuizState {
  idx: number;
  selected: number | null;
  submitted: boolean;
  score: number;
  finished: boolean;
}

export interface ReflectionState {
  text: string;
  shown: boolean;
  ticks: number[];
}

export const NEW_QUIZ: QuizState = { idx: 0, selected: null, submitted: false, score: 0, finished: false };
export const NEW_REFLECTION: ReflectionState = { text: '', shown: false, ticks: [] };

interface Props {
  sortScore: number;
  mazeScore: number;
  quiz: QuizState;
  onQuiz: (q: QuizState) => void;
  reflection: ReflectionState;
  onReflection: (r: ReflectionState) => void;
}

/** Part 5: the scored quiz, plus a written reflection pupils check against a model answer. */
export default function QuizTab({ sortScore, mazeScore, quiz, onQuiz, reflection, onReflection }: Props) {
  const q = QUIZ_QUESTIONS[quiz.idx];
  const boxId = useId();
  const total = SORT_TOTAL + MAZE_TOTAL + QUIZ_TOTAL;

  const submit = () => {
    if (quiz.selected === null) return;
    onQuiz({ ...quiz, submitted: true, score: quiz.score + (quiz.selected === q.correct ? 1 : 0) });
  };
  const next = () =>
    onQuiz(quiz.idx < QUIZ_QUESTIONS.length - 1 ? { ...quiz, idx: quiz.idx + 1, selected: null, submitted: false } : { ...quiz, finished: true });
  const toggleTick = (i: number) =>
    onReflection({ ...reflection, ticks: reflection.ticks.includes(i) ? reflection.ticks.filter((t) => t !== i) : [...reflection.ticks, i] });

  return (
    <div className="max-w-2xl">
      <div className="kicker mb-1">Part 5 · Check</div>
      <h3 className="mt-0 mb-2 text-xl">Quick check</h3>
      <p className="mt-0 mb-4 text-muted">
        Your Sort ({sortScore}/{SORT_TOTAL}) and Rover ({mazeScore}/{MAZE_TOTAL}) scores from Learn &amp; practise are added to this quiz for one mark out of {total}.
      </p>

      {!quiz.finished ? (
        <div className="rounded-xl border border-line bg-card p-5">
          <div className="mb-2 text-xs font-bold text-muted">Question {quiz.idx + 1} of {QUIZ_QUESTIONS.length}</div>
          <p className="mt-0 mb-3 font-bold">{q.q}</p>
          <div className="grid gap-2" role="radiogroup" aria-label={`Question ${quiz.idx + 1}`}>
            {q.opts.map((opt, i) => {
              const right = i === q.correct;
              const show = quiz.submitted && (right || i === quiz.selected);
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={quiz.selected === i}
                  disabled={quiz.submitted}
                  onClick={() => onQuiz({ ...quiz, selected: i })}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm ${
                    show
                      ? right ? 'border-teal bg-correct text-correct-ink' : 'border-coral bg-coral-soft'
                      : quiz.selected === i ? 'border-teal bg-surface2 ring-2 ring-teal' : 'border-line bg-surface hover:border-muted'
                  }`}
                >
                  <span>{opt}</span>
                  {show && (right ? <CheckCircle2 size={18} className="shrink-0" aria-label="Correct answer" /> : <XCircle size={18} className="shrink-0 text-coral" aria-label="Your answer, wrong" />)}
                </button>
              );
            })}
          </div>
          {quiz.submitted && <p className="mt-3 mb-0 text-sm text-muted" aria-live="polite">{quiz.selected === q.correct ? '✓ Correct. ' : '✗ Not quite. '}{q.fb}</p>}
          <div className="mt-4">
            {!quiz.submitted ? (
              <button type="button" onClick={submit} disabled={quiz.selected === null} className="btn btn-teal min-h-10 px-4 py-1.5 text-sm disabled:opacity-40">Check answer</button>
            ) : (
              <button type="button" onClick={next} className="btn btn-teal min-h-10 px-4 py-1.5 text-sm">
                {quiz.idx < QUIZ_QUESTIONS.length - 1 ? 'Next question' : 'See my score'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-surface p-6 text-center">
          <div className="text-sm text-muted">You scored</div>
          <div className="my-1 font-mono text-3xl font-bold text-teal">{sortScore + mazeScore + quiz.score} / {total}</div>
          <div className="text-xs text-muted">Sort {sortScore}/{SORT_TOTAL} · Rover {mazeScore}/{MAZE_TOTAL} · Quiz {quiz.score}/{QUIZ_TOTAL}</div>
          <button type="button" onClick={() => onQuiz(NEW_QUIZ)} className="btn btn-outline mt-4 min-h-10 px-4 py-1.5 text-sm">
            <RotateCcw size={16} /> Try the quiz again
          </button>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-line bg-card p-4">
        <h4 className="m-0">Before next lesson</h4>
        <label className="mt-1.5 mb-2 block text-sm text-muted" htmlFor={boxId}>
          {REFLECTION_QUESTION} Your answer is kept on this device, so you can come back to it.
        </label>
        <textarea
          id={boxId}
          value={reflection.text}
          onChange={(e) => onReflection({ ...reflection, text: e.target.value })}
          placeholder="Type your answer here…"
          className="min-h-24 w-full resize-y rounded-lg border border-line bg-page p-2.5 text-[15px]"
        />
        <p className="mt-1 mb-0 text-xs text-muted">Tip: mention order, and what problem repeat solves.</p>
        {!reflection.shown ? (
          <button type="button" disabled={!reflection.text.trim()} onClick={() => onReflection({ ...reflection, shown: true })} className="btn btn-outline mt-3 min-h-10 px-4 py-1.5 text-sm disabled:opacity-40">
            Check my answer
          </button>
        ) : (
          <div className="mt-3 rounded-lg border border-teal bg-correct p-3 text-correct-ink">
            <p className="mt-0 mb-2 text-sm font-bold">Tick each point your answer covers:</p>
            <ul className="m-0 grid list-none gap-1 p-0">
              {REFLECTION_CHECKLIST.map((point, i) => (
                <li key={i}>
                  <label className="flex items-start gap-2 text-sm">
                    <input type="checkbox" className="mt-1 size-4 accent-teal" checked={reflection.ticks.includes(i)} onChange={() => toggleTick(i)} />
                    {point}
                  </label>
                </li>
              ))}
            </ul>
            <p className="mt-3 mb-0 text-sm"><strong>Model answer:</strong> {REFLECTION_SAMPLE_ANSWER}</p>
          </div>
        )}
      </div>
    </div>
  );
}
