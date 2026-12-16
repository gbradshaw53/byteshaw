import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import type { CardContainerData, CardNumbering } from '../../content/types';
import { Markdown } from '../../lib/markdown';
import { ItemList, Select, TextInput, newId } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const EMPTY: CardContainerData = { units: [], cards: [] };
const SAFE = /^(https?:\/\/|\/)/i;
const NUMBERING: Record<CardNumbering, string> = { lesson: 'Lesson', part: 'Part', step: 'Step', activity: 'Activity', week: 'Week' };
const TONES = ['border-t-teal', 'border-t-amber', 'border-t-coral', 'border-t-sky-600', 'border-t-violet-600'];

/** Numbered lesson cards grouped into units, each opening a page (V7's card container). */
function View({ block }: WidgetViewProps) {
  const data = block.cardContainerData ?? EMPTY;
  const cards = data.cards.filter((c) => SAFE.test(c.href));
  const groups = data.units.length
    ? [...data.units.map((u) => ({ name: u.name, cards: cards.filter((c) => c.unitId === u.id) })), { name: 'More', cards: cards.filter((c) => !data.units.some((u) => u.id === c.unitId)) }]
    : [{ name: '', cards }];
  let n = 0;
  const label = data.numbering ? NUMBERING[data.numbering] : '';

  return (
    <div>
      {block.title && <h3 className="mt-0 mb-1 text-xl">{block.title}</h3>}
      {block.content && <div className="mb-3 text-muted"><Markdown source={block.content} /></div>}
      {groups.filter((g) => g.cards.length).map((g, gi) => (
        <section key={gi} className="mt-4">
          {g.name && <h4 className="mt-0 mb-2.5 text-base">{g.name}</h4>}
          <ol className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {g.cards.map((c) => {
              n += 1;
              const inner = (
                <>
                  <span className="flex items-start gap-3">
                    <span className="min-w-0 flex-1">
                      {label && <small className="font-extrabold text-teal">{label} {n}</small>}
                      <b className="mt-1 block leading-snug">{c.title}</b>
                    </span>
                    {c.picture && <img src={c.picture} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-xl border border-line object-cover" onError={(e) => e.currentTarget.remove()} />}
                  </span>
                  {c.summary && <span className="mt-1 block text-sm text-muted">{c.summary}</span>}
                  <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-bold text-teal">Open <ArrowRight size={15} /></span>
                </>
              );
              const cls = `flex h-full flex-col rounded-2xl border border-t-4 border-line bg-card p-4 hover:border-teal ${TONES[gi % TONES.length]}`;
              return (
                <li key={c.id}>
                  {c.href.startsWith('/') ? <Link to={c.href} className={cls}>{inner}</Link> : <a href={c.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      {cards.length === 0 && <p className="text-muted">No cards yet.</p>}
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const data = block.cardContainerData ?? EMPTY;
  const set = (patch: Partial<CardContainerData>) => onChange({ ...block, cardContainerData: { ...data, ...patch } });
  return (
    <>
      <TextInput label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextInput label="Intro text (optional)" value={block.content} onChange={(content) => onChange({ ...block, content })} />
      <Select
        label="Label over each card"
        value={data.numbering ?? ''}
        options={[{ value: '', label: 'None' }, ...Object.entries(NUMBERING).map(([value, name]) => ({ value, label: `${name} 1, ${name} 2…` }))]}
        onChange={(v) => set({ numbering: (v || undefined) as CardNumbering | undefined })}
      />
      <h4 className="m-0">Units</h4>
      <ItemList
        items={data.units}
        onChange={(units) => set({ units })}
        create={() => ({ id: newId(), name: '' })}
        addLabel="Add unit"
        renderItem={(u, update) => <TextInput label="Unit name" value={u.name} onChange={(name) => update({ name })} />}
      />
      <h4 className="m-0">Cards</h4>
      <ItemList
        items={data.cards}
        onChange={(cards) => set({ cards })}
        create={() => ({ id: newId(), title: '', href: '/learn/', summary: '', unitId: data.units[0]?.id })}
        addLabel="Add card"
        renderItem={(c, update) => (
          <>
            <TextInput label="Title" value={c.title} onChange={(title) => update({ title })} />
            <TextInput label="Picture (optional)" value={c.picture ?? ''} onChange={(picture) => update({ picture: picture.trim() || undefined })} hint="A picture on ByteShaw, e.g. /thumbs/u/widgets/…/photo.jpg" />
            <TextInput label="Opens" value={c.href} onChange={(href) => update({ href: href.trim() })} hint="A ByteShaw page such as /learn/gcse/lesson-01, or an https:// link." />
            <TextInput label="Summary (optional)" value={c.summary ?? ''} onChange={(summary) => update({ summary })} />
            {data.units.length > 0 && (
              <label className="grid gap-1 text-sm font-semibold">
                Unit
                <select className="w-full rounded-lg border border-line bg-page px-3 py-2" value={c.unitId ?? ''} onChange={(e) => update({ unitId: e.target.value || undefined })}>
                  <option value="">(none)</option>
                  {data.units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </label>
            )}
          </>
        )}
      />
    </>
  );
}

export const cardContainerWidget: WidgetDefinition = {
  type: 'card_container',
  label: 'Lesson cards',
  description: 'Numbered cards grouped into units, each opening a lesson page.',
  category: 'Learning',
  icon: LayoutGrid,
  create: () => ({ title: 'Lessons', content: '', cardContainerData: { units: [], cards: [] } }),
  View,
  Editor,
};
