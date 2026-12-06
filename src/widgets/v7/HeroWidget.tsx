import { Sparkles } from 'lucide-react';
import { Markdown } from '../../lib/markdown';
import { TextArea, TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

/** A big welcome banner at the top of a page (V7's hero block). */
function View({ block }: WidgetViewProps) {
  return (
    <div className="mx-auto max-w-3xl py-4 text-center">
      <div className="mb-3 inline-grid size-16 place-items-center rounded-2xl bg-teal text-white shadow-[0_5px_0_var(--color-teal-dark)]" aria-hidden>
        <Sparkles size={30} />
      </div>
      <h2 className="mt-0 mb-3 text-[clamp(28px,4vw,40px)] leading-tight">{block.title}</h2>
      <div className="mx-auto max-w-2xl text-lg text-muted">
        <Markdown source={block.content} />
      </div>
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  return (
    <>
      <TextInput label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextArea label="Welcome text" rows={4} value={block.content} onChange={(content) => onChange({ ...block, content })} hint="**bold**, *italic*, [link](https://…)" />
    </>
  );
}

export const heroWidget: WidgetDefinition = {
  type: 'hero',
  label: 'Welcome banner',
  description: 'A big heading and welcome text for the top of a page.',
  category: 'Basics',
  icon: Sparkles,
  create: () => ({ title: 'Welcome!', content: 'What this page is about, in a sentence or two.' }),
  View,
  Editor,
};
