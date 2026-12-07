/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExportContext, stripTags } from './weeklyPlannerExportContext';
import { getWeeklyPlannerWeekDate } from '../weekly-planner-parts/weeklyPlannerDateUtils';

// Plain Text Fallback
  export function generatePlainText(ctx: ExportContext): string {
    let txt = `=========================================\n`;
    txt += `${ctx.block.title || 'WEEKLY CURRICULUM PLANNER'}\n`;
    txt += `Scope: ${ctx.scopeLabel}\n`;
    txt += `Date: ${new Date().toLocaleDateString()}\n`;
    txt += `=========================================\n\n`;

    ctx.selectedWeeks.forEach((week) => {
      const weekDateStr = getWeeklyPlannerWeekDate(week, ctx.block.weeklyPlannerData?.weeks || ctx.selectedWeeks, ctx.terms);
      txt += `WEEK ${week.weekNumber}: ${week.title || ''}${weekDateStr ? ` (w/c ${weekDateStr})` : ''}\n`;
      if (ctx.includeObjectives && week.objectives) {
        txt += `OBJECTIVES: ${stripTags(week.objectives)}\n`;
      }
      txt += `-----------------------------------------\n`;

      if (week.items && week.items.length > 0) {
        week.items.forEach((item, idx) => {
          const isDone = ctx.completedPlannerItems.includes(item.id);
          const status = ctx.includeCompletedStatus ? (isDone ? '[X] COMPLETED' : '[ ] TO DO') : '';
          txt += `${status} ${item.day || `Session ${idx + 1}`}: ${item.title}\n`;
          if (item.description) {
            txt += `   Description: ${stripTags(item.description)}\n`;
          }
          if (ctx.includeLinks) {
            const links = ctx.getNormalizedLinks(item);
            if (links.length > 0) {
              txt += `   Resources:\n`;
              links.forEach((l) => {
                txt += `     - ${l.title} (${l.externalUrl || l.linkToBlockId || ''})\n`;
              });
            }
          }
          txt += `\n`;
        });
      } else {
        txt += `No lessons scheduled.\n\n`;
      }
    });

    return txt;
  }
