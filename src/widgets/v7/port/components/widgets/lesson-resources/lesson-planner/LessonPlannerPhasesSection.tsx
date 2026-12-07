import React from 'react';
import {
  Clock, Plus, Trash2, ChevronDown, ChevronUp, Lightbulb, CheckCircle2,
  HelpCircle, Link2, Globe, Play, ArrowUp, ArrowDown
} from 'lucide-react';
import { CurriculumBlock, LessonPlannerData, LessonPlannerPhase } from '../../../../types';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { parseTimingToSeconds, formatDurationSummary } from './lessonPlannerTiming';
import { getPhaseLinks } from './lessonPlannerPhaseLinks';
import { LessonPlannerPhaseLinksBar } from './LessonPlannerPhaseLinksBar';
import { MarkdownTextarea } from './MarkdownTextarea';
import { LessonSectionSuggestButton } from './LessonSectionSuggestButton';
import { LinkedSowSummary } from './lessonPlanSowLink';

interface LessonPlannerPhasesSectionProps {
  data: LessonPlannerData;
  isTeacherMode: boolean;
  allBlocks: CurriculumBlock[];
  expandedPhases: Record<string, boolean>;
  togglePhaseExpand: (phaseId: string) => void;
  updatePhase: (phaseId: string, fields: Partial<LessonPlannerPhase>) => void;
  addPhase: () => void;
  addPhaseAfter: (phaseId: string) => void;
  removePhase: (phaseId: string) => void;
  movePhase: (phaseId: string, direction: 'up' | 'down') => void;
  setLinkingTarget: (target: { phaseId: string; appliesTo?: 'teacherActivity' | 'studentActivity' | 'cfu' } | null) => void;
  onViewExternalUrl: (title: string, url: string) => void;
  isRunning: boolean;
  runPhaseIndex: number;
  isPaused: boolean;
  phaseCardRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  sowContext: LinkedSowSummary | null;
  isLight?: boolean;
}

const PHASE_FIELDS = [
  { key: 'phaseDescription', label: 'Phase Focus / Description' },
  { key: 'teacherActivity', label: 'Teacher Modeling & Input' },
  { key: 'studentActivity', label: 'Student Activity & Practice' },
  { key: 'cfu', label: 'Checking for Understanding (CfU)' },
];

