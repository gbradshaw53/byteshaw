import { useMemo, useState } from 'react';
import { RotateCcw, StepForward } from 'lucide-react';
import { bubbleSortSteps } from '../../lib/bubbleSortSteps';

const DEFAULT_VALUES = [34, 12, 56, 9, 23];
const BAR_COLOURS = ['bg-teal text-white', 'bg-amber text-[#222]', 'bg-coral text-white', 'bg-navy text-white dark:bg-navy2', 'bg-teal-dark text-white'];

/** Step-through bubble sort. Used on the home page and by the bubble-sort widget. */
export default function SortVisualiser({ values = DEFAULT_VALUES }: { values?: number[] }) {
  const start = values.length >= 2 ? values : DEFAULT_VALUES;
  const steps = useMemo(() => bubbleSortSteps(start), [start]);
  const [index, setIndex] = useState(0);
  const step = steps[Math.min(index, steps.length - 1)];
  const done = index >= steps.length - 1;
  const max = Math.max(...start.map((v) => Math.abs(v)), 1);
  // Colour each bar by its starting position so pupils can follow it as it moves.
  const colourOf = useMemo(() => {
    const ranked = [...start].sort((a, b) => a - b);
    return (v: number) => BAR_COLOURS[ranked.indexOf(v) % BAR_COLOURS.length];
  }, [start]);

  return (
    <div>
      <div className="mt-4 flex h-[110px] items-end gap-1.5" aria-hidden="true">
        {step.values.map((v, pos) => {
          const active = step.comparing?.includes(pos);
          return (
            <div
              key={pos}
              style={{ height: `${Math.max(16, (Math.abs(v) / max) * 100)}%` }}
              className={`grid flex-1 place-items-start justify-center rounded-t-lg pt-1.5 text-[11px] font-bold transition-all duration-300 ${colourOf(v)} ${
                active ? 'ring-4 ring-amber/60' : ''
              } ${step.comparing && !active ? 'opacity-60' : ''}`}
            >
              {v}
            </div>
          );
        })}
      </div>
      <p className="mt-3 mb-3 font-mono text-xs text-muted uppercase" aria-live="polite">
        Bubble sort · pass {step.pass} · {step.message}
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => setIndex((i) => Math.min(i + 1, steps.length - 1))} disabled={done} className="btn btn-teal min-h-10 px-4 py-2 text-sm disabled:opacity-50">
          <StepForward size={16} /> Next step
        </button>
        <button type="button" onClick={() => setIndex(0)} className="btn btn-outline min-h-10 px-4 py-2 text-sm">
          <RotateCcw size={16} /> Reset
        </button>
      </div>
    </div>
  );
}
