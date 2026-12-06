import { Suspense, lazy, type ComponentType, type ReactNode } from 'react';
import { Brain, Code2, Network, Puzzle, Rocket } from 'lucide-react';
import { FullWindowButton, frameClass, useFullWindow } from '../scratch/FullWindow';
import { TextArea, TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

// Loaded only on pages that use them, to keep the site's main download small.
const ComputationalThinkingBlock = lazy(() => import('./ct/ComputationalThinkingBlock').then((m) => ({ default: m.ComputationalThinkingBlock })));
const AiWidgetBlock = lazy(() => import('./ai/AiAcademyApp').then((m) => ({ default: m.AiWidgetBlock as unknown as ComponentType<V7Props> })));
const RecursionApp = lazy(() => import('./recursion/RecursionApp'));
const PyBasicsApp = lazy(() => import('./pyBasics/PyBasicsApp'));
const GcsePythonApp = lazy(() => import('./gcsePython/GcsePythonApp'));

/** A ported V7 app on the page, with a Full window button. */
function AppFrame({ title, children }: { title: string; children: ReactNode }) {
  const [full, setFull] = useFullWindow();
  return (
    <div className={frameClass(full)} role={full ? 'dialog' : undefined} aria-modal={full || undefined} aria-label={full ? title : undefined}>
      <div className="flex items-center justify-between gap-3 border-b border-line bg-card px-4 py-2.5">
        <strong className="truncate">{title}</strong>
        <FullWindowButton full={full} onChange={setFull} />
      </div>
      <div className={`p-3 sm:p-5 ${full ? 'mx-auto max-w-[1400px]' : ''}`}>
        <Suspense fallback={<p className="m-0 p-6 text-center text-muted">Loading…</p>}>{children}</Suspense>
      </div>
    </div>
  );
}

type V7Props = { block: WidgetViewProps['block']; isTeacherMode: boolean; isEditingSettings: boolean; onUpdateBlock: WidgetViewProps['onChange']; onStudentScoreChange: (n: number) => void };

/** Readers' view of a V7 app: never in V7's own settings mode (ByteShaw's Edit panel does that). */
function v7View(App: ComponentType<V7Props>, fallbackTitle: string) {
  return function View({ block, adminMode, onChange }: WidgetViewProps) {
    return (
      <AppFrame title={block.title || fallbackTitle}>
        <App block={block} isTeacherMode={false} isEditingSettings={false} onUpdateBlock={adminMode ? onChange : () => {}} onStudentScoreChange={() => {}} />
      </AppFrame>
    );
  };
}

function TitleAndIntro({ block, onChange }: WidgetEditorProps) {
  return (
    <>
      <TextInput label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextArea label="Intro text" rows={3} value={block.content} onChange={(content) => onChange({ ...block, content })} />
    </>
  );
}

export const computationalThinkingWidget: WidgetDefinition = {
  type: 'computational_thinking',
  label: 'Computational Thinking Lab',
  description: 'Six missions: decomposition, patterns, abstraction, algorithms, debugging and binary search.',
  category: 'Interactive',
  icon: Puzzle,
  create: () => ({ title: 'Computational Thinking Lab', content: 'Complete each mission to master the four pillars of computational thinking.' }),
  View: v7View(ComputationalThinkingBlock, 'Computational Thinking Lab'),
  Editor: TitleAndIntro,
};

export const aiAcademyWidget: WidgetDefinition = {
  type: 'ai',
  label: 'AI Academy',
  description: 'What AI is, machine learning, neural networks and how chatbots write text, all interactive.',
  category: 'Interactive',
  icon: Brain,
  create: () => ({ title: 'Interactive AI Academy', content: 'Explore how artificial intelligence works.' }),
  View: v7View(AiWidgetBlock, 'Interactive AI Academy'),
  Editor: TitleAndIntro,
};

function RecursionView({ block }: WidgetViewProps) {
  return (
    <AppFrame title={block.title || 'Recursion Lab'}>
      <RecursionApp blockId={block.id} />
    </AppFrame>
  );
}

export const recursionWidget: WidgetDefinition = {
  type: 'recursion',
  label: 'Recursion & algorithms lab',
  description: 'Recursion traces, tree and graph traversal, Dijkstra and A* (AQA, OCR, CIE).',
  category: 'Interactive',
  icon: Network,
  create: () => ({ title: 'Recursion Lab', content: '' }),
  View: RecursionView,
  Editor: ({ block, onChange }) => <TextInput label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />,
};

const titleOnly: WidgetDefinition['Editor'] = ({ block, onChange }) => <TextInput label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />;

export const pyBasicsWidget: WidgetDefinition = {
  type: 'py_basics',
  label: 'Python Basics (Year 8)',
  description: 'Four weeks of first Python: lessons, exercises with a code editor, stars and badges. Progress stays on the pupil’s device.',
  category: 'Interactive',
  icon: Rocket,
  create: () => ({ title: 'Python Basics', content: '' }),
  View: ({ block }) => (
    <AppFrame title={block.title || 'Python Basics'}>
      <PyBasicsApp instanceId={block.id} />
    </AppFrame>
  ),
  Editor: titleOnly,
};

export const gcsePythonWidget: WidgetDefinition = {
  type: 'gcse_python',
  label: 'GCSE Python Milestone Labs',
  description: '116 GCSE Python exercises in 8 units, with lessons, a code editor and challenges. Progress stays on the pupil’s device.',
  category: 'Interactive',
  icon: Code2,
  create: () => ({ title: 'GCSE Python Milestone Labs', content: '' }),
  View: ({ block }) => (
    <AppFrame title={block.title || 'GCSE Python Milestone Labs'}>
      <GcsePythonApp block={block} />
    </AppFrame>
  ),
  Editor: titleOnly,
};
