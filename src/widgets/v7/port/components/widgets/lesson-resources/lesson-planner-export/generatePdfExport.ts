import { LessonPlannerExportContext, parseMarkdownToHtml, truncateLinkLabel, getPhaseLinkHref, escapeHtml, splitPhaseLinksByTarget } from './lessonPlannerExportContext';
import { LessonPlannerPhaseLink, CurriculumBlock } from '../../../../types';
import { getPhaseLinks } from '../lesson-planner/lessonPlannerPhaseLinks';
import { parseThemeTag } from '../../../../utils/schoolThemeUtils';

// One `🔗 label` fragment per link, each label/href resolved the same way
// as before — reused for all four cells a link can now land in (Phase &
// Timing for a general link, or whichever of Teacher/Student/CfU it's
// tagged with via appliesTo), not just the Phase & Timing column.
function renderLinkFragments(links: LessonPlannerPhaseLink[], allBlocks: CurriculumBlock[]): string {
  return links.map((l) => {
    const href = getPhaseLinkHref(l);
    let label = '';
    if (l.type === 'widget' && l.linkToBlockId) {
      const linkedBlock = allBlocks.find((b) => b.id === l.linkToBlockId);
      label = `Widget: ${truncateLinkLabel(linkedBlock?.title || l.title || 'Widget')}`;
    } else if (l.type === 'external' && l.externalUrl) {
      label = `Resource: ${truncateLinkLabel(l.externalUrl)}`;
    }
    if (!label) return '';
    // A real <a href> here (not just text) is what keeps the link
    // clickable once this HTML becomes a printed PDF — browsers carry
    // hyperlinks through window.print()'s PDF output, a plain-text label
    // wouldn't.
    const inner = href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="color: #3730a3; text-decoration: underline;">${label}</a>` : label;
    return `<br/><small style="color: #3730a3; font-weight: bold;">🔗 ${inner}</small>`;
  }).join('');
}

/** Generates print and PDF ready HTML layout */
export function generatePDFHtml(ctx: LessonPlannerExportContext, autoPrint: boolean = false): string {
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
  // Teacher Activity column regardless of the individual toggles — see
  // the `studentFriendly` doc comment on LessonPlannerExportContext.
  const showAdaptive = includeAdaptive && !studentFriendly;
  const showImpact = includeImpact && !studentFriendly;

  const isLandscapeAll = pageOrientation === 'landscape-all';
  const isLandscapePhasesOnly = pageOrientation === 'landscape-phases';

  // Only the Phases page needs to rotate: give it its own named @page (CSS
  // Paged Media) so it prints landscape while Setup/Intent before it and
  // Adaptive/Impact after it stay on the default portrait page. Whichever
  // of Adaptive/Impact renders first after the phases table carries the
  // "return to portrait" class + a forced page break — the other reuses
  // the default page uninterrupted.
  const needsReturnToPortrait = includePhases && isLandscapePhasesOnly && (showAdaptive || showImpact);
  const adaptiveReturnsToPortrait = needsReturnToPortrait && showAdaptive;
  const impactReturnsToPortrait = needsReturnToPortrait && !showAdaptive && showImpact;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${escapeHtml(data.subjectTopic || block.title || 'Lesson Plan')}</title>
        <style>
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            box-sizing: border-box;
          }
          @page {
            size: A4 ${isLandscapeAll ? 'landscape' : 'portrait'};
            margin: 10mm 12mm 12mm 12mm;
          }
          ${isLandscapePhasesOnly ? `
          @page landscape-page {
            size: A4 landscape;
            margin: 10mm 12mm 12mm 12mm;
          }
          .landscape-page-section {
            page: landscape-page;
            break-before: page;
            page-break-before: always;
            max-width: 1050px;
            margin: 0 auto;
          }
          .portrait-page-section {
            page: portrait;
            break-before: page;
            page-break-before: always;
          }
          ` : ''}
          html, body {
            margin: 0;
            padding: 0;
            background: #ffffff;
          }
          body {
            font-family: ${theme.fontFamily};
            line-height: 1.5;
            color: #0f172a;
            padding: 0;
            margin: 0 auto;
            max-width: ${isLandscapeAll ? '1150px' : '880px'};
            background: #ffffff;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          h1 {
            font-size: 16px;
            margin: 0 0 4px 0;
            font-weight: 800;
            page-break-after: avoid;
            break-after: avoid;
          }
          h2 {
            color: #1e293b;
            margin-top: 18px;
            margin-bottom: 8px;
            font-size: 13px;
            font-weight: bold;
            border-bottom: 1.5px solid #cbd5e1;
            padding-bottom: 4px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            page-break-after: avoid;
            break-after: avoid;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .grid {
            display: flex;
            gap: 12px;
            margin-bottom: 12px;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .col {
            flex: 1;
            min-width: 0;
          }
          .card {
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 10px 12px;
            margin-bottom: 10px;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .label {
            font-weight: bold;
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #475569;
            margin-bottom: 4px;
            display: block;
          }
          .header-banner {
            background: ${theme.headerBg} !important;
            background-color: ${theme.tableHeaderBg} !important;
            color: ${theme.headerText} !important;
            padding: 16px 20px;
            border-radius: 8px;
            margin-bottom: 16px;
            page-break-inside: avoid;
            break-inside: avoid;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .header-banner h1 {
            color: ${theme.headerText} !important;
            font-size: 16px !important;
            margin: 0 0 4px 0 !important;
            font-weight: 800 !important;
          }
          .header-banner div, .header-banner span {
            color: ${theme.headerText} !important;
          }
          table {
            width: 100%;
            table-layout: fixed;
            border-collapse: collapse;
            margin-top: 8px;
            margin-bottom: 16px;
            font-size: 11px;
            border: 1px solid ${theme.tableBorder};
            page-break-inside: auto;
            break-inside: auto;
          }
          thead {
            display: table-header-group;
            page-break-inside: avoid;
            break-inside: avoid;
            page-break-after: avoid;
            break-after: avoid;
          }
          tbody {
            page-break-inside: auto;
            break-inside: auto;
          }
          tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          th, td {
            border: 1px solid ${theme.tableBorder};
            padding: 8px 10px;
            text-align: left;
            vertical-align: top;
            word-wrap: break-word;
            overflow-wrap: break-word;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          th {
            background: ${theme.tableHeaderBg} !important;
            background-color: ${theme.tableHeaderBg} !important;
            color: ${theme.tableHeaderText} !important;
            font-size: 11px;
            font-weight: bold;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .badge {
            display: inline-block;
            background: #e0e7ff !important;
            color: #3730a3 !important;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: bold;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .phases-table-container {
            page-break-inside: auto;
            break-inside: auto;
          }
          @media print {
            body { padding: 0; margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        ${theme.hasHeaderBanner ? `
          <div class="header-banner" style="background: ${theme.headerBg}; background-color: ${theme.tableHeaderBg}; color: ${theme.headerText};">
            <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.85; margin-bottom: 2px; color: ${theme.headerText};">Lesson Plan Document</div>
            <h1 style="color: ${theme.headerText} !important; font-size: 16px; font-weight: 800; margin: 0 0 4px 0;">${escapeHtml(block.title || 'Lesson Plan')}</h1>
            <div style="font-size: 12px; font-weight: 600; opacity: 0.9; color: ${theme.headerText};">${escapeHtml(data.subjectTopic || '')} ${data.yearGroupClass ? `&bull; ${escapeHtml(data.yearGroupClass)}` : ''}</div>
          </div>
        ` : `
          <div style="border-bottom: ${theme.headerBorder}; padding-bottom: 8px; margin-bottom: 16px;">
            <h1 style="color: ${theme.headerText}; font-size: 16px; font-weight: 800; margin: 0 0 4px 0;">${escapeHtml(block.title || 'Lesson Plan')}</h1>
            <div style="font-size: 12px; font-weight: bold; color: #475569;">${escapeHtml(data.subjectTopic || '')} ${data.yearGroupClass ? `&bull; ${escapeHtml(data.yearGroupClass)}` : ''}</div>
          </div>
        `}

        ${studentFriendly ? `
          <div style="display: inline-block; background: #d1fae5 !important; color: #065f46 !important; padding: 3px 10px; border-radius: 4px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 14px; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;">Student-Friendly Version</div>
        ` : ''}

        ${includeSetup ? `
          <h2>1. Context & Setup</h2>
          <div class="grid">
            <div class="col card" style="background-color: ${theme.cardBgContext}; border-color: ${theme.cardBorderContext};">
              <span class="label" style="color: ${theme.cardHeaderContext};">Subject & Class Context</span>
              <div><strong>Topic:</strong> ${escapeHtml(data.subjectTopic || 'N/A')}</div>
              <div><strong>Class:</strong> ${escapeHtml(data.yearGroupClass || 'N/A')}</div>
            </div>
            <div class="col card" style="background-color: ${theme.cardBgContext}; border-color: ${theme.cardBorderContext};">
              <span class="label" style="color: ${theme.cardHeaderContext};">Key Vocabulary</span>
              <div>${parseMarkdownToHtml(data.keyVocabulary || 'N/A')}</div>
            </div>
          </div>
          <div class="card" style="background-color: ${theme.cardBgContext}; border-color: ${theme.cardBorderContext};">
            <span class="label" style="color: ${theme.cardHeaderContext};">Prior Knowledge Required</span>
            <div>${parseMarkdownToHtml(data.priorLearning || 'N/A')}</div>
          </div>
        ` : ''}

        ${includeIntent ? `
          <h2>2. Curriculum Intent & Learning Objective</h2>
          <div class="card" style="background-color: ${theme.cardBgIntent}; border-color: ${theme.cardBorderIntent};">
            <span class="label" style="color: ${theme.cardHeaderIntent};">Learning Objective (LO)</span>
            <div style="font-weight: bold; font-size: 14px; color: #0f172a;">${escapeHtml(data.learningObjective || 'N/A')}</div>
          </div>
          <div class="grid">
            <div class="col card" style="background-color: ${theme.cardBgIntent}; border-color: ${theme.cardBorderIntent}; flex: 1.5;">
              <span class="label" style="color: ${theme.cardHeaderIntent};">Success Criteria</span>
              <div>${parseMarkdownToHtml(data.successCriteria || 'N/A')}</div>
            </div>
            ${!studentFriendly ? `
            <div class="col card" style="background-color: ${theme.cardBgIntent}; border-color: ${theme.cardBorderIntent}; flex: 1;">
              <span class="label" style="color: ${theme.cardHeaderIntent};">End Goal Connections</span>
              <div>${parseMarkdownToHtml(data.endGoalConnections || 'N/A')}</div>
            </div>
            ` : ''}
          </div>
          ${!studentFriendly && data.themeTags && data.themeTags.length > 0 ? `
            <div style="margin-top: 8px; page-break-inside: avoid; break-inside: avoid;">
              <table style="width: 100%; border-collapse: collapse; margin-top: 4px; border: 1px solid #fde047; page-break-inside: avoid; break-inside: avoid;">
                <thead>
                  <tr style="background-color: #fef08a !important;">
                    ${data.themeTags.map(t => {
                      const { point } = parseThemeTag(t);
                      return `<th style="padding: 4px 8px; font-size: 10px; font-weight: bold; color: #713f12 !important; text-align: left; border: 1px solid #fde047; background-color: #fef08a !important;">${escapeHtml(point)}</th>`;
                    }).join('')}
                  </tr>
                </thead>
                <tbody>
                  <tr style="background-color: #fefce8 !important;">
                    ${data.themeTags.map(t => {
                      const { point, rationale } = parseThemeTag(t);
                      const reason = rationale || data.themeTagNotes?.[point] || data.themeTagNotes?.[t] || 'Applied in lesson activities';
                      return `<td style="padding: 6px 8px; font-size: 10px; color: #451a03; border: 1px solid #fde047; vertical-align: top; background-color: #fefce8 !important;">${escapeHtml(reason)}</td>`;
                    }).join('')}
                  </tr>
                </tbody>
              </table>
            </div>
          ` : ''}
        ` : ''}

        ${includePhases ? `
          <div class="phases-table-container ${isLandscapePhasesOnly ? 'landscape-page-section' : ''}">
            <h2>3. Lesson Delivery & Implementation</h2>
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
                        <strong>${escapeHtml(p.phaseName)}</strong><br/>
                        <span class="badge">${escapeHtml(p.timing)}</span>
                        ${p.phaseDescription ? `<br/><small style="color: #64748b;">${escapeHtml(p.phaseDescription)}</small>` : ''}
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
          </div>
        ` : ''}

        ${showAdaptive ? `
          <div class="${adaptiveReturnsToPortrait ? 'portrait-page-section' : ''}" style="page-break-inside: auto; break-inside: auto;">
            <h2>4. Adaptive Teaching & Inclusivity</h2>
            <div class="grid">
              <div class="col card" style="background-color: ${theme.cardBgAdaptive}; border-color: ${theme.cardBorderAdaptive};">
                <span class="label" style="color: ${theme.cardHeaderAdaptive};">SEND / Low Prior Attainers</span>
                <div>${parseMarkdownToHtml(data.sendLowPriorAttainers || 'N/A')}</div>
              </div>
              <div class="col card" style="background-color: ${theme.cardBgAdaptive}; border-color: ${theme.cardBorderAdaptive};">
                <span class="label" style="color: ${theme.cardHeaderAdaptive};">High Prior Attainers (Stretch)</span>
                <div>${parseMarkdownToHtml(data.highPriorAttainers || 'N/A')}</div>
              </div>
            </div>
            <div class="card" style="background-color: ${theme.cardBgAdaptive}; border-color: ${theme.cardBorderAdaptive};">
              <span class="label" style="color: ${theme.cardHeaderAdaptive};">Anticipated Misconceptions</span>
              <div>${parseMarkdownToHtml(data.commonMisconceptions || 'N/A')}</div>
            </div>
          </div>
        ` : ''}

        ${showImpact ? `
          <div class="${impactReturnsToPortrait ? 'portrait-page-section' : ''}" style="page-break-inside: auto; break-inside: auto;">
            <h2>5. Impact & Reflection</h2>
            <div class="grid">
              <div class="col card" style="background-color: ${theme.cardBgImpact}; border-color: ${theme.cardBorderImpact};">
                <span class="label" style="color: ${theme.cardHeaderImpact};">Formative Assessment Notes</span>
                <div>${parseMarkdownToHtml(data.formativeAssessmentNotes || 'N/A')}</div>
              </div>
              <div class="col card" style="background-color: ${theme.cardBgImpact}; border-color: ${theme.cardBorderImpact};">
                <span class="label" style="color: ${theme.cardHeaderImpact};">Teacher Evaluation</span>
                <div>${parseMarkdownToHtml(data.teacherEvaluation || 'N/A')}</div>
              </div>
            </div>
          </div>
        ` : ''}

        ${autoPrint ? `
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
        ` : ''}
      </body>
    </html>
  `;
}
