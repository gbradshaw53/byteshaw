import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, X } from 'lucide-react';
import { MAZE_LEVELS, type MazeLevel } from './content';

type Step = 'forward' | 'left' | 'right' | 'repeat2';
const STEP_LABEL: Record<Step, string> = { forward: 'move forward', left: 'turn left', right: 'turn right', repeat2: 'repeat 2 ⤵' };
const STEP_CLASS: Record<Step, string> = {
  forward: 'bg-blue-600 text-white',
  left: 'bg-purple-600 text-white',
  right: 'bg-purple-600 text-white',
  repeat2: 'bg-orange-400 text-[#1a1400]',
};
const DIR_ARROW = ['➡️', '⬇️', '⬅️', '⬆️'];
const DIR_NAME = ['right', 'down', 'left', 'up'];
const DELTAS = [{ r: 0, c: 1 }, { r: 1, c: 0 }, { r: 0, c: -1 }, { r: -1, c: 0 }];

const isWall = (level: MazeLevel, r: number, c: number) => level.walls.some((w) => w.r === r && w.c === c);

/** "repeat 2" runs the two blocks after it twice (all this puzzle needs; no nesting). */
function expand(seq: Step[]): Step[] {
  const out: Step[] = [];
  for (let i = 0; i < seq.length; i++) {
    if (seq[i] === 'repeat2') {
      const chunk = seq.slice(i + 1, i + 3);
      out.push(...chunk, ...chunk);
      i += chunk.length;
    } else out.push(seq[i]);
  }
  return out;
}

interface Props {
  cleared: boolean[];
  onCleared: (level: number) => void;
}

