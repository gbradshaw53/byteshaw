import { Minus } from 'lucide-react';
import { TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

function View({ block }: WidgetViewProps) {
  if (!block.title) return <hr className="my-2 border-0 border-t-2 border-line" />;
  return (
    <div className="flex items-center gap-4 py-1">
      <span className="h-0.5 flex-1 bg-line" />
      <span className="kicker">{block.title}</span>
      <span className="h-0.5 flex-1 bg-line" />
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  return <TextInput label="Label (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} placeholder="e.g. Part 2" />;
}

export const dividerWidget: WidgetDefinition = {
  type: 'divider',
  label: 'Divider',
  description: 'A line between parts of the page, with an optional label.',
  category: 'Basics',
  icon: Minus,
  create: () => ({ title: '', content: '' }),
  View,
  Editor,
};
