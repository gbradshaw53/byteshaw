import { ArrowLeft, ArrowRight, Minus, Play, Plus, RotateCcw, X } from 'lucide-react';
import { JUMP_CLASS, JUMP_DISTANCES, LANE_CLASS, MAX_REPEAT, MIN_REPEAT, REPEAT_CLASS, type JumpDistance, type SeqStep } from './geometry';

interface Props {
  sequence: SeqStep[];
  onChange: (seq: SeqStep[]) => void;
  showRepeat: boolean;
  running: boolean;
  onRun: () => void;
  onReset: () => void;
  message: { text: string; ok: boolean } | null;
}

const block = 'inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-bold hover:brightness-110 disabled:opacity-50';
const small = 'grid size-7 min-h-0 place-items-center rounded bg-black/20 disabled:opacity-30';

/** The block palette, the pupil's sequence, and Run / Reset. */
export default function SequencePanel({ sequence, onChange, showRepeat, running, onRun, onReset, message }: Props) {
  const add = (step: SeqStep) => onChange([...sequence, step]);
  const setCount = (i: number, delta: number) =>
    onChange(sequence.map((s, j) => (j === i && s.kind === 'repeat' ? { ...s, count: Math.min(MAX_REPEAT, Math.max(MIN_REPEAT, s.count + delta)) } : s)));

  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <div className="mb-2 text-xs font-bold tracking-wider text-muted uppercase">Blocks — tap to add</div>
      <div className="flex flex-wrap gap-2">
        {JUMP_DISTANCES.map((d) => (
          <button key={d} type="button" disabled={running} onClick={() => add({ kind: 'jump', distance: d })} className={`${block} ${JUMP_CLASS}`}>
            Jump {d}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={running} onClick={() => add({ kind: 'lane', dir: -1 })} className={`${block} ${LANE_CLASS}`}>
          <ArrowLeft size={16} /> Move left
        </button>
        <button type="button" disabled={running} onClick={() => add({ kind: 'lane', dir: 1 })} className={`${block} ${LANE_CLASS}`}>
          Move right <ArrowRight size={16} />
        </button>
      </div>
      {showRepeat && (
        <div className="mt-2 flex flex-wrap gap-2">
          {JUMP_DISTANCES.map((d: JumpDistance) => (
            <button key={d} type="button" disabled={running} onClick={() => add({ kind: 'repeat', count: MIN_REPEAT, distance: d })} className={`${block} ${REPEAT_CLASS}`}>
              Repeat × Jump {d}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 mb-2 text-xs font-bold tracking-wider text-muted uppercase">Your sequence</div>
      <ol className="m-0 flex max-h-56 min-h-28 list-none flex-col gap-1.5 overflow-y-auto rounded-lg border border-dashed border-line bg-surface p-2.5">
        {sequence.length === 0 ? (
          <li className="m-auto text-center text-sm text-muted">Tap blocks above to build your sequence</li>
        ) : (
          sequence.map((step, i) => (
            <li key={i} className={`flex items-center justify-between rounded-md px-2.5 py-1 text-sm font-bold ${step.kind === 'jump' ? JUMP_CLASS : step.kind === 'lane' ? LANE_CLASS : REPEAT_CLASS}`}>
              {step.kind === 'jump' ? (
                <span>{i + 1}. Jump {step.distance}</span>
              ) : step.kind === 'lane' ? (
                <span>{i + 1}. Move {step.dir === -1 ? '← left' : 'right →'}</span>
              ) : (
                <span className="flex items-center gap-1.5">
                  {i + 1}. Repeat
                  <button type="button" onClick={() => setCount(i, -1)} disabled={running || step.count <= MIN_REPEAT} className={small} aria-label={`Fewer repeats for block ${i + 1}`}>
                    <Minus size={14} />
                  </button>
                  <span className="tabular-nums">{step.count}×</span>
                  <button type="button" onClick={() => setCount(i, 1)} disabled={running || step.count >= MAX_REPEAT} className={small} aria-label={`More repeats for block ${i + 1}`}>
                    <Plus size={14} />
                  </button>
                  Jump {step.distance}
                </span>
              )}
              <button type="button" disabled={running} onClick={() => onChange(sequence.filter((_, j) => j !== i))} className={small} aria-label={`Remove block ${i + 1}`}>
                <X size={14} />
              </button>
            </li>
          ))
        )}
      </ol>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={onRun} disabled={running || !sequence.length} className="btn btn-teal min-h-10 px-4 py-1.5 text-sm disabled:opacity-40">
          <Play size={16} /> Run
        </button>
        <button type="button" onClick={onReset} disabled={running} className="btn btn-outline min-h-10 px-4 py-1.5 text-sm">
          <RotateCcw size={16} /> Reset
        </button>
        <button type="button" onClick={() => onChange([])} disabled={running} className="min-h-10 px-2 text-sm font-bold text-muted hover:text-ink">
          Clear sequence
        </button>
        <span className="ml-auto text-xs text-muted">{sequence.length} block{sequence.length === 1 ? '' : 's'} used</span>
      </div>
      {message && <p className={`mt-2 mb-0 text-sm font-semibold ${message.ok ? 'text-teal' : 'text-coral'}`} aria-live="polite">{message.text}</p>}
    </div>
  );
}
