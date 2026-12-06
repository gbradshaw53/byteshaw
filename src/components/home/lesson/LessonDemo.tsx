import { useState } from 'react';
import { LESSONS } from '../../../data/lessons';
import SectionHead from '../SectionHead';
import QuickCheck from './QuickCheck';
import CodeLab from './CodeLab';

export default function LessonDemo() {
  const [lessonId, setLessonId] = useState(LESSONS[0].id);
  const lesson = LESSONS.find((l) => l.id === lessonId) ?? LESSONS[0];

  return (
    <section id="lesson" className="section bg-surface">
      <div className="wrap">
        <SectionHead kicker="Inside a lesson" title="Learn it, see it move, then prove it.">
          A taste of how the site works: a visualiser, code you can run, and a quick check. Try it here.
        </SectionHead>

        <div className="grid items-start gap-5.5 wide:grid-cols-[.9fr_1.1fr]">
          <div>
            <div className="flex flex-col gap-2.5">
              {LESSONS.map((l) => {
                const active = l.id === lessonId;
                return (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLessonId(l.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[14px] border px-4 py-3.5 text-left ${
                      active ? 'border-teal bg-[color-mix(in_srgb,var(--color-teal)_7%,var(--color-card))]' : 'border-line bg-card'
                    }`}
                  >
                    <span>
                      <b className="text-[15px]">{l.title}</b>
                      <span className="block text-[13px] text-muted">{l.summary}</span>
                    </span>
                    <span className="rounded-full bg-surface px-2 py-1.5 text-[11px] font-extrabold whitespace-nowrap">{l.badge}</span>
                  </button>
                );
              })}
            </div>
            {/* key resets the chosen answer when the lesson changes */}
            <QuickCheck key={lesson.id} quiz={lesson.quiz} />
          </div>
          <CodeLab />
        </div>
      </div>
    </section>
  );
}
