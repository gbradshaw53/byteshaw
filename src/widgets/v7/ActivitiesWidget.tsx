import { Check, ListChecks } from 'lucide-react';
import type { ActivityData, ActivityItem } from '../../content/types';
import { Markdown } from '../../lib/markdown';
import { boolList, useSavedState } from '../scratch/useSavedState';
import { ItemList, TextInput, newId } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const EMPTY: ActivityData = { title: '', items: [] };

/** A checklist pupils tick off (V7's activities block). Ticks stay in this browser only. */
function View({ block }: WidgetViewProps) {
  const data = block.activities ?? EMPTY;
  const items = data.items ?? [];
  const [done, setDone] = useSavedState(`byteshaw:activities:${block.id}`, () => items.map(() => false), (v) => boolList(v, items.length));
  const points = items.reduce((n, it, i) => n + (done[i] ? it.points : 0), 0);
  const total = items.reduce((n, it) => n + it.points, 0);

  return (
    <div>
      {block.title && <h3 className="mt-0 mb-1 text-xl">{block.title}</h3>}
      {block.content && <div className="mb-3 text-muted"><Markdown source={block.content} /></div>}
      <div className="rounded-2xl border border-line bg-surface p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h4 className="m-0">{data.title}</h4>
          {total > 0 && <span className="text-sm font-bold text-muted">{points} / {total} points</span>}
        </div>
        <ul className="m-0 grid list-none gap-2 p-0">
          {items.map((it, i) => (
            <li key={it.id}>
              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3.5 transition-colors ${done[i] ? 'border-teal bg-correct' : 'border-line bg-card hover:border-muted'}`}>
                <input type="checkbox" className="peer sr-only" checked={!!done[i]} onChange={() => setDone((d) => d.map((x, j) => (j === i ? !x : x)))} />
                <span className={`grid size-6 shrink-0 place-items-center rounded-lg border-2 peer-focus-visible:outline-3 peer-focus-visible:outline-amber ${done[i] ? 'border-teal bg-teal text-white' : 'border-line bg-page'}`} aria-hidden>
                  {done[i] && <Check size={16} strokeWidth={3} />}
                </span>
                <span className={`flex-1 font-bold ${done[i] ? 'text-correct-ink line-through opacity-70' : ''}`}>{it.text}</span>
                {it.points > 0 && <span className="shrink-0 rounded-lg bg-amber-soft px-2.5 py-1 text-xs font-extrabold text-amber-ink">+{it.points}</span>}
              </label>
            </li>
          ))}
        </ul>
        {items.length === 0 && <p className="m-0 text-muted">No activities yet.</p>}
      </div>
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const data = block.activities ?? EMPTY;
  return (
    <>
      <TextInput label="Heading (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextInput label="Intro text (optional)" value={block.content} onChange={(content) => onChange({ ...block, content })} />
      <TextInput label="Checklist title" value={data.title} onChange={(title) => onChange({ ...block, activities: { ...data, title } })} />
      <ItemList<ActivityItem>
        items={data.items ?? []}
        onChange={(items) => onChange({ ...block, activities: { ...data, items } })}
        create={() => ({ id: newId(), text: '', points: 10 })}
        addLabel="Add activity"
        renderItem={(it, update) => (
          <>
            <TextInput label="Activity" value={it.text} onChange={(text) => update({ text })} />
            <TextInput label="Points" value={String(it.points)} onChange={(v) => update({ points: Math.max(0, Math.min(999, parseInt(v, 10) || 0)) })} />
          </>
        )}
      />
    </>
  );
}

export const activitiesWidget: WidgetDefinition = {
  type: 'activities',
  label: 'Activity checklist',
  description: 'Tasks pupils tick off as they go, with points to aim for.',
  category: 'Learning',
  icon: ListChecks,
  create: () => ({ title: '', content: '', activities: { title: 'Checkpoints', items: [{ id: newId(), text: 'First task', points: 10 }] } }),
  View,
  Editor,
};
