/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Single source of truth for "which topics is this Weekly Planner week
// tagged with" — mirrors the Year Planner's getWeekTopics
// (yearPlannerUtils.ts) single/plural pattern exactly, but for display
// only: topicId alone still decides which topic folder a week is filed
// under (sidebar grouping/filtering/drag-drop), so a week only ever lives
// in one folder regardless of how many extra topics its title/badge names.
export function getWeekTopicIds(week: { topicId?: string; topicIds?: string[] } | null | undefined): string[] {
  if (!week) return [];
  if (week.topicIds && week.topicIds.length > 0) return week.topicIds;
  return week.topicId ? [week.topicId] : [];
}
