/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Map as MapIcon, Sparkles, Loader2, ChevronDown, RefreshCw, Flag, Trophy } from 'lucide-react';
import { CurriculumBlock, CurriculumPages, ProgrammeMapData, ProgrammeMapNode, ProgrammeMapStage, SectionConfig } from '../../../types';
import { getFreshIdToken } from '../../../utils/firebaseClient';
import { resolveBlockSubSection, blockTreeContainsId } from '../../../utils/sectionUtils';

interface ProgrammeMapBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  sectionId?: string;
  sections?: SectionConfig[];
  allPages?: CurriculumPages;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

/** The ambient `sectionId` prop is computed once, shared by every widget on
 * the page — this re-derives it from scratch by finding whichever Section's
 * own page array actually contains this exact block instance (via
 * blockTreeContainsId, which also recurses into Card Containers), so a
 * mismatched/stale sectionId can never make the map read the wrong
 * Section's Scheme of Work/Weekly Planner. Only falls back to the passed-in
 * sectionId if no page can be found to genuinely own this block. */
function resolveOwningSectionId(blockId: string, allPages: CurriculumPages | undefined, fallback: string | undefined): string | undefined {
  if (allPages) {
    for (const key of Object.keys(allPages)) {
      if (blockTreeContainsId(allPages[key], blockId)) return key;
    }
  }
  return fallback;
}

/** Pulls whatever real substance a block has to say, per widget type — same
 * "reach into the type-specific data first, fall back to plain content"
 * approach MindMapAiPanel already uses for its own curriculum-wide AI
 * analysis, just scoped down to one block at a time here. */
function extractSnippet(block: CurriculumBlock): string {
  switch (block.type) {
    case 'scheme_of_work':
      // duration ("6 Weeks") and sequencingRationale are exactly where a
      // department records real timescale/phasing decisions — the whole
      // point of asking the AI to look at topic planning, so both go in
      // even though they're not shown for any other widget type.
      return (block.schemeOfWorkData?.units || [])
        .map((u) => {
          const parts = [u.unitTitle];
          if (u.duration) parts.push(`(${u.duration})`);
          if (u.summaryOfTopic) parts.push(`: ${u.summaryOfTopic}`);
          if (u.sequencingRationale) parts.push(`[Sequencing: ${u.sequencingRationale}]`);
          return parts.join(' ');
        })
        .join(' | ');
    case 'weekly_planner': {
      // Weekly Planner's Topics-by-Term view is the other place real
      // timescale lives — actual term names/dates and how many weeks a
      // topic spans, rather than a guess.
      const wp = block.weeklyPlannerData;
      if (!wp) return '';
      const termsById = new Map((wp.terms || []).map((t) => [t.id, t]));
      const termLines = (wp.terms || []).map((t) => {
        const range = t.startDate && t.endDate ? ` (${t.startDate} to ${t.endDate})` : '';
        return `${t.title}${range}`;
      });
      const topicLines = (wp.topics || []).map((t) => {
        const term = t.termId ? termsById.get(t.termId) : undefined;
        return `${t.title}${term ? ` [${term.title}]` : ''}${t.description ? `: ${t.description}` : ''}`;
      });
      const weekCount = (wp.weeks || []).length;
      return [...termLines, ...topicLines, weekCount ? `${weekCount} weeks planned in total.` : ''].filter(Boolean).join(' | ');
    }
    case 'lesson_planner':
      return [block.lessonPlannerData?.subjectTopic, block.lessonPlannerData?.learningObjective].filter(Boolean).join(' — ');
    case 'quiz':
      return (block.quizData?.questions || []).map((q) => q.question).filter(Boolean).slice(0, 6).join(' | ');
    case 'resources':
      return (block.resources || []).map((r) => r.title).filter(Boolean).join(', ');
    case 'downloads':
      return (block.downloadItems || []).map((d) => d.title).filter(Boolean).join(', ');
    case 'links':
      return (block.webLinks || []).map((l) => l.title).filter(Boolean).join(', ');
    case 'activities':
      return (block.activities?.items || []).map((i) => i.text).filter(Boolean).join(', ');
    default:
      return stripHtml(block.content || '').slice(0, 400);
  }
}

/** A bright, rotating colour per stage rather than one flat palette — reads
 * more like a game world map's zones than a spreadsheet, which is the point
 * for an 11-14 audience. Cycles rather than mapping 1:1 to stage count so it
 * still looks deliberate whether the AI returns 2 stages or 8. */
