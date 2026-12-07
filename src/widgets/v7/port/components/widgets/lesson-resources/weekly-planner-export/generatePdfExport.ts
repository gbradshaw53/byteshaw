/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExportContext, formatTextContent, shortenUrlForDisplay } from './weeklyPlannerExportContext';
import { getWeeklyPlannerWeekDate } from '../weekly-planner-parts/weeklyPlannerDateUtils';
import { buildWidgetDeepLink } from '../scheme-of-work/sowExportHelpers';

// Generate High-Resolution PDF HTML Document
  export function generatePDFHtml(ctx: ExportContext): string {
    const totalItems = ctx.selectedWeeks.reduce((acc, w) => acc + w.items.length, 0);
    const completedCount = ctx.selectedWeeks.reduce((acc, w) => {
      return acc + w.items.filter((item) => ctx.completedPlannerItems.includes(item.id)).length;
    }, 0);
    const pct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    let html = `
    <div style="font-family: ${ctx.theme.fontFamily}; color: #0f172a; max-width: 860px; line-height: 1.5; margin: 0 auto; background: #ffffff; padding: 16px; -webkit-font-smoothing: antialiased;">
    `;

    if (ctx.theme.hasHeaderBanner) {
      html += `
      <!-- Modern Hero Header Banner -->
      <div style="background: ${ctx.theme.headerBg}; color: ${ctx.theme.headerText}; padding: 22px 26px; border-radius: 14px; margin-bottom: 28px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);">
        <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.025em; line-height: 1.25;">${ctx.block.title || 'Weekly Curriculum Planner'}</h1>
        <div style="margin-top: 10px; font-size: 13px; color: ${ctx.theme.headerText}; font-weight: 500; opacity: 0.95; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
          <span>Scope: <strong style="color: #ffffff;">${ctx.scopeLabel}</strong></span>
          ${ctx.includeCompletedStatus ? `<span style="background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 20px; font-weight: 700; font-size: 12px;">Progress: ${completedCount}/${totalItems} Done (${pct}%)</span>` : ''}
        </div>
      </div>
      `;
    } else {
      html += `
      <!-- Clean Header Line (No Top Bar) -->
      <div style="padding: 6px 0 16px 0; margin-bottom: 24px; border-bottom: ${ctx.theme.headerBorder};">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
          <div>
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: ${ctx.theme.accentText}; margin-bottom: 4px;">Curriculum & Lesson Plan</div>
            <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: ${ctx.theme.titleColor}; letter-spacing: -0.025em; line-height: 1.2;">${ctx.block.title || 'Weekly Curriculum Planner'}</h1>
          </div>
          ${ctx.includeCompletedStatus ? `<div style="background: ${ctx.theme.accentBg}; color: ${ctx.theme.accentText}; padding: 6px 14px; border-radius: 8px; font-weight: 800; font-size: 12px;">Progress: ${completedCount}/${totalItems} Done (${pct}%)</div>` : ''}
        </div>
        <div style="margin-top: 10px; font-size: 13px; color: ${ctx.theme.subtitleColor}; font-weight: 600;">
          Scope: <span style="color: ${ctx.theme.titleColor}; font-weight: 700;">${ctx.scopeLabel}</span>
        </div>
      </div>
      `;
    }

    ctx.selectedWeeks.forEach((week) => {
      const topicObj = ctx.useTopics && week.topicId ? ctx.topics.find((t) => t.id === week.topicId) : null;
      const termObj = ctx.useTerms && week.termId ? ctx.terms.find((t) => t.id === week.termId) : null;
      // Full unfiltered week list, not ctx.selectedWeeks — a date is
      // computed by counting weeks-within-this-term that precede it, which
      // would be wrong if this export only covers a subset of the term.
      const weekDateStr = getWeeklyPlannerWeekDate(week, ctx.block.weeklyPlannerData?.weeks || ctx.selectedWeeks, ctx.terms);

      html += `
      <div style="border: 1px solid ${ctx.theme.cardBorder}; border-radius: 14px; margin-bottom: 28px; overflow: hidden; background: #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.03); page-break-inside: avoid;">
        <!-- Week Header -->
        <div style="background-color: ${ctx.theme.tableHeaderBg}; border-bottom: 1px solid ${ctx.theme.cardBorder}; padding: 16px 20px;">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
            <h2 style="margin: 0; font-size: 17px; font-weight: 800; color: ${ctx.theme.titleColor}; letter-spacing: -0.015em;">
              Week ${week.weekNumber}: ${week.title || 'Weekly Plan'}${weekDateStr ? ` <span style="font-size: 11px; font-weight: 700; color: #64748b;">(w/c ${weekDateStr})</span>` : ''}
            </h2>
            <div style="font-size: 11px; font-weight: 700; display: flex; gap: 8px;">
              ${termObj ? `<span style="background-color: ${ctx.theme.accentBg}; color: ${ctx.theme.accentText}; padding: 4px 10px; border-radius: 8px;">${termObj.title}</span>` : ''}
              ${topicObj ? `<span style="background-color: #f3e8ff; color: #6b21a8; padding: 4px 10px; border-radius: 8px;">${topicObj.title}</span>` : ''}
            </div>
          </div>
        </div>
      `;

      if (ctx.includeObjectives && week.objectives) {
        html += `
        <!-- Objectives Callout -->
        <div style="margin: 16px 20px 8px 20px; background-color: ${ctx.theme.objectivesBg}; border-left: 4px solid ${ctx.theme.objectivesBorder}; border-radius: 8px; padding: 14px 18px;">
          <div style="font-size: 11px; font-weight: 800; color: ${ctx.theme.objectivesText}; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">Weekly Objectives & Learning Targets</div>
          <div style="font-size: 13.5px; color: ${ctx.theme.objectivesText}; font-weight: 500; line-height: 1.55;">
            ${formatTextContent(week.objectives)}
          </div>
        </div>
        `;
      }

      if (!week.items || week.items.length === 0) {
        html += `
        <div style="padding: 24px; text-align: center; font-size: 13px; color: #94a3b8; font-style: italic;">
          No daily lesson sessions scheduled for this week.
        </div>
        `;
      } else {
        html += `<div style="padding: 16px 20px; display: flex; flex-direction: column; gap: 14px;">`;
        week.items.forEach((item, idx) => {
          const isDone = ctx.completedPlannerItems.includes(item.id);
          const links = ctx.includeLinks ? ctx.getNormalizedLinks(item) : [];

          html += `
          <div style="border: 1px solid ${ctx.theme.tableBorder}; border-radius: 10px; padding: 14px 18px; background: ${isDone && ctx.includeCompletedStatus ? '#f8fafc' : '#ffffff'};">
            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;">
              <div style="display: flex; align-items: flex-start; gap: 12px;">
                ${ctx.includeCompletedStatus ? `
                  <span style="font-size: 18px; line-height: 1; margin-top: 1px;">
                    ${isDone ? '☑️' : '☐'}
                  </span>
                ` : ''}
                <div>
                  <div style="font-size: 11px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.04em;">
                    ${item.day || `Session ${idx + 1}`}
                  </div>
                  <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 3px; letter-spacing: -0.01em; ${isDone && ctx.includeCompletedStatus ? 'text-decoration: line-through; color: #64748b;' : ''}">
                    ${item.title}
                  </div>
                </div>
              </div>
              ${ctx.includeCompletedStatus && isDone ? `
                <span style="background-color: #dcfce7; color: #15803d; font-size: 10px; font-weight: 800; padding: 4px 10px; border-radius: 6px; white-space: nowrap;">
                  COMPLETED (+10 XP)
                </span>
              ` : ''}
            </div>

            ${item.description ? `
              <div style="font-size: 13px; color: #334155; line-height: 1.55; margin-top: 10px; padding-top: 10px; border-top: 1px dashed #e2e8f0;">
                ${formatTextContent(item.description)}
              </div>
            ` : ''}

            ${links.length > 0 ? `
              <div style="margin-top: 12px; padding-top: 10px; border-top: 1px solid #f1f5f9;">
                <div style="font-size: 10px; font-weight: 800; color: #4f46e5; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px;">Resources & Interactive Tools</div>
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                  ${links.map((link) => {
                    if (link.type === 'widget' && link.linkToBlockId) {
                      const targetBlock = ctx.allBlocks.find((b) => b.id === link.linkToBlockId);
                      const title = targetBlock?.title || link.title || 'Interactive Widget';
                      // Was a plain <span> with no href — see the matching
                      // fix in generateOneNoteExport.ts. A PDF viewer
                      // renders hyperlinks fine, so there's no reason this
                      // chip couldn't be clickable too.
                      return `<a href="${buildWidgetDeepLink(link.linkToBlockId)}" target="_blank" style="display: inline-flex; align-items: center; background-color: #e0e7ff; color: #3730a3; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; text-decoration: none;">${title}</a>`;
                    }
                    if (link.type === 'external' && link.externalUrl) {
                      const url = link.externalUrl.startsWith('http') ? link.externalUrl : `https://${link.externalUrl}`;
                      // getNormalizedLinks defaults a legacy external link's
                      // title to the raw URL itself when none was set, so
                      // `link.title || ...` alone never falls through to the
                      // shortener — link.title is always truthy, just equal
                      // to the very URL this was meant to shorten.
                      const hasRealTitle = link.title && link.title !== link.externalUrl && link.title !== url;
                      const label = hasRealTitle ? link.title : shortenUrlForDisplay(link.externalUrl);
                      return `<a href="${url}" target="_blank" style="display: inline-flex; align-items: center; background-color: #eff6ff; color: #2563eb; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; text-decoration: none;">Link: ${label}</a>`;
                    }
                    return `<span style="display: inline-flex; align-items: center; background-color: #f1f5f9; color: #334155; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">${link.title}</span>`;
                  }).join('')}
                </div>
              </div>
            ` : ''}
          </div>
          `;
        });
        html += `</div>`;
      }

      html += `</div>`;
    });

    html += `
      <div style="text-align: center; font-size: 11px; color: #94a3b8; margin-top: 28px; padding-top: 14px; border-top: 1px solid #e2e8f0;">
        Generated from Curriculum Planner • ${new Date().toLocaleDateString()}
      </div>
    </div>
    `;

    return html;
  }