export function LessonPlannerPhasesSection({
  data,
  isTeacherMode,
  allBlocks,
  expandedPhases,
  togglePhaseExpand,
  updatePhase,
  addPhase,
  addPhaseAfter,
  removePhase,
  movePhase,
  setLinkingTarget,
  onViewExternalUrl,
  isRunning,
  runPhaseIndex,
  isPaused,
  phaseCardRefs,
  sowContext,
  isLight = false,
}: LessonPlannerPhasesSectionProps) {
  const phases = data.phases || [];
  return (
    <div className={`space-y-4 ${isLight ? 'bg-slate-50 border-slate-200 shadow-xs' : 'bg-slate-950/50 border-slate-800/80'} p-5 rounded-2xl border`}>
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b ${isLight ? 'border-slate-200' : 'border-slate-800'} pb-3`}>
        <div className={`flex items-center gap-2 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
          <Clock className="w-4 h-4" />
          <h3 className={`text-sm font-extrabold uppercase tracking-wider ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>3. Implementation (The Lesson Delivery)</h3>
        </div>
        {isTeacherMode && (
          <button
            onClick={addPhase}
            className={`flex items-center gap-1 px-3 py-1 ${isLight ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border-emerald-300' : 'bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border-emerald-500/40'} border rounded-lg text-xs font-bold transition-all cursor-pointer`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Phase</span>
          </button>
        )}
      </div>

      <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
        Structured step-by-step lesson sequence with explicit teacher modeling, student tasks, checking for understanding (CfU), and optional widget links.
      </p>

      <div className="space-y-4">
        {phases.map((phase, idx) => {
          const isExpanded = expandedPhases[phase.id] !== false;
          const phaseLinks = getPhaseLinks(phase);
          const widgetLinks = phaseLinks.filter((l) => l.type === 'widget' && l.linkToBlockId);
          const externalLinks = phaseLinks.filter((l) => l.type === 'external' && l.externalUrl);
          const generalLinks = phaseLinks.filter((l) => !l.appliesTo);
          const teacherLinks = phaseLinks.filter((l) => l.appliesTo === 'teacherActivity');
          const studentLinks = phaseLinks.filter((l) => l.appliesTo === 'studentActivity');
          const cfuLinks = phaseLinks.filter((l) => l.appliesTo === 'cfu');
          const isActivePhaseInRun = isRunning && idx === runPhaseIndex;

          return (
            <div
              key={phase.id || idx}
              ref={(el) => { phaseCardRefs.current[phase.id] = el; }}
              className={`${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} rounded-xl overflow-hidden transition-all shadow-xs ${
                isActivePhaseInRun
                  ? 'border-2 border-emerald-500 ring-2 ring-emerald-400/60 shadow-emerald-500/20'
                  : 'border'
              }`}
            >
              {isActivePhaseInRun && (
                <div className="bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-widest px-3.5 py-1 flex items-center gap-1.5">
                  <Play className="w-3 h-3" />
                  <span>Now Running{isPaused ? ' — Paused' : ''}</span>
                </div>
              )}
              {/* Phase Card Header */}
              <div
                onClick={() => togglePhaseExpand(phase.id)}
                className={`p-3.5 ${isLight ? 'bg-slate-50 hover:bg-slate-100/80 border-b border-slate-100' : 'bg-slate-900 hover:bg-slate-800/70'} flex flex-wrap items-center justify-between gap-3 cursor-pointer select-none transition-colors`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full ${isLight ? 'bg-emerald-100 border-emerald-300 text-emerald-800' : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'} border text-xs font-black flex items-center justify-center shrink-0`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>{phase.phaseName}</span>
                      <span className={`px-2 py-0.5 ${isLight ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-slate-950 text-emerald-300 border-emerald-500/30'} border rounded-full text-[10px] font-extrabold`}>
                        {phase.timing}
                      </span>
                      {widgetLinks.length > 0 && (
                        <span className={`px-2 py-0.5 ${isLight ? 'bg-indigo-50 text-indigo-800 border-indigo-200' : 'bg-indigo-950/80 text-indigo-300 border-indigo-500/40'} border rounded-full text-[10px] font-bold flex items-center gap-1`}>
                          <Link2 className={`w-3 h-3 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                          <span className="truncate max-w-[120px]">
                            {widgetLinks.length === 1
                              ? (allBlocks.find((b) => b.id === widgetLinks[0].linkToBlockId)?.title || 'Linked Widget')
                              : `${widgetLinks.length} Linked Widgets`}
                          </span>
                        </span>
                      )}
                      {externalLinks.length > 0 && (
                        <span className={`px-2 py-0.5 ${isLight ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-teal-950/80 text-teal-300 border-teal-500/40'} border rounded-full text-[10px] font-bold flex items-center gap-1`}>
                          <Globe className={`w-3 h-3 ${isLight ? 'text-teal-600' : 'text-teal-400'}`} />
                          <span>{externalLinks.length === 1 ? 'External Resource' : `${externalLinks.length} External Resources`}</span>
                        </span>
                      )}
                    </div>
                    {phase.phaseDescription && (
                      <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'} mt-0.5`}>{phase.phaseDescription}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {isTeacherMode && (
                    <>
                      <button
                        onClick={(e) => { e.stopPropagation(); movePhase(phase.id, 'up'); }}
                        disabled={idx === 0}
                        className={`p-1.5 ${isLight ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-200' : 'text-slate-500 hover:text-slate-200 hover:bg-slate-700/60'} rounded-lg transition-all disabled:opacity-20 disabled:cursor-not-allowed`}
                        title="Move phase up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); movePhase(phase.id, 'down'); }}
                        disabled={idx === phases.length - 1}
                        className={`p-1.5 ${isLight ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-200' : 'text-slate-500 hover:text-slate-200 hover:bg-slate-700/60'} rounded-lg transition-all disabled:opacity-20 disabled:cursor-not-allowed`}
                        title="Move phase down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); removePhase(phase.id); }}
                        className={`p-1.5 ${isLight ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50' : 'text-slate-500 hover:text-rose-400 hover:bg-rose-950/30'} rounded-lg transition-all`}
                        title="Remove phase"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <span className={`${isLight ? 'text-slate-500' : 'text-slate-400'} ml-1`}>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </div>
              </div>

              {/* Phase Card Expanded Body */}
              {isExpanded && (
                <div className={`p-4 border-t ${isLight ? 'border-slate-200 bg-white' : 'border-slate-800/80 bg-slate-900/60'} space-y-4`}>
                  {isTeacherMode && (
                    <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-900'} p-3 rounded-xl border`}>
                      <div className="space-y-1">
                        <label className={`text-[10px] font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase`}>Phase Title</label>
                        <input
                          type="text"
                          value={phase.phaseName || ''}
                          onChange={(e) => updatePhase(phase.id, { phaseName: e.target.value })}
                          className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-100'} border rounded-lg px-2.5 py-1 text-xs font-bold`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className={`text-[10px] font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase`}>Timing</label>
                        <input
                          type="text"
                          value={phase.timing || ''}
                          onChange={(e) => updatePhase(phase.id, { timing: e.target.value })}
                          className={`w-full ${isLight ? 'bg-white border-slate-300 text-emerald-800' : 'bg-slate-900 border-slate-700 text-emerald-300'} border rounded-lg px-2.5 py-1 text-xs font-bold`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className={`text-[10px] font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase`}>Phase Focus / Description</label>
                        <input
                          type="text"
                          value={phase.phaseDescription || ''}
                          onChange={(e) => updatePhase(phase.id, { phaseDescription: e.target.value })}
                          className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-slate-900 border-slate-700 text-slate-300'} border rounded-lg px-2.5 py-1 text-xs`}
                        />
                      </div>
                    </div>
                  )}

                  {isTeacherMode && (
                    <div className="flex justify-end">
                      <LessonSectionSuggestButton
                        fieldDefs={PHASE_FIELDS}
                        lessonContext={{ ...data, phases: undefined }}
                        sowContext={sowContext}
                        phase={{ phaseName: phase.phaseName, timing: phase.timing }}
                        currentValues={{
                          phaseDescription: phase.phaseDescription || '',
                          teacherActivity: phase.teacherActivity,
                          studentActivity: phase.studentActivity,
                          cfu: phase.cfu,
                        }}
                        onApply={(values) => updatePhase(phase.id, values)}
                        label="AI Suggest Phase Content"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Teacher Activity */}
                    <div className={`${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800/80'} p-3.5 rounded-xl border space-y-2`}>
                      <div className={`flex items-center gap-1.5 ${isLight ? 'text-amber-700' : 'text-amber-400'} text-xs font-extrabold uppercase tracking-wider`}>
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>Teacher Modeling & Input</span>
                      </div>
                      {isTeacherMode ? (
                        <MarkdownTextarea
                          rows={3}
                          isLight={isLight}
                          value={phase.teacherActivity || ''}
                          onChange={(v) => updatePhase(phase.id, { teacherActivity: v })}
                          className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-200'} border rounded-b-lg p-2 text-xs focus:outline-none`}
                        />
                      ) : (
                        <div className={`text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'} leading-relaxed font-medium`}>
                          {phase.teacherActivity ? <RichTextRenderer content={phase.teacherActivity} compact /> : 'No teacher activity defined.'}
                        </div>
                      )}
                      {(isTeacherMode || teacherLinks.length > 0) && (
                        <LessonPlannerPhaseLinksBar
                          phase={phase}
                          isTeacherMode={isTeacherMode}
                          allBlocks={allBlocks}
                          updatePhase={updatePhase}
                          onViewExternalUrl={onViewExternalUrl}
                          onAddClick={() => setLinkingTarget({ phaseId: phase.id, appliesTo: 'teacherActivity' })}
                          links={teacherLinks}
                          addLabel="Link Resource"
                          emptyText="No resources linked to Teacher Modeling & Input."
                          compact
                          isLight={isLight}
                        />
                      )}
                    </div>

                    {/* Student Activity */}
                    <div className={`${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800/80'} p-3.5 rounded-xl border space-y-2`}>
                      <div className={`flex items-center gap-1.5 ${isLight ? 'text-blue-700' : 'text-blue-400'} text-xs font-extrabold uppercase tracking-wider`}>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Student Activity & Practice</span>
                      </div>
                      {isTeacherMode ? (
                        <MarkdownTextarea
                          rows={3}
                          isLight={isLight}
                          value={phase.studentActivity || ''}
                          onChange={(v) => updatePhase(phase.id, { studentActivity: v })}
                          className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-200'} border rounded-b-lg p-2 text-xs focus:outline-none`}
                        />
                      ) : (
                        <div className={`text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'} leading-relaxed font-medium`}>
                          {phase.studentActivity ? <RichTextRenderer content={phase.studentActivity} compact /> : 'No student activity defined.'}
                        </div>
                      )}
                      {(isTeacherMode || studentLinks.length > 0) && (
                        <LessonPlannerPhaseLinksBar
                          phase={phase}
                          isTeacherMode={isTeacherMode}
                          allBlocks={allBlocks}
                          updatePhase={updatePhase}
                          onViewExternalUrl={onViewExternalUrl}
                          onAddClick={() => setLinkingTarget({ phaseId: phase.id, appliesTo: 'studentActivity' })}
                          links={studentLinks}
                          addLabel="Link Resource"
                          emptyText="No resources linked to Student Activity & Practice."
                          compact
                          isLight={isLight}
                        />
                      )}
                    </div>

                    {/* Checking for Understanding (CfU) */}
                    <div className={`${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800/80'} p-3.5 rounded-xl border space-y-2`}>
                      <div className={`flex items-center gap-1.5 ${isLight ? 'text-emerald-700' : 'text-emerald-400'} text-xs font-extrabold uppercase tracking-wider`}>
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Checking for Understanding (CfU)</span>
                      </div>
                      {isTeacherMode ? (
                        <MarkdownTextarea
                          rows={3}
                          isLight={isLight}
                          value={phase.cfu || ''}
                          onChange={(v) => updatePhase(phase.id, { cfu: v })}
                          className={`w-full ${isLight ? 'bg-white border-slate-300 text-emerald-950' : 'bg-slate-900 border-slate-700 text-emerald-200'} border rounded-b-lg p-2 text-xs focus:outline-none`}
                        />
                      ) : (
                        <div className={`text-xs ${isLight ? 'text-emerald-900' : 'text-emerald-300/90'} leading-relaxed font-semibold`}>
                          {phase.cfu ? <RichTextRenderer content={phase.cfu} compact /> : 'No CfU strategy defined.'}
                        </div>
                      )}
                      {(isTeacherMode || cfuLinks.length > 0) && (
                        <LessonPlannerPhaseLinksBar
                          phase={phase}
                          isTeacherMode={isTeacherMode}
                          allBlocks={allBlocks}
                          updatePhase={updatePhase}
                          onViewExternalUrl={onViewExternalUrl}
                          onAddClick={() => setLinkingTarget({ phaseId: phase.id, appliesTo: 'cfu' })}
                          links={cfuLinks}
                          addLabel="Link Resource"
                          emptyText="No resources linked to Checking for Understanding."
                          compact
                          isLight={isLight}
                        />
                      )}
                    </div>
                  </div>

                  <LessonPlannerPhaseLinksBar
                    phase={phase}
                    isTeacherMode={isTeacherMode}
                    allBlocks={allBlocks}
                    updatePhase={updatePhase}
                    onViewExternalUrl={onViewExternalUrl}
                    onAddClick={() => setLinkingTarget({ phaseId: phase.id })}
                    links={generalLinks}
                    addLabel="Add General Link"
                    emptyText="No general (whole-phase) links — use each column's own Link Resource button to attach something specific instead."
                    isLight={isLight}
                  />

                  {isTeacherMode && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => addPhaseAfter(phase.id)}
                        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-dashed ${isLight ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-500' : 'border-emerald-700/60 text-emerald-500 hover:bg-emerald-900/30 hover:border-emerald-500'} text-xs font-bold transition-all cursor-pointer`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add phase here
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {(data.phases || []).length > 0 && (() => {
        const totalSeconds = (data.phases || []).reduce((sum, p) => sum + parseTimingToSeconds(p.timing), 0);
        return (
          <div className={`flex items-center justify-between gap-2 pt-3 border-t ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
            <span className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Total Lesson Time</span>
            <span className={`px-2.5 py-1 ${isLight ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'} border rounded-full text-xs font-black`}>
              {formatDurationSummary(totalSeconds)}
            </span>
          </div>
        );
      })()}
    </div>
  );
}
