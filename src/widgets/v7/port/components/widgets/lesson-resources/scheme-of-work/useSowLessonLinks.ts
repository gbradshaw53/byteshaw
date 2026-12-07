/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CurriculumBlock, SchemeOfWorkLesson } from '../../../../types';
import { getNormalizedLinks } from './sowExportHelpers';
import { LinkingLessonInfo, NormalizedLink } from './types';

interface UseSowLessonLinksParams {
  block: CurriculumBlock;
  allBlocks: CurriculumBlock[];
  handleUpdateSowLesson: (unitId: string, lessonId: string, updatedFields: Partial<SchemeOfWorkLesson>) => void;
}

// Manages the resource/widget links attached to SOW lessons: the link-picker
// modal state, adding a widget/URL link, removing one, and reordering.
export function useSowLessonLinks({ block, allBlocks, handleUpdateSowLesson }: UseSowLessonLinksParams) {
  const [linkingLessonInfo, setLinkingLessonInfo] = useState<LinkingLessonInfo | null>(null);

  const openLinkPicker = (unitId: string, lessonId: string, title: string, anchorEl?: HTMLElement, field: 'links' | 'assessmentLinks' = 'links') => {
    const position = anchorEl
      ? (() => {
          const rect = anchorEl.getBoundingClientRect();
          return { x: rect.left, y: rect.bottom + 8 };
        })()
      : undefined;
    setLinkingLessonInfo({ unitId, lessonId, title, position, field });
  };

  const handleLinkWidget = (blockId: string, customTitle?: string) => {
    if (!linkingLessonInfo || !block.schemeOfWorkData) return;
    const field = linkingLessonInfo.field || 'links';
    const foundBlock = (allBlocks || []).find(b => b.id === blockId);
    const titleToUse = (customTitle && customTitle.trim()) ? customTitle.trim() : (foundBlock?.title || 'Widget');
    const newLink: NormalizedLink = {
      id: `link-${Date.now()}`,
      type: 'widget',
      title: titleToUse,
      linkToBlockId: blockId
    };
    const unit = block.schemeOfWorkData.units?.find(u => u.id === linkingLessonInfo.unitId);
    const lesson = unit?.lessons?.find(l => l.id === linkingLessonInfo.lessonId);
    if (lesson) {
      const currentLinks = lesson[field] || [];
      handleUpdateSowLesson(linkingLessonInfo.unitId, linkingLessonInfo.lessonId, {
        [field]: [...currentLinks, newLink]
      });
    }
    // Deliberately doesn't close the picker — mirrors the LinkWidgetModal.tsx
    // change, so a teacher can link several widgets in one sitting instead of
    // reopening this picker after every single one. It now only closes via its
    // own X button (onClose={() => sow.setLinkingLessonInfo(null)}).
  };

  const handleAddUrlLink = (url: string) => {
    if (!linkingLessonInfo || !block.schemeOfWorkData) return;
    const field = linkingLessonInfo.field || 'links';
    const newLink: NormalizedLink = {
      id: `link-${Date.now()}`,
      type: 'external',
      title: url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || url,
      externalUrl: url
    };
    const unit = block.schemeOfWorkData.units?.find(u => u.id === linkingLessonInfo.unitId);
    const lesson = unit?.lessons?.find(l => l.id === linkingLessonInfo.lessonId);
    if (lesson) {
      const currentLinks = lesson[field] || [];
      handleUpdateSowLesson(linkingLessonInfo.unitId, linkingLessonInfo.lessonId, {
        [field]: [...currentLinks, newLink]
      });
    }
    setLinkingLessonInfo(null);
  };

  const handleRemoveLessonLink = (
    unitId: string,
    lessonId: string,
    linkToRemove: { id: string; type: 'widget' | 'external'; linkToBlockId?: string; externalUrl?: string },
    field: 'links' | 'assessmentLinks' = 'links'
  ) => {
    if (!block.schemeOfWorkData) return;
    const unit = block.schemeOfWorkData.units?.find(u => u.id === unitId);
    const lesson = unit?.lessons?.find(l => l.id === lessonId);
    if (!lesson) return;

    const updates: Partial<SchemeOfWorkLesson> = {};

    // The legacy single-link fields (linkToBlockId/externalUrl) only ever
    // held one link. If that was the one removed, clear it.
    if (linkToRemove.type === 'widget' && lesson.linkToBlockId === linkToRemove.linkToBlockId) {
      updates.linkToBlockId = undefined;
    } else if (linkToRemove.type === 'external' && lesson.externalUrl === linkToRemove.externalUrl) {
      updates.externalUrl = undefined;
    }

    // Filter the structured links array (if present).
    if (lesson[field]) {
      updates[field] = lesson[field]!.filter((l) => {
        if (l.id && linkToRemove.id) return l.id !== linkToRemove.id;
        if (l.type === 'widget' && linkToRemove.type === 'widget') return l.linkToBlockId !== linkToRemove.linkToBlockId;
        if (l.type === 'external' && linkToRemove.type === 'external') return l.externalUrl !== linkToRemove.externalUrl;
        return true;
      });
    }

    handleUpdateSowLesson(unitId, lessonId, updates);
  };

  // Reorders a link in a lesson's Resources column (and, if it's the legacy
  // linkToBlockId/externalUrl, migrates it into the explicit `links` array
  // first so the new position actually persists). `links` becomes the
  // sole, authoritative source of display order going forward. assessmentLinks
  // has no legacy fields to fold in, so it reorders directly.
  const handleMoveLessonLink = (unitId: string, lessonId: string, linkId: string, direction: 'earlier' | 'later', field: 'links' | 'assessmentLinks' = 'links') => {
    if (!block.schemeOfWorkData) return;
    const unit = block.schemeOfWorkData.units?.find(u => u.id === unitId);
    const lesson = unit?.lessons?.find(l => l.id === lessonId);
    if (!lesson) return;

    if (field === 'assessmentLinks') {
      const current = lesson.assessmentLinks || [];
      const idx = current.findIndex(l => l.id === linkId);
      if (idx === -1) return;
      const swapWith = direction === 'earlier' ? idx - 1 : idx + 1;
      if (swapWith < 0 || swapWith >= current.length) return;
      const reordered = [...current];
      [reordered[idx], reordered[swapWith]] = [reordered[swapWith], reordered[idx]];
      handleUpdateSowLesson(unitId, lessonId, { assessmentLinks: reordered });
      return;
    }

    const ordered = getNormalizedLinks(lesson, allBlocks);
    const idx = ordered.findIndex(l => l.id === linkId);
    if (idx === -1) return;
    const swapWith = direction === 'earlier' ? idx - 1 : idx + 1;
    if (swapWith < 0 || swapWith >= ordered.length) return;

    const reordered = [...ordered];
    [reordered[idx], reordered[swapWith]] = [reordered[swapWith], reordered[idx]];

    const normalizedLinks: NormalizedLink[] = reordered.map((l) =>
      l.id.startsWith('legacy-') ? { ...l, id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` } : l
    );

    handleUpdateSowLesson(unitId, lessonId, {
      links: normalizedLinks,
      linkToBlockId: undefined,
      externalUrl: undefined,
    });
  };

  return {
    linkingLessonInfo,
    setLinkingLessonInfo,
    openLinkPicker,
    handleLinkWidget,
    handleAddUrlLink,
    handleRemoveLessonLink,
    handleMoveLessonLink,
  };
}
