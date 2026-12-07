/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LessonPlannerPhase, LessonPlannerPhaseLink } from '../../../../types';

// Merges a phase's legacy single-link fields (linkToBlockId/externalUrl) with
// its links array into one ordered list, so a lesson plan saved before
// multi-link support keeps showing its one existing link exactly as before.
export function getPhaseLinks(phase: LessonPlannerPhase): LessonPlannerPhaseLink[] {
  const list: LessonPlannerPhaseLink[] = [];

  if (phase.linkToBlockId) {
    list.push({
      id: `legacy-widget-${phase.linkToBlockId}`,
      type: 'widget',
      title: '',
      linkToBlockId: phase.linkToBlockId,
    });
  }

  if (phase.externalUrl) {
    list.push({
      id: `legacy-external-${phase.id}`,
      type: 'external',
      title: phase.externalUrl,
      externalUrl: phase.externalUrl,
    });
  }

  if (phase.links) {
    phase.links.forEach((l) => {
      if (l.type === 'widget' && l.linkToBlockId === phase.linkToBlockId) return;
      if (l.type === 'external' && l.externalUrl === phase.externalUrl) return;
      list.push(l);
    });
  }

  return list;
}

// Appends a new link to a phase's links array.
export function addPhaseLink(
  phase: LessonPlannerPhase,
  updatePhase: (phaseId: string, fields: Partial<LessonPlannerPhase>) => void,
  newLink: LessonPlannerPhaseLink
) {
  const currentLinks = phase.links || [];
  updatePhase(phase.id, { links: [...currentLinks, newLink] });
}

// Removes one link, whichever form it's stored in (legacy field or array entry).
export function removePhaseLink(
  phase: LessonPlannerPhase,
  updatePhase: (phaseId: string, fields: Partial<LessonPlannerPhase>) => void,
  linkToRemove: LessonPlannerPhaseLink
) {
  const updates: Partial<LessonPlannerPhase> = {};

  if (
    linkToRemove.id === `legacy-widget-${phase.linkToBlockId}` ||
    (linkToRemove.linkToBlockId && linkToRemove.linkToBlockId === phase.linkToBlockId)
  ) {
    updates.linkToBlockId = undefined;
  }

  if (
    linkToRemove.id === `legacy-external-${phase.id}` ||
    (linkToRemove.externalUrl && linkToRemove.externalUrl === phase.externalUrl)
  ) {
    updates.externalUrl = undefined;
  }

  const currentLinks = phase.links || [];
  updates.links = currentLinks.filter((l) => {
    if (l.id === linkToRemove.id) return false;
    if (linkToRemove.linkToBlockId && l.linkToBlockId === linkToRemove.linkToBlockId) return false;
    if (linkToRemove.externalUrl && l.externalUrl === linkToRemove.externalUrl) return false;
    return true;
  });

  updatePhase(phase.id, updates);
}
