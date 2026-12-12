import { useState } from 'react';
import { BookOpen, ClipboardCheck, Puzzle, RotateCcw } from 'lucide-react';
import { TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';
import { BLOCK_CATEGORIES, MAZE_LEVELS, MAZE_TOTAL, QUIZ_QUESTIONS, QUIZ_TOTAL, SORT_ITEMS, SORT_TOTAL } from './blockCoding/content';
import LearnTab from './blockCoding/LearnTab';
import QuizTab, { NEW_QUIZ, NEW_REFLECTION, type QuizState, type ReflectionState } from './blockCoding/QuizTab';
import { boolList, indexList, useSavedState } from './useSavedState';
import { FullWindowButton, frameClass, useFullWindow } from './FullWindow';
import { appConfirm } from '../../components/ui/siteDialog';

interface Progress {
  openedCats: string[];
  sorted: number[];
  cleared: boolean[];
  quiz: QuizState;
  reflection: ReflectionState;
}

const fresh = (): Progress => ({ openedCats: [], sorted: [], cleared: MAZE_LEVELS.map(() => false), quiz: NEW_QUIZ, reflection: NEW_REFLECTION });

/** Repairs a saved copy, so an old or edited save can't break the widget. */
function fix(saved: unknown): Progress | null {
  if (!saved || typeof saved !== 'object') return null;
  const s = saved as Partial<Progress>;
  const q = (s.quiz ?? {}) as Partial<QuizState>;
  const r = (s.reflection ?? {}) as Partial<ReflectionState>;
  const idx = Number.isInteger(q.idx) && q.idx! >= 0 && q.idx! < QUIZ_QUESTIONS.length ? q.idx! : 0;
  return {
    openedCats: Array.isArray(s.openedCats) ? s.openedCats.filter((k) => BLOCK_CATEGORIES.some((c) => c.key === k)) : [],
    sorted: indexList(s.sorted, SORT_ITEMS.length),
    cleared: boolList(s.cleared, MAZE_LEVELS.length) ?? MAZE_LEVELS.map(() => false),
    quiz: {
      idx,
      selected: Number.isInteger(q.selected) ? q.selected! : null,
      submitted: Boolean(q.submitted),
      score: Math.min(QUIZ_TOTAL, Math.max(0, Number(q.score) || 0)),
      finished: Boolean(q.finished),
    },
    reflection: { text: typeof r.text === 'string' ? r.text : '', shown: Boolean(r.shown), ticks: indexList(r.ticks, 10) },
  };
}

function View({ block }: WidgetViewProps) {
  const [tab, setTab] = useState<'learn' | 'quiz'>('learn');
  const [full, setFull] = useFullWindow();
  const title = block.title || 'Block Coding Basics';
  const [p, setP] = useSavedState(`byteshaw:block-coding:${block.id}`, fresh, fix);
  const update = (patch: Partial<Progress>) => setP((prev) => ({ ...prev, ...patch }));
  const mazeScore = p.cleared.filter(Boolean).length;
  const total = SORT_TOTAL + MAZE_TOTAL + QUIZ_TOTAL;
  const earned = p.sorted.length + mazeScore + p.quiz.score;
  const tabBtn = (key: 'learn' | 'quiz') =>
    `inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-bold ${tab === key ? 'bg-teal text-white' : 'text-muted hover:text-ink'}`;

  return (
    <div className={frameClass(full)} role={full ? 'dialog' : undefined} aria-modal={full || undefined} aria-label={full ? title : undefined}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-card px-5 py-4">
        <div>
          <div className="kicker">Year 7 · Block coding</div>
          <h3 className="m-0 text-xl">{title}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted" title="Kept on this device only">
            Your score: <strong className="text-ink">{earned} / {total}</strong>
          </span>
          <div className="flex gap-1 rounded-xl border border-line bg-surface p-1" role="tablist" aria-label="Sections">
            <button type="button" role="tab" aria-selected={tab === 'learn'} className={tabBtn('learn')} onClick={() => setTab('learn')}>
              <BookOpen size={16} /> Learn &amp; practise
            </button>
            <button type="button" role="tab" aria-selected={tab === 'quiz'} className={tabBtn('quiz')} onClick={() => setTab('quiz')}>
              <ClipboardCheck size={16} /> Quiz
            </button>
          </div>
          <FullWindowButton full={full} onChange={setFull} />
        </div>
      </div>

      <div className={`p-5 ${full ? 'mx-auto max-w-[1400px]' : ''}`} role="tabpanel">
        {tab === 'learn' ? (
          <LearnTab
            openedCats={p.openedCats}
            onOpenCat={(k) => setP((prev) => (prev.openedCats.includes(k) ? prev : { ...prev, openedCats: [...prev.openedCats, k] }))}
            sorted={p.sorted}
            onSort={(i) => setP((prev) => (prev.sorted.includes(i) ? prev : { ...prev, sorted: [...prev.sorted, i] }))}
            cleared={p.cleared}
            onCleared={(i) => setP((prev) => ({ ...prev, cleared: prev.cleared.map((c, j) => c || j === i) }))}
          />
        ) : (
          <QuizTab
            sortScore={p.sorted.length}
            mazeScore={mazeScore}
            quiz={p.quiz}
            onQuiz={(quiz) => update({ quiz })}
            reflection={p.reflection}
            onReflection={(reflection) => update({ reflection })}
          />
        )}
        <div className="mt-8 flex justify-end">
          <button
            type="button"
            className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-muted hover:text-coral"
            onClick={async () => (await appConfirm('Clear all your progress in this activity and start again?', { confirmLabel: 'Start again' })) && setP(fresh())}
          >
            <RotateCcw size={14} /> Start again
          </button>
        </div>
      </div>
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  return (
    <>
      <TextInput label="Title" value={block.title} placeholder="Block Coding Basics" onChange={(title) => onChange({ ...block, title })} />
      <p className="m-0 text-sm text-muted">
        The lesson content (categories, sorting, rover stages and quiz) is fixed. Pupils’ progress is kept only in their own browser.
      </p>
    </>
  );
}

export const blockCodingWidget: WidgetDefinition = {
  type: 'block_coding_intro',
  label: 'Block Coding Basics',
  description: 'Year 7 Scratch intro: block categories, a sorting task, a rover puzzle and a quiz.',
  category: 'Block coding',
  icon: Puzzle,
  create: () => ({ title: 'Block Coding Basics', content: '' }),
  View,
  Editor,
};
