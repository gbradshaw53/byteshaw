import { LessonPlannerExportContext, parseMarkdownToHtml, truncateLinkLabel, getPhaseLinkHref, escapeHtml, splitPhaseLinksByTarget } from './lessonPlannerExportContext';
import { getPhaseLinks } from '../lesson-planner/lessonPlannerPhaseLinks';
import { LessonPlannerPhaseLink, CurriculumBlock } from '../../../../types';
import { parseThemeTag } from '../../../../utils/schoolThemeUtils';

// One badge per link, each label/href resolved the same way as before —
// reused for all four cells a link can now land in (Phase & Timing for a
// general link, or whichever of Teacher/Student/CfU it's tagged with via
// appliesTo). The clipboard payload this HTML becomes (see the
// ClipboardItem write in LessonPlannerExportModal) keeps a real <a href>
// as a genuine clickable hyperlink when pasted into OneNote/Teams/Word/a
// browser.
function renderLinkTags(links: LessonPlannerPhaseLink[], allBlocks: CurriculumBlock[]): string {
  return links.map((l) => {
    const href = getPhaseLinkHref(l);
    if (l.type === 'widget' && l.linkToBlockId) {
      const linkedBlock = allBlocks.find((b) => b.id === l.linkToBlockId);
      const label = `🔗 ${truncateLinkLabel(linkedBlock?.title || l.title || 'Widget')}`;
      const style = 'margin-top: 6px; font-size: 11px; font-weight: bold; color: #4338ca; background-color: #e0e7ff; padding: 2px 6px; border-radius: 4px; display: inline-block; text-decoration: none;';
      // Leading <br/> forces each link chip onto its own line — an inline
      // element's own margin-top does nothing to separate it from the
      // previous chip sitting right next to it on the same line, and
      // several links piled up unreadably run-together otherwise.
      return href
        ? `<br/><a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="${style}">${label}</a>`
        : `<br/><div style="${style}">${label}</div>`;
    }
    if (l.type === 'external' && l.externalUrl) {
      const label = `🌐 ${truncateLinkLabel(l.externalUrl)}`;
      const style = 'margin-top: 6px; font-size: 11px; font-weight: bold; color: #0f766e; background-color: #ccfbf1; padding: 2px 6px; border-radius: 4px; display: inline-block; text-decoration: none;';
      return href
        ? `<br/><a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="${style}">${label}</a>`
        : `<br/><div style="${style}">${label}</div>`;
    }
    return '';
  }).join('');
}

