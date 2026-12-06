import { useState } from 'react';
import type { StageId } from '../../data/types';
import { STAGES } from '../../data/stages';
import SectionHead from './SectionHead';
import TopicExplorer from './TopicExplorer';

const AGE_STYLES: Record<StageId, string> = {
  ks3: 'bg-coral-soft text-coral',
  gcse: 'bg-gcse-soft text-gcse-ink',
  alevel: 'bg-amber-soft text-amber-ink',
};

/** Each key stage keeps its own colour across the site. */
const STAGE_BAR: Record<StageId, string> = { ks3: 'bg-coral', gcse: 'bg-teal', alevel: 'bg-amber' };

/** Stage cards and the curriculum explorer share one selected stage. */
export default function StagesSection() {
  const [stage, setStage] = useState<StageId>('ks3');

  const pickCard = (id: StageId) => {
    setStage(id);
    document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <section id="stages" className="section">
      <div className="wrap">
        <SectionHead kicker="Choose your stage" title="Different ages, different starting points — same love of logic.">
          Tap a stage to preview what pupils learn. Every stage builds directly on the one before, so nothing is
          relearned from scratch.
        </SectionHead>

        <div className="grid gap-4.5 wide:grid-cols-3" role="group" aria-label="Key stages">
          {STAGES.map((s) => {
            const active = s.id === stage;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => pickCard(s.id)}
                className={`w-full overflow-hidden rounded-[20px] border-2 bg-card p-0 text-left transition hover:-translate-y-[3px] ${
                  active ? 'border-teal shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-teal)_18%,transparent)]' : 'border-line'
                }`}
              >
                <span className={`block h-2 ${STAGE_BAR[s.id]}`} aria-hidden />
                <img src={s.image} alt={s.imageAlt} loading="lazy" className="h-[190px] w-full object-cover" />
                <div className="p-4.5">
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full px-2.5 py-1.5 text-[13px] font-extrabold ${AGE_STYLES[s.id]}`}>
                      {s.ages}
                    </span>
                    <span className="font-extrabold">{s.years}</span>
                  </div>
                  <h3 className="mt-2.5 mb-1.5 text-[22px] leading-tight">{s.title}</h3>
                  <p className="m-0 text-[15px] text-muted">{s.blurb}</p>
                  <ul className="mt-3.5 flex list-none flex-wrap gap-1.5 p-0">
                    {s.tags.map((t) => (
                      <li key={t} className="rounded-full border border-line bg-surface px-2 py-1.5 text-xs font-bold">{t}</li>
                    ))}
                  </ul>
                </div>
              </button>
            );
          })}
        </div>

        <div className="h-5.5" />
        <TopicExplorer stage={stage} onStageChange={setStage} />
      </div>
    </section>
  );
}
