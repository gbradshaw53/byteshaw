/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExportContext, formatTextContent, shortenUrlForDisplay, solidColorFallback } from './weeklyPlannerExportContext';
import { getWeeklyPlannerWeekDate } from '../weekly-planner-parts/weeklyPlannerDateUtils';
import { buildWidgetDeepLink } from '../scheme-of-work/sowExportHelpers';

// Generate OneNote Table HTML. `rich=true` renders list bullets as a real
// <ul>/<li> with CSS indent instead of the default literal-non-breaking-
// space version — safe only where this HTML won't be pasted through
// OneNote's clipboard sanitizer (e.g. the Graph API "Push to OneNote"
// export, which creates the page directly). Leave it false for the
// clipboard "Copy for OneNote" export and the in-app preview, which both
// represent what a paste into OneNote will actually look like — see
// formatTextContent's doc comment in weeklyPlannerExportContext.ts.
  export function generateOneNoteHtml(ctx: ExportContext, rich = false): string {
    const totalItems = ctx.selectedWeeks.reduce((acc, w) => acc + w.items.length, 0);
    const completedCount = ctx.selectedWeeks.reduce((acc, w) => {
      return acc + w.items.filter((item) => ctx.completedPlannerItems.includes(item.id)).length;
    }, 0);
    const pct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    // max-width: 860px + centering makes sense for the clipboard "Copy for
    // OneNote" export — it's pasted into whatever page already exists, so
    // capping its own width stops it stretching edge-to-edge weirdly
    // there. The Graph "Push to OneNote" path (rich=true) creates a brand
    // new page that IS this content, where that same cap just left a
    // narrow column stranded on an otherwise much wider page. The actual
    // pixel width for that path now lives server-side instead
    // (oneNoteExportRoutes.ts wraps this whole HTML in a
    // data-absolute-enabled position:absolute div — OneNote otherwise
    // auto-sizes its own "flowed" outline container and ignores width set
    // in here entirely, confirmed live) — width: 100% here just fills
    // that wrapper rather than setting the real number itself.
    let html = `
    <div style="font-family: ${ctx.theme.fontFamily}; color: #1e293b; ${rich ? 'width: 100%;' : 'max-width: 860px; margin: 0 auto;'} line-height: 1.6; background: #ffffff; padding: 24px;">
    `;

    if (ctx.theme.hasHeaderBanner) {
      html += `
      <!-- Title Banner Block. bgcolor (an HTML attribute, not CSS) is a
      fallback for OneNote's paste sanitizer, which drops the style
      attribute's background entirely when it's a gradient rather than
      falling back to anything close — leaving a bare grey box behind
      once pasted. bgcolor can only ever be one flat color, so it uses
      solidColorFallback to pull one out of the gradient. -->
      <table width="100%" cellpadding="16" cellspacing="0" border="0" bgcolor="${solidColorFallback(ctx.theme.headerBg)}" style="background: ${ctx.theme.headerBg}; color: ${ctx.theme.headerText}; margin-bottom: 20px; border-radius: 8px;">
        <tr>
          <td bgcolor="${solidColorFallback(ctx.theme.headerBg)}">
            <h1 style="font-family: ${ctx.theme.fontFamily}; font-size: 20pt; font-weight: bold; color: ${ctx.theme.headerText}; margin: 0 0 6px 0; padding: 0;">${ctx.block.title || 'Weekly Curriculum Planner'}</h1>
            <div style="font-family: ${ctx.theme.fontFamily}; font-size: 10.5pt; color: ${ctx.theme.headerText}; opacity: 0.95;">
              <strong>Scope:</strong> ${ctx.scopeLabel} &nbsp;&nbsp;|&nbsp;&nbsp; 
              ${ctx.includeCompletedStatus ? `<strong>Progress:</strong> ${completedCount}/${totalItems} Completed (${pct}%)` : ''}
            </div>
          </td>
        </tr>
      </table>
      `;
    } else {
      html += `
      <!-- Clean Title Line (No Top Bar) -->
      <div style="margin-bottom: 20px; padding-bottom: 12px; border-bottom: ${ctx.theme.headerBorder};">
        <h1 style="font-family: ${ctx.theme.fontFamily}; font-size: 22pt; font-weight: bold; color: ${ctx.theme.titleColor}; margin: 0 0 6px 0; padding: 0;">${ctx.block.title || 'Weekly Curriculum Planner'}</h1>
        <div style="font-family: ${ctx.theme.fontFamily}; font-size: 10.5pt; color: ${ctx.theme.subtitleColor};">
          <strong>Scope:</strong> ${ctx.scopeLabel} &nbsp;&nbsp;|&nbsp;&nbsp; 
          ${ctx.includeCompletedStatus ? `<strong>Progress:</strong> ${completedCount}/${totalItems} Completed (${pct}%)` : ''}
        </div>
      </div>
      `;
    }

    ctx.selectedWeeks.forEach((week) => {
      const topicObj = ctx.useTopics && week.topicId ? ctx.topics.find((t) => t.id === week.topicId) : null;
      const termObj = ctx.useTerms && week.termId ? ctx.terms.find((t) => t.id === week.termId) : null;
      const weekDateStr = getWeeklyPlannerWeekDate(week, ctx.block.weeklyPlannerData?.weeks || ctx.selectedWeeks, ctx.terms);

      html += `
      <div style="margin-bottom: 32px;">
        <!-- Week Header -->
        <h2 style="font-family: ${ctx.theme.fontFamily}; font-size: 15pt; font-weight: bold; color: #0f172a; margin: 20px 0 4px 0; padding: 0 0 4px 0; border-bottom: 2px solid ${ctx.theme.tableBorder};">
          Week ${week.weekNumber}: ${week.title || 'Weekly Plan'}${weekDateStr ? ` <span style="font-size: 10.5pt; font-weight: normal; color: #64748b;">(w/c ${weekDateStr})</span>` : ''}
        </h2>
      `;

      if (termObj || topicObj) {
        html += `
        <div style="font-family: ${ctx.theme.fontFamily}; font-size: 10pt; color: #64748b; margin: 2px 0 12px 0;">
          ${termObj ? `<strong>Term:</strong> ${termObj.title}` : ''}
          ${termObj && topicObj ? ` &nbsp;•&nbsp; ` : ''}
          ${topicObj ? `<strong>Topic:</strong> ${topicObj.title}` : ''}
        </div>
        `;
      } else {
        html += `<div style="margin-bottom: 12px;"></div>`;
      }

      if (ctx.includeObjectives && week.objectives) {
        html += `
        <!-- Objectives Box -->
        <table width="100%" cellpadding="12" cellspacing="0" border="0" style="background-color: ${ctx.theme.objectivesBg}; border-left: 5px solid ${ctx.theme.objectivesBorder}; border-top: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; margin-bottom: 16px; border-radius: 4px;">
          <tr>
            <td>
              <div style="font-family: ${ctx.theme.fontFamily}; font-size: 10pt; font-weight: bold; color: ${ctx.theme.objectivesText}; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">Weekly Objectives & Learning Targets</div>
              <div style="font-family: ${ctx.theme.fontFamily}; font-size: 11pt; color: ${ctx.theme.objectivesText}; line-height: 1.5;">
                ${formatTextContent(week.objectives, rich)}
              </div>
            </td>
          </tr>
        </table>
        `;
      }

      if (!week.items || week.items.length === 0) {
        html += `
        <div style="font-family: ${ctx.theme.fontFamily}; padding: 18px; text-align: center; font-size: 11pt; color: #94a3b8; font-style: italic; border: 1px solid ${ctx.theme.tableBorder}; border-radius: 4px; background-color: #f8fafc;">
          No daily lesson sessions scheduled for this week.
        </div>
        `;
      } else {
        html += `
        <!-- Lessons Table -->
        <table width="100%" cellpadding="12" cellspacing="0" border="1" style="border-collapse: collapse; border: 1px solid ${ctx.theme.tableBorder}; font-family: ${ctx.theme.fontFamily}; margin-bottom: 16px;">
          <thead>
            <tr style="background-color: ${ctx.theme.tableHeaderBg};">
              ${ctx.includeCompletedStatus ? `<th width="50" align="center" style="padding: 10px; font-size: 10pt; font-weight: bold; color: ${ctx.theme.tableHeaderText}; text-transform: uppercase; border: 1px solid ${ctx.theme.tableBorder};">Done</th>` : ''}
              <th width="120" align="left" style="padding: 10px 14px; font-size: 10pt; font-weight: bold; color: ${ctx.theme.tableHeaderText}; text-transform: uppercase; border: 1px solid ${ctx.theme.tableBorder};">Session / Day</th>
              <th align="left" style="padding: 10px 14px; font-size: 10pt; font-weight: bold; color: ${ctx.theme.tableHeaderText}; text-transform: uppercase; border: 1px solid ${ctx.theme.tableBorder};">Lesson Activity & Details</th>
              ${ctx.includeLinks ? `<th width="220" align="left" style="padding: 10px 14px; font-size: 10pt; font-weight: bold; color: ${ctx.theme.tableHeaderText}; text-transform: uppercase; border: 1px solid ${ctx.theme.tableBorder};">Resources & Tools</th>` : ''}
            </tr>
          </thead>
          <tbody>
        `;

        week.items.forEach((item, idx) => {
          const isDone = ctx.completedPlannerItems.includes(item.id);
          const links = ctx.includeLinks ? ctx.getNormalizedLinks(item) : [];
          const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';

          html += `
            <tr style="background-color: ${isDone && ctx.includeCompletedStatus ? '#f8fafc' : rowBg};">
              ${ctx.includeCompletedStatus ? `
                <td align="center" valign="top" style="padding: 14px 10px; border: 1px solid ${ctx.theme.tableBorder}; font-size: 16pt; line-height: 1;">
                  ${isDone ? '☑️' : '☐'}
                </td>
              ` : ''}
              
              <td valign="top" style="padding: 14px; border: 1px solid ${ctx.theme.tableBorder}; font-weight: bold; color: #334155;">
                <div style="font-size: 10.5pt; font-weight: bold; color: #1e293b;">
                  ${item.day || `Session ${idx + 1}`}
                </div>
                ${ctx.includeCompletedStatus && isDone ? `
                  <div style="margin-top: 6px;">
                    <span style="font-size: 8.5pt; font-weight: bold; color: #15803d; background-color: #dcfce7; padding: 2px 6px; border-radius: 3px;">
                      COMPLETED
                    </span>
                  </div>
                ` : ''}
              </td>

              <td valign="top" style="padding: 14px 16px; border: 1px solid ${ctx.theme.tableBorder};">
                <div style="font-size: 11.5pt; font-weight: bold; color: #0f172a; margin-bottom: 6px; ${isDone && ctx.includeCompletedStatus ? 'text-decoration: line-through; color: #64748b;' : ''}">
                  ${item.title}
                </div>
                ${item.description ? `
                  <div style="font-size: 10.5pt; color: #475569; line-height: 1.5; margin-top: 8px;">
                    ${formatTextContent(item.description, rich)}
                  </div>
                ` : ''}
              </td>

              ${ctx.includeLinks ? `
                <td valign="top" style="padding: 14px; border: 1px solid ${ctx.theme.tableBorder};">
                  ${links.length > 0 ? `
                    <ul style="margin: 0; padding-left: 18px; font-size: 10pt; color: #2563eb; line-height: 1.5;">
                      ${links.map((link) => {
                        if (link.type === 'widget' && link.linkToBlockId) {
                          const targetBlock = ctx.allBlocks.find((b) => b.id === link.linkToBlockId);
                          const title = targetBlock?.title || link.title || 'Interactive Widget';
                          // Was plain text with no href at all — a widget
                          // link opened the target widget fine on-screen,
                          // but silently degraded to unclickable text the
                          // moment it left the app via any export. Same
                          // in-site deep link buildWidgetDeepLink already
                          // gives the on-screen "open in new window"
                          // buttons (see getPhaseLinkHref in
                          // lessonPlannerExportContext.ts for the same
                          // pattern already used by the Lesson Planner
                          // export).
                          return `<li style="margin-bottom: 4px;"><a href="${buildWidgetDeepLink(link.linkToBlockId)}" target="_blank" style="color: #4338ca; font-weight: 600; text-decoration: underline;">${title}</a></li>`;
                        }
                        if (link.type === 'external' && link.externalUrl) {
                          const url = link.externalUrl.startsWith('http') ? link.externalUrl : `https://${link.externalUrl}`;
                          // getNormalizedLinks defaults a legacy external
                          // link's title to the raw URL itself when none was
                          // set, so link.title is always truthy — check it
                          // isn't just the URL again before trusting it.
                          const hasRealTitle = link.title && link.title !== link.externalUrl && link.title !== url;
                          const label = hasRealTitle ? link.title : shortenUrlForDisplay(link.externalUrl);
                          return `<li style="margin-bottom: 4px;"><a href="${url}" target="_blank" style="color: #2563eb; font-weight: 600; text-decoration: underline;">${label}</a></li>`;
                        }
                        return `<li style="margin-bottom: 4px; color: #1e293b;">${link.title}</li>`;
                      }).join('')}
                    </ul>
                  ` : `<span style="font-size: 9.5pt; color: #94a3b8; font-style: italic;">None</span>`}
                </td>
              ` : ''}
            </tr>
          `;
        });

        html += `
          </tbody>
        </table>
        `;
      }

      html += `</div>`;
    });

    html += `
      <div style="font-family: ${ctx.theme.fontFamily}; text-align: center; font-size: 9pt; color: #94a3b8; margin-top: 28px; padding-top: 12px; border-top: 1px solid #e2e8f0;">
        Generated from Curriculum Planner • ${new Date().toLocaleDateString()}
      </div>
    </div>
    `;

    return html;
  }
