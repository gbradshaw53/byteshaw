import { ExternalLink, Link2 } from 'lucide-react';
import type { WebLinkItem } from '../../content/types';
import { ItemList, TextInput, newId } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const SAFE = /^(https?:\/\/|\/)/i;

function View({ block }: WidgetViewProps) {
  const links = (block.webLinks ?? []).filter((l) => SAFE.test(l.url));
  return (
    <div>
      {block.title && <h3 className="mt-0 mb-3 text-xl">{block.title}</h3>}
      <div className="grid gap-3 sm:grid-cols-2">
        {links.map((l) => {
          const external = /^https?:/i.test(l.url);
          return (
            <a
              key={l.id}
              href={l.url}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="group flex flex-col rounded-2xl border border-line bg-card p-4 hover:border-teal"
            >
              {l.badge && <span className="mb-1 text-[11px] font-extrabold tracking-[0.05em] text-teal uppercase">{l.badge}</span>}
              <b className="flex items-center gap-1.5">
                {l.title || l.url}
                {external && <ExternalLink size={14} className="text-muted" aria-label="opens in a new tab" />}
              </b>
              {l.description && <span className="text-sm text-muted">{l.description}</span>}
            </a>
          );
        })}
      </div>
      {links.length === 0 && <p className="text-muted">No links yet — add some in Edit.</p>}
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  return (
    <>
      <TextInput label="Title (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <ItemList<WebLinkItem>
        items={block.webLinks ?? []}
        onChange={(webLinks) => onChange({ ...block, webLinks })}
        create={() => ({ id: newId(), title: '', url: 'https://', description: '', badge: '' })}
        addLabel="Add link"
        renderItem={(l, update) => (
          <>
            <TextInput label="Title" value={l.title} onChange={(title) => update({ title })} />
            <TextInput label="Link" value={l.url} onChange={(url) => update({ url: url.trim() })} hint={l.url && !SAFE.test(l.url) ? 'Links must start with https:// (or / for a ByteShaw page).' : undefined} />
            <TextInput label="Description (optional)" value={l.description} onChange={(description) => update({ description })} />
            <TextInput label="Badge (optional)" value={l.badge} onChange={(badge) => update({ badge })} placeholder="e.g. Worksheet, Past paper, Video" />
          </>
        )}
      />
    </>
  );
}

export const linksWidget: WidgetDefinition = {
  type: 'links',
  label: 'Links & downloads',
  description: 'Cards linking to websites, worksheets or other pages.',
  category: 'Learning',
  icon: Link2,
  create: () => ({ title: 'Useful links', content: '', webLinks: [{ id: newId(), title: 'GCSE lessons', url: '/learn/gcse', description: 'Every GCSE page on ByteShaw.', badge: 'ByteShaw' }] }),
  View,
  Editor,
};
