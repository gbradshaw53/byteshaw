import type { ReactNode } from 'react';
import { ALEVEL_COMPONENTS, GCSE_PAPERS } from '../../data/siteContent';
import SectionHead from './SectionHead';

const th = 'border-t border-line px-4 py-3 text-left align-top text-[13px] font-extrabold text-muted';
const td = 'border-t border-line px-4 py-3 text-left align-top';

function ExamCard({ kicker, title, intro, children }: { kicker: string; title: string; intro: string; children: ReactNode }) {
  return (
    <article className="overflow-hidden rounded-[20px] border border-line bg-card">
      <header className="bg-surface p-5">
        <span className="kicker">{kicker}</span>
        <h3 className="my-1">{title}</h3>
        <p className="m-0 text-muted">{intro}</p>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    </article>
  );
}

export default function Exams() {
  return (
    <section id="exams" className="section bg-surface">
      <div className="wrap">
        <SectionHead kicker="Exam focus" title="Know the papers before you sit them">
          How the exams for the specifications ByteShaw follows are set out.
        </SectionHead>
        <div className="grid gap-4.5 nav:grid-cols-2">
          <ExamCard
            kicker="GCSE · Edexcel 1CP2"
            title="Two papers, 50 / 50"
            intro="Paper 1 is written theory. Paper 2 is programming in Python, on screen."
          >
            <thead>
              <tr><th className={th}>Paper</th><th className={th}>What it covers</th><th className={th}>Format</th></tr>
            </thead>
            <tbody>
              {GCSE_PAPERS.map((p) => (
                <tr key={p.paper}>
                  <td className={td}><b>{p.paper}</b><br />{p.name}</td>
                  <td className={td}>{p.covers}</td>
                  <td className={td}>{p.format}</td>
                </tr>
              ))}
            </tbody>
          </ExamCard>
          <ExamCard
            kicker="A Level · AQA 7517"
            title="Two papers + a project"
            intro="Paper 1 is on screen in the school’s chosen language; Paper 2 is written; the NEA is a programming project."
          >
            <thead>
              <tr><th className={th}>Component</th><th className={th}>Weight</th><th className={th}>Format</th></tr>
            </thead>
            <tbody>
              {ALEVEL_COMPONENTS.map((c) => (
                <tr key={c.name}>
                  <td className={td}><b>{c.name}</b> — {c.detail}</td>
                  <td className={td}>{c.weight}</td>
                  <td className={td}>{c.format}</td>
                </tr>
              ))}
            </tbody>
          </ExamCard>
        </div>
      </div>
    </section>
  );
}