const STAGE_PALETTES = [
  { badge: 'bg-indigo-500', ring: 'ring-indigo-200 dark:ring-indigo-900/60', zone: 'bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900/50', text: 'text-indigo-700 dark:text-indigo-300', chip: 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300', top: 'bg-indigo-400' },
  { badge: 'bg-emerald-500', ring: 'ring-emerald-200 dark:ring-emerald-900/60', zone: 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50', text: 'text-emerald-700 dark:text-emerald-300', chip: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300', top: 'bg-emerald-400' },
  { badge: 'bg-amber-500', ring: 'ring-amber-200 dark:ring-amber-900/60', zone: 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50', text: 'text-amber-700 dark:text-amber-300', chip: 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300', top: 'bg-amber-400' },
  { badge: 'bg-rose-500', ring: 'ring-rose-200 dark:ring-rose-900/60', zone: 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50', text: 'text-rose-700 dark:text-rose-300', chip: 'bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300', top: 'bg-rose-400' },
  { badge: 'bg-sky-500', ring: 'ring-sky-200 dark:ring-sky-900/60', zone: 'bg-sky-50 dark:bg-sky-950/20 border-sky-200 dark:border-sky-900/50', text: 'text-sky-700 dark:text-sky-300', chip: 'bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300', top: 'bg-sky-400' },
] as const;
type StagePalette = (typeof STAGE_PALETTES)[number];

function NodeCard({ node, index, palette, expanded, onToggle }: { node: ProgrammeMapNode; index: number; palette: StagePalette; expanded: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`text-left rounded-2xl border-2 shrink-0 self-start overflow-hidden transition-all cursor-pointer hover:-translate-y-0.5 hover:shadow-lg ${
        expanded
          ? `w-full sm:w-72 border-transparent ring-2 ${palette.ring} bg-white dark:bg-slate-900 shadow-lg`
          : 'w-[9.5rem] sm:w-48 border-transparent bg-white dark:bg-slate-900 shadow-sm hover:shadow-md'
      }`}
    >
      <div className={`h-1.5 ${palette.top}`} />
      <div className="p-3">
        <div className="flex items-center gap-2 mb-1.5">
          <span className={`w-6 h-6 rounded-full ${palette.badge} text-white text-[11px] font-black flex items-center justify-center shrink-0 shadow-sm`}>{index}</span>
          <span className="text-sm font-black text-slate-800 dark:text-slate-100 leading-tight">{node.title}</span>
        </div>
        {node.sourceCategory && (
          <span className={`inline-block text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5 rounded-full mb-1.5 truncate max-w-full ${palette.chip}`}>
            {node.sourceCategory}
          </span>
        )}
        {expanded ? (
          <div className="space-y-2 pt-0.5">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{node.summary}</p>
            {node.skills && node.skills.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {node.skills.map((s, i) => (
                  <span key={i} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${palette.chip}`}>
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-[11px] text-slate-400 dark:text-slate-500 line-clamp-2 leading-snug">{node.summary}</p>
        )}
      </div>
    </button>
  );
}

/** An AI-generated, click-through overview of everything filed under the
 * Section (Year Group) this widget lives in: every category's widgets are
 * summarised into a handful of stage-grouped "stops" a teacher or student
 * can click through, rather than scrolling every category in turn. Never
 * generated automatically — a teacher triggers it from edit mode, and the
 * last result is persisted on the block so it still shows something before
 * the next regeneration. Genuinely re-reads the section's own content each
 * time (not a static, hand-authored poster like the Curriculum Map widget). */
export function ProgrammeMapBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock, sectionId, sections, allPages }: ProgrammeMapBlockProps) {
  const data: ProgrammeMapData = block.programmeMapData || { nodes: [], stages: [] };
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const persist = (updates: Partial<ProgrammeMapData>) => {
    onUpdateBlock({ ...block, programmeMapData: { ...data, ...updates } });
  };

  const stagesWithNodes = useMemo(() => {
    const nodesById = new Map(data.nodes.map((n) => [n.id, n]));
    let counter = 0;
    return data.stages
      .map((stage) => {
        const stageNodes = stage.nodeIds
          .map((id) => nodesById.get(id))
          .filter((n): n is ProgrammeMapNode => !!n)
          .map((node) => ({ node, number: ++counter }));
        return { stage, stageNodes };
      })
      .filter((s) => s.stageNodes.length > 0);
  }, [data]);

  const handleGenerate = async () => {
    const resolvedSectionId = resolveOwningSectionId(block.id, allPages, sectionId);
    if (!resolvedSectionId) {
      setGenError('This widget is not attached to a Section yet.');
      return;
    }
    setGenerating(true);
    setGenError(null);
    try {
      const section = sections?.find((s) => s.id === resolvedSectionId);
      const pageBlocks = (allPages && allPages[resolvedSectionId]) || [];
      const definedSubSections = section?.subSections || [];
      const subSectionNames = definedSubSections.length > 0 ? definedSubSections : [section?.generalOverviewName || 'General Overview'];

      const categories = subSectionNames
        .map((name) => {
          const widgets = pageBlocks
            .filter((b) => b.id !== block.id)
            .filter((b) => (resolveBlockSubSection(b.subSection, definedSubSections) || b.subSection || section?.generalOverviewName || 'General Overview') === name)
            .map((b) => ({ title: b.title, type: b.type, snippet: extractSnippet(b) }))
            .filter((w) => w.title || w.snippet);
          return { name, widgets };
        })
        .filter((c) => c.widgets.length > 0);

      if (categories.length === 0) {
        setGenError('This section has no content yet to map.');
        return;
      }

      const token = await getFreshIdToken();
      const res = await fetch('/api/ai/programme-map', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` },
        body: JSON.stringify({ sectionTitle: section?.title || '', categories }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error || `Request failed (${res.status})`);
      }
      const result = await res.json();

      const nodes: ProgrammeMapNode[] = [];
      const stages: ProgrammeMapStage[] = (Array.isArray(result.stages) ? result.stages : [])
        .map((stage: any, sIdx: number) => {
          const nodeIds: string[] = [];
          (Array.isArray(stage.nodes) ? stage.nodes : []).forEach((n: any, nIdx: number) => {
            const id = `pmnode_${Date.now()}_${sIdx}_${nIdx}`;
            nodes.push({
              id,
              title: n.title || 'Untitled',
              summary: n.summary || '',
              skills: Array.isArray(n.skills) ? n.skills.slice(0, 6) : undefined,
              sourceCategory: n.sourceCategory || undefined,
            });
            nodeIds.push(id);
          });
          return { id: `pmstage_${Date.now()}_${sIdx}`, label: stage.label || `Stage ${sIdx + 1}`, nodeIds };
        })
        .filter((s: ProgrammeMapStage) => s.nodeIds.length > 0);

      setSelectedNodeId(null);
      persist({ overview: result.overview || '', nodes, stages, generatedAt: new Date().toISOString() });
    } catch (err) {
      console.error('[ProgrammeMap] Failed to generate:', err);
      setGenError(err instanceof Error ? err.message : 'Failed to generate programme map');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="w-full rounded-3xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-violet-500 via-indigo-500 to-sky-500 text-white p-5 flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 shadow-inner">
          <MapIcon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <span className="text-[11px] font-black uppercase tracking-widest text-indigo-100 block leading-tight">Your Learning Journey</span>
          <span className="text-lg font-black truncate block">{data.title || block.title || 'Programme Map'}</span>
        </div>
      </div>

      {isTeacherMode && isEditingSettings && (
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Widget Title</label>
            <input
              type="text"
              value={data.title || ''}
              onChange={(e) => persist({ title: e.target.value })}
              className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white font-bold"
              placeholder="Widget Title"
            />
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : data.nodes.length > 0 ? <RefreshCw className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
              {generating ? 'Generating...' : data.nodes.length > 0 ? 'Regenerate' : 'Generate Programme Map'}
            </button>
            {data.generatedAt && !generating && (
              <span className="text-[10px] text-slate-400">Updated {new Date(data.generatedAt).toLocaleString()}</span>
            )}
          </div>
          {genError && <p className="text-[11px] font-semibold text-rose-500">{genError}</p>}
          <p className="text-[10px] text-slate-400">
            Reads every category's widgets in this Section and asks AI to summarise them into a sequence of stages a student can click through. Nothing outside this Section is read. Regenerating replaces the current map.
          </p>
        </div>
      )}

      <div className="p-4 sm:p-5 bg-gradient-to-b from-slate-50/80 to-white dark:from-slate-950/40 dark:to-slate-900">
        {data.nodes.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <MapIcon className="w-10 h-10 text-indigo-300 dark:text-indigo-800 mx-auto" />
            <p className="text-sm text-slate-400 font-medium">
              {isTeacherMode ? "Edit this widget to build a map of this section's journey." : "This map hasn't been drawn yet."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.overview && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-indigo-100 dark:border-indigo-900/50 p-3.5 flex items-start gap-2.5 shadow-sm">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{data.overview}</p>
              </div>
            )}

            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 pt-1">
              <Flag className="w-4 h-4" />
              <span className="text-[11px] font-black uppercase tracking-widest">Start here</span>
            </div>

            {stagesWithNodes.map(({ stage, stageNodes }, sIdx) => {
              const palette = STAGE_PALETTES[sIdx % STAGE_PALETTES.length];
              return (
                <React.Fragment key={stage.id}>
                  <div className={`rounded-3xl border-2 p-3.5 sm:p-4 ${palette.zone}`}>
                    {stagesWithNodes.length > 1 && (
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`w-7 h-7 rounded-full ${palette.badge} text-white flex items-center justify-center shrink-0 shadow-sm`}>
                          <Flag className="w-3.5 h-3.5" />
                        </span>
                        <h4 className={`text-sm font-black ${palette.text}`}>{stage.label}</h4>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2.5">
                      {stageNodes.map(({ node, number }) => (
                        <React.Fragment key={node.id}>
                          <NodeCard
                            node={node}
                            index={number}
                            palette={palette}
                            expanded={selectedNodeId === node.id}
                            onToggle={() => setSelectedNodeId(selectedNodeId === node.id ? null : node.id)}
                          />
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                  {sIdx < stagesWithNodes.length - 1 && (
                    <div className="flex justify-center">
                      <ChevronDown className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}

            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 justify-end pt-1">
              <span className="text-[11px] font-black uppercase tracking-widest">You made it!</span>
              <Trophy className="w-4 h-4" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
