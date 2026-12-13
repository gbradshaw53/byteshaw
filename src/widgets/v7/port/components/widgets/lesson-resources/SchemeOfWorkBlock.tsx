/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LinkWidgetModal } from './LinkWidgetModal';
import { SchemeOfWorkExportModal } from './SchemeOfWorkExportModal';
import { CurriculumBlock, CurriculumPages, SectionConfig } from '../../../types';
import { useSchemeOfWork } from './scheme-of-work/useSchemeOfWork';
import { SchemeOfWorkEditor } from './scheme-of-work/SchemeOfWorkEditor';
import { SchemeOfWorkView } from './scheme-of-work/SchemeOfWorkView';
import { SchemeOfWorkAiModal } from './scheme-of-work/SchemeOfWorkAiModal';
import { CreateLessonPlanModal } from './scheme-of-work/CreateLessonPlanModal';
import { isStaffRole } from '../../../utils/userRoles';

interface SchemeOfWorkBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  /** Lets this widget's own "back to view" control clear the WIDGET-level
   * edit flag too, not just its own internalEditing state — isEditing
   * below is `isEditingSettings || internalEditing`, so entering edit mode
   * via the Admin Tools bar's "Edit" button (which only this setter can
   * undo) left the SOW editor permanently stuck open: its own back-to-view
   * button cleared internalEditing, but isEditingSettings alone kept
   * isEditing true regardless. */
  setIsEditingSettings?: (val: boolean) => void;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  allBlocks: CurriculumBlock[];
  getBlockPathInfo: (targetBlockId: string) => string;
  curriculumActions?: { handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void };
  sections?: SectionConfig[];
  allPages?: CurriculumPages;
}

