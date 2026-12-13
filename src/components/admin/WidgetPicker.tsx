import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { BlockType } from '../../content/types';
import { WIDGETS, WIDGET_CATEGORIES } from '../../widgets/registry';

interface Props {
  onPick: (type: BlockType) => void;
  onClose: () => void;
}

/** Lower-case words of a widget's name, description, type and group, for the search box. */
const searchText = (w: (typeof WIDGETS)[number]) => `${w.label} ${w.description} ${w.type.replace(/_/g, ' ')} ${w.category}`.toLowerCase();

/** The "Add widget" chooser, grouped like Compshaw's widget menu, with a search box. */
export default function WidgetPicker({ onPick, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = WIDGETS.filter((w) => words.every((word) => searchText(w).includes(word)));

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    searchRef.current?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      // A stale "close" event can arrive after the dialog was re-opened (React
      // runs effects twice in development); only react if it really closed.
      onClose={() => !ref.current?.open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(760px,calc(100vw-24px))] rounded-[20px] border border-line bg-card p-0 text-ink backdrop:bg-navy/60"
      aria-labelledby="widget-picker-title"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 id="widget-picker-title" className="m-0 text-xl">Add a widget</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface">
          <X size={20} />
        </button>
      </div>
      <div className="border-b border-line px-5 py-3">
        <label className="relative block">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && matches.length) {
                e.preventDefault();
                onPick(matches[0].type);
              }
            }}
            placeholder="Search widgets, e.g. quiz, python, flowchart, video…"
            aria-label="Search widgets"
            className="w-full rounded-lg border border-line bg-page py-2 pr-3 pl-9 text-[15px]"
          />
        </label>
        {words.length > 0 && (
          <p className="mt-1.5 mb-0 text-[13px] text-muted" aria-live="polite">
            {matches.length ? `${matches.length} widget${matches.length === 1 ? '' : 's'} found · Enter adds the first` : 'No widgets match that search.'}
          </p>
        )}
      </div>
      <div className="max-h-[62vh] overflow-auto p-5">
        {WIDGET_CATEGORIES.filter((cat) => matches.some((w) => w.category === cat)).map((cat) => (
          <section key={cat} className="mb-5 last:mb-0">
            <h3 className="kicker mt-0 mb-2.5">{cat}</h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {matches.filter((w) => w.category === cat).map((w) => {
                const Icon = w.icon;
                return (
                  <button
                    key={w.type}
                    type="button"
                    onClick={() => onPick(w.type)}
                    className="flex items-start gap-3 rounded-xl border border-line bg-page p-3 text-left hover:border-teal hover:bg-surface"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface2 text-teal"><Icon size={18} /></span>
                    <span>
                      <b className="block text-[15px]">{w.label}</b>
                      <span className="text-[13px] text-muted">{w.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </dialog>
  );
}
