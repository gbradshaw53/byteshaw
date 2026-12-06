import { Type } from 'lucide-react';
import { Markdown } from '../../lib/markdown';
import { TextArea, TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

function View({ block }: WidgetViewProps) {
  return (
    <div>
      {block.title && <h2 className="mt-0 mb-2 text-[26px] leading-tight tracking-tight">{block.title}</h2>}
      <Markdown source={block.content} />
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  return (
    <>
      <TextInput label="Heading (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextArea
        label="Text"
        rows={10}
        value={block.content}
        onChange={(content) => onChange({ ...block, content })}
        hint="**bold**, *italic*, `code`, [link](https://…), # Heading, - bullet, 1. numbered, > quote, ``` code block"
      />
    </>
  );
}

export const textWidget: WidgetDefinition = {
  type: 'text',
  label: 'Text',
  description: 'Headings, paragraphs, lists and links.',
  category: 'Basics',
  icon: Type,
  create: () => ({ title: 'New section', content: 'Write your text here. Use **bold**, *italic* and - bullet points.' }),
  View,
  Editor,
};
