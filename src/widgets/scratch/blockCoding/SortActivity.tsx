import { useState } from 'react';
import { BLOCK_CATEGORIES, SORT_ITEMS } from './content';

interface Props {
  sorted: number[];
  onSort: (index: number) => void;
}

/** Part 3: tap a block, then tap the category it belongs in (tap, not drag, so it works on every device). */
export default function SortActivity({ sorted, onSort }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const tapBin = (cat: string, label: string) => {
    if (selected === null) {
      setNote('Pick a block first, then its category.');
      return;
    }
    const item = SORT_ITEMS[selected];
    if (item.cat === cat) {
      onSort(selected);
      setNote(`✓ “${item.text}” is a ${label.replace(/^\S+\s/, '')} block.`);
      setSelected(null);
    } else {
      setWrong(cat);
      setNote(`✗ “${item.text}” isn’t a ${label.replace(/^\S+\s/, '')} block. Try another category.`);
      setTimeout(() => setWrong(null), 400);
    }
  };

  const remaining = SORT_ITEMS.map((item, i) => ({ item, i })).filter(({ i }) => !sorted.includes(i));

  return (
    <div>
      <div className="flex min-h-14 flex-wrap gap-2 rounded-xl border border-line bg-card p-3" role="group" aria-label="Blocks to sort">
        {remaining.length === 0 && <span className="m-auto text-sm text-muted">All sorted — nice work!</span>}
        {remaining.map(({ item, i }) => (
          <button
            key={i}
            type="button"
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
            className={`min-h-10 rounded-lg border bg-surface px-3 py-1.5 text-sm font-bold ${selected === i ? 'border-teal ring-2 ring-teal' : 'border-line hover:border-muted'}`}
          >
            {item.text}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 @2xl:grid-cols-5">
        {BLOCK_CATEGORIES.map((cat) => {
          const items = SORT_ITEMS.map((item, i) => ({ item, i })).filter(({ item, i }) => item.cat === cat.key && sorted.includes(i));
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => tapBin(cat.key, cat.label)}
              className={`flex min-h-24 flex-col items-stretch justify-start gap-1.5 rounded-xl border-2 border-dashed p-2.5 text-left transition-colors ${wrong === cat.key ? 'border-coral bg-coral-soft' : 'border-line hover:border-muted'}`}
            >
              <span className="flex items-center gap-1.5 text-sm font-bold">
                <span className={`size-3 rounded-full ${cat.swatchClass}`} aria-hidden /> {cat.label.replace(/^\S+\s/, '')}
              </span>
              {items.map(({ item, i }) => (
                <span key={i} className="rounded border border-line bg-surface px-2 py-1 text-xs font-bold">{item.text}</span>
              ))}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        {sorted.length} of {SORT_ITEMS.length} sorted correctly{note ? ` · ${note}` : ''}
      </p>
    </div>
  );
}