/** Part 4: build a sequence of blocks to steer the rover to the flag, over five stages. */
export default function MazeActivity({ cleared, onCleared }: Props) {
  const [current, setCurrent] = useState(0);
  const level = MAZE_LEVELS[current];
  const [rover, setRover] = useState({ r: level.start.r, c: level.start.c, dir: 0 });
  const [sequence, setSequence] = useState<Step[]>([]);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);

  const goTo = (i: number) => {
    const lv = MAZE_LEVELS[i];
    setCurrent(i);
    setRover({ r: lv.start.r, c: lv.start.c, dir: 0 });
    setSequence([]);
    setMessage(null);
  };

  const reset = () => {
    setRover({ r: level.start.r, c: level.start.c, dir: 0 });
    setMessage(null);
  };

  const run = async () => {
    if (!sequence.length || running) return;
    setRunning(true);
    let pos = { r: level.start.r, c: level.start.c, dir: 0 };
    setRover(pos);
    setMessage(null);
    const fail = (text: string) => {
      setMessage({ text, ok: false });
      setRunning(false);
    };
    for (const step of expand(sequence)) {
      await new Promise((res) => setTimeout(res, 320));
      if (!alive.current) return;
      if (step === 'left') pos = { ...pos, dir: (pos.dir + 3) % 4 };
      else if (step === 'right') pos = { ...pos, dir: (pos.dir + 1) % 4 };
      else if (step === 'forward') {
        const d = DELTAS[pos.dir];
        const r = pos.r + d.r;
        const c = pos.c + d.c;
        if (r < 0 || r >= level.size || c < 0 || c >= level.size) return fail('🛑 That ran off the grid — reset and try again.');
        if (isWall(level, r, c)) return fail('🧱 That hit a wall — reset and try a different route.');
        pos = { ...pos, r, c };
      }
      setRover(pos);
    }
    if (pos.r === level.target.r && pos.c === level.target.c) {
      onCleared(current);
      setMessage({
        text: current < MAZE_LEVELS.length - 1 ? '🎉 Stage cleared! Choose the next stage to carry on.' : '🎉 All stages cleared — nice work.',
        ok: true,
      });
    } else {
      setMessage({ text: 'Not on the flag yet — change your sequence and run it again.', ok: false });
    }
    setRunning(false);
  };

  return (
    <div className="grid gap-4 @3xl:grid-cols-2">
      <div className="rounded-xl border border-line bg-card p-4">
        <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Stages">
          {MAZE_LEVELS.map((_, i) => {
            const locked = i > 0 && !cleared[i - 1] && i !== current;
            return (
              <button
                key={i}
                type="button"
                disabled={locked || running}
                aria-current={i === current ? 'step' : undefined}
                onClick={() => goTo(i)}
                className={`min-h-9 rounded-full border px-3 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40 ${
                  i === current ? 'border-teal bg-gcse-soft text-gcse-ink' : cleared[i] ? 'border-teal text-teal' : 'border-line bg-surface text-muted'
                }`}
              >
                Stage {i + 1}{cleared[i] ? ' ✓' : ''}
              </button>
            );
          })}
        </div>
        <p className="mb-3 text-sm text-muted">{level.goal}</p>
        <div
          className="mx-auto grid max-w-80 gap-1"
          style={{ gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))` }}
          role="img"
          aria-label={`Grid ${level.size} by ${level.size}. Rover at row ${rover.r + 1}, column ${rover.c + 1}, facing ${DIR_NAME[rover.dir]}. Flag at row ${level.target.r + 1}, column ${level.target.c + 1}.`}
        >
          {Array.from({ length: level.size * level.size }, (_, i) => {
            const r = Math.floor(i / level.size);
            const c = i % level.size;
            const wall = isWall(level, r, c);
            const target = r === level.target.r && c === level.target.c;
            const start = r === level.start.r && c === level.start.c;
            return (
              <div
                key={i}
                className={`flex aspect-square items-center justify-center rounded border text-sm ${
                  wall ? 'border-coral bg-coral-soft' : start ? 'border-line bg-gcse-soft' : target ? 'border-line bg-amber-soft' : 'border-line bg-surface'
                }`}
              >
                {rover.r === r && rover.c === c ? DIR_ARROW[rover.dir] : target ? '🚩' : wall ? '🧱' : ''}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-line bg-card p-4">
        <div className="mb-2 text-xs font-bold tracking-wider text-muted uppercase">Blocks — tap to add</div>
        <div className="flex flex-wrap gap-2">
          {(['forward', 'left', 'right', 'repeat2'] as Step[]).map((step) => (
            <button key={step} type="button" disabled={running} onClick={() => setSequence((s) => [...s, step])} className={`min-h-10 rounded-lg px-3 text-sm font-bold hover:brightness-110 ${STEP_CLASS[step]}`}>
              {STEP_LABEL[step]}
            </button>
          ))}
        </div>

        <div className="mt-4 mb-2 text-xs font-bold tracking-wider text-muted uppercase">Your sequence</div>
        <ol className="m-0 flex min-h-28 list-none flex-col gap-1.5 rounded-lg border border-dashed border-line bg-surface p-2.5">
          {sequence.length === 0 ? (
            <li className="m-auto text-center text-sm text-muted">Tap blocks above to build your sequence</li>
          ) : (
            sequence.map((step, i) => (
              <li key={i} className={`flex items-center justify-between rounded-md px-2.5 py-1 text-sm font-bold ${STEP_CLASS[step]}`}>
                <span>{i + 1}. {STEP_LABEL[step]}</span>
                <button type="button" disabled={running} onClick={() => setSequence((s) => s.filter((_, j) => j !== i))} className="grid size-7 min-h-0 place-items-center rounded bg-black/20" aria-label={`Remove block ${i + 1}`}>
                  <X size={14} />
                </button>
              </li>
            ))
          )}
        </ol>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={run} disabled={running || !sequence.length} className="btn btn-teal min-h-10 px-4 py-1.5 text-sm disabled:opacity-40">
            <Play size={16} /> Run
          </button>
          <button type="button" onClick={reset} disabled={running} className="btn btn-outline min-h-10 px-4 py-1.5 text-sm">
            <RotateCcw size={16} /> Reset
          </button>
          <button type="button" onClick={() => setSequence([])} disabled={running} className="min-h-10 px-2 text-sm font-bold text-muted hover:text-ink">
            Clear sequence
          </button>
          <span className="ml-auto text-xs text-muted">{sequence.length} block{sequence.length === 1 ? '' : 's'} used</span>
        </div>
        {message && (
          <p className={`mt-2 mb-0 text-sm font-semibold ${message.ok ? 'text-teal' : 'text-coral'}`} aria-live="polite">{message.text}</p>
        )}
      </div>
    </div>
  );
}
