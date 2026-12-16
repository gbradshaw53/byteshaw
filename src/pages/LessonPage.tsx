import { useCallback, useState } from 'react';
import { Eye, Pencil } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { isStage, type Page } from '../content/types';
import { STAGES } from '../data/stages';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePage, useStagePages } from '../hooks/usePages';
import { usePageDraft } from '../hooks/usePageDraft';
import { ReaderPreview, useAdmin } from '../admin/AdminContext';
import StageSidebar from '../components/learn/StageSidebar';
import { useOrderSaver } from "../hooks/useOrderSaver";
import SubsectionTabs, { subsectionPages } from '../components/learn/SubsectionTabs';
import StorageNotice from '../components/learn/StorageNotice';
import { BlockEditor, BlockView } from '../components/learn/BlockList';
import PageEditorBar from '../components/admin/PageEditorBar';
import { PageBlocksContext, PageIdContext } from '../widgets/pageBlocks';
import NotFoundPage from './NotFoundPage';
import { ThemedArea } from '../components/theme/ThemedArea';

export default function LessonPage() {
  const { stage = '', slug = '' } = useParams();
  if (!isStage(stage)) return <NotFoundPage />;
  return <Lesson key={`${stage}/${slug}`} stage={stage} slug={slug} />;
}

function Lesson({ stage, slug }: { stage: Parameters<typeof usePage>[0]; slug: string }) {
  const { adminMode } = useAdmin();
  const page = usePage(stage, slug);
  const list = useStagePages(stage);
  const { setData: setPage } = page;
  const { reload: reloadList } = list;
  const reorder = useOrderSaver(stage, list);

  const onSaved = useCallback(
    (saved: Page) => {
      setPage(saved);
      reloadList();
    },
    [setPage, reloadList],
  );
  const reloadAll = useCallback(() => {
    page.reload();
    reloadList();
  }, [page, reloadList]);
  const draft = usePageDraft(page.data, onSaved, reloadAll);
  const info = STAGES.find((s) => s.id === stage)!;
  const shown = adminMode ? draft.draft : page.data;
  // Preview (admin mode): the page as readers see it, with any unsaved changes.
  const [previewWanted, setPreviewing] = useState(false);
  const previewing = adminMode && previewWanted;
  usePageTitle(shown?.title ? `${shown.title} — ${info.tabLabel}` : page.error && !page.loading ? "Page not found" : info.tabLabel);

  return (
    <ThemedArea theme={shown?.theme}>
    <section className="section pt-8">
      <div className="wrap grid items-start gap-7 lg:grid-cols-[250px_minmax(0,1fr)]">
        <div className="order-2 lg:order-1">
          <StageSidebar stage={stage} pages={list.data} onChanged={reloadAll} onReorder={reorder} />
        </div>
        <article className="order-1 min-w-0 lg:order-2">
          <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted">
            <Link to={`/learn/${stage}`} className="hover:text-ink">{info.tabLabel}</Link>
            {shown && subsectionPages(list.data, slug)[0]?.subsection && <> › {subsectionPages(list.data, slug)[0].subsection}</>}
            {shown && <> › <span className="text-ink">{shown.title}</span></>}
          </nav>

          {page.loading && !page.data && <p className="text-muted">Loading…</p>}
          {page.error && <StorageNotice error={page.error} onRetry={page.reload} />}

          {shown && (
            <>
              {adminMode && !previewing && <PageEditorBar draft={draft} onPreview={() => setPreviewing(true)} />}
              {previewing && (
                <div className="sticky top-[73px] z-40 mb-5 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-amber bg-card p-3 shadow-lg">
                  <Eye size={18} className="text-amber" aria-hidden="true" />
                  <span className="mr-auto text-sm font-semibold">
                    Preview: how readers see this page{draft.dirty ? ', with your unsaved changes' : ''}.
                  </span>
                  <button type="button" className="btn btn-teal min-h-11 px-4" onClick={() => setPreviewing(false)}>
                    <Pencil size={16} /> Back to editing
                  </button>
                </div>
              )}
              <SubsectionTabs stage={stage} pages={list.data} slug={slug} onReorder={reorder} />
              <header className="mb-7">
                <h1 className="mt-0 mb-2 text-[clamp(30px,4vw,44px)] leading-[1.05] tracking-tight">{shown.title || 'Untitled page'}</h1>
                {shown.summary && <p className="m-0 text-lg text-muted">{shown.summary}</p>}
              </header>
              <PageIdContext.Provider value={shown.id}>
              <PageBlocksContext.Provider value={shown.blocks}>
                {previewing ? (
                  <ReaderPreview>
                    <BlockView blocks={shown.blocks} layout={shown.layout} />
                  </ReaderPreview>
                ) : adminMode ? (
                  <BlockEditor draft={draft} />
                ) : (
                  <BlockView blocks={shown.blocks} layout={shown.layout} />
                )}
              </PageBlocksContext.Provider>
              </PageIdContext.Provider>
            </>
          )}
        </article>
      </div>
    </section>
    </ThemedArea>
  );
}
