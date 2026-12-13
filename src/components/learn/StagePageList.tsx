import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, type LucideIcon } from 'lucide-react';
import { groupBySection, groupBySubsection, type PageSummary, type StageKey } from '../../content/types';
import { sectionStyle } from '../../data/sectionStyles';
import { pageIcon } from '../../data/pageIcons';

/** The counts for a page card, e.g. ["5 lessons", "16 activities"] (empty when not known yet). */
function whatsOn(p: PageSummary): string[] {
  const c = p.card;
  if (!c) return [];
  const parts: string[] = [];
  if (c.lessons) parts.push(`${c.lessons} lesson${c.lessons === 1 ? '' : 's'}`);
  // "1 activity" on most cards is just noise: counts show when there's more to find.
  if (c.activities > 1 || (c.activities && c.lessons)) parts.push(`${c.activities} activit${c.activities === 1 ? 'y' : 'ies'}`);
  return parts;
}

function PageCardLink({ stage, page, Icon, tone }: { stage: StageKey; page: PageSummary; Icon: LucideIcon; tone: string }) {
  const [broken, setBroken] = useState(false);
  const meta = whatsOn(page);
  const picture = page.card?.picture && !broken ? page.card.picture : null;
  const PageIcon = pageIcon(page.title, Icon);
  return (
    <Link
      to={`/learn/${stage}/${page.slug}`}
      className="group flex h-full items-center gap-3.5 rounded-2xl border border-line bg-card p-3 transition hover:-translate-y-0.5 hover:border-teal hover:shadow-[0_10px_24px_rgba(15,35,66,.10)]"
    >
      {picture ? (
        <img src={picture} alt="" loading="lazy" onError={() => setBroken(true)} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${tone}`} aria-hidden="true">
          <PageIcon size={24} strokeWidth={2} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <strong className="line-clamp-2 text-[15px] leading-snug">{page.title}</strong>
        {page.summary && <span className="mt-0.5 line-clamp-2 block text-[13px] text-muted">{page.summary}</span>}
        {meta.length > 0 && <span className="mt-1 block truncate text-[12.5px] font-semibold text-muted">{meta.join(' · ')}</span>}
      </span>
      <ChevronRight size={18} className="shrink-0 text-muted opacity-0 transition group-hover:translate-x-0.5 group-hover:text-teal group-hover:opacity-100" aria-hidden="true" />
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
          <section key={group.section || '-'} className="mb-10">
            {group.section && (
              <h2 className="mt-0 mb-2 flex items-center gap-2.5 text-xl">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`} aria-hidden="true">
                  <Icon size={17} />
                </span>
                <span className="min-w-0 flex-1">{group.section}</span>
                <span className="text-sm font-semibold text-muted">
                  {group.pages.length} page{group.pages.length === 1 ? '' : 's'}
                </span>
              </h2>
            )}
            {group.section && <div className={`mb-4 h-[3px] rounded-full opacity-80 ${tone}`} aria-hidden="true" />}
            {groupBySubsection(group.pages).map((sub, j) => (
              <div key={sub.subsection || `-${j}`} className={sub.subsection ? 'mt-5 first:mt-0' : ''}>
                {sub.subsection && (
                  <h3 className="mt-0 mb-2.5 flex items-center gap-2 text-[15px] font-extrabold text-muted">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${tone}`} aria-hidden="true" />
                    {sub.subsection}
                  </h3>
                )}
                <ol className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-3 p-0">
                  {sub.pages.map((p) => (
                    <li key={p.id}>
                      <PageCardLink stage={stage} page={p} Icon={Icon} tone={soft} />
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
}
