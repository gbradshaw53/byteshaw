import React, { useMemo, useRef, useState } from 'react';
import { ClipboardList, BookOpen, Target, Clock, Users, Brain } from 'lucide-react';
import { CurriculumBlock, LessonPlannerData, LessonPlannerPhase, SectionConfig } from '../../../types';
import { LinkWidgetModal } from './LinkWidgetModal';
import { LessonPlannerExportModal } from './LessonPlannerExportModal';
import UrlOverlayModal from '../../modals/UrlOverlayModal';
import { DEFAULT_PLANNER_DATA } from './lesson-planner/defaultPlannerData';
import { useLessonRun } from './lesson-planner/useLessonRun';
import { LessonRunStatusBar } from './lesson-planner/LessonRunStatusBar';
import { LessonPlannerWidgetSettingsPanel } from './lesson-planner/LessonPlannerWidgetSettingsPanel';
import { LessonPlannerBannerHeader } from './lesson-planner/LessonPlannerBannerHeader';
import { LessonPlannerSetupSection } from './lesson-planner/LessonPlannerSetupSection';
import { LessonPlannerIntentSection } from './lesson-planner/LessonPlannerIntentSection';
import { LessonPlannerPhasesSection } from './lesson-planner/LessonPlannerPhasesSection';
import { LessonPlannerAdaptiveSection } from './lesson-planner/LessonPlannerAdaptiveSection';
import { LessonPlannerImpactSection } from './lesson-planner/LessonPlannerImpactSection';
import { addPhaseLink, getPhaseLinks } from './lesson-planner/lessonPlannerPhaseLinks';
import { findLinkedSowSummary } from './lesson-planner/lessonPlanSowLink';
import { appAlert, appConfirm } from '../../../utils/appDialog';

interface LessonPlannerBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isAdmin?: boolean;
  isEditingSettings?: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  allBlocks?: CurriculumBlock[];
  getBlockPathInfo?: (targetBlockId: string) => string;
  sections?: SectionConfig[];
  allPages?: Record<string, CurriculumBlock[]>;
}

type PlannerTab = 'all' | 'setup' | 'intent' | 'delivery' | 'adaptive' | 'impact';

