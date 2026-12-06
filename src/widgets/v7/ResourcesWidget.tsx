import { ExternalLink, FileText, Globe, Library, PlayCircle } from 'lucide-react';
import type { ResourceItem } from '../../content/types';
import { Markdown } from '../../lib/markdown';
import { ItemList, Select, TextInput, newId } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const SAFE = /^(https?:\/\/|\/)/i;
const KINDS = [
  { value: 'website', label: 'Website' },
  { value: 'video', label: 'Video' },
  { value: 'pdf', label: 'PDF' },
  { value: 'document', label: 'Document' },
];
const ICON = { video: PlayCircle, pdf: FileText, document: FileText, website: Globe } as Record<string, typeof Globe>;

/** Hand-picked revision resources (V7's resources block). */
function View({ block }: WidgetViewProps) {
  const list = (block.resources ?? []).filter((r) => SAFE.test(r.url));
  return (
    <div>
      {block.title && <h3 className="mt-0 mb-1 text-xl">{block.title}</h3>}
      {block.content && <div className="mb-3 text-muted"><Markdown source={block.content} /></div>}
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
        {list.map((r) => {
          const Icon = ICON[r.type] ?? Globe;
          const external = /^https?:/i.test(r.url);
          return (
            <li key={r.id}>
              <a href={r.url} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="flex h-full gap-3 rounded-2xl border border-line bg-card p-4 hover:border-teal">
                <span className="min-w-0 flex-1">
                  <b className="flex items-center gap-1.5">
                    {r.title}
                    {external && <ExternalLink size={14} className="shrink-0 text-muted" aria-label="opens in a new tab" />}
                  </b>
                  <span className="text-xs font-bold text-muted">{KINDS.find((k) => k.value === r.type)?.label ?? 'Link'}</span>
                  {r.description && <span className="mt-1 block text-sm text-muted">{r.description}</span>}
                </span>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gcse-soft text-gcse-ink" aria-hidden><Icon size={20} /></span>
              </a>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className="text-muted">No resources yet.</p>}
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  return (
    <>
      <TextInput label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextInput label="Intro text (optional)" value={block.content} onChange={(content) => onChange({ ...block, content })} />
      <ItemList<ResourceItem>
        items={block.resources ?? []}
        onChange={(resources) => onChange({ ...block, resources })}
        create={() => ({ id: newId(), title: '', type: 'website', url: 'https://', description: '' })}
        addLabel="Add resource"
        renderItem={(r, update) => (
          <>
            <TextInput label="Title" value={r.title} onChange={(title) => update({ title })} />
            <TextInput label="Link" value={r.url} onChange={(url) => update({ url: url.trim() })} hint={r.url && !SAFE.test(r.url) ? 'Links must start with https:// (or / for a ByteShaw page).' : undefined} />
            <Select label="Kind" value={r.type} options={KINDS} onChange={(type) => update({ type })} />
            <TextInput label="Description" value={r.description} onChange={(description) => update({ description })} />
          </>
        )}
      />
    </>
  );
}

export const resourcesWidget: WidgetDefinition = {
  type: 'resources',
  label: 'Resources',
  description: 'Hand-picked videos, websites and documents, with descriptions.',
  category: 'Learning',
  icon: Library,
  create: () => ({ title: 'Useful resources', content: '', resources: [] }),
  View,
  Editor,
};
