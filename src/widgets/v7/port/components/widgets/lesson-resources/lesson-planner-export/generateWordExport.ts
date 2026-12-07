import { LessonPlannerExportContext, parseMarkdownToHtml, truncateLinkLabel, getPhaseLinkHref, escapeHtml, splitPhaseLinksByTarget } from './lessonPlannerExportContext';
import { getPhaseLinks } from '../lesson-planner/lessonPlannerPhaseLinks';
import { LessonPlannerPhaseLink, CurriculumBlock } from '../../../../types';
import { parseThemeTag } from '../../../../utils/schoolThemeUtils';

// One bracketed-label fragment per link, each label/href resolved the same
// way as before — reused for all four cells a link can now land in
// (Phase & Timing for a general link, or whichever of Teacher/Student/CfU
// it's tagged with via appliesTo). Word's HTML importer turns a real
// <a href> into a genuine clickable hyperlink field in the .doc it
// produces — a plain "[Linked Widget: X]" bracketed label doesn't survive
// as anything but inert text once it's opened in Word.
function renderLinkFragments(links: LessonPlannerPhaseLink[], allBlocks: CurriculumBlock[]): string {
  const linkText = links.map((l) => {
    const href = getPhaseLinkHref(l);
    let label = '';
    if (l.type === 'widget' && l.linkToBlockId) {
      const linkedBlock = allBlocks.find((b) => b.id === l.linkToBlockId);
      label = `[Linked Widget: ${truncateLinkLabel(linkedBlock?.title || l.title || 'Widget')}]`;
    } else if (l.type === 'external' && l.externalUrl) {
      label = `[Resource: ${truncateLinkLabel(l.externalUrl)}]`;
    }
    const inner = href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="color: #3730a3; text-decoration: underline;">${label}</a>` : label;
    return `\n${inner}`;
  }).join('');
  return linkText ? `<br/><small style="color: #3730a3; font-weight: bold;">${linkText}</small>` : '';
}

/** Generates HTML document structured specifically for Word (.doc) export with narrow margins */
export function generateWordHtml(ctx: LessonPlannerExportContext): string {
  const {
    theme,
    block,
    data,
    includeSetup,
    includeIntent,
    includePhases,
    includeAdaptive,
    includeImpact,
    allBlocks,
    pageOrientation,
    studentFriendly,
  } = ctx;

  // Student-Friendly Version forces off the teacher-only sections and the
  // Teacher Activity column regardless of the individual toggles.
  const showAdaptive = includeAdaptive && !studentFriendly;
  const showImpact = includeImpact && !studentFriendly;

  const isLandscapeAll = pageOrientation === 'landscape-all';
  const isLandscapePhasesOnly = pageOrientation === 'landscape-phases';

  const sharedStyles = `
        body {
          font-family: ${theme.fontFamily};
          color: #0f172a;
          font-size: 11pt;
          line-height: 1.5;
        }
        h1 {
          font-size: 20pt;
          font-weight: bold;
          margin: 0 0 6pt 0;
          color: #0f172a;
        }
        h2 {
          font-size: 13pt;
          font-weight: bold;
          margin: 14pt 0 6pt 0;
          color: #1e293b;
          border-bottom: 1.5pt solid #cbd5e1;
          padding-bottom: 3pt;
        }
        table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
          margin-bottom: 12pt;
          page-break-inside: auto;
        }
        thead {
          display: table-header-group;
        }
        tr {
          page-break-inside: avoid;
        }
        th, td {
          border: 1pt solid ${theme.tableBorder};
          padding: 6pt 8pt;
          vertical-align: top;
          font-size: 10pt;
          word-wrap: break-word;
          overflow-wrap: break-word;
          page-break-inside: avoid;
        }
        th {
          background-color: ${theme.tableHeaderBg};
          color: ${theme.tableHeaderText};
          font-weight: bold;
          text-align: left;
        }
        .header-box {
          background-color: ${theme.tableHeaderBg};
          color: ${theme.headerText};
          padding: 12pt 16pt;
          margin-bottom: 14pt;
          border-radius: 4pt;
        }
        .card {
          background-color: #f8fafc;
          border: 1pt solid #cbd5e1;
          padding: 8pt 10pt;
          margin-bottom: 10pt;
          border-radius: 4pt;
          page-break-inside: avoid;
        }
        .label {
          font-size: 9pt;
          font-weight: bold;
          text-transform: uppercase;
          color: #475569;
          margin-bottom: 3pt;
        }
  `;

  // Word's HTML import only supports a page-orientation change by handing
  // each stretch of content its own named @page + div.SectionN pair,
  // separated by an explicit mso page-break marker — a plain CSS
  // page-break-before is ignored by Word's renderer here. Kept as a single
  // WordSection1 (today's original behaviour) whenever every page shares
  // one orientation; only split into three sections when the phases table
  // needs to be landscape while the rest of the document stays portrait.
  const pageRules = isLandscapePhasesOnly ? `
        @page Section1 {
          size: 210mm 297mm;
          margin: 12mm 12mm 12mm 12mm;
          mso-page-orientation: portrait;
          mso-header-margin: 35.4pt;
          mso-footer-margin: 35.4pt;
        }
        @page Section2 {
          size: 297mm 210mm;
          margin: 12mm 12mm 12mm 12mm;
          mso-page-orientation: landscape;
          mso-header-margin: 35.4pt;
          mso-footer-margin: 35.4pt;
        }
        @page Section3 {
          size: 210mm 297mm;
          margin: 12mm 12mm 12mm 12mm;
          mso-page-orientation: portrait;
          mso-header-margin: 35.4pt;
          mso-footer-margin: 35.4pt;
        }
        div.Section1 { page: Section1; }
        div.Section2 { page: Section2; }
        div.Section3 { page: Section3; }
  ` : `
        @page WordSection1 {
          size: ${isLandscapeAll ? '297mm 210mm' : '210mm 297mm'};
          margin: 12mm 12mm 12mm 12mm;
          mso-page-orientation: ${isLandscapeAll ? 'landscape' : 'portrait'};
          mso-header-margin: 35.4pt;
          mso-footer-margin: 35.4pt;
          mso-paper-source: 0;
        }
        div.WordSection1 {
          page: WordSection1;
        }
  `;

  const headerHtml = theme.hasHeaderBanner ? `
    <div class="header-box" style="background-color: ${theme.tableHeaderBg}; color: ${theme.headerText};">
      <div style="font-size: 9pt; text-transform: uppercase; letter-spacing: 1pt; color: ${theme.headerText}; opacity: 0.85; margin-bottom: 2pt;">Lesson Plan Document</div>
      <h1 style="color: ${theme.headerText}; font-size: 18pt; margin: 4pt 0;">${escapeHtml(block.title || 'Lesson Plan')}</h1>
      <div style="font-size: 10pt; color: ${theme.headerText}; opacity: 0.9;">${escapeHtml(data.subjectTopic || '')} ${data.yearGroupClass ? `&bull; ${escapeHtml(data.yearGroupClass)}` : ''}</div>
    </div>
  ` : `
    <div style="border-bottom: ${theme.headerBorder}; padding-bottom: 8pt; margin-bottom: 14pt;">
      <h1 style="color: ${theme.headerText}; font-size: 18pt; margin: 4pt 0;">${escapeHtml(block.title || 'Lesson Plan')}</h1>
      <div style="font-size: 11pt; color: #475569; font-weight: bold;">${escapeHtml(data.subjectTopic || '')} ${data.yearGroupClass ? `&bull; ${escapeHtml(data.yearGroupClass)}` : ''}</div>
    </div>
  `;

  const studentFriendlyBadgeHtml = studentFriendly ? `
    <div style="display: inline-block; background-color: #d1fae5; color: #065f46; padding: 3pt 8pt; border-radius: 3pt; font-size: 8.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; margin-bottom: 10pt;">Student-Friendly Version</div>
  ` : '';

  const setupIntentHtml = `
    ${includeSetup ? `
      <h2>1. Context & Setup</h2>
      <table>
        <tr>
          <td style="width: 50%; background-color: ${theme.cardBgContext}; border-color: ${theme.cardBorderContext};">
            <div class="label" style="color: ${theme.cardHeaderContext};">Subject & Class</div>
            <div><strong>Topic:</strong> ${data.subjectTopic || 'N/A'}</div>
            <div><strong>Class:</strong> ${data.yearGroupClass || 'N/A'}</div>
          </td>
          <td style="width: 50%; background-color: ${theme.cardBgContext}; border-color: ${theme.cardBorderContext};">
            <div class="label" style="color: ${theme.cardHeaderContext};">Key Vocabulary</div>
            <div>${parseMarkdownToHtml(data.keyVocabulary || 'N/A')}</div>
          </td>
        </tr>
      </table>

      <div class="card" style="background-color: ${theme.cardBgContext}; border-color: ${theme.cardBorderContext};">
        <div class="label" style="color: ${theme.cardHeaderContext};">Prior Knowledge Required</div>
        <div>${parseMarkdownToHtml(data.priorLearning || 'N/A')}</div>
      </div>
    ` : ''}

    ${includeIntent ? `
      <h2>2. Curriculum Intent & Objective</h2>
      <div class="card" style="background-color: ${theme.cardBgIntent}; border-color: ${theme.cardBorderIntent};">
        <div class="label" style="color: ${theme.cardHeaderIntent};">Learning Objective (LO)</div>
        <div style="font-size: 12pt; font-weight: bold;">${data.learningObjective || 'N/A'}</div>
      </div>

      <table>
        <tr>
          <td style="width: ${studentFriendly ? '100%' : '60%'}; background-color: ${theme.cardBgIntent}; border-color: ${theme.cardBorderIntent};">
            <div class="label" style="color: ${theme.cardHeaderIntent};">Success Criteria</div>
            <div>${parseMarkdownToHtml(data.successCriteria || 'N/A')}</div>
          </td>
          ${!studentFriendly ? `
          <td style="width: 40%; background-color: ${theme.cardBgIntent}; border-color: ${theme.cardBorderIntent};">
            <div class="label" style="color: ${theme.cardHeaderIntent};">End Goal Connections</div>
            <div>${parseMarkdownToHtml(data.endGoalConnections || 'N/A')}</div>
          </td>
          ` : ''}
        </tr>
      </table>

      ${!studentFriendly && data.themeTags && data.themeTags.length > 0 ? `
        <div style="margin-bottom: 10pt; margin-top: 6pt;">
          <table style="width: 100%; border-collapse: collapse; border: 1pt solid #fde047;">
            <thead>
              <tr style="background-color: #fef08a;">
                ${data.themeTags.map(t => {
                  const { point } = parseThemeTag(t);
                  return `<th style="padding: 4pt 6pt; font-size: 9.5pt; font-weight: bold; color: #713f12; text-align: left; border: 1pt solid #fde047;">${point}</th>`;
                }).join('')}
              </tr>
            </thead>
            <tbody>
              <tr style="background-color: #fefce8;">
                ${data.themeTags.map(t => {
                  const { point, rationale } = parseThemeTag(t);
                  const reason = rationale || data.themeTagNotes?.[point] || data.themeTagNotes?.[t] || 'Applied in lesson activities';
                  return `<td style="padding: 5pt 6pt; font-size: 9pt; color: #451a03; border: 1pt solid #fde047; vertical-align: top;">${reason}</td>`;
                }).join('')}
              </tr>
            </tbody>
          </table>
        </div>
      ` : ''}
    ` : ''}
  `;

  const phasesHtml = includePhases ? `
    <h2>3. Implementation & Lesson Delivery</h2>
    <table>
      <thead>
        <tr>
          <th style="width: ${studentFriendly ? '30%' : '16%'};">Phase & Timing</th>
          ${!studentFriendly ? '<th style="width: 28%;">Teacher Activity (Modeling)</th>' : ''}
          <th style="width: ${studentFriendly ? '70%' : '28%'};">Student Activity</th>
          ${!studentFriendly ? '<th style="width: 28%;">Checking for Understanding</th>' : ''}
        </tr>
      </thead>
      <tbody>
        ${(data.phases || []).map((p) => {
          const byTarget = splitPhaseLinksByTarget(getPhaseLinks(p));

          return `
            <tr>
              <td>
                <strong>${p.phaseName}</strong><br/>
                <span style="font-size: 9pt; font-weight: bold; color: #4338ca;">${p.timing}</span>
                ${p.phaseDescription ? `<br/><small style="color: #64748b;">${p.phaseDescription}</small>` : ''}
                ${renderLinkFragments(byTarget.general, allBlocks)}
              </td>
              ${!studentFriendly ? `<td>${parseMarkdownToHtml(p.teacherActivity || '-')}${renderLinkFragments(byTarget.teacherActivity, allBlocks)}</td>` : ''}
              <td>${parseMarkdownToHtml(p.studentActivity || '-')}${renderLinkFragments(byTarget.studentActivity, allBlocks)}</td>
              ${!studentFriendly ? `<td>${parseMarkdownToHtml(p.cfu || '-')}${renderLinkFragments(byTarget.cfu, allBlocks)}</td>` : ''}
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  ` : '';

  const adaptiveImpactHtml = `
    ${showAdaptive ? `
      <h2>4. Adaptive Teaching & Inclusivity</h2>
      <table>
        <tr>
          <td style="width: 50%; background-color: ${theme.cardBgAdaptive}; border-color: ${theme.cardBorderAdaptive};">
            <div class="label" style="color: ${theme.cardHeaderAdaptive};">SEND / Low Prior Attainers</div>
            <div>${parseMarkdownToHtml(data.sendLowPriorAttainers || 'N/A')}</div>
          </td>
          <td style="width: 50%; background-color: ${theme.cardBgAdaptive}; border-color: ${theme.cardBorderAdaptive};">
            <div class="label" style="color: ${theme.cardHeaderAdaptive};">High Prior Attainers</div>
            <div>${parseMarkdownToHtml(data.highPriorAttainers || 'N/A')}</div>
          </td>
        </tr>
      </table>

      <div class="card" style="background-color: ${theme.cardBgAdaptive}; border-color: ${theme.cardBorderAdaptive};">
        <div class="label" style="color: ${theme.cardHeaderAdaptive};">Common Misconceptions</div>
        <div>${parseMarkdownToHtml(data.commonMisconceptions || 'N/A')}</div>
      </div>
    ` : ''}

    ${showImpact ? `
      <h2>5. Impact & Reflection</h2>
      <table>
        <tr>
          <td style="width: 50%; background-color: ${theme.cardBgImpact}; border-color: ${theme.cardBorderImpact};">
            <div class="label" style="color: ${theme.cardHeaderImpact};">Formative Assessment Notes</div>
            <div>${parseMarkdownToHtml(data.formativeAssessmentNotes || 'N/A')}</div>
          </td>
          <td style="width: 50%; background-color: ${theme.cardBgImpact}; border-color: ${theme.cardBorderImpact};">
            <div class="label" style="color: ${theme.cardHeaderImpact};">Teacher Evaluation</div>
            <div>${parseMarkdownToHtml(data.teacherEvaluation || 'N/A')}</div>
          </td>
        </tr>
      </table>
    ` : ''}
  `;

  // The mso page-break-before marker Word actually respects when switching
  // @page sections mid-document (a plain CSS page-break-before is ignored
  // here) — one goes between every section pair below.
  const sectionBreak = (nextOrientation: 'portrait' | 'landscape') =>
    `<br clear="all" style="mso-special-character:line-break;page-break-before:always;mso-page-orientation:${nextOrientation};">`;

  const bodyHtml = isLandscapePhasesOnly
    ? `
      <div class="Section1">
        ${headerHtml}
        ${studentFriendlyBadgeHtml}
        ${setupIntentHtml}
      </div>
      ${includePhases ? `
        ${sectionBreak('landscape')}
        <div class="Section2">
          ${phasesHtml}
        </div>
      ` : ''}
      ${(includeAdaptive || includeImpact) ? `
        ${sectionBreak('portrait')}
        <div class="Section3">
          ${adaptiveImpactHtml}
        </div>
      ` : ''}
    `
    : `
      <div class="WordSection1">
        ${headerHtml}
        ${studentFriendlyBadgeHtml}
        ${setupIntentHtml}
        ${phasesHtml}
        ${adaptiveImpactHtml}
      </div>
    `;

  return `
    <!DOCTYPE html>
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <title>${block.title || 'Lesson Plan'}</title>
      <style>
${pageRules}
${sharedStyles}
      </style>
    </head>
    <body>
      ${bodyHtml}
    </body>
    </html>
  `;
}
