import { FEATURES } from '../../data/siteContent';
import SectionHead from './SectionHead';
import SortVisualiser from './SortVisualiser';

export default function Features() {
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead kicker="Why it works" title="Built for how pupils actually learn to code" />
        <div className="grid gap-4.5 wide:grid-cols-[1.2fr_.8fr]">
          <div className="rounded-[20px] bg-surface p-6">
            <span className="chip bg-card">★ Try it</span>
            <h3 className="mt-2 mb-2 text-2xl">Visualisers, not just videos</h3>
            <p className="text-muted">
              Sorting, searching, stacks, queues, linked lists and the CPU cycle — animated, steppable, and pausable.
              Pupils can go backwards, change the data, and break it on purpose. Try it:
            </p>
            <SortVisualiser />
          </div>
          <div className="grid gap-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-line bg-card p-4.5">
                <h4 className="mt-0 mb-1.5">
                  <span aria-hidden="true">{f.icon}</span> {f.title}
                </h4>
                <p className="m-0 text-sm text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
