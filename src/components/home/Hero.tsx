import { Link } from 'react-router-dom';
import { EXAM_BOARDS, HERO_STATS } from '../../data/siteContent';

export default function Hero() {
  return (
    <>
      <div className="bg-gradient-to-b from-surface to-page pt-11 pb-7">
        <div className="wrap grid items-center gap-9 wide:grid-cols-[1.05fr_.95fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-[13px] font-bold">
              <i className="block h-2 w-2 rounded-full bg-teal" /> For ages 11–18 · Following UK specifications
            </span>
            <h1 className="my-4 text-[clamp(36px,5vw,58px)] leading-[.98] tracking-[-0.03em]">
              Computer Science, from{' '}
              <span className="text-teal rounded-md bg-[linear-gradient(transparent_55%,color-mix(in_srgb,var(--color-amber)_45%,transparent)_55%)] px-1">first blocks</span> to
              university-ready code.
            </h1>
            <p className="mb-5 max-w-[560px] text-lg text-muted">
              One path through Key Stage 3, GCSE and A Level: interactive lessons, visualisers that make abstract ideas
              click, and Python you can write and run in the browser. Free, with no logins.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/#stages" className="btn btn-teal">Explore your stage →</Link>
              <Link to="/#lesson" className="btn btn-outline">▶ Try a lesson</Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-7 border-t border-line pt-5">
              {HERO_STATS.map((s) => (
                <div key={s.label}>
                  <b className="block text-2xl leading-none">{s.value}</b>
                  <span className="text-[13px] font-semibold text-muted">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <img
              src="/images/hero-classroom.webp"
              alt="A computer science classroom, with students coding on laptops at their desks"
              className="aspect-[4/3] w-full rounded-[22px] border border-line object-cover"
              fetchPriority="high"
            />
            <div className="absolute top-2.5 right-3 w-[200px] rounded-[14px] border border-line bg-card px-3.5 py-3 text-[13px] shadow-[0_16px_32px_rgba(15,35,66,.16)] sm:-top-3.5">
              <strong>Year 10 · Topic 1</strong>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface2">
                <i className="block h-full w-[72%] rounded-full bg-teal" />
              </div>
              <small className="text-muted">Computational Thinking — 72% complete</small>
            </div>
            <div className="absolute bottom-5.5 -left-2.5 hidden max-w-[270px] rounded-[14px] border border-line bg-card px-3.5 py-3 text-[13px] shadow-[0_16px_32px_rgba(15,35,66,.16)] sm:block">
              <strong className="font-mono text-teal">›_ live_code.py</strong>
              <pre className="mt-1.5 font-mono text-xs leading-normal whitespace-pre-wrap">
                <span className="text-[#c792ea]">for</span> i <span className="text-[#c792ea]">in</span> range(5):{'\n'}
                {'  '}print(<span className="text-[#7a9e4a]">"Hello, world!"</span>)
              </pre>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-line py-4.5">
        <div className="wrap flex flex-wrap items-center gap-2.5">
          <p className="m-0 text-[14px] font-extrabold text-muted">Built for</p>
          {EXAM_BOARDS.map((b) => (
            <span key={b} className="chip">{b}</span>
          ))}
        </div>
      </div>
    </>
  );
}
