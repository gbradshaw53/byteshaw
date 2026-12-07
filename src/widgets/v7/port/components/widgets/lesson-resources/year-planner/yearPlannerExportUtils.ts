import { YearPlannerData, SectionConfig } from '../../../../types';
import { getWeekCommencingDate, getSchoolCalendarData } from './yearPlannerDateUtils';

// The Print/PDF and "Copy to OneNote" actions share the exact same
// generated HTML (see YearPlannerExportModal's handlePrint vs
// handleCopyToOneNote), whose font sizes are all small (7-11px) inline px
// values deliberately tuned so a whole term fits on one printed A4 page.
// That tuning doesn't apply once the same HTML is pasted into OneNote,
// which just renders it at normal screen DPI with no print-page scaling —
// the text reads as too small there even though it's correct for print.
// Rather than thread a "for OneNote" flag through every call site that
// sets an inline font-size (there are dozens, across four export layouts),
// this scales every inline "font-size: Npx" it finds by a fixed factor
// after the HTML is built, only for the OneNote copy path — PDF/print and
// Word exports are untouched.
export function scaleFontSizesForOneNote(html: string, factor = 1.3): string {
  // Strip any raw <img> tags (such as school logos) because OneNote ignores CSS
  // max-width/max-height and pastes images at full unconstrained pixel dimensions.
  const withoutImages = html.replace(/<img[^>]*>/gi, '');

  return withoutImages.replace(/font-size:\s*([\d.]+)px/g, (_match, size) => {
    const scaled = Math.round(parseFloat(size) * factor * 10) / 10;
    return `font-size: ${scaled}px`;
  });
}

