import { Link } from 'react-router-dom';
import { RESOURCES, TEACHER_POINTS } from '../../data/siteContent';
import SectionHead from './SectionHead';

export default function ResourcesAndTeachers() {
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead kicker="Good places to start" title="Jump straight in" />
        <div className="grid gap-3.5 sm:grid-cols-2 wide:grid-cols-4">
          {RESOURCES.map((r) => (
            <Link key={r.title} to={r.href} className="rounded-2xl border border-line bg-card p-4 text-inherit no-underline transition hover:-translate-y-[2px] hover:border-teal">
              <span className={`text-[12px] font-extrabold ${r.tone}`}>{r.tag}</span>
              <h4 className="mt-2 mb-1.5 leading-snug">{r.title}</h4>
              <p className="m-0 text-[13px] text-muted">{r.text}</p>
            </Link>
          ))}
        </div>

        <div className="h-6.5" />

        <div id="teachers" className="rounded-[26px] bg-navy p-5.5 text-white nav:p-8">
          <span className="inline-flex w-fit rounded-full bg-amber px-3 py-1 text-[13px] font-extrabold text-[#1a1400]">For teachers</span>
          <h3 className="my-2.5 text-[28px] leading-tight">Use it in your lessons</h3>
          <p className="text-on-navy">Made by a Head of Computing, from lessons used in class.</p>
          <ul className="mb-0 list-disc pl-4.5 text-[#e6eef8]">
            {TEACHER_POINTS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