export function LessonPlannerBlock({
  block,
  isTeacherMode,
  isAdmin = false,
  isEditingSettings = false,
  onUpdateBlock,
  allBlocks = [],
  getBlockPathInfo = () => '',
  sections = [],
  allPages,
}: LessonPlannerBlockProps) {
  const data: LessonPlannerData = block.lessonPlannerData || DEFAULT_PLANNER_DATA;
  const isLight = data.theme === 'light';

  // Toggle between Edit Mode and Normal View Mode for teachers.
  // Defaults to false so the lesson plan opens in clean presentation view.
  // Running a lesson also forces read-only presentation view.
  const [isEditing, setIsEditing] = useState(false);

  // Reverse-lookup, computed once here rather than per-section: the Scheme
  // of Work lesson/unit (if any) that links to this Lesson Plan, so every
  // section's "AI Suggest" button can ground its suggestions in the real
  // SOW content this lesson is actually for.
  const sowContext = useMemo(() => findLinkedSowSummary(block.id, allBlocks), [block.id, allBlocks]);

  const blockLocation = useMemo(() => {
    const raw = getBlockPathInfo ? getBlockPathInfo(block.id) : '';
    if (raw) return raw.replace(/^\[|\]$/g, '');
    if (block.subSection) return block.subSection;
    return '';
  }, [block.id, block.subSection, getBlockPathInfo]);
  
  const [activeTab, setActiveTab] = useState<PlannerTab>('all');
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({
    'p-1': true, 'p-2': true, 'p-3': true, 'p-4': true, 'p-5': true
  });

  // appliesTo omitted = a general/whole-phase link (shown in the Phase &
  // Timing column everywhere); set it to route the new link into that
  // specific Teacher/Student/CfU column instead, on screen and on export.
  const [linkingTarget, setLinkingTarget] = useState<{ phaseId: string; appliesTo?: 'teacherActivity' | 'studentActivity' | 'cfu' } | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [selectedOverlayUrl, setSelectedOverlayUrl] = useState('');
  const [selectedOverlayTitle, setSelectedOverlayTitle] = useState('');

  const run = useLessonRun({
    phases: data.phases || [],
    onPhaseChange: (phaseId) => setExpandedPhases((prev) => ({ ...prev, [phaseId]: true })),
    onRunStart: () => {
      setIsEditing(false);
      setActiveTab('delivery');
    },
  });

  const effectiveEditMode = isTeacherMode && (isEditing || isEditingSettings) && !run.isRunning;

  const updateData = (fields: Partial<LessonPlannerData>) => {
    onUpdateBlock({ ...block, lessonPlannerData: { ...data, ...fields } });
  };

  const updatePhase = (phaseId: string, fields: Partial<LessonPlannerPhase>) => {
    const updatedPhases = (data.phases || []).map((p) => (p.id === phaseId ? { ...p, ...fields } : p));
    updateData({ phases: updatedPhases });
  };

  const addPhase = () => {
    const newPhase: LessonPlannerPhase = {
      id: `phase-${Date.now()}`,
      phaseName: 'Custom Phase',
      timing: '10 mins',
      phaseDescription: 'Phase description...',
      teacherActivity: 'Teacher modeling & instructions...',
      studentActivity: 'Student practice task...',
      cfu: 'Checking for understanding strategy...'
    };
    updateData({ phases: [...(data.phases || []), newPhase] });
    setExpandedPhases((prev) => ({ ...prev, [newPhase.id]: true }));
  };

  const removePhase = (phaseId: string) => {
    updateData({ phases: (data.phases || []).filter((p) => p.id !== phaseId) });
  };

  const movePhase = (phaseId: string, direction: 'up' | 'down') => {
    const phases = [...(data.phases || [])];
    const idx = phases.findIndex((p) => p.id === phaseId);
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= phases.length) return;
    [phases[idx], phases[swapIdx]] = [phases[swapIdx], phases[idx]];
    updateData({ phases });
  };

  const addPhaseAfter = (phaseId: string) => {
    const phases = [...(data.phases || [])];
    const idx = phases.findIndex((p) => p.id === phaseId);
    const newPhase: LessonPlannerPhase = {
      id: `phase-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      phaseName: 'New Phase',
      timing: '10 mins',
      teacherActivity: '',
      studentActivity: '',
      cfu: '',
      links: [],
    };
    phases.splice(idx + 1, 0, newPhase);
    updateData({ phases });
    setExpandedPhases((prev) => ({ ...prev, [newPhase.id]: true }));
  };

  const resetToDefault = async () => {
    if ((await appConfirm('Reset this lesson plan to default framework template?'))) {
      updateData(DEFAULT_PLANNER_DATA);
    }
  };

  // JSON export/import — a straightforward round-trip alongside the
  // OneNote/Word/PDF export modal (those are formatted documents to read,
  // not to reload back into the app): download this plan's full data as
  // JSON, or restore a plan from a previously-exported (or hand-authored)
  // JSON file. Import replaces every field, so it's confirmed first.
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const sanitizedTitle = (data.subjectTopic || block.title || 'Lesson_Plan').replace(/[^a-zA-Z0-9]/g, '_');
    link.download = `${sanitizedTitle}_lesson_plan.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJsonClick = () => fileInputRef.current?.click();

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file next time
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      let parsed: any = null;
      try {
        parsed = JSON.parse(String(reader.result));
      } catch (err) {
        parsed = null;
      }
      // Loose shape check — every field on LessonPlannerData is optional
      // except `phases`, so a real export always has that array.
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.phases)) {
        void appAlert("That file doesn't look like a valid lesson plan JSON export.");
        return;
      }
      if (!(await appConfirm('Import this lesson plan? This replaces every field of the current plan — the change is saved immediately.'))) {
        return;
      }
      onUpdateBlock({ ...block, lessonPlannerData: parsed });
    };
    reader.readAsText(file);
  };

  const togglePhaseExpand = (phaseId: string) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const viewExternalUrl = (title: string, url: string) => {
    const rawUrl = url.trim();
    const validUrl = /^[a-z][a-z0-9+.-]*:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    window.open(validUrl, '_blank', 'noopener,noreferrer');
  };

  const linkingPhase = linkingTarget ? data.phases?.find((p) => p.id === linkingTarget.phaseId) : null;
  const linkingPhaseWidgetIds = linkingPhase
    ? getPhaseLinks(linkingPhase).filter((l) => l.type === 'widget' && l.linkToBlockId).map((l) => l.linkToBlockId!)
    : [];
  const LINK_TARGET_LABELS: Record<'teacherActivity' | 'studentActivity' | 'cfu', string> = {
    teacherActivity: 'Teacher Modeling & Input',
    studentActivity: 'Student Activity & Practice',
    cfu: 'Checking for Understanding',
  };
  const linkingTargetLabel = linkingTarget?.appliesTo ? LINK_TARGET_LABELS[linkingTarget.appliesTo] : undefined;

  return (
    // shrink-0: this is a flex child of InteractiveBlock's scrollable
    // isStandalone/isFullscreen wrapper (flex-1 overflow-y-auto flex
    // flex-col). Its own overflow-hidden (kept for the rounded-2xl banner
    // corner clipping below) makes its browser-computed flex min-height
    // resolve to 0 per the CSS flexbox spec ("automatic minimum size" is 0
    // for a scroll-container-establishing box) — without shrink-0, that let
    // the flexbox algorithm shrink this whole widget down to fit whatever
    // space was left, clipping every phase past that point with no way to
    // scroll to the rest. shrink-0 keeps it at its real content height, so
    // the ancestor's own overflow-y-auto is what scrolls instead.
    // lesson-planner-light (only while this WIDGET's own Appearance Theme
    // is Light, independent of the site's global dark mode — see the
    // Dark/Light Mode buttons in LessonPlannerBannerHeader/
    // LessonPlannerWidgetSettingsPanel): the site's global dark mode works
    // by force-flipping common Tailwind colour utilities via `.dark
    // <selector> { !important }` overrides in overrides.css, e.g. `.dark
    // .text-slate-900 { color: #f8fafc }` — designed for legacy
    // dark-mode-unaware components that always paired a light background
    // with dark text. This widget's own light banner uses a custom
    // amber/white *gradient* background, which those overrides don't
    // touch (they only match plain `bg-white`/`bg-slate-50` etc.), while
    // its title text still used the plain `text-slate-900` class that DOES
    // get flipped to near-white — so with the site in dark mode but this
    // widget deliberately set to its own Light appearance, the title (and
    // other light-mode-only text) turned invisible: light text over an
    // unmodified light background. Scoping the whole widget with this
    // class and re-declaring the same colours back (below, mirroring the
    // existing `.gcsepy-light` isolation) opts it out of that blanket
    // override so its own light/dark toggle is respected exactly as
    // authored, regardless of the site's theme.
    <div className={`${isLight ? 'lesson-planner-light bg-white border-slate-200 text-slate-900 shadow-xl' : 'bg-slate-900 border-slate-800 text-slate-100 shadow-2xl'} border rounded-2xl overflow-hidden space-y-0 shrink-0 transition-colors`} id={`lesson-planner-${block.id}`}>
      {isTeacherMode && isEditingSettings && (
        <LessonPlannerWidgetSettingsPanel isLight={isLight} block={block} data={data} onUpdateBlock={onUpdateBlock} updateData={updateData} />
      )}

      {/* Top Banner Header with Cover Image */}
      <LessonPlannerBannerHeader
        isLight={isLight}
        block={block}
        data={data}
        onUpdateBlock={onUpdateBlock}
        updateData={updateData}
        blockLocation={blockLocation}
        sowContext={sowContext}
        effectiveEditMode={effectiveEditMode}
        isTeacherMode={isTeacherMode}
        isRunning={run.isRunning}
        onStartRun={run.startRun}
        onStopRun={run.stopRun}
        onSetIsEditing={setIsEditing}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        fileInputRef={fileInputRef}
        onImportJsonFile={handleImportJsonFile}
        onImportJsonClick={handleImportJsonClick}
        onExportJson={handleExportJson}
        onResetToDefault={resetToDefault}
      />

      {/* Navigation Filter Tabs */}
      <div className={`${isLight ? 'bg-slate-100 border-b border-slate-200' : 'bg-slate-950/80 border-b border-slate-800'} p-2 sm:p-3 flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto no-scrollbar`}>
        {[
          { id: 'all', label: 'Overview Plan', icon: <ClipboardList className="w-3.5 h-3.5" /> },
          { id: 'setup', label: '1. Context & Setup', icon: <BookOpen className="w-3.5 h-3.5" /> },
          { id: 'intent', label: '2. Intent (Big Picture)', icon: <Target className="w-3.5 h-3.5" /> },
          { id: 'delivery', label: '3. Delivery Phases', icon: <Clock className="w-3.5 h-3.5" /> },
          { id: 'adaptive', label: '4. Inclusivity', icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'impact', label: '5. Reflection & Impact', icon: <Brain className="w-3.5 h-3.5" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as PlannerTab)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? isLight
                  ? 'bg-amber-500 text-white font-extrabold shadow-sm'
                  : 'bg-amber-500 text-slate-950 font-extrabold shadow-md shadow-amber-950/40'
                : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {run.isRunning && (
        <LessonRunStatusBar
          phases={data.phases || []}
          runPhaseIndex={run.runPhaseIndex}
          runElapsedSec={run.runElapsedSec}
          isPaused={run.isPaused}
          onPause={run.pauseRun}
          onResume={run.resumeRun}
          onSkip={run.skipToNextPhase}
          onStop={run.stopRun}
        />
      )}

      <div className="p-5 sm:p-6 space-y-8">
        {(activeTab === 'all' || activeTab === 'setup') && (
          <LessonPlannerSetupSection block={block} data={data} isTeacherMode={effectiveEditMode} onUpdateBlock={onUpdateBlock} updateData={updateData} sowContext={sowContext} isLight={isLight} />
        )}

        {(activeTab === 'all' || activeTab === 'intent') && (
          <LessonPlannerIntentSection data={data} isTeacherMode={effectiveEditMode} updateData={updateData} sowContext={sowContext} isLight={isLight} />
        )}

        {(activeTab === 'all' || activeTab === 'delivery') && (
          <LessonPlannerPhasesSection
            data={data}
            isTeacherMode={effectiveEditMode}
            allBlocks={allBlocks}
            expandedPhases={expandedPhases}
            togglePhaseExpand={togglePhaseExpand}
            updatePhase={updatePhase}
            addPhase={addPhase}
            addPhaseAfter={addPhaseAfter}
            removePhase={removePhase}
            movePhase={movePhase}
            setLinkingTarget={setLinkingTarget}
            onViewExternalUrl={viewExternalUrl}
            isRunning={run.isRunning}
            runPhaseIndex={run.runPhaseIndex}
            isPaused={run.isPaused}
            phaseCardRefs={run.phaseCardRefs}
            sowContext={sowContext}
            isLight={isLight}
          />
        )}

        {(activeTab === 'all' || activeTab === 'adaptive') && (
          <LessonPlannerAdaptiveSection data={data} isTeacherMode={effectiveEditMode} updateData={updateData} sowContext={sowContext} isLight={isLight} />
        )}

        {(activeTab === 'all' || activeTab === 'impact') && (
          <LessonPlannerImpactSection data={data} isTeacherMode={effectiveEditMode} updateData={updateData} sowContext={sowContext} isLight={isLight} />
        )}
      </div>

      {linkingTarget !== null && (
        <LinkWidgetModal
          isOpen={true}
          onClose={() => setLinkingTarget(null)}
          title={`Link Resource to ${linkingTargetLabel || linkingPhase?.phaseName || 'Lesson Section'}`}
          allBlocks={allBlocks}
          currentBlockId={block.id}
          getBlockPathInfo={getBlockPathInfo}
          sections={sections}
          allPages={allPages}
          onLinkWidget={(targetBlockId) => {
            if (linkingPhase) {
              addPhaseLink(linkingPhase, updatePhase, {
                id: `phase-link-${Date.now()}`,
                type: 'widget',
                title: allBlocks.find((b) => b.id === targetBlockId)?.title || 'Widget',
                linkToBlockId: targetBlockId,
                appliesTo: linkingTarget.appliesTo,
              });
            }
            // Deliberately doesn't close the modal — LinkWidgetModal is
            // built for linking several widgets in one sitting (each click
            // greys the row out via alreadyLinkedBlockIds, recomputed above
            // from the live phase data on every render) and every other
            // caller in the app already relies on that; this was the one
            // place forcing a close-and-reopen per widget.
          }}
          onAddUrl={(url) => {
            if (linkingPhase) {
              addPhaseLink(linkingPhase, updatePhase, {
                id: `phase-link-${Date.now()}`,
                type: 'external',
                title: url,
                externalUrl: url,
                appliesTo: linkingTarget.appliesTo,
              });
            }
            setLinkingTarget(null);
          }}
          alreadyLinkedBlockIds={linkingPhaseWidgetIds}
        />
      )}

      <UrlOverlayModal
        isOpen={isOverlayOpen}
        url={selectedOverlayUrl}
        title={selectedOverlayTitle}
        onClose={() => setIsOverlayOpen(false)}
      />

      <LessonPlannerExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        block={block}
        allBlocks={allBlocks}
      />
    </div>
  );
}