/** Generates clean HTML optimized for Microsoft OneNote & Teams pasting with unified, perfectly aligned tables */
export function generateOneNoteHtml(ctx: LessonPlannerExportContext): string {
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
    studentFriendly,
  } = ctx;

  // Student-Friendly Version forces off the teacher-only sections and the
  // Teacher Activity column regardless of the individual toggles.
  const showAdaptive = includeAdaptive && !studentFriendly;
  const showImpact = includeImpact && !studentFriendly;

  let html = `
    <div style="font-family: ${theme.fontFamily}; color: #0f172a; padding: 20px; background-color: #ffffff; width: 100%; max-width: 1100px; line-height: 1.6;">
  `;

  if (theme.hasHeaderBanner) {
    html += `
      <!-- Header Banner -->
      <table width="100%" style="width: 100%; border-collapse: collapse; margin-bottom: 20px; background: ${theme.headerBg};" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding: 18px 22px; color: ${theme.headerText}; border: none;">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.85; margin-bottom: 4px; color: ${theme.headerText};">Lesson Plan Document</div>
            <h1 style="font-size: 22px; font-weight: 800; margin: 0 0 6px 0; color: ${theme.headerText} !important;">${escapeHtml(block.title || 'Lesson Plan')}</h1>
            <div style="font-size: 13px; font-weight: 600; opacity: 0.9; color: ${theme.headerText};">${escapeHtml(data.subjectTopic || '')} ${data.yearGroupClass ? `&bull; ${escapeHtml(data.yearGroupClass)}` : ''}</div>
          </td>
        </tr>
      </table>
    `;
  } else {
    html += `
      <div style="border-bottom: ${theme.headerBorder}; padding-bottom: 12px; margin-bottom: 20px;">
        <h1 style="font-size: 22px; font-weight: 800; color: ${theme.headerText}; margin: 0 0 6px 0;">${escapeHtml(block.title || 'Lesson Plan')}</h1>
        <p style="font-size: 13px; color: #475569; margin: 0; font-weight: 600;">
          ${escapeHtml(data.subjectTopic || '')} ${data.yearGroupClass ? `&bull; ${escapeHtml(data.yearGroupClass)}` : ''}
        </p>
      </div>
    `;
  }

  if (studentFriendly) {
    html += `
      <div style="display: inline-block; background-color: #d1fae5; color: #065f46; padding: 4px 10px; border-radius: 4px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 16px;">Student-Friendly Version</div>
    `;
  }

  // 1. Setup & Context (Unified single table to guarantee perfect alignment in OneNote)
  if (includeSetup) {
    html += `
      <div style="margin-bottom: 18px;">
        <table width="100%" style="width: 100%; border-collapse: collapse; margin-bottom: 8px; border: 1px solid ${theme.cardBorderContext}; background-color: ${theme.cardBgContext};" cellpadding="0" cellspacing="0">
          <tr style="background-color: ${theme.cardHeaderContext}; color: #ffffff;">
            <th colspan="2" style="padding: 8px 14px; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; border: 1px solid ${theme.cardBorderContext};">
              1. Subject & Class Context
            </th>
          </tr>
          <tr>
            <td width="50%" style="width: 50%; vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderContext};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderContext}; margin-bottom: 4px;">Topic & Class</div>
              <strong style="color: #0f172a;">Topic:</strong> ${escapeHtml(data.subjectTopic || 'N/A')}<br/>
              <strong style="color: #0f172a;">Class:</strong> ${escapeHtml(data.yearGroupClass || 'N/A')}
            </td>
            <td width="50%" style="width: 50%; vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderContext};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderContext}; margin-bottom: 4px;">Key Vocabulary</div>
              ${parseMarkdownToHtml(data.keyVocabulary || 'N/A')}
            </td>
          </tr>
          <tr>
            <td colspan="2" style="vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderContext};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderContext}; margin-bottom: 4px;">Prior Knowledge Required</div>
              ${parseMarkdownToHtml(data.priorLearning || 'N/A')}
            </td>
          </tr>
        </table>
        <p style="margin: 0 0 14px 0; font-size: 12px; line-height: 12px; height: 12px;">&nbsp;</p>
      </div>
    `;
  }

  // 2. Curriculum Intent & LO (Unified single table)
  if (includeIntent) {
    html += `
      <div style="margin-bottom: 18px;">
        <table width="100%" style="width: 100%; border-collapse: collapse; margin-bottom: 8px; border: 1px solid ${theme.cardBorderIntent}; background-color: ${theme.cardBgIntent};" cellpadding="0" cellspacing="0">
          <tr style="background-color: ${theme.cardHeaderIntent}; color: #ffffff;">
            <th colspan="2" style="padding: 8px 14px; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; border: 1px solid ${theme.cardBorderIntent};">
              2. Curriculum Intent & Learning Objective (LO)
            </th>
          </tr>
          <tr>
            <td colspan="2" style="padding: 12px 14px; font-size: 13px; font-weight: bold; color: #0f172a; border: 1px solid ${theme.cardBorderIntent};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderIntent}; margin-bottom: 4px;">Learning Objective (LO)</div>
              ${escapeHtml(data.learningObjective || 'N/A')}
            </td>
          </tr>
          <tr>
            <td width="${studentFriendly ? '100%' : '50%'}" style="width: ${studentFriendly ? '100%' : '50%'}; vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderIntent};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderIntent}; margin-bottom: 4px;">Success Criteria</div>
              ${parseMarkdownToHtml(data.successCriteria || 'N/A')}
            </td>
            ${!studentFriendly ? `
            <td width="50%" style="width: 50%; vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderIntent};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderIntent}; margin-bottom: 4px;">End Goal Connections</div>
              ${parseMarkdownToHtml(data.endGoalConnections || 'N/A')}
            </td>
            ` : ''}
          </tr>
        </table>

        ${!studentFriendly && data.themeTags && data.themeTags.length > 0 ? `
          <p style="margin: 0 0 8px 0; font-size: 8px; line-height: 8px; height: 8px;">&nbsp;</p>
          <table width="100%" style="width: 100%; border-collapse: collapse; margin-bottom: 8px; border: 1px solid #fde047; background-color: #fefce8;" cellpadding="0" cellspacing="0">
            <tr style="background-color: #fef08a;">
              <th colspan="${data.themeTags.length}" style="padding: 8px 14px; color: #713f12; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; border: 1px solid #fde047;">
                ✨ School Theme Mapping
              </th>
            </tr>
            <tr style="background-color: #fef9c3;">
              ${data.themeTags.map((t) => {
                const { point } = parseThemeTag(t);
                return `<th style="padding: 8px 10px; font-size: 11px; font-weight: bold; color: #713f12; text-align: left; border: 1px solid #fde047; vertical-align: top; width: ${Math.floor(100 / data.themeTags.length)}%;">${escapeHtml(point)}</th>`;
              }).join('')}
            </tr>
            <tr>
              ${data.themeTags.map((t) => {
                const { point, rationale } = parseThemeTag(t);
                const reason = data.themeTagNotes?.[point] || data.themeTagNotes?.[t] || rationale || 'Applied in lesson activities';
                return `<td style="padding: 10px 12px; font-size: 11px; color: #451a03; border: 1px solid #fde047; vertical-align: top; line-height: 1.5;">${parseMarkdownToHtml(reason)}</td>`;
              }).join('')}
            </tr>
          </table>
        ` : ''}
        <p style="margin: 0 0 14px 0; font-size: 12px; line-height: 12px; height: 12px;">&nbsp;</p>
      </div>
    `;
  }

  // 3. Implementation (Phases Table)
  if (includePhases) {
    html += `
      <div style="margin-bottom: 18px;">
        <table width="100%" style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 8px; border: 1px solid ${theme.tableBorder};" cellpadding="0" cellspacing="0">
          <thead>
            <tr style="background-color: ${theme.cardHeaderContext || '#0f172a'}; color: #ffffff;">
              <th colspan="4" style="padding: 8px 14px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; border: 1px solid ${theme.tableBorder};">
                3. Lesson Implementation & Delivery
              </th>
            </tr>
            <tr style="background-color: ${theme.tableHeaderBg}; color: ${theme.tableHeaderText}; text-align: left; font-weight: bold;">
              <th width="${studentFriendly ? '30%' : '18%'}" style="padding: 10px 12px; border: 1px solid ${theme.tableBorder}; width: ${studentFriendly ? '30%' : '18%'};">Phase & Timing</th>
              ${!studentFriendly ? `<th width="28%" style="padding: 10px 12px; border: 1px solid ${theme.tableBorder}; width: 28%;">Teacher Activity (Modeling)</th>` : ''}
              <th width="${studentFriendly ? '70%' : '27%'}" style="padding: 10px 12px; border: 1px solid ${theme.tableBorder}; width: ${studentFriendly ? '70%' : '27%'};">Student Activity</th>
              ${!studentFriendly ? `<th width="27%" style="padding: 10px 12px; border: 1px solid ${theme.tableBorder}; width: 27%;">Checking for Understanding (CfU)</th>` : ''}
            </tr>
          </thead>
          <tbody>
            ${(data.phases || []).map((p, pIdx) => {
              const byTarget = splitPhaseLinksByTarget(getPhaseLinks(p));
              const rowBg = pIdx % 2 === 0 ? '#ffffff' : '#f8fafc';
              return `
                <tr style="background-color: ${rowBg};">
                  <td style="padding: 10px 12px; border: 1px solid ${theme.tableBorder}; vertical-align: top;">
                    <div style="font-weight: 800; font-size: 13px; color: #0f172a;">${escapeHtml(p.phaseName)}</div>
                    <div style="font-size: 11px; font-weight: 700; color: #4f46e5; margin-top: 2px;">${escapeHtml(p.timing)}</div>
                    ${p.phaseDescription ? `<div style="font-size: 11px; color: #64748b; margin-top: 4px;">${escapeHtml(p.phaseDescription)}</div>` : ''}
                    ${renderLinkTags(byTarget.general, allBlocks)}
                  </td>
                  ${!studentFriendly ? `
                  <td style="padding: 10px 12px; border: 1px solid ${theme.tableBorder}; vertical-align: top; color: #334155;">
                    ${parseMarkdownToHtml(p.teacherActivity || '-')}
                    ${renderLinkTags(byTarget.teacherActivity, allBlocks)}
                  </td>
                  ` : ''}
                  <td style="padding: 10px 12px; border: 1px solid ${theme.tableBorder}; vertical-align: top; color: #334155;">
                    ${parseMarkdownToHtml(p.studentActivity || '-')}
                    ${renderLinkTags(byTarget.studentActivity, allBlocks)}
                  </td>
                  ${!studentFriendly ? `
                  <td style="padding: 10px 12px; border: 1px solid ${theme.tableBorder}; vertical-align: top; color: #334155;">
                    ${parseMarkdownToHtml(p.cfu || '-')}
                    ${renderLinkTags(byTarget.cfu, allBlocks)}
                  </td>
                  ` : ''}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
        <p style="margin: 0 0 14px 0; font-size: 12px; line-height: 12px; height: 12px;">&nbsp;</p>
      </div>
    `;
  }

  // 4. Adaptive Teaching & Inclusivity (Unified single table)
  if (showAdaptive) {
    html += `
      <div style="margin-bottom: 18px;">
        <table width="100%" style="width: 100%; border-collapse: collapse; margin-bottom: 8px; border: 1px solid ${theme.cardBorderAdaptive}; background-color: ${theme.cardBgAdaptive};" cellpadding="0" cellspacing="0">
          <tr style="background-color: ${theme.cardHeaderAdaptive}; color: #ffffff;">
            <th colspan="2" style="padding: 8px 14px; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; border: 1px solid ${theme.cardBorderAdaptive};">
              4. Adaptive Teaching & Inclusivity
            </th>
          </tr>
          <tr>
            <td width="50%" style="width: 50%; vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderAdaptive};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderAdaptive}; margin-bottom: 4px;">SEND / Low Prior Attainers</div>
              ${parseMarkdownToHtml(data.sendLowPriorAttainers || 'N/A')}
            </td>
            <td width="50%" style="width: 50%; vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderAdaptive};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderAdaptive}; margin-bottom: 4px;">High Prior Attainers (Stretch)</div>
              ${parseMarkdownToHtml(data.highPriorAttainers || 'N/A')}
            </td>
          </tr>
          <tr>
            <td colspan="2" style="vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderAdaptive};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderAdaptive}; margin-bottom: 4px;">Anticipated Misconceptions</div>
              ${parseMarkdownToHtml(data.commonMisconceptions || 'N/A')}
            </td>
          </tr>
        </table>
        <p style="margin: 0 0 14px 0; font-size: 12px; line-height: 12px; height: 12px;">&nbsp;</p>
      </div>
    `;
  }

  // 5. Impact & Reflection (Unified single table)
  if (showImpact) {
    html += `
      <div style="margin-bottom: 18px;">
        <table width="100%" style="width: 100%; border-collapse: collapse; margin-bottom: 8px; border: 1px solid ${theme.cardBorderImpact}; background-color: ${theme.cardBgImpact};" cellpadding="0" cellspacing="0">
          <tr style="background-color: ${theme.cardHeaderImpact}; color: #ffffff;">
            <th colspan="2" style="padding: 8px 14px; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; border: 1px solid ${theme.cardBorderImpact};">
              5. Reflection & Assessment Impact
            </th>
          </tr>
          <tr>
            <td width="50%" style="width: 50%; vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderImpact};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderImpact}; margin-bottom: 4px;">Formative Assessment Notes</div>
              ${parseMarkdownToHtml(data.formativeAssessmentNotes || 'N/A')}
            </td>
            <td width="50%" style="width: 50%; vertical-align: top; padding: 12px 14px; font-size: 12px; color: #334155; border: 1px solid ${theme.cardBorderImpact};">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 10px; color: ${theme.cardHeaderImpact}; margin-bottom: 4px;">Teacher Evaluation</div>
              ${parseMarkdownToHtml(data.teacherEvaluation || 'N/A')}
            </td>
          </tr>
        </table>
        <p style="margin: 0 0 14px 0; font-size: 12px; line-height: 12px; height: 12px;">&nbsp;</p>
      </div>
    `;
  }

  html += `
    </div>
  `;

  return html;
}

