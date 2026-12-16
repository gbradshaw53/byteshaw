import { Link, useParams } from "react-router-dom";
import { isStage } from "../content/types";
import { STAGES } from "../data/stages";
import { usePageTitle } from "../hooks/usePageTitle";
import { useStagePages } from "../hooks/usePages";
import { useOrderSaver } from "../hooks/useOrderSaver";
import { useAdmin } from "../admin/AdminContext";
import StagePageManager from "../components/admin/StagePageManager";
import StorageNotice from "../components/learn/StorageNotice";
import StagePageList from "../components/learn/StagePageList";
import NotFoundPage from "./NotFoundPage";

export default function StagePage() {
  const { stage = "" } = useParams();
  if (!isStage(stage)) return <NotFoundPage />;
  return <StageContents key={stage} stage={stage} />;
}

function StageContents({
  stage,
}: {
  stage: Parameters<typeof useStagePages>[0];
}) {
  const { adminMode } = useAdmin();
  const info = STAGES.find((s) => s.id === stage)!;
  const pages = useStagePages(stage);
  const reorder = useOrderSaver(stage, pages);
  usePageTitle(`${info.tabLabel} Computer Science`);

  return (
    <>
      <div className="bg-gradient-to-b from-surface to-page pt-10 pb-6">
        <div className="wrap grid items-center gap-7 md:grid-cols-[1.2fr_.8fr]">
          <div>
            <span className="kicker">
              {info.ages} · {info.years}
            </span>
            <h1 className="mt-2 mb-3 text-[clamp(32px,4.5vw,52px)] leading-none tracking-tight">
              {info.title}
            </h1>
            <p className="m-0 max-w-[560px] text-lg text-muted">{info.blurb}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {STAGES.filter((s) => s.id !== stage).map((s) => (
                <Link
                  key={s.id}
                  to={`/learn/${s.id}`}
                  className="chip hover:border-teal"
                >
                  {s.tabLabel} →
                </Link>
              ))}
            </div>
          </div>
          <img
            src={info.image}
            alt={info.imageAlt}
            className="hidden aspect-[4/3] w-full rounded-[22px] border border-line object-cover md:block"
          />
        </div>
      </div>

      <section className="section pt-8">
        <div className="wrap">
          {adminMode && pages.data && (
            <StagePageManager
              stage={stage}
              pages={pages.data}
              onChanged={pages.reload}
              onReorder={reorder}
            />
          )}

          {pages.loading && !pages.data && (
            <p className="text-muted">Loading…</p>
          )}
          {pages.error && (
            <StorageNotice error={pages.error} onRetry={pages.reload} />
          )}
          {pages.data && pages.data.length === 0 && !adminMode && (
            <p className="text-muted">
              Lessons for this stage are on their way.
            </p>
          )}

          {pages.data && pages.data.length > 0 && <StagePageList stage={stage} pages={pages.data} />}
        </div>
      </section>
    </>
  );
}
