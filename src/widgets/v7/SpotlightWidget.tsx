import { Lightbulb } from 'lucide-react';
import type { SpotlightData } from '../../content/types';
import { Markdown } from '../../lib/markdown';
import { Select, TextArea, TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const TOPICS = [
  { value: 'cyber_security', label: 'Cyber security (teal)', bg: 'from-teal to-[#0b6f8a]' },
  { value: 'computer_network', label: 'Networks (indigo)', bg: 'from-indigo-600 to-violet-700' },
  { value: 'artificial_intelligence', label: 'Artificial intelligence (pink)', bg: 'from-fuchsia-700 to-rose-600' },
  { value: 'quantum_physics', label: 'Quantum (violet)', bg: 'from-violet-700 to-indigo-900' },
  { value: 'general', label: 'General (blue)', bg: 'from-sky-700 to-indigo-700' },
];

const EMPTY: SpotlightData = { title: '', techTag: '', description: '', imageTopic: 'general', activityIdea: '' };

/** A coloured "tech spotlight" banner with a classroom activity idea (V7's spotlight block). */
function View({ block }: WidgetViewProps) {
  const s = block.spotlight ?? EMPTY;
  const bg = (TOPICS.find((t) => t.value === s.imageTopic) ?? TOPICS[4]).bg;
  return (
    <div>
      {block.title && <h3 className="mt-0 mb-2 text-xl">{block.title}</h3>}
      {block.content && <div className="mb-3 text-muted"><Markdown source={block.content} /></div>}
      <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${bg} p-6 text-white md:p-8`}>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#fff1_1px,transparent_1px),linear-gradient(to_bottom,#fff1_1px,transparent_1px)] bg-[size:16px_24px]" aria-hidden />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="min-w-0 max-w-xl">
            {s.techTag && <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold">💡 Tech spotlight: {s.techTag}</span>}
            <h4 className="mt-3 mb-2 text-2xl text-white">{s.title}</h4>
            <p className="m-0 leading-relaxed whitespace-pre-wrap text-white/90">{s.description}</p>
          </div>
          {s.activityIdea && (
            <div className="w-full shrink-0 rounded-xl border border-white/25 bg-white/10 p-5 md:max-w-xs">
              <span className="mb-2 block text-xs font-extrabold text-amber-200">🏫 Classroom activity idea</span>
              <p className="m-0 text-sm leading-relaxed font-semibold text-white/95">{s.activityIdea}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const s = block.spotlight ?? EMPTY;
  const set = (patch: Partial<SpotlightData>) => onChange({ ...block, spotlight: { ...s, ...patch } });
  return (
    <>
      <TextInput label="Heading above (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextArea label="Intro text (optional)" rows={2} value={block.content} onChange={(content) => onChange({ ...block, content })} />
      <TextInput label="Banner title" value={s.title} onChange={(title) => set({ title })} />
      <TextInput label="Tag" value={s.techTag} onChange={(techTag) => set({ techTag })} placeholder="e.g. Cybersecurity" />
      <TextArea label="Description" rows={3} value={s.description} onChange={(description) => set({ description })} />
      <TextArea label="Classroom activity idea" rows={2} value={s.activityIdea} onChange={(activityIdea) => set({ activityIdea })} />
      <Select label="Colour" value={s.imageTopic} options={TOPICS.map((t) => ({ value: t.value, label: t.label }))} onChange={(imageTopic) => set({ imageTopic })} />
    </>
  );
}

export const spotlightWidget: WidgetDefinition = {
  type: 'spotlight',
  label: 'Tech spotlight',
  description: 'A coloured banner on one technology, with a classroom activity idea.',
  category: 'Learning',
  icon: Lightbulb,
  create: () => ({ title: '', content: '', spotlight: { ...EMPTY, title: 'Spotlight title', techTag: 'Topic', description: 'What it is and why it matters.', activityIdea: 'A short task for the class.' } }),
  View,
  Editor,
};