export function SchemeOfWorkBlock({
  block,
  isTeacherMode,
  isEditingSettings,
  setIsEditingSettings,
  onUpdateBlock,
  allBlocks,
  getBlockPathInfo,
  curriculumActions,
  sections = [],
  allPages,
}: SchemeOfWorkBlockProps) {
  const [internalEditing, setInternalEditing] = React.useState(false);
  const hasStaffAccess = isTeacherMode || isStaffRole();
  const storageKey = `cs_local_sow_${block.id}`;

  const [hasLocalEdits, setHasLocalEdits] = React.useState<boolean>(() => {
    if (hasStaffAccess) return false;
    try {
      return !!localStorage.getItem(storageKey);
    } catch {
      return false;
    }
  });

  const effectiveBlock = React.useMemo<CurriculumBlock>(() => {
    if (hasStaffAccess) return block;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...block,
          title: typeof parsed.title === 'string' ? parsed.title : block.title,
          schemeOfWorkData: parsed.schemeOfWorkData || block.schemeOfWorkData,
        };
      }
    } catch (err) {
      console.warn('[SOW] Failed to parse local SOW data:', err);
    }
    return block;
  }, [block, hasStaffAccess, hasLocalEdits, storageKey]);

  const handleUpdateBlock = React.useCallback((updatedBlock: CurriculumBlock) => {
    if (!hasStaffAccess) {
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          title: updatedBlock.title,
          schemeOfWorkData: updatedBlock.schemeOfWorkData,
          savedAt: new Date().toISOString(),
        }));
        setHasLocalEdits(true);
      } catch (err) {
        console.warn('[SOW] Failed to save local SOW edits:', err);
      }
    }
    onUpdateBlock(updatedBlock);
  }, [hasStaffAccess, storageKey, onUpdateBlock]);

  const handleResetLocalEdits = React.useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch (err) {
      console.warn('[SOW] Failed to remove local SOW data:', err);
    }
    setHasLocalEdits(false);
    onUpdateBlock({
      ...block,
      title: block.title,
      schemeOfWorkData: block.schemeOfWorkData,
    });
  }, [storageKey, block, onUpdateBlock]);

  const sow = useSchemeOfWork({
    block: effectiveBlock,
    onUpdateBlock: handleUpdateBlock,
    allBlocks,
    curriculumActions,
    sections
  });
  const isEditing = isEditingSettings || internalEditing;

  // The year group (page) this Scheme of Work widget itself currently lives on —
  // used to default the "New Lesson Plan" placement prompt to the SOW's own
  // current year/topic instead of an arbitrary first entry.
  const currentYearGroupId = React.useMemo(() => {
    if (!allPages) return undefined;
    for (const [ygId, blocks] of Object.entries(allPages)) {
      if (blocks.some(b => b.id === effectiveBlock.id)) return ygId;
    }
    return undefined;
  }, [allPages, effectiveBlock.id]);

  if (!effectiveBlock.schemeOfWorkData) {
    return null;
  }

  return (
    // NOTE: keep this exact id — InteractiveBlock and student-progress tracking
    // (the `student-completion-updated` / `jump-to-block` events) key off it.
    <div className="space-y-6 animate-fade-in" id={`block-scheme-of-work-${effectiveBlock.id}`}>
      {isEditing ? (
        <SchemeOfWorkEditor
          block={effectiveBlock}
          onUpdateBlock={handleUpdateBlock}
          sow={sow}
          onToggleEdit={() => {
            setInternalEditing(false);
            // Also clears the widget-level flag — isEditing below is
            // isEditingSettings || internalEditing, so if edit mode was
            // entered via the Admin Tools bar's "Edit" button rather than
            // this widget's own toggle, clearing only internalEditing left
            // isEditing stuck true and this "back to view" button did
            // nothing visible.
            setIsEditingSettings?.(false);
          }}
          hasStaffAccess={hasStaffAccess}
          hasLocalEdits={hasLocalEdits}
          onResetLocalEdits={handleResetLocalEdits}
        />
      ) : (
        <SchemeOfWorkView
          block={effectiveBlock}
          isTeacherMode={true}
          sow={sow}
          // ByteShaw: only staff (a signed-in admin) can edit; visitors only read it.
          onToggleEdit={hasStaffAccess ? () => setInternalEditing(true) : undefined}
          hasLocalEdits={hasLocalEdits}
          isLocalOnly={!hasStaffAccess}
        />
      )}

      {/* Brief confirmation toast for actions with no other feedback, e.g. "Add Unit Header" */}
      {sow.sowToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100030] px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold shadow-2xl flex items-center gap-2 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          <span>{sow.sowToast}</span>
        </div>
      )}

      {/* AI Suggestion Preview Modal */}
      {sow.aiModalData && (
        <SchemeOfWorkAiModal
          aiModalData={sow.aiModalData}
          onClose={() => sow.setAiModalData(null)}
          onApply={sow.handleApplyAiModalData}
        />
      )}

      {sow.linkingLessonInfo && (() => {
        const linkingLesson = effectiveBlock.schemeOfWorkData?.units
          ?.find(u => u.id === sow.linkingLessonInfo?.unitId)
          ?.lessons?.find(l => l.id === sow.linkingLessonInfo?.lessonId);
        const linkingField = sow.linkingLessonInfo?.field || 'links';
        const alreadyLinkedIds = linkingLesson?.[linkingField]
          ?.filter(l => l.type === 'widget' && l.linkToBlockId)
          .map(l => l.linkToBlockId!) || [];

        return (
          <LinkWidgetModal
            isOpen={true}
            onClose={() => sow.setLinkingLessonInfo(null)}
            title={sow.linkingLessonInfo.title}
            allBlocks={allBlocks}
            currentBlockId={effectiveBlock.id}
            getBlockPathInfo={getBlockPathInfo}
            sections={sections}
            allPages={allPages}
            alreadyLinkedBlockIds={alreadyLinkedIds}
            onLinkWidget={sow.handleLinkWidget}
            onAddUrl={sow.handleAddUrlLink}
          />
        );
      })()}

      {/* Scheme of Work Export Modal (OneNote, Word, PDF) */}
      <SchemeOfWorkExportModal
        isOpen={sow.isExportModalOpen}
        onClose={() => sow.setIsExportModalOpen(false)}
        block={effectiveBlock}
        initialUnitId={sow.exportInitialUnitId}
        allBlocks={allBlocks}
      />

      {/* New Lesson Plan Widget: category/section placement prompt */}
      <CreateLessonPlanModal
        isOpen={!!sow.creatingLessonPlanInfo}
        onClose={() => sow.setCreatingLessonPlanInfo(null)}
        lessonTitle={sow.creatingLessonPlanInfo?.title || ''}
        sections={sections}
        defaultYearGroupId={currentYearGroupId}
        defaultSubSection={effectiveBlock.subSection}
        onConfirm={sow.handleCreateLessonPlan}
      />
    </div>
  );
}