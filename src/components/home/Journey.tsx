import { JOURNEY } from '../../data/stages';
import SectionHead from './SectionHead';

export default function Journey() {
  return (
    <section className="section pt-0">
      <div className="wrap">
        <SectionHead kicker="The journey" title="One path, Year 7 to Year 13">
          Parents and pupils can see exactly where they are — and what comes next.
        </SectionHead>
        <ol className="mt-2.5 grid list-none grid-cols-1 p-0 sm:grid-cols-2 wide:grid-cols-7">
          {JOURNEY.map((j) => (
            <li key={j.year} className="relative border-t-[3px] border-line p-4">
              <span className="absolute -top-2 left-4 h-3 w-3 rounded-full border-[3px] border-teal bg-card" aria-hidden="true" />
              <b className="text-[13px] text-teal">{j.year}</b>
              <h4 className="my-1 text-[15px]">{j.title}</h4>
              <p className="m-0 text-[13px] text-muted">{j.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
