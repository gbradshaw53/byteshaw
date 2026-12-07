import React from 'react';
import { YearPlannerData, SectionConfig } from '../../../../types';
import { getTopicExportStyle } from './yearPlannerExportUtils';
import { getWeekCommencingDate, getHalfTermBreakInfo, formatBreakDateRange } from './yearPlannerDateUtils';
import { getEventsForWeek, getContinuousWeekNumber, getTermContinuousWeekRange } from './yearPlannerWeekEvents';
import { getWeekTopics } from './yearPlannerUtils';
// Objectives/Activities are free-text markdown (bold, bullets) exactly like
// a Scheme of Work lesson's own fields — this export used to insert them
// as raw text with no markdown parsing at all, so a teacher's **bold** or
// "* bullet" syntax showed up literally instead of rendering, in every
// layout (Detailed Table, Cards) that includes them.
import { parseMarkdownToHtml } from '../scheme-of-work/sowExportHelpers';

// The Matrix layout's week columns are only ~42-54px wide (there can be 12+
// of them across a term, all needing to fit on one printed page) — a full,
// unshortened event title (or several joined with ", ") wrapped onto 3-4+
// lines and inflated that row's height, which pushed the whole term's table
// past a single page. Two lines fits without growing the row further, so
// text is allowed to wrap onto two lines and only shortened beyond that —
// roughly double the one-line character budget. The full text is still in
// the "title" attribute for anyone viewing the raw HTML/OneNote copy, even
// though a printed PDF can't show a tooltip.
function truncateForMatrixCell(text: string, maxLen = 32): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

// getWeekCommencingDate returns e.g. "1 Sep 2026" — the full form other
// views (Cards, Matrix, the in-app Table view) show it in. The Detailed/
// Compact Table exports need it in the already-narrow "Wk #" column
// though, where the year is redundant (a single export only ever spans
// one academic year) and just forces the column wider — so this drops it
// for a "1 Sep"-style short form, here only.
function shortWeekDate(dStr: string): string {
  return dStr.replace(/\s+\d{4}$/, '');
}

interface YearPlannerExportPreviewProps {
  exportLayout: 'table' | 'small_table' | 'matrix' | 'cards' | 'poster';
  selectedYearKey: string;
  selectedTermScope: string;
  includeEvents: boolean;
  includeObjectives: boolean;
  includeActivities: boolean;
  includeAssessment: boolean;
  resolvedPlannerMap: Record<string, any>;
  yearPlannerData: YearPlannerData;
  sections?: SectionConfig[];
  /** Which date-type categories (half-term, holiday, inset, exam, exeat,
   * event, trip, or any custom ones a school added) to actually show when
   * includeEvents is on — lets a teacher print e.g. just exams without
   * INSET days/exeats cluttering the page. Undefined/omitted shows every
   * category, same as before this option existed. */
  allowedEventCategories?: Set<string>;
  /** Detailed/Compact Table only — starts each term after the first on a
   * fresh printed page instead of running straight on beneath the
   * previous term's table. */
  pageBreakAfterTerm?: boolean;
}

