import { AlertTriangle, GraduationCap, Info, Lightbulb, MessageSquareQuote } from 'lucide-react';
import { Markdown } from '../../lib/markdown';
import { Select, TextArea, TextInput } from '../shared/fields';
import type { CalloutData } from '../../content/types';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const TONES: Record<CalloutData['tone'], { label: string; icon: typeof Info; box: string; iconColour: string }> = {
  info: { label: 'Information', icon: Info, box: 'border-teal/40 bg-gcse-soft', iconColour: 'text-teal' },
  tip: { label: 'Tip', icon: Lightbulb, box: 'border-amber/50 bg-amber-soft', iconColour: 'text-amber-ink' },
  warning: { label: 'Watch out', icon: AlertTriangle, box: 'border-coral/50 bg-coral-soft', iconColour: 'text-coral' },
  exam: { label: 'Exam tip', icon: GraduationCap, box: 'border-navy/30 bg-surface2', iconColour: 'text-ink' },
};

function View({ block }: WidgetViewProps) {
  const tone = TONES[block.calloutData?.tone ?? 'info'];
  const Icon = tone.icon;
  return (
    <aside className={`flex gap-3 rounded-2xl border-2 p-4.5 ${tone.box}`}>
      <div className="min-w-0 flex-1">
        <b className="block">{block.title || tone.label}</b>
        <Markdown source={block.content} />
      </div>
      <Icon className={`mt-1 shrink-0 ${tone.iconColour}`} size={22} aria-hidden="true" />
    </aside>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  return (
    <>
      <Select
        label="Style"
        value={block.calloutData?.tone ?? 'info'}
        options={Object.entries(TONES).map(([value, t]) => ({ value: value as CalloutData['tone'], label: t.label }))}
        onChange={(tone) => onChange({ ...block, calloutData: { tone } })}
      />
      <TextInput label="Heading (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextArea label="Text" rows={4} value={block.content} onChange={(content) => onChange({ ...block, content })} />
    </>
  );
}

export const calloutWidget: WidgetDefinition = {
  type: 'callout',
  label: 'Callout box',
  description: 'Highlight a tip, warning or exam hint.',
  category: 'Basics',
  icon: MessageSquareQuote,
  create: () => ({ title: 'Exam tip', content: 'Always show your working in binary conversions.', calloutData: { tone: 'exam' } }),
  View,
  Editor,
};
