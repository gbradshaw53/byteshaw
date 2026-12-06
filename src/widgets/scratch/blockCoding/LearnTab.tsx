import { useState, type ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BLOCK_CATEGORIES, MINI_CHECK } from './content';
import SortActivity from './SortActivity';
import MazeActivity from './MazeActivity';

interface Props {
  openedCats: string[];
  onOpenCat: (key: string) => void;
  sorted: number[];
  onSort: (index: number) => void;
  cleared: boolean[];
  onCleared: (level: number) => void;
}

function Part({ kicker, title, intro, children }: { kicker: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="kicker mb-1">{kicker}</div>
      <h3 className="mt-0 mb-2 text-xl">{title}</h3>
      {intro && <p className="mt-0 mb-3 max-w-[66ch] text-muted">{intro}</p>}
      {children}
    </section>
  );
}

const SAMPLE_BLOCKS = [
  ['move 10 steps', 'bg-blue-600 text-white'],
  ['when 🏳 clicked', 'bg-amber-400 text-[#1a1400]'],
  ['repeat 4', 'bg-orange-400 text-[#1a1400]'],
  ['say "Hello!"', 'bg-purple-600 text-white'],
  ['play sound pop', 'bg-fuchsia-600 text-white'],
];

/** Parts 1–4 of Block Coding Basics: learn, explore the categories, sort, and the rover puzzle. */
export default function LearnTab(p: Props) {
  const [mini, setMini] = useState<number | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const activeCat = BLOCK_CATEGORIES.find((c) => c.key === active);

  return (
    <div className="grid gap-10">
      <Part kicker="Part 1 · Learn" title="What is block coding?">
        <p className="mt-0 max-w-[62ch]">
          Block coding lets you build a program by snapping together labelled blocks, instead of typing every instruction as text. Each block is a puzzle
          piece shaped so it only fits where it makes sense — you build programs the way you'd build with construction bricks.
        </p>
        <p className="max-w-[66ch] text-muted">
          You've probably already used a block coding language without thinking of it that way. <strong className="text-ink">Scratch</strong> is the most
          common one used in schools, and it's what we'll use for the rest of this unit. Every block does one job — move a character, play a sound, wait for
          a key press — and the <em>order</em> you snap them together in is the program.
        </p>
        <div className="flex flex-wrap gap-2" aria-hidden>
          {SAMPLE_BLOCKS.map(([text, cls]) => (
            <span key={text} className={`rounded-md px-3 py-2 text-sm font-bold ${cls}`}>{text}</span>
          ))}
        </div>
        <p className="max-w-[66ch] text-muted">
          Why does this matter? Block coding removes the two biggest obstacles beginners hit with text-based code: <strong className="text-ink">typos</strong>{' '}
          (you can't misspell a block) and <strong className="text-ink">syntax errors</strong> (a block only clicks into a slot it's allowed in). That means you
          can focus on the actual thinking — the logic — from day one.
        </p>

        <div className="mt-4 rounded-xl border border-line bg-card p-4">
          <p className="mt-0 mb-2.5 font-bold">{MINI_CHECK.qtext}</p>
          <div className="grid gap-1.5">
            {MINI_CHECK.opts.map((opt, i) => (
              <button
                key={i}
                type="button"
                disabled={mini !== null}
                onClick={() => setMini(i)}
                className={`rounded-lg border px-3 py-2 text-left text-sm ${
                  mini === null ? 'border-line bg-surface hover:border-muted' : opt.correct ? 'border-teal bg-correct text-correct-ink' : mini === i ? 'border-coral bg-coral-soft' : 'border-line bg-surface opacity-60'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>
          {mini !== null && (
            <p className="mt-2 mb-0 text-sm text-muted" aria-live="polite">
              {MINI_CHECK.opts[mini].correct ? '✓ Correct. ' : '✗ Not quite. '}
              {MINI_CHECK.fb}
            </p>
          )}
        </div>
      </Part>

      <Part kicker="Part 2 · Explore" title="The block categories" intro="Tap each category to see what kind of blocks live there and an example of one in use. Open all five before moving on — you'll need them for the sorting task next.">
        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
          {BLOCK_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              aria-expanded={active === cat.key}
              onClick={() => {
                setActive(cat.key);
                p.onOpenCat(cat.key);
              }}
              className={`relative rounded-xl border border-t-4 bg-card p-3.5 text-left transition-transform hover:-translate-y-0.5 ${active === cat.key ? 'border-teal' : 'border-line'} ${cat.swatchClass.replace('bg-', 'border-t-')}`}
            >
              {p.openedCats.includes(cat.key) && <CheckCircle2 size={16} className="absolute top-2.5 right-2.5 text-teal" aria-label="Opened" />}
              <span className="mb-1 block font-bold">{cat.label}</span>
              <span className="block text-sm text-muted">{cat.short}</span>
            </button>
          ))}
        </div>
        {activeCat && (
          <div className="mt-3.5 rounded-xl border border-line bg-surface p-4" aria-live="polite">
            <h4 className="mt-0 mb-1">{activeCat.label}</h4>
            <p className="m-0 text-muted">{activeCat.body}</p>
            <code className="mt-2 inline-block rounded bg-code px-2.5 py-1 font-mono text-sm text-sky-200">{activeCat.example}</code>
          </div>
        )}
        <p className="mt-3 mb-0 text-sm text-muted">{p.openedCats.length} of {BLOCK_CATEGORIES.length} categories opened</p>
      </Part>

      <Part kicker="Part 3 · Sort" title="Sort each block into its category" intro="Tap a block below, then tap the category it belongs in. Get all ten sorted correctly.">
        <SortActivity sorted={p.sorted} onSort={p.onSort} />
      </Part>

      <Part kicker="Part 4 · Build" title="Guide the rover to the flag" intro="Build a sequence of blocks in the order the rover should follow them. It always starts facing right (➡️). There are five stages, each a little harder — clear one to unlock the next.">
        <MazeActivity cleared={p.cleared} onCleared={p.onCleared} />
      </Part>
    </div>
  );
}
