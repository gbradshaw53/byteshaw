import { Link } from 'react-router-dom';
import { ArrowUpRight, Link2 } from 'lucide-react';
import type { CurriculumBlock } from '../../content/types';
import { TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

/**
 * An activity that lives on another page, shown here like the activity itself.
 * Used when a lesson is too big to share a page (the import moves it to a page of its own
 * and leaves one of these in its place), so the page still lists every activity in order.
 */

/** Where the link goes: the other page, with that widget opened full-window. */
export function widgetLinkHref(block: CurriculumBlock): string | null {
  const t = block.linkTarget;
  if (!t?.href || !/^\/learn\//.test(t.href)) return null;
  return t.widgetId ? `${t.href}?open=${encodeURIComponent(t.widgetId)}` : t.href;
}

function View({ block }: WidgetViewProps) {
  const href = widgetLinkHref(block);
  const inner = (
    <>
      <strong className="leading-snug">{block.title || 'Activity'}</strong>
      {block.cardDescription && <span className="mt-1 text-sm text-muted">{block.cardDescription}</span>}
      <span className="mt-2 flex items-center gap-1 text-sm font-bold text-teal">Open <ArrowUpRight size={14} aria-hidden="true" /></span>
    </>
  );
  const cls = 'flex flex-col rounded-2xl border border-line bg-card p-4 hover:border-teal';
  return href ? <Link to={href} className={cls}>{inner}</Link> : <div className={cls}>{inner}<span className="text-sm text-muted">No page chosen yet.</span></div>;
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const t = block.linkTarget ?? { href: '', widgetId: '', widgetType: 'html' };
  const set = (patch: Partial<typeof t>) => onChange({ ...block, linkTarget: { ...t, ...patch } });
  return (
    <>
      <TextInput label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextInput label="Description (optional)" value={block.cardDescription ?? ''} onChange={(cardDescription) => onChange({ ...block, cardDescription })} />
      <TextInput label="Page" value={t.href} onChange={(href) => set({ href: href.trim() })} hint="A ByteShaw page, e.g. /learn/ks3/car-8" />
      <TextInput label="Activity id (optional)" value={t.widgetId} onChange={(widgetId) => set({ widgetId: widgetId.trim() })} hint="Opens that activity straight away. Leave blank to open the page." />
    </>
  );
}

export const widgetLinkWidget: WidgetDefinition = {
  type: 'widget_link',
  label: 'Activity on another page',
  description: 'A tile that opens an activity kept on another page.',
  category: 'Learning',
  icon: Link2,
  create: () => ({ title: '', content: '', linkTarget: { href: '', widgetId: '', widgetType: 'html' } }),
  View,
  Editor,
};
