import { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';

/**
 * Full-window mode for the block-coding widgets. The widget fills the
 * screen where it is (fixed position) rather than being moved, so a game in
 * progress keeps its state. Esc closes it; the page behind doesn't scroll.
 */
export function useFullWindow() {
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [full]);
  return [full, setFull] as const;
}

/** Root classes: a card on the page, or the whole window. */
export const frameClass = (full: boolean) =>
  `@container bg-surface ${full ? 'fixed inset-0 z-[100] overflow-y-auto' : 'overflow-hidden rounded-[20px] border border-line'}`;

export function FullWindowButton({ full, onChange }: { full: boolean; onChange: (full: boolean) => void }) {
  return full ? (
    <button type="button" onClick={() => onChange(false)} className="btn min-h-10 bg-coral px-3 py-1.5 text-sm text-white" title="Close (Esc)">
      <X size={16} /> Close
    </button>
  ) : (
    <button type="button" onClick={() => onChange(true)} className="btn btn-outline min-h-10 px-3 py-1.5 text-sm" title="Fill the whole window">
      <Maximize2 size={16} /> Full window
    </button>
  );
}