export function generateExportHtml({
  exportLayout,
  selectedYearKey,
  selectedTermScope,
  includeEvents,
  includeObjectives,
  includeActivities,
  includeAssessment,
  resolvedPlannerMap,
  yearPlannerData,
  sections,
  allowedEventCategories,
  pageBreakAfterTerm,
}: YearPlannerExportPreviewProps): string {
  const targetYearKeys = selectedYearKey === 'all' ? Object.keys(resolvedPlannerMap) : [selectedYearKey];

  let html = '';

  targetYearKeys.forEach((yKey, yKeyIdx) => {
    const yData = resolvedPlannerMap[yKey];
    if (!yData) return;

    const exportYgLabel = yData.yearTitle || yData.shortName || yKey;

    html += `<div class="year-section">
<div class="year-title">${yData.yearTitle || yKey}</div>`;

    const termsToInclude = (yData.terms || []).filter((t: any) => {
      if (selectedTermScope === 'all') return true;
      return t.id.includes(selectedTermScope) || t.name.toLowerCase().includes(selectedTermScope);
    });

    termsToInclude.forEach((term: any, termIdx: number) => {
      const weeks = term.weeks || [];
      const termRange = getTermContinuousWeekRange(yData.terms || [], termIdx);

      // Shared half-term break position/dates for every export layout below
      const htInfo = getHalfTermBreakInfo(term.id, yearPlannerData, sections);
      const halfTermIndex = htInfo ? htInfo.diffWeeks - 1 : 4;
      const halfTermBannerHtml = `<div style="display: flex; align-items: center; justify-content: center; gap: 6px; padding: 6px 12px; margin: 4px 0; border-radius: 8px; background: #f0f9ff; border: 1.5px dashed #7dd3fc; font-size: 10px; font-weight: 800; color: #0c4a6e; letter-spacing: 0.05em; text-transform: uppercase;">HALF-TERM BREAK${htInfo ? `: ${formatBreakDateRange(htInfo.startDate, htInfo.endDate)}` : ''}</div>`;

      // Groups by PRIMARY topic
      const topicSections: { topic: string; topicsLabel: string; weeks: { week: any; wIdx: number }[] }[] = [];
      weeks.forEach((w: any, wIdx: number) => {
        const weekTopics = getWeekTopics(w).length > 0 ? getWeekTopics(w) : ['Core Topic'];
        if (wIdx === 0 || weeks[wIdx - 1].topic !== w.topic) {
          topicSections.push({ topic: w.topic || 'Core Topic', topicsLabel: weekTopics.join(' + '), weeks: [{ week: w, wIdx }] });
        } else {
          const section = topicSections[topicSections.length - 1];
          section.weeks.push({ week: w, wIdx });
          const existing = new Set(section.topicsLabel.split(' + '));
          weekTopics.forEach(t => existing.add(t));
          section.topicsLabel = Array.from(existing).join(' + ');
        }
      });

      if (exportLayout === 'table') {
        const colSpanCount = 2 + (includeEvents ? 1 : 0) + (includeObjectives ? 1 : 0) + (includeActivities ? 1 : 0) + (includeAssessment ? 1 : 0);
        html += `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: separate; border-spacing: 0; margin-top: 20px; margin-bottom: 10px; border-radius: 8px; overflow: hidden;">
  <tr>
    <td style="background-color: #0b192c; color: #ffffff; padding: 12px 18px; border-radius: 8px; font-size: 13.5px; font-weight: 800; letter-spacing: 0.02em;">
      🗓️ &nbsp; ${term.name} ${termRange.label ? `(${termRange.label})` : ''}
    </td>
  </tr>
</table>`;
        if (topicSections.length === 0) {
          html += `<div style="text-align: center; color: #94a3b8; padding: 12px; font-style: italic;">No weeks scheduled.</div>`;
        } else {
          html += `<table class="detailed-table" cellpadding="0" cellspacing="0" style="margin-bottom: 14px; border: 1.5px solid #cbd5e1; border-collapse: separate; border-spacing: 0; border-radius: 8px; overflow: hidden; width: 100%;">
<thead>
  <tr style="background-color: #1e40af; color: #ffffff; font-weight: bold; font-size: 10.5px;">
    <th style="width: 75px; padding: 9px 12px; text-align: left; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #3b82f6;">Wk #</th>
    <th style="width: 180px; padding: 9px 12px; text-align: left; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #3b82f6;">Lesson(s) / Main Focus</th>
    ${includeObjectives ? '<th style="padding: 9px 12px; text-align: left; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #3b82f6;">Learning Objectives</th>' : ''}
    ${includeActivities ? '<th style="padding: 9px 12px; text-align: left; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #3b82f6;">Suggested Activities</th>' : ''}
    ${includeAssessment ? `<th style="width: 120px; padding: 9px 12px; text-align: left; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1;${includeEvents ? ' border-right: 1px solid #3b82f6;' : ''}">Assessment</th>` : ''}
    ${includeEvents ? '<th style="width: 140px; padding: 9px 12px; text-align: left; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1;">Key Events & Holidays</th>' : ''}
  </tr>
</thead>
<tbody>`;

          topicSections.forEach((section) => {
            const ts = getTopicExportStyle(section.topic, yearPlannerData, yKey);
            html += `<tr style="background-color: ${ts.bgHex}; color: ${ts.textHex}; font-weight: 800;">
  <td colSpan="${colSpanCount}" style="padding: 9px 14px; font-size: 11.5px; font-weight: 800; border-bottom: 1.5px solid ${ts.borderHex}; background-color: ${ts.bgHex}; color: ${ts.textHex};">
    📁 &nbsp; ${section.topicsLabel} &nbsp;<span style="font-size: 9.5px; font-weight: 600; opacity: 0.85;">(${section.weeks.length} ${section.weeks.length === 1 ? 'week' : 'weeks'})</span>
  </td>
</tr>`;

            section.weeks.forEach(({ week: w, wIdx }) => {
              const dStr = getWeekCommencingDate(term.id, wIdx, yearPlannerData, sections);
              const evtInfo = getEventsForWeek(term.id, wIdx, dStr, yearPlannerData, sections, allowedEventCategories, exportYgLabel);
              const globalWkNo = getContinuousWeekNumber(yData.terms || [], termIdx, wIdx);
              const rowBg = wIdx % 2 === 0 ? '#ffffff' : '#f8fafc';

              html += `<tr style="background-color: ${rowBg}; border-bottom: 1px solid #e2e8f0;">
  <td style="padding: 8px 12px; vertical-align: top; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #f1f5f9; background-color: ${rowBg};">
    <div style="font-weight: 800; font-size: 11px; color: #0f172a; text-decoration: underline;">Week ${globalWkNo}</div>
    <div style="font-size: 9px; font-weight: 600; color: #64748b; margin-top: 2px; white-space: nowrap;">w/c ${shortWeekDate(dStr)}</div>
  </td>
  <td style="padding: 8px 12px; vertical-align: top; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #f1f5f9; background-color: ${rowBg};">
    <div style="font-size: 11.5px; font-weight: bold; color: #1e293b;">${w.title}</div>
  </td>
  ${includeObjectives ? `<td style="padding: 8px 12px; vertical-align: top; font-size: 10.5px; color: #334155; line-height: 1.4; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #f1f5f9; background-color: ${rowBg};">${w.objectives ? parseMarkdownToHtml(w.objectives) : '-'}</td>` : ''}
  ${includeActivities ? `<td style="padding: 8px 12px; vertical-align: top; font-size: 10.5px; color: #334155; line-height: 1.4; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #f1f5f9; background-color: ${rowBg};">${w.activities ? parseMarkdownToHtml(w.activities) : '-'}</td>` : ''}
  ${includeAssessment ? `<td style="padding: 8px 12px; vertical-align: top; border-bottom: 1px solid #e2e8f0; background-color: ${rowBg};${includeEvents ? ' border-right: 1px solid #f1f5f9;' : ''}">${w.assessment ? `<span class="badge" style="font-size: 9.5px; font-weight: 800; padding: 3px 8px; border-radius: 5px; background-color: #e0e7ff; color: #3730a3; border: 1px solid #c7d2fe; display: inline-block;">${w.assessment}</span>` : ''}</td>` : ''}
  ${includeEvents ? `<td style="padding: 8px 12px; vertical-align: top; border-bottom: 1px solid #e2e8f0; background-color: ${rowBg};">${evtInfo.eventTitles.map(t => `<div style="font-size: 9.5px; font-weight: 700; padding: 3px 7px; border-radius: 5px; background-color: ${evtInfo.badgeBg}; color: ${evtInfo.badgeText}; border: 1px solid ${evtInfo.badgeBorder}; margin-bottom: 3px; line-height: 1.25;">${t}</div>`).join('') || '<span style="color:#94a3b8; font-size:9px;">-</span>'}</td>` : ''}
</tr>`;
              if (wIdx === halfTermIndex && weeks.length > 5) {
                html += `<tr style="background-color: #e0f2fe;">
  <td colSpan="${colSpanCount}" align="center" style="background-color: #e0f2fe; text-align: center; padding: 10px 16px; border-top: 2px dashed #0284c7; border-bottom: 2px dashed #0284c7; font-weight: 900; font-size: 11.5px; color: #0369a1; letter-spacing: 0.08em; text-transform: uppercase;">
    🏖️ &nbsp; HALF-TERM BREAK${htInfo ? `: ${formatBreakDateRange(htInfo.startDate, htInfo.endDate)}` : ''}
  </td>
</tr>`;
              }
            });
          });
          html += `</tbody></table>
<p style="margin: 0 0 24px 0; font-size: 18px; line-height: 18px; height: 18px;">&nbsp;</p>`;
        }
        if (pageBreakAfterTerm && termIdx < termsToInclude.length - 1) {
          html += `<div class="page-break"></div>`;
        }
      } else if (exportLayout === 'small_table') {
        const colSpanCount = 2 + (includeEvents ? 1 : 0) + (includeAssessment ? 1 : 0);
        html += `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: separate; border-spacing: 0; margin-top: 20px; margin-bottom: 10px; border-radius: 8px; overflow: hidden;">
  <tr>
    <td style="background-color: #0b192c; color: #ffffff; padding: 12px 18px; border-radius: 8px; font-size: 13.5px; font-weight: 800; letter-spacing: 0.02em;">
      🗓️ &nbsp; ${term.name} ${termRange.label ? `(${termRange.label})` : ''}
    </td>
  </tr>
</table>`;
        if (topicSections.length === 0) {
          html += `<div style="text-align: center; color: #94a3b8; padding: 12px; font-style: italic;">No weeks scheduled.</div>`;
        } else {
          html += `<table class="compact-table" cellpadding="0" cellspacing="0" style="margin-bottom: 14px; border: 1.5px solid #cbd5e1; border-collapse: separate; border-spacing: 0; border-radius: 8px; overflow: hidden; width: 100%;">
<thead>
  <tr style="background-color: var(--th-bg, #1e40af); color: #ffffff;">
    <th style="width: 70px; padding: 9px 12px; font-size: 10.5px; text-align: left; font-weight: bold; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #3b82f6;">Wk #</th>
    <th style="padding: 9px 12px; font-size: 10.5px; text-align: left; font-weight: bold; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #3b82f6;">Lesson Title &amp; Objectives</th>
    ${includeAssessment ? `<th style="width: 125px; padding: 9px 12px; font-size: 10.5px; text-align: left; font-weight: bold; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1;${includeEvents ? ' border-right: 1px solid #3b82f6;' : ''}">Assessment</th>` : ''}
    ${includeEvents ? '<th style="width: 150px; padding: 9px 12px; font-size: 10.5px; text-align: left; font-weight: bold; background-color: #1e40af; color: #ffffff; border-bottom: 1px solid #cbd5e1;">Events / Holidays</th>' : ''}
  </tr>
</thead>
<tbody>`;

          topicSections.forEach((section) => {
            const ts = getTopicExportStyle(section.topic, yearPlannerData, yKey);
            html += `<tr style="background-color: ${ts.bgHex}; color: ${ts.textHex}; font-weight: 800;">
  <td colSpan="${colSpanCount}" style="padding: 9px 14px; font-size: 11.5px; font-weight: 800; border-bottom: 1.5px solid ${ts.borderHex}; background-color: ${ts.bgHex}; color: ${ts.textHex};">
    📁 &nbsp; ${section.topicsLabel} &nbsp;<span style="font-size: 9.5px; font-weight: 600; opacity: 0.85;">(${section.weeks.length} ${section.weeks.length === 1 ? 'week' : 'weeks'})</span>
  </td>
</tr>`;

            section.weeks.forEach(({ week: w, wIdx }) => {
              const dStr = getWeekCommencingDate(term.id, wIdx, yearPlannerData, sections);
              const evtInfo = getEventsForWeek(term.id, wIdx, dStr, yearPlannerData, sections, allowedEventCategories, exportYgLabel);
              const globalWkNo = getContinuousWeekNumber(yData.terms || [], termIdx, wIdx);
              const rowBg = wIdx % 2 === 0 ? '#ffffff' : '#f8fafc';

              html += `<tr style="background-color: ${rowBg}; border-bottom: 1px solid #e2e8f0;">
  <td style="padding: 8px 12px; vertical-align: top; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #f1f5f9; background-color: ${rowBg};">
    <div style="font-weight: 800; font-size: 11px; color: #0f172a; text-decoration: underline;">Wk ${globalWkNo}</div>
    <div style="font-size: 9px; font-weight: 600; color: #64748b; margin-top: 2px; white-space: nowrap;">w/c ${shortWeekDate(dStr)}</div>
  </td>
  <td style="padding: 8px 12px; vertical-align: top; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #f1f5f9; background-color: ${rowBg};">
    <div style="font-weight: bold; font-size: 11.5px; color: #0f172a;">${w.title}</div>
    ${includeObjectives && w.objectives ? `<div style="font-size: 10px; color: #475569; margin-top: 3px; line-height: 1.4;">${parseMarkdownToHtml(w.objectives)}</div>` : ''}
  </td>
  ${includeAssessment ? `<td style="padding: 8px 12px; vertical-align: top; border-bottom: 1px solid #e2e8f0; background-color: ${rowBg};${includeEvents ? ' border-right: 1px solid #f1f5f9;' : ''}">${w.assessment ? `<span class="badge" style="font-size: 9.5px; font-weight: 800; padding: 3px 8px; border-radius: 5px; background-color: #dbeafe; color: #1e40af; border: 1px solid #bfdbfe; display: inline-block;">${w.assessment}</span>` : ''}</td>` : ''}
  ${includeEvents ? `<td style="padding: 8px 12px; vertical-align: top; border-bottom: 1px solid #e2e8f0; background-color: ${rowBg};">${evtInfo.eventTitles.map(t => `<span style="font-size: 9.5px; font-weight: 700; padding: 3px 7px; border-radius: 5px; background-color: ${evtInfo.badgeBg}; color: ${evtInfo.badgeText}; border: 1px solid ${evtInfo.badgeBorder}; display: inline-block; margin-bottom: 3px; line-height: 1.25;">${t}</span>`).join(' ') || '<span style="color:#94a3b8; font-size:9px;">-</span>'}</td>` : ''}
</tr>`;
              if (wIdx === halfTermIndex && weeks.length > 5) {
                html += `<tr style="background-color: #e0f2fe;">
  <td colSpan="${colSpanCount}" align="center" style="background-color: #e0f2fe; text-align: center; padding: 10px 16px; border-top: 2px dashed #0284c7; border-bottom: 2px dashed #0284c7; font-weight: 900; font-size: 11.5px; color: #0369a1; letter-spacing: 0.08em; text-transform: uppercase;">
    🏖️ &nbsp; HALF-TERM BREAK${htInfo ? `: ${formatBreakDateRange(htInfo.startDate, htInfo.endDate)}` : ''}
  </td>
</tr>`;
              }
            });
          });
          html += `</tbody></table>
<p style="margin: 0 0 24px 0; font-size: 18px; line-height: 18px; height: 18px;">&nbsp;</p>`;
        }
        if (pageBreakAfterTerm && termIdx < termsToInclude.length - 1) {
          html += `<div class="page-break"></div>`;
        }
      } else if (exportLayout === 'matrix') {
        html += `<div class="term-name" style="font-weight: 800; font-size: 12px; margin-top: 16px; margin-bottom: 6px; color: #0f172a;">🗓️ ${term.name} ${termRange.label ? `(${termRange.label})` : ''}</div>
<p style="margin: 0 0 6px 0; font-size: 6px; line-height: 6px; height: 6px;">&nbsp;</p>`;
        if (weeks.length === 0) {
          html += `<div style="color: #94a3b8; font-size: 10px; padding: 10px;">No weeks scheduled.</div>`;
        } else {
          const spans: { topic: string; topicsLabel: string; count: number; startIndex: number }[] = [];
          weeks.forEach((w: any, idx: number) => {
            const weekTopics = getWeekTopics(w).length > 0 ? getWeekTopics(w) : ['Core Topic'];
            if (idx === 0 || weeks[idx - 1].topic !== w.topic) {
              spans.push({ topic: w.topic || 'Core Topic', topicsLabel: weekTopics.join(' + '), count: 1, startIndex: idx });
            } else {
              const span = spans[spans.length - 1];
              span.count++;
              const existing = new Set(span.topicsLabel.split(' + '));
              weekTopics.forEach(t => existing.add(t));
              span.topicsLabel = Array.from(existing).join(' + ');
            }
          });

          const halfTermHeaderBg = '#e0f2fe';
          const halfTermHeaderText = '#0c4a6e';
          const breakCellBg = '#f0f9ff';
          const breakCellText = '#075985';

          html += `<table class="matrix-spreadsheet" cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 8px; font-family: Arial, sans-serif; border: 1.5px solid #cbd5e1;">
<thead>
  <tr style="background-color: #305496; color: #ffffff; font-weight: bold; text-align: center;">
    <th style="border: 1px solid #cbd5e1; padding: 4px 6px; width: 75px; text-align: left; background-color: #305496; color: #ffffff; font-size: 8px;">Week / Date</th>
    ${weeks.map((_w: any, wIdx: number) => {
      const isHalfTermSplit = wIdx === halfTermIndex && weeks.length > 5;
      const globalWkNo = getContinuousWeekNumber(yData.terms || [], termIdx, wIdx);
      const dStr = getWeekCommencingDate(term.id, wIdx, yearPlannerData, sections);
      return `<th style="border: 1px solid #cbd5e1; padding: 4px; font-size: 8.5px; background-color: #305496; color: #ffffff;">${globalWkNo}<br/><span style="font-weight: normal; font-size: 6.5px; color: #dbeafe;">${dStr}</span></th>${
        isHalfTermSplit ? `<th style="border: 1px solid #cbd5e1; padding: 4px 2px; font-size: 8px; background-color: ${halfTermHeaderBg}; color: ${halfTermHeaderText}; width: 42px;">Half Term${htInfo ? `<br/>${formatBreakDateRange(htInfo.startDate, htInfo.endDate)}` : ''}</th>` : ''
      }`;
    }).join('')}
  </tr>
  <tr style="text-align: center;">
    <th style="border: 1px solid #cbd5e1; padding: 4px 6px; text-align: left; background-color: #047857; color: #ffffff; font-size: 8px;">Topic Unit</th>
    ${spans.map((s: any) => {
      const ts = getTopicExportStyle(s.topic, yearPlannerData, yKey);
      const containsHalfTerm = s.startIndex <= halfTermIndex && (s.startIndex + s.count) > halfTermIndex && weeks.length > 5;

      if (!containsHalfTerm) {
        return `<td colSpan="${s.count}" style="border: 1px solid #cbd5e1; padding: 4px; font-weight: 800; background-color: ${ts.bgHex}; color: ${ts.textHex}; font-size: 8.5px; border-bottom: 2px solid ${ts.borderHex};">${s.topicsLabel}</td>`;
      }

      const leftCount = halfTermIndex + 1 - s.startIndex;
      const rightCount = s.count - leftCount;
      return `${leftCount > 0 ? `<td colSpan="${leftCount}" style="border: 1px solid #cbd5e1; padding: 4px; font-weight: 800; background-color: ${ts.bgHex}; color: ${ts.textHex}; font-size: 8.5px; border-bottom: 2px solid ${ts.borderHex};">${s.topicsLabel}</td>` : ''}
<td style="border: 1px solid #cbd5e1; padding: 4px 2px; font-size: 8px; font-weight: bold; background-color: ${breakCellBg}; color: ${breakCellText}; width: 42px;">Break</td>
${rightCount > 0 ? `<td colSpan="${rightCount}" style="border: 1px solid #cbd5e1; padding: 4px; font-weight: 800; background-color: ${ts.bgHex}; color: ${ts.textHex}; font-size: 8.5px; border-bottom: 2px solid ${ts.borderHex};">${s.topicsLabel}</td>` : ''}`;
    }).join('')}
  </tr>
  ${includeEvents ? `
  <tr style="text-align: center; background-color: #f8fafc;">
    <th style="border: 1px solid #cbd5e1; padding: 4px 6px; text-align: left; font-size: 8px; color: #334155; font-weight: bold;">Holidays & Events</th>
    ${weeks.map((_w: any, wIdx: number) => {
      const dStr = getWeekCommencingDate(term.id, wIdx, yearPlannerData, sections);
      const evtInfo = getEventsForWeek(term.id, wIdx, dStr, yearPlannerData, sections, allowedEventCategories, exportYgLabel);
      const isHalfTermSplit = wIdx === halfTermIndex && weeks.length > 5;

      const fullEventText = evtInfo.eventTitles.join(', ');
      const eventTd = evtInfo.eventTitles.length > 0
        ? `<td title="${fullEventText.replace(/"/g, '&quot;')}" style="border: 1px solid #cbd5e1; padding: 3px 2px; font-size: 7px; font-weight: 800; background-color: ${evtInfo.badgeBg}; color: ${evtInfo.badgeText}; border-left: 2px solid ${evtInfo.badgeBorder}; max-width: 60px; word-break: break-word; line-height: 1.2;">${truncateForMatrixCell(fullEventText)}</td>`
        : `<td style="border: 1px solid #cbd5e1; padding: 3px 2px; font-size: 7px; color: #94a3b8;">-</td>`;

      return eventTd + (isHalfTermSplit ? `<td style="border: 1px solid #cbd5e1; padding: 3px 2px; font-size: 7.5px; background-color: ${breakCellBg}; color: ${breakCellText};">Break</td>` : '');
    }).join('')}
  </tr>
  ` : ''}
</thead>
<tbody>
  <tr style="text-align: center;">
    <td style="border: 1px solid #cbd5e1; padding: 4px 6px; text-align: left; font-weight: bold; background-color: #f1f5f9; font-size: 8px; color: #334155;">Lesson(s) / Main Focus</td>
    ${weeks.map((w: any, wIdx: number) => {
      const cleanTitle = (w.title || '').replace(/^Week \d+:\s*/, '');
      const isHalfTermSplit = wIdx === halfTermIndex && weeks.length > 5;

      return `<td style="border: 1px solid #cbd5e1; padding: 4px 3px; vertical-align: top; font-size: 7.5px; line-height: 1.15; background-color: #ffffff; color: #0f172a;">
        <div style="font-weight: 700;">${cleanTitle}</div>
        ${includeAssessment && w.assessment ? `<div style="font-size: 6.5px; font-weight: 800; color: #92400e; background: #fef3c7; border: 1px solid #fde68a; border-radius: 3px; margin-top: 2px; padding: 1px;">${w.assessment}</div>` : ''}
      </td>${
        isHalfTermSplit ? `<td style="border: 1px solid #cbd5e1; padding: 4px 2px; vertical-align: middle; font-size: 7.5px; background-color: ${breakCellBg}; color: ${breakCellText};">Break</td>` : ''
      }`;
    }).join('')}
  </tr>
</tbody>
</table>
<p style="margin: 0 0 16px 0; font-size: 14px; line-height: 14px; height: 14px;">&nbsp;</p>`;
        }
      } else if (exportLayout === 'cards') {
        html += `<div class="term-name" style="font-weight: 800; font-size: 12px; margin-top: 16px; margin-bottom: 6px; color: #0f172a;">🗓️ ${term.name} ${termRange.label ? `(${termRange.label})` : ''}</div>
<p style="margin: 0 0 6px 0; font-size: 6px; line-height: 6px; height: 6px;">&nbsp;</p>`;
        if (topicSections.length === 0) {
          html += `<div style="color: #94a3b8; font-size: 10px; padding: 10px;">No weeks scheduled.</div>`;
        } else {
          topicSections.forEach((section) => {
            const ts = getTopicExportStyle(section.topic, yearPlannerData, yKey);
            html += `<div style="background: ${ts.bgHex}; color: ${ts.textHex}; border: 1px solid ${ts.borderHex}; padding: 4px 8px; border-radius: 5px; font-weight: 800; font-size: 9px; margin: 8px 0 6px;">
TOPIC UNIT: ${section.topicsLabel} (${section.weeks.length} ${section.weeks.length === 1 ? 'week' : 'weeks'})
</div>
<div class="cards-grid">`;
            section.weeks.forEach(({ week: w, wIdx }) => {
              const dStr = getWeekCommencingDate(term.id, wIdx, yearPlannerData, sections);
              const evtInfo = getEventsForWeek(term.id, wIdx, dStr, yearPlannerData, sections, allowedEventCategories, exportYgLabel);
              const globalWkNo = getContinuousWeekNumber(yData.terms || [], termIdx, wIdx);

              html += `<div class="card">
<div class="card-header">
  <span style="font-weight: 800; font-size: 8.5px; color: #1e293b;">Week ${globalWkNo}</span>
  <span style="font-size: 7.5px; font-weight: 800; padding: 1px 5px; border-radius: 4px; background: ${ts.bgHex}; color: ${ts.textHex}; border: 1px solid ${ts.borderHex};">${section.topicsLabel}</span>
</div>
<div class="card-title">${(w.title || '').replace(/^Week \d+:\s*/, '')}</div>
${includeEvents && evtInfo.eventTitles.length > 0 ? `<div style="font-size: 7.5px; font-weight: 800; color: ${evtInfo.badgeText}; background: ${evtInfo.badgeBg}; padding: 2px 5px; border-radius: 4px; border: 1px solid ${evtInfo.badgeBorder}; margin-bottom: 4px;">${evtInfo.eventTitles.join(', ')}</div>` : ''}
${includeObjectives && w.objectives ? `<div class="card-body">${parseMarkdownToHtml(w.objectives)}</div>` : ''}
${includeActivities && w.activities ? `<div class="card-body">${parseMarkdownToHtml(w.activities)}</div>` : ''}
${includeAssessment && w.assessment ? `<div style="font-size: 7.5px; font-weight: 800; color: #92400e; background: #fef3c7; border: 1px solid #fde68a; padding: 2px 5px; border-radius: 4px; margin-top: 4px;">${w.assessment}</div>` : ''}
</div>`;
              if (wIdx === halfTermIndex && weeks.length > 5) {
                html += `<div style="grid-column: 1 / -1;">${halfTermBannerHtml}</div>`;
              }
            });
            html += `</div>
<p style="margin: 0 0 16px 0; font-size: 14px; line-height: 14px; height: 14px;">&nbsp;</p>`;
          });
        }
      } else if (exportLayout === 'poster') {
        // A single, wall-poster-style glance at the whole term: one big
        // colored block per topic, sized proportionally to how many weeks
        // it runs for (a Gantt-style timeline bar) — deliberately dropping
        // week-by-week detail (objectives/activities aren't shown at all
        // here, unlike every other layout) since a poster meant to be read
        // from across a room has no room for it. Reuses the exact same
        // span-building (grouping consecutive same-topic weeks, splitting
        // a span around the half-term break) as the Matrix layout above.
        html += `<div class="poster-term-label">🗓️ ${term.name} ${termRange.label ? `(${termRange.label})` : ''}</div>`;
        if (weeks.length === 0) {
          html += `<div style="color: #94a3b8; font-size: 11px; padding: 10px;">No weeks scheduled.</div>`;
        } else {
          const spans: { topic: string; topicsLabel: string; count: number; startIndex: number }[] = [];
          weeks.forEach((w: any, idx: number) => {
            const weekTopics = getWeekTopics(w).length > 0 ? getWeekTopics(w) : ['Core Topic'];
            if (idx === 0 || weeks[idx - 1].topic !== w.topic) {
              spans.push({ topic: w.topic || 'Core Topic', topicsLabel: weekTopics.join(' + '), count: 1, startIndex: idx });
            } else {
              const span = spans[spans.length - 1];
              span.count++;
              const existing = new Set(span.topicsLabel.split(' + '));
              weekTopics.forEach(t => existing.add(t));
              span.topicsLabel = Array.from(existing).join(' + ');
            }
          });

          const posterSegment = (topicsLabel: string, count: number, hasAssessment: boolean) => {
            const ts = getTopicExportStyle(topicsLabel, yearPlannerData, yKey);
            return `<div class="poster-segment" style="flex: ${count} 1 0; background: ${ts.bgHex}; color: ${ts.textHex}; border: 2px solid ${ts.borderHex};">
  <div class="poster-segment-title">${topicsLabel}</div>
  <div class="poster-segment-meta">${count} ${count === 1 ? 'week' : 'weeks'}${includeAssessment && hasAssessment ? ' &bull; 🏆 Assessment' : ''}</div>
</div>`;
          };
          const posterBreak = `<div class="poster-break">HALF<br/>TERM</div>`;

          html += `<div class="poster-strip">`;
          spans.forEach((s) => {
            const spanWeeks = weeks.slice(s.startIndex, s.startIndex + s.count);
            const hasAssessment = spanWeeks.some((w: any) => !!w.assessment);
            const containsHalfTerm = s.startIndex <= halfTermIndex && (s.startIndex + s.count) > halfTermIndex && weeks.length > 5;

            if (!containsHalfTerm) {
              html += posterSegment(s.topicsLabel, s.count, hasAssessment);
            } else {
              const leftCount = halfTermIndex + 1 - s.startIndex;
              const rightCount = s.count - leftCount;
              if (leftCount > 0) html += posterSegment(s.topicsLabel, leftCount, hasAssessment);
              html += posterBreak;
              if (rightCount > 0) html += posterSegment(s.topicsLabel, rightCount, hasAssessment);
            }
          });
          html += `</div>`;

          if (includeEvents) {
            const termEventTitles = new Set<string>();
            weeks.forEach((_w: any, wIdx: number) => {
              const dStr = getWeekCommencingDate(term.id, wIdx, yearPlannerData, sections);
              getEventsForWeek(term.id, wIdx, dStr, yearPlannerData, sections, allowedEventCategories, exportYgLabel).eventTitles.forEach(t => termEventTitles.add(t));
            });
            if (termEventTitles.size > 0) {
              html += `<div class="poster-events-line">📌 <strong>Key dates:</strong> ${Array.from(termEventTitles).join(' &nbsp;•&nbsp; ')}</div>`;
            }
          }
        }
        if (pageBreakAfterTerm && termIdx < termsToInclude.length - 1) {
          html += `<div class="page-break"></div>`;
        }
      }
    });

    html += `</div>
<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 16px; height: 16px;">&nbsp;</p>`;

    // Each year group starts on its own fresh page when exporting "All
    // Available Years" together — otherwise one year's tail end and the
    // next year's header ran together on the same physical page, with
    // nothing visually separating two entirely different cohorts' plans.
    // Only applies with more than one year in scope; a single selected
    // year has nothing to break away from.
    if (targetYearKeys.length > 1 && yKeyIdx < targetYearKeys.length - 1) {
      html += `<div class="page-break"></div>`;
    }
  });

  return html;
}
