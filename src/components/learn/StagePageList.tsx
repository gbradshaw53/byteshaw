import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { groupBySection, type PageSummary, type StageKey } from '../../content/types';
import { sectionStyle } from '../../data/sectionStyles';

/** "3 activities · 5 lessons" for a page card ('' when the counts aren't known yet). */
function whatsOn(p: PageSummary): string {
  const c = p.card;
  if (!c) return '';
  const parts = [];
  if (c.lessons) parts.push(`${c.lessons} lesson${c.lessons === 1 ? '' : 's'}`);
  // "1 activity" on most cards is just noise: counts show when there's more to find.
  if (c.activities > 1 || (c.activities && c.lessons)) parts.push(`${c.activities} activit${c.activities === 1 ? 'y' : 'ies'}`);
  return parts.join(' · ');
}

function PageCardLink({ stage, page, Icon, tone }: { stage: StageKey; page: PageSummary; Icon: LucideIcon; tone: string }) {
  const [broken, setBroken] = useState(false);
  const meta = whatsOn(page);
  const picture = page.card?.picture && !broken ? page.card.picture : null;
  return (
    <Link
      to={`/learn/${stage}/${page.slug}`}
      className="flex h-full items-center gap-3 rounded-2xl border border-line bg-card px-3.5 py-3 transition hover:border-teal hover:shadow-[0_8px_20px_rgba(15,35,66,.08)]"
    >
      {picture ? (
        <img src={picture} alt="" loading="lazy" onError={() => setBroken(true)} className="h-11 w-11 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${tone}`} aria-hidden="true">
          <Icon size={19} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <strong className="line-clamp-2 text-[15px] leading-snug">{page.title}</strong>
        {page.summary && <span className="mt-0.5 line-clamp-2 block text-[13px] text-muted">{page.summary}</span>}
        {meta && <span className="mt-0.5 block text-xs font-semibold text-muted">{meta}</span>}
      </span>
    </Link>
  );
}

/** A stage's pages under their section headings, each section with its own icon and colour. */
export default function StagePageList({ stage, pages }: { stage: StageKey; pages: PageSummary[] }) {
  return (
    <>
      {groupBySection(pages.filter((p) => !p.unlisted)).map((group, i) => {
        const { Icon, tone, soft } = sectionStyle(group.section, i);
        return (
          <section key={group.section || '-'} className="mb-8">
            {group.section && (
              <h2 className="mt-0 mb-3 flex items-center gap-2.5 text-xl">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`} aria-hidden="true">
                  <Icon size={17} />
                </span>
                <span className="min-w-0 flex-1">{group.section}</span>
                <span className="text-sm font-semibold text-muted">
                  {group.pages.length} page{group.pages.length === 1 ? '' : 's'}
                </span>
              </h2>
            )}
            <ol className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 wide:grid-cols-3">
              {group.pages.map((p) => (
                <li key={p.id}>
                  <PageCardLink stage={stage} page={p} Icon={Icon} tone={soft} />
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </>
  );
}
