import { useMemo, useState } from 'react';
import { BookA } from 'lucide-react';
import type { DictionaryData } from '../../content/types';
import { ItemList, TextArea, TextInput, inputClass, newId } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const EMPTY: DictionaryData = { title: 'Key words', description: '', terms: [] };

function View({ block }: WidgetViewProps) {
  const data = block.dictionaryData ?? EMPTY;
  const [query, setQuery] = useState('');
  const terms = useMemo(() => {
    const q = query.toLowerCase().trim();
    const sorted = [...data.terms].sort((a, b) => a.term.localeCompare(b.term));
    return q ? sorted.filter((t) => `${t.term} ${t.definition}`.toLowerCase().includes(q)) : sorted;
  }, [data.terms, query]);

  return (
    <div className="rounded-[20px] border border-line bg-card p-5">
      <h3 className="mt-0 mb-1 text-xl">📖 {data.title || 'Key words'}</h3>
      {data.description && <p className="mt-0 text-muted">{data.description}</p>}
      {data.terms.length > 6 && (
        <input className={`${inputClass} mb-3`} type="search" placeholder="Search key words…" aria-label="Search key words" value={query} onChange={(e) => setQuery(e.target.value)} />
      )}
      <dl className="m-0 grid gap-2 sm:grid-cols-2">
        {terms.map((t) => (
          <div key={t.id} className="rounded-xl bg-surface p-3">
            <dt className="font-extrabold text-teal">{t.term}</dt>
            <dd className="m-0 text-[15px]">{t.definition}</dd>
          </div>
        ))}
      </dl>
      {data.terms.length === 0 && <p className="text-muted">No key words yet — add some in Edit.</p>}
      {data.terms.length > 0 && terms.length === 0 && <p className="text-muted">No key words match that search.</p>}
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const data = block.dictionaryData ?? EMPTY;
  const set = (patch: Partial<DictionaryData>) => onChange({ ...block, dictionaryData: { ...data, ...patch } });
  return (
    <>
      <TextInput label="Title" value={data.title} onChange={(title) => set({ title })} />
      <TextInput label="Description (optional)" value={data.description} onChange={(description) => set({ description })} />
      <ItemList
        items={data.terms}
        onChange={(terms) => set({ terms })}
        create={() => ({ id: newId(), term: '', definition: '' })}
        addLabel="Add key word"
        renderItem={(t, update) => (
          <>
            <TextInput label="Key word" value={t.term} onChange={(term) => update({ term })} />
            <TextArea label="Meaning" rows={2} value={t.definition} onChange={(definition) => update({ definition })} />
          </>
        )}
      />
    </>
  );
}

export const dictionaryWidget: WidgetDefinition = {
  type: 'dictionary',
  label: 'Key words',
  description: 'A searchable list of key terms and their meanings.',
  category: 'Learning',
  icon: BookA,
  create: () => ({
    title: 'Key words',
    content: '',
    dictionaryData: {
      title: 'Key words',
      description: '',
      terms: [
        { id: newId(), term: 'Algorithm', definition: 'A precise sequence of steps that solves a problem.' },
        { id: newId(), term: 'Decomposition', definition: 'Breaking a problem down into smaller, more manageable parts.' },
      ],
    },
  }),
  View,
  Editor,
};