export function getExportCssStyles(
  exportStyle: string,
  pageOrientation: 'landscape' | 'portrait',
  blockTitle: string,
  yearPlannerDescription: string,
  forWordDoc = false,
  schoolName?: string,
  schoolLogoUrl?: string,
  forOneNote = false
): string {
  const isLandscape = pageOrientation === 'landscape';

  const styleThemeMap: Record<string, { primary: string; bgHeader: string; border: string }> = {
    modern: { primary: '#1e3a8a', bgHeader: '#eff6ff', border: '#bfdbfe' },
    academic: { primary: '#0f172a', bgHeader: '#f8fafc', border: '#cbd5e1' },
    pastel: { primary: '#475569', bgHeader: '#fef3c7', border: '#fde68a' },
    emerald: { primary: '#047857', bgHeader: '#f0fdf4', border: '#a7f3d0' },
    violet: { primary: '#6d28d9', bgHeader: '#f5f3ff', border: '#ddd6fe' },
    ocean: { primary: '#0284c7', bgHeader: '#f0f9ff', border: '#bae6fd' },
    amber: { primary: '#b45309', bgHeader: '#fffbeb', border: '#fde68a' },
    mono: { primary: '#18181b', bgHeader: '#f4f4f5', border: '#71717a' }
  };

  const currentTheme = styleThemeMap[exportStyle] || styleThemeMap.modern;
  const primaryColor = currentTheme.primary;
  const bgHeader = currentTheme.bgHeader;
  const borderColor = currentTheme.border;

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${blockTitle || 'Academic Year Planner'}</title>
<style>
  @page {
    size: A4 ${pageOrientation};
    margin: 8mm;
  }
  @media print {
    body { margin: 0; padding: 0; background: #fff; }
    .page-break { page-break-after: always; }
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    color-adjust: exact;
  }
  html, body {
    max-width: 100%;
    overflow-x: hidden;
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #0f172a;
    line-height: 1.4;
    margin: 0;
    padding: ${forWordDoc ? '10px' : '15px'};
    background-color: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    color-adjust: exact;
  }
  .header-banner {
    border-bottom: 2.5px solid ${primaryColor};
    padding-bottom: 8px;
    margin-bottom: 14px;
  }
  h1 {
    color: ${primaryColor};
    font-size: ${isLandscape ? '18px' : '16px'};
    font-weight: 800;
    margin: 0 0 3px 0;
    letter-spacing: -0.3px;
  }
  .subtitle {
    font-size: 10.5px;
    color: #64748b;
    font-weight: 600;
  }
  .year-section {
    margin-bottom: 20px;
  }
  .year-title {
    font-size: 12px;
    color: ${primaryColor};
    font-weight: 800;
    background: ${bgHeader};
    padding: 5px 10px;
    border-radius: 6px;
    border: 1px solid ${borderColor};
    margin-bottom: 8px;
    display: inline-block;
  }
  .term-name {
    font-size: 12px;
    font-weight: 800;
    color: #1e293b;
    margin: 10px 0 6px;
    padding-bottom: 3px;
    border-bottom: 1.5px solid #e2e8f0;
  }

  /* Detailed Table */
  table.detailed-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 16px;
    font-size: 10px;
    border: 1px solid #cbd5e1;
    page-break-inside: auto;
  }
  table.detailed-table thead {
    display: table-header-group;
    page-break-inside: avoid;
    page-break-after: avoid;
  }
  table.detailed-table tr {
    page-break-inside: avoid;
  }
  table.detailed-table th {
    background-color: ${primaryColor};
    color: #ffffff;
    text-align: left;
    padding: 6px 10px;
    font-weight: 800;
    font-size: 10px;
    border: 1px solid #cbd5e1;
    page-break-inside: avoid;
  }
  table.detailed-table td {
    padding: 6px 10px;
    border: 1px solid #cbd5e1;
    vertical-align: top;
    page-break-inside: avoid;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
  table.detailed-table tr:nth-child(even) { background-color: #f8fafc; }

  /* Compact Table */
  table.compact-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 16px;
    font-size: 9.5px;
    border: 1px solid #cbd5e1;
    page-break-inside: auto;
  }
  table.compact-table thead {
    display: table-header-group;
    page-break-inside: avoid;
    page-break-after: avoid;
  }
  table.compact-table tr {
    page-break-inside: avoid;
  }
  table.compact-table th {
    background-color: ${primaryColor};
    color: #ffffff;
    text-align: left;
    padding: 5px 9px;
    font-weight: 800;
    font-size: 10px;
    border: 1px solid #cbd5e1;
    page-break-inside: avoid;
  }
  table.compact-table td {
    padding: 5px 9px;
    border: 1px solid #cbd5e1;
    vertical-align: top;
    page-break-inside: avoid;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
  table.compact-table tr:hover { background-color: #f8fafc; }

  /* Cards Grid Export Styling */
  .cards-grid {
    display: grid;
    grid-template-columns: repeat(${isLandscape ? '4' : '2'}, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 14px;
    width: 100%;
  }
  .card {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 8px 10px;
    page-break-inside: avoid;
    box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 800;
    font-size: 8.5px;
    color: #1e293b;
    border-bottom: 1px solid #f1f5f9;
    padding-bottom: 4px;
    margin-bottom: 4px;
  }
  .card-title {
    font-size: 9px;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.25;
    margin-bottom: 4px;
  }
  .card-body {
    font-size: 8px;
    color: #475569;
    line-height: 1.2;
    background: #f8fafc;
    padding: 3px 6px;
    border-radius: 5px;
    border: 1px solid #f1f5f9;
    margin-top: 3px;
  }
  .badge {
    display: inline-block;
    padding: 1.5px 5px;
    border-radius: 4px;
    font-size: 7.5px;
    font-weight: 800;
    background: #e0e7ff;
    color: #3730a3;
  }

  /* Poster — a whole-term timeline as one big colored strip, meant to be
     glanced at rather than read line by line, so text is comparatively
     huge here versus every other layout's dense small print. */
  .poster-term-label {
    font-size: 15px;
    font-weight: 900;
    color: #0f172a;
    margin: 18px 0 8px;
  }
  .poster-strip {
    display: flex;
    align-items: stretch;
    gap: 4px;
    width: 100%;
    min-height: 100px;
    margin-bottom: 8px;
    page-break-inside: avoid;
  }
  .poster-segment {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    border-radius: 12px;
    padding: 10px 8px;
    min-width: 0;
  }
  .poster-segment-title {
    font-size: 15px;
    font-weight: 900;
    line-height: 1.2;
    word-break: break-word;
  }
  .poster-segment-meta {
    font-size: 9.5px;
    font-weight: 700;
    opacity: 0.8;
    margin-top: 5px;
  }
  .poster-break {
    flex: 0 0 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    background: repeating-linear-gradient(45deg, #f1f5f9, #f1f5f9 4px, #e2e8f0 4px, #e2e8f0 8px);
    border: 1.5px dashed #94a3b8;
    border-radius: 8px;
    color: #475569;
    font-size: 6.5px;
    font-weight: 800;
    line-height: 1.1;
  }
  .poster-events-line {
    font-size: 10px;
    color: #334155;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 6px 10px;
    margin-bottom: 20px;
  }
</style>
</head>
<body>
<div class="header-banner" style="display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 2.5px solid ${primaryColor}; padding-bottom: 10px; margin-bottom: 16px;">
  <div>
    ${schoolName ? `<div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 2px;">${schoolName}</div>` : ''}
    <h1 style="color: ${primaryColor}; font-size: ${isLandscape ? '18px' : '16px'}; font-weight: 800; margin: 0 0 3px 0; letter-spacing: -0.3px;">
      ${blockTitle || 'Academic Year Curriculum Planner'}
    </h1>
    <div class="subtitle">${yearPlannerDescription || 'Week-by-week academic year curriculum schedule and topic allocations.'}</div>
  </div>
  ${(!forOneNote && schoolLogoUrl) ? `<img src="${schoolLogoUrl}" alt="${schoolName || 'School Logo'}" style="max-height: 52px; max-width: 140px; object-fit: contain;" />` : ''}
</div>
`;
}

export function getTopicExportStyle(
  topicName: string,
  yearPlannerData?: YearPlannerData,
  yearKey?: string
): {
  bgHex: string;
  textHex: string;
  borderHex: string;
  badgeHex: string;
} {
  if (!topicName) return { bgHex: '#f1f5f9', textHex: '#334155', borderHex: '#cbd5e1', badgeHex: '#e2e8f0' };

  let colorClass = '';
  const yearPlanners: Record<string, any> = yearPlannerData?.yearPlanners || {};

  // getTopicColorBadge (the on-screen source of truth, in YearPlannerView.tsx)
  // reads a topic's colour off yearPlanners[year].topics[].color, not off this
  // topicColors map — topicColors only gets written when a teacher explicitly
  // recolours a topic via the Topic Manager (handleUpdateTopicColor), while
  // topics still on their original/default colour never get an entry there.
  // Checking topicColors alone left every topic that was never re-coloured
  // falling through to the generic grey fallback in the export, even though
  // it displays in its proper colour on screen. Check topics[].color too, in
  // the same year-then-any-year order, so the export always matches the
  // screen regardless of which field actually holds the colour.
  const findTopicColor = (yg: any): string => {
    if (yg?.topicColors?.[topicName]) return yg.topicColors[topicName];
    const topicsList = Array.isArray(yg?.topics) ? yg.topics : [];
    const matched = topicsList.find((t: any) => (typeof t === 'string' ? t : t?.title) === topicName);
    return (matched && typeof matched === 'object' ? matched.color : '') || '';
  };

  if (yearKey && yearPlanners[yearKey]) {
    colorClass = findTopicColor(yearPlanners[yearKey]);
  }
  if (!colorClass) {
    for (const k of Object.keys(yearPlanners)) {
      colorClass = findTopicColor(yearPlanners[k]);
      if (colorClass) break;
    }
  }

  const cls = (colorClass || '').toLowerCase();

  if (cls.includes('emerald')) {
    return { bgHex: '#dcfce7', textHex: '#065f46', borderHex: '#86efac', badgeHex: '#a7f3d0' };
  }
  if (cls.includes('indigo')) {
    return { bgHex: '#e0e7ff', textHex: '#3730a3', borderHex: '#a5b4fc', badgeHex: '#c7d2fe' };
  }
  if (cls.includes('sky')) {
    return { bgHex: '#e0f2fe', textHex: '#075985', borderHex: '#7dd3fc', badgeHex: '#bae6fd' };
  }
  if (cls.includes('amber')) {
    return { bgHex: '#fef3c7', textHex: '#92400e', borderHex: '#fde68a', badgeHex: '#fef08a' };
  }
  if (cls.includes('rose')) {
    return { bgHex: '#ffe4e6', textHex: '#9f1239', borderHex: '#fecdd3', badgeHex: '#fecdd3' };
  }
  if (cls.includes('violet')) {
    return { bgHex: '#f3e8ff', textHex: '#5b21b6', borderHex: '#d8b4fe', badgeHex: '#e9d5ff' };
  }
  if (cls.includes('teal')) {
    return { bgHex: '#ccfbf1', textHex: '#115e59', borderHex: '#99f6e4', badgeHex: '#99f6e4' };
  }
  if (cls.includes('blue')) {
    return { bgHex: '#dbeafe', textHex: '#1e40af', borderHex: '#93c5fd', badgeHex: '#bfdbfe' };
  }

  return { bgHex: '#f1f5f9', textHex: '#334155', borderHex: '#cbd5e1', badgeHex: '#e2e8f0' };
}
