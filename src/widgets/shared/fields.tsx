import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';

export const inputClass = 'w-full rounded-lg border border-line bg-page px-3 py-2 text-[15px]';

export function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <label className="grid gap-1 text-sm font-semibold">
        {label}
        {children}
      </label>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </div>
  );
}

export function TextInput({ label, value, onChange, hint, placeholder }: { label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string }) {
  return (
    <Field label={label} hint={hint}>
      <input className={inputClass} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function TextArea({ label, value, onChange, rows = 6, hint, mono }: { label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string; mono?: boolean }) {
  return (
    <Field label={label} hint={hint}>
      <textarea className={`${inputClass} ${mono ? 'font-mono text-[13px]' : ''}`} rows={rows} value={value} spellCheck={!mono} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <Field label={label}>
      <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Field>
  );
}

/** Edits a list of items (questions, terms, links): add, remove and reorder. */
export function ItemList<T extends { id: string }>({
  items,
  onChange,
  create,
  addLabel,
  renderItem,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  addLabel: string;
  renderItem: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
}) {
  const move = (i: number, dir: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };
  return (
    <div className="grid gap-3">
      {items.map((item, i) => (
        <div key={item.id} className="rounded-xl border border-line bg-surface p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-muted">#{i + 1}</span>
            <div className="flex gap-1">
              <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></IconButton>
              <IconButton label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></IconButton>
              <IconButton label="Remove" onClick={() => onChange(items.filter((x) => x.id !== item.id))}><Trash2 size={15} /></IconButton>
            </div>
          </div>
          <div className="grid gap-2">{renderItem(item, (patch) => onChange(items.map((x) => (x.id === item.id ? { ...x, ...patch } : x))), i)}</div>
        </div>
      ))}
      <button type="button" className="btn btn-outline min-h-10 py-2 text-sm" onClick={() => onChange([...items, create()])}>
        <Plus size={16} /> {addLabel}
      </button>
    </div>
  );
}

export function IconButton({ label, onClick, disabled, children, active }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode; active?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-9 min-h-9 w-9 place-items-center rounded-lg border border-line hover:bg-surface2 disabled:opacity-35 ${active ? 'bg-amber-soft text-amber-ink' : 'bg-card'}`}
    >
      {children}
    </button>
  );
}
