/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExportContext, formatTextContent, shortenUrlForDisplay } from './weeklyPlannerExportContext';
import { getWeeklyPlannerWeekDate } from '../weekly-planner-parts/weeklyPlannerDateUtils';
import { buildWidgetDeepLink } from '../scheme-of-work/sowExportHelpers';

// Generate Microsoft Word (.doc) HTML string with MSO namespaces
  export function generateWordHtml(ctx: ExportContext): string {
    const totalItems = ctx.selectedWeeks.reduce((acc, w) => acc + w.items.length, 0);
    const completedCount = ctx.selectedWeeks.reduce((acc, w) => {
      return acc + w.items.filter((item) => ctx.completedPlannerItems.includes(item.id)).length;
    }, 0);
    const pct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    let bodyHtml = `<div class="WordSection1">`;

    if (ctx.theme.hasHeaderBanner) {
      bodyHtml += `
      <!-- Word Document Header Banner -->
      <table width="100%" cellpadding="14" cellspacing="0" border="0" bgcolor="${ctx.theme.titleColor}" style="background: ${ctx.theme.headerBg}; background-color: ${ctx.theme.titleColor}; color: ${ctx.theme.headerText}; margin-bottom: 20px; border-radius: 6px; width: 100%;">
        <tr>
          <td bgcolor="${ctx.theme.titleColor}" style="background: ${ctx.theme.headerBg}; background-color: ${ctx.theme.titleColor}; padding: 16px 20px;">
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
      bodyHtml += `
      <!-- Clean Title Line (No Top Bar) -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px; width: 100%;">
        <tr>
          <td style="border-bottom: ${ctx.theme.headerBorder}; padding-bottom: 12px;">
            <h1 style="font-family: ${ctx.theme.fontFamily}; font-size: 20pt; font-weight: bold; color: ${ctx.theme.titleColor}; margin: 0 0 6px 0; padding: 0;">${ctx.block.title || 'Weekly Curriculum Planner'}</h1>
            <div style="font-family: ${ctx.theme.fontFamily}; font-size: 10.5pt; color: ${ctx.theme.subtitleColor};">
              <strong>Scope:</strong> ${ctx.scopeLabel} &nbsp;&nbsp;|&nbsp;&nbsp; 
              ${ctx.includeCompletedStatus ? `<strong>Progress:</strong> ${completedCount}/${totalItems} Completed (${pct}%)` : ''}
            </div>
          </td>
        </tr>
      </table>
      `;
    }

    ctx.selectedWeeks.forEach((week) => {
      const topicObj = ctx.useTopics && week.topicId ? ctx.topics.find((t) => t.id === week.topicId) : null;
      const termObj = ctx.useTerms && week.termId ? ctx.terms.find((t) => t.id === week.termId) : null;
      const weekDateStr = getWeeklyPlannerWeekDate(week, ctx.block.weeklyPlannerData?.weeks || ctx.selectedWeeks, ctx.terms);

      bodyHtml += `
      <div style="margin-bottom: 24px;">
        <h2 style="font-family: ${ctx.theme.fontFamily}; font-size: 14pt; font-weight: bold; color: ${ctx.theme.titleColor}; margin: 16px 0 4px 0; border-bottom: 2px solid ${ctx.theme.tableBorder}; padding-bottom: 4px;">
          Week ${week.weekNumber}: ${week.title || 'Weekly Plan'}${weekDateStr ? ` <span style="font-size: 10.5pt; font-weight: normal; color: ${ctx.theme.subtitleColor};">(w/c ${weekDateStr})</span>` : ''}
        </h2>
      `;

      if (termObj || topicObj) {
        bodyHtml += `
        <div style="font-family: ${ctx.theme.fontFamily}; font-size: 10pt; color: ${ctx.theme.subtitleColor}; margin: 2px 0 10px 0;">
          ${termObj ? `<strong>Term:</strong> ${termObj.title}` : ''}
          ${termObj && topicObj ? ` &nbsp;•&nbsp; ` : ''}
          ${topicObj ? `<strong>Topic:</strong> ${topicObj.title}` : ''}
        </div>
        `;
      }

      if (ctx.includeObjectives && week.objectives) {
        bodyHtml += `
        <table width="100%" cellpadding="10" cellspacing="0" border="0" bgcolor="${ctx.theme.objectivesBg}" style="background-color: ${ctx.theme.objectivesBg}; border-left: 5px solid ${ctx.theme.objectivesBorder}; border-top: 1px solid ${ctx.theme.tableBorder}; border-right: 1px solid ${ctx.theme.tableBorder}; border-bottom: 1px solid ${ctx.theme.tableBorder}; margin-bottom: 16px; width: 100%;">
          <tr>
            <td bgcolor="${ctx.theme.objectivesBg}" style="background-color: ${ctx.theme.objectivesBg}; padding: 10px 14px;">
              <div style="font-family: ${ctx.theme.fontFamily}; font-size: 9.5pt; font-weight: bold; color: ${ctx.theme.objectivesText}; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">Weekly Objectives & Learning Targets</div>
              <div style="font-family: ${ctx.theme.fontFamily}; font-size: 10.5pt; color: ${ctx.theme.objectivesText}; line-height: 1.5;">
                ${formatTextContent(week.objectives)}
              </div>
            </td>
          </tr>
        </table>
        `;
      }

      if (!week.items || week.items.length === 0) {
        bodyHtml += `
        <p style="font-family: ${ctx.theme.fontFamily}; font-size: 10pt; color: #94a3b8; font-style: italic; padding: 12px; border: 1px solid ${ctx.theme.tableBorder}; background-color: #f8fafc;">No daily sessions scheduled for this week.</p>
        `;
      } else {
        bodyHtml += `
        <table width="100%" cellpadding="10" cellspacing="0" border="1" style="border-collapse: collapse; border: 1px solid ${ctx.theme.tableBorder}; font-family: ${ctx.theme.fontFamily}; margin-bottom: 20px; width: 100%;">
          <thead>
            <tr bgcolor="${ctx.theme.tableHeaderBg}" style="background-color: ${ctx.theme.tableHeaderBg};">
              ${ctx.includeCompletedStatus ? `<th width="45" align="center" bgcolor="${ctx.theme.tableHeaderBg}" style="background-color: ${ctx.theme.tableHeaderBg}; font-size: 9.5pt; font-weight: bold; color: ${ctx.theme.tableHeaderText}; border: 1px solid ${ctx.theme.tableBorder}; padding: 10px 6px; text-transform: uppercase; text-align: center;">Done</th>` : ''}
              <th width="120" align="left" bgcolor="${ctx.theme.tableHeaderBg}" style="background-color: ${ctx.theme.tableHeaderBg}; font-size: 9.5pt; font-weight: bold; color: ${ctx.theme.tableHeaderText}; border: 1px solid ${ctx.theme.tableBorder}; padding: 10px 12px; text-transform: uppercase; text-align: left;">Session / Day</th>
              <th align="left" bgcolor="${ctx.theme.tableHeaderBg}" style="background-color: ${ctx.theme.tableHeaderBg}; font-size: 9.5pt; font-weight: bold; color: ${ctx.theme.tableHeaderText}; border: 1px solid ${ctx.theme.tableBorder}; padding: 10px 12px; text-transform: uppercase; text-align: left;">Lesson Activity & Details</th>
              ${ctx.includeLinks ? `<th width="200" align="left" bgcolor="${ctx.theme.tableHeaderBg}" style="background-color: ${ctx.theme.tableHeaderBg}; font-size: 9.5pt; font-weight: bold; color: ${ctx.theme.tableHeaderText}; border: 1px solid ${ctx.theme.tableBorder}; padding: 10px 12px; text-transform: uppercase; text-align: left;">Resources & Tools</th>` : ''}
            </tr>
          </thead>
          <tbody>
        `;

        week.items.forEach((item, idx) => {
          const isDone = ctx.completedPlannerItems.includes(item.id);
          const links = ctx.includeLinks ? ctx.getNormalizedLinks(item) : [];
          const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
          const bg = isDone && ctx.includeCompletedStatus ? '#f8fafc' : rowBg;

          bodyHtml += `
            <tr bgcolor="${bg}" style="background-color: ${bg};">
              ${ctx.includeCompletedStatus ? `
                <td align="center" valign="top" bgcolor="${bg}" style="background-color: ${bg}; border: 1px solid ${ctx.theme.tableBorder}; font-size: 14pt; padding: 10px 6px; text-align: center;">
                  ${isDone ? '☑️' : '☐'}
                </td>
              ` : ''}
              
              <td valign="top" bgcolor="${bg}" style="background-color: ${bg}; border: 1px solid ${ctx.theme.tableBorder}; font-weight: bold; font-size: 10pt; color: #1e293b; padding: 10px 12px;">
                ${item.day || `Session ${idx + 1}`}
                ${ctx.includeCompletedStatus && isDone ? `<br/><span style="font-size: 8pt; color: #15803d; background-color: #dcfce7; padding: 2px 5px; border-radius: 3px; font-weight: bold; display: inline-block; margin-top: 4px;">COMPLETED</span>` : ''}
              </td>

              <td valign="top" bgcolor="${bg}" style="background-color: ${bg}; border: 1px solid ${ctx.theme.tableBorder}; padding: 10px 14px;">
                <div style="font-size: 11pt; font-weight: bold; color: #0f172a; margin-bottom: 4px; ${isDone && ctx.includeCompletedStatus ? 'text-decoration: line-through; color: #64748b;' : ''}">
                  ${item.title}
                </div>
                ${item.description ? `
                  <div style="font-size: 10pt; color: #475569; line-height: 1.4; margin-top: 6px;">
                    ${formatTextContent(item.description)}
                  </div>
                ` : ''}
              </td>

              ${ctx.includeLinks ? `
                <td valign="top" bgcolor="${bg}" style="background-color: ${bg}; border: 1px solid ${ctx.theme.tableBorder}; padding: 10px 12px;">
                  ${links.length > 0 ? `
                    <ul style="margin: 0; padding-left: 16px; font-size: 9.5pt; color: #2563eb; line-height: 1.4;">
                      ${links.map((link) => {
                        if (link.type === 'widget' && link.linkToBlockId) {
                          const targetBlock = ctx.allBlocks.find((b) => b.id === link.linkToBlockId);
                          const title = targetBlock?.title || link.title || 'Interactive Widget';
                          // Was plain text with no href — see the matching
                          // fix in generateOneNoteExport.ts.
                          return `<li style="margin-bottom: 3px;"><a href="${buildWidgetDeepLink(link.linkToBlockId)}" style="color: #3730a3; text-decoration: underline;">${title}</a></li>`;
                        }
                        if (link.type === 'external' && link.externalUrl) {
                          const url = link.externalUrl.startsWith('http') ? link.externalUrl : `https://${link.externalUrl}`;
                          // getNormalizedLinks defaults a legacy external
                          // link's title to the raw URL itself when none was
                          // set, so link.title is always truthy — check it
                          // isn't just the URL again before trusting it.
                          const hasRealTitle = link.title && link.title !== link.externalUrl && link.title !== url;
                          const label = hasRealTitle ? link.title : shortenUrlForDisplay(link.externalUrl);
                          return `<li style="margin-bottom: 3px;"><a href="${url}">${label}</a></li>`;
                        }
                        return `<li style="margin-bottom: 3px; color: #1e293b;">${link.title}</li>`;
                      }).join('')}
                    </ul>
                  ` : `<span style="font-size: 9pt; color: #94a3b8; font-style: italic;">None</span>`}
                </td>
              ` : ''}
            </tr>
          `;
        });

        bodyHtml += `
          </tbody>
        </table>
        `;
      }

      bodyHtml += `</div>`;
    });

    bodyHtml += `
      <div style="font-family: ${ctx.theme.fontFamily}; text-align: center; font-size: 9pt; color: #94a3b8; margin-top: 24px; border-top: 1px solid #cbd5e1; padding-top: 8px;">
        Generated from Curriculum Planner • ${new Date().toLocaleDateString()}
      </div>
    </div>
    `;

    return `
      <html xmlns:o='urn:schemas-microsoft-microsoft-com:office:office'
            xmlns:w='urn:schemas-microsoft-microsoft-com:office:word'
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${ctx.block.title || 'Curriculum Planner'}</title>
        <!--[if gte mso 9]>
        <xml>
        <w:WordDocument>
        <w:View>Print</w:View>
        <w:Zoom>100</w:Zoom>
        <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          @page WordSection1 {
            size: 8.5in 11.0in;
            margin: 0.4in 0.5in 0.4in 0.5in;
            mso-header-margin: 0.25in;
            mso-footer-margin: 0.25in;
            mso-paper-source: 0;
          }
          div.WordSection1 {
            page: WordSection1;
            font-family: ${ctx.theme.fontFamily};
            margin: 0;
            padding: 0;
          }
          table { border-collapse: collapse; width: 100%; }
          td, th { vertical-align: top; }
        </style>
      </head>
      <body>
        ${bodyHtml}
      </body>
      </html>
    `;
  }
