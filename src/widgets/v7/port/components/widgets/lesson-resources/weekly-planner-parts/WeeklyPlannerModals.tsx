/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LinkWidgetModal } from '../LinkWidgetModal';
import UrlOverlayModal from '../../../modals/UrlOverlayModal';
import { WeeklyPlannerExportModal } from '../WeeklyPlannerExportModal';
import { CurriculumBlock, WeeklyPlannerItem, SectionConfig } from '../../../../types';
import { WeeklyPlannerState } from './useWeeklyPlannerState';
import { WeeklyPlannerItemHandlers } from './useWeeklyPlannerItemHandlers';
import { WeeklyPlannerTermHandlers } from './useWeeklyPlannerTermHandlers';
import { WeeklyPlannerTopicHandlers } from './useWeeklyPlannerTopicHandlers';
import { EditTopicsModal } from './EditTopicsModal';

interface WeeklyPlannerModalsProps {
  block: CurriculumBlock;
  allBlocks: CurriculumBlock[];
  getBlockPathInfo: (targetBlockId: string) => string;
  state: WeeklyPlannerState;
  itemHandlers: WeeklyPlannerItemHandlers;
  termHandlers: WeeklyPlannerTermHandlers;
  topicHandlers: WeeklyPlannerTopicHandlers;
  sections?: SectionConfig[];
  allPages?: Record<string, CurriculumBlock[]>;
}

export function WeeklyPlannerModals({ block, allBlocks, getBlockPathInfo, state, itemHandlers, termHandlers, topicHandlers, sections = [], allPages }: WeeklyPlannerModalsProps) {
  const {
    linkingItemInfo, setLinkingItemInfo, position,
    isModalOpen, setIsModalOpen, selectedUrl, selectedTitle,
    isTeacherExportModalOpen, setIsTeacherExportModalOpen,
    isEditTopicsOpen, setIsEditTopicsOpen,
    activePlannerWeekId, activeTermId, activeTopicId,
    completedPlannerItems, getNormalizedLinks,
  } = state;
  const { handleUpdatePlannerItem } = itemHandlers;

  return (
    <>
      {/* Link Widget Modal using standard LinkWidgetModal */}
      {linkingItemInfo && (() => {
        const { weekId, itemId, title, position } = linkingItemInfo;
        const activeWeek = block.weeklyPlannerData!.weeks.find(w => w.id === weekId);
        const item = activeWeek?.items.find(i => i.id === itemId);
        if (!item) return null;

        const currentLinks = item.links || [];
        const alreadyLinkedBlockIds = currentLinks.filter(l => l.type === 'widget' && l.linkToBlockId).map(l => l.linkToBlockId!);
        if (item.linkToBlockId && !alreadyLinkedBlockIds.includes(item.linkToBlockId)) {
          alreadyLinkedBlockIds.push(item.linkToBlockId);
        }

        return (
          <LinkWidgetModal
            isOpen={true}
            onClose={() => setLinkingItemInfo(null)}
            title={title || item.title || 'Lesson Resource'}
            position={position}
            allBlocks={allBlocks}
            currentBlockId={block.id}
            getBlockPathInfo={getBlockPathInfo}
            sections={sections}
            allPages={allPages}
            alreadyLinkedBlockIds={alreadyLinkedBlockIds}
            onLinkWidget={(blockId) => {
              const linkedWidget = allBlocks.find(b => b.id === blockId);
              const newLink = {
                id: `pl-${Date.now()}`,
                type: 'widget' as const,
                title: linkedWidget?.title || 'Interactive Widget',
                linkToBlockId: blockId
              };
              const updatedLinks = [...currentLinks, newLink];
              const extraFields: Partial<WeeklyPlannerItem> = {};
              if (!item.linkToBlockId) {
                extraFields.linkToBlockId = blockId;
              }
              handleUpdatePlannerItem(weekId, item.id, {
                links: updatedLinks,
                ...extraFields
              });
              setLinkingItemInfo(null);
            }}
            onAddUrl={(url) => {
              const newLink = {
                id: `pl-${Date.now()}`,
                type: 'external' as const,
                title: url.replace(/^https?:\/\//, '').split('/')[0] || 'External Link',
                externalUrl: url
              };
              const updatedLinks = [...currentLinks, newLink];
              const extraFields: Partial<WeeklyPlannerItem> = {};
              if (!item.externalUrl) {
                extraFields.externalUrl = url;
              }
              handleUpdatePlannerItem(weekId, item.id, {
                links: updatedLinks,
                ...extraFields
              });
              setLinkingItemInfo(null);
            }}
          />
        );
      })()}
      <UrlOverlayModal
        isOpen={isModalOpen}
        url={selectedUrl}
        title={selectedTitle}
        onClose={() => setIsModalOpen(false)}
        position={position || undefined}
      />
      <WeeklyPlannerExportModal
        isOpen={isTeacherExportModalOpen}
        onClose={() => setIsTeacherExportModalOpen(false)}
        block={block}
        activePlannerWeekId={activePlannerWeekId}
        activeTermId={activeTermId}
        activeTopicId={activeTopicId}
        completedPlannerItems={completedPlannerItems}
        getNormalizedLinks={getNormalizedLinks}
        allBlocks={allBlocks}
      />
      <EditTopicsModal
        isOpen={isEditTopicsOpen}
        onClose={() => setIsEditTopicsOpen(false)}
        block={block}
        termHandlers={termHandlers}
        topicHandlers={topicHandlers}
      />
    </>
  );
}
