import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { StageId } from '../../data/types';
import { STAGES, STAGE_TOPICS } from '../../data/stages';

interface Props {
  stage: StageId;
  onStageChange: (id: StageId) => void;
}

export default function TopicExplorer({ stage, onStageChange }: Props) {
  const [query, setQuery] = useState('');
  const data = STAGE_TOPICS[stage];

  const topics = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return data.topics;
    return data.topics.filter((t) => `${t.title} ${t.description} ${t.code}`.toLowerCase().includes(q));
  }, [data, query]);

  return (
    <div id="explorer" className="rounded-[20px] bg-navy p-5 text-white sm:rounded-[26px] sm:p-7">
      <span className="inline-flex w-fit rounded-full bg-amber px-3 py-1 text-[13px] font-extrabold text-[#1a1400]">Curriculum explorer</span>
      <h3 className="mt-0 mb-1.5 text-[26px]">{data.title}</h3>
      <p className="mt-0 mb-4.5 text-on-navy">{data.subtitle}</p>

      <div className="mb-4.5 flex flex-wrap gap-2" role="tablist" aria-label="Stage">
        {STAGES.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === stage}
            onClick={() => onStageChange(s.id)}
            className={`rounded-full border px-4 py-2.5 font-bold ${
              s.id === stage ? 'border-white bg-white text-navy' : 'border-white/25 bg-transparent text-white'
            }`}
          >
            {s.tabLabel}
          </button>
        ))}
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search topics — try ‘binary’, ‘sorting’, ‘SQL’…"
        aria-label="Search topics"
        className="mb-4 w-full rounded-xl border border-white/20 bg-white/[.08] px-3.5 py-3 text-[15px] text-white placeholder:text-[#9fb0c8]"
      />

      <div className="grid gap-3 sm:grid-cols-2 wide:grid-cols-3" role="tabpanel">
        {topics.map((t) => (
          <article key={t.code} className="flex flex-col rounded-[14px] bg-white p-4 text-[#13233a]">
            <small className="font-mono font-semibold text-teal">{t.code}</small>
            <h4 className="my-1.5 text-base leading-snug">{t.title}</h4>
            <p className="mt-0 mb-2.5 flex-1 text-[13px] text-[#5a6b82]">{t.description}</p>
            <footer className="flex justify-between border-t border-[#dde5eb] pt-2.5 text-xs font-bold text-[#5a6b82]">
              {t.size && <span>{t.size}</span>}
              <span>{t.level}</span>
            </footer>
          </article>
        ))}
      </div>
      <Link to={`/learn/${stage}`} className="btn btn-amber mt-4">
        See all {STAGES.find((s) => s.id === stage)?.tabLabel} lessons →
      </Link>
      {topics.length === 0 && (
        <p className="mt-2.5 mb-0 text-white" role="status">
          No topics match that search in this stage — try another stage or a shorter word.
        </p>
      )}
    </div>
  );
}
