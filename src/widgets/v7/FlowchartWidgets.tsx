import { Suspense, lazy } from 'react';
import { GitBranch, Workflow } from 'lucide-react';
import type { CurriculumBlock } from '../../content/types';
import { TextArea, TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

// Loaded only on pages that use it.
const FlowchartWidget = lazy(() => import('./flowchart/FlowchartWidget').then((m) => ({ default: m.FlowchartWidget })));

type Variant = 'program' | 'system';
const loading = <p className="m-0 p-6 text-center text-muted">Loading…</p>;

/**
 * CompshawV7's flowchart designer. Pupils draw on it and their diagram stays
 * in their browser (included in "Save my progress"); the page's own diagram,
 * if the admin drew one, is where they start.
 */
function view(variant: Variant, fallbackTitle: string) {
  return function View({ block }: WidgetViewProps) {
    return (
      <div className="overflow-hidden rounded-2xl border border-line bg-card">
        <div className="border-b border-line px-4 py-2.5">
          <strong>{block.title || fallbackTitle}</strong>
        </div>
        {block.content && <p className="m-0 px-4 pt-3 text-muted">{block.content}</p>}
        <div className="p-3 sm:p-4">
          <Suspense fallback={loading}>
            <FlowchartWidget block={block} variant={variant} />
          </Suspense>
        </div>
      </div>
    );
  };
}

/** Admins: title, intro, and the starting diagram pupils see (drawn on the same designer). */
function editor(variant: Variant) {
  return function Editor({ block, onChange }: WidgetEditorProps) {
    return (
      <>
        <TextInput label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <TextArea label="Instructions for pupils (optional)" rows={2} value={block.content} onChange={(content) => onChange({ ...block, content })} />
        <div className="grid gap-1.5">
          <span className="text-sm font-bold">Starting diagram (optional)</span>
          <span className="text-sm text-muted">
            Pupils start from this, then their own changes are kept in their browser. Leave it empty for a blank canvas.
          </span>
          <Suspense fallback={loading}>
            <FlowchartWidget block={block} variant={variant} onUpdateBlock={(next: CurriculumBlock) => onChange({ ...block, data: next.data })} />
          </Suspense>
        </div>
      </>
    );
  };
}

export const flowchartWidget: WidgetDefinition = {
  type: 'flowchart',
  label: 'Flowchart designer',
  description: 'Draw program flowcharts: start/stop, process, decision and input/output shapes, connectors, templates and export as a picture.',
  category: 'Interactive',
  icon: Workflow,
  create: () => ({ title: 'Flowchart designer', content: '' }),
  View: view('program', 'Flowchart designer'),
  Editor: editor('program'),
};

export const systemFlowchartWidget: WidgetDefinition = {
  type: 'system_flowchart',
  label: 'System flowchart designer',
  description: 'Draw system flowcharts (document, manual input, storage, display, communication link) for A Level projects.',
  category: 'Interactive',
  icon: GitBranch,
  create: () => ({ title: 'System flowchart designer', content: '' }),
  View: view('system', 'System flowchart designer'),
  Editor: editor('system'),
};
