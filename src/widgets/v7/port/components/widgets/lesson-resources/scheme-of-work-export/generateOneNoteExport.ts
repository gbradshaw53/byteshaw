import { SowExportContext, parseMarkdownToHtml, getNormalizedLinks, escapeHtml } from './sowExportContext';
import { parseThemeTag } from '../../../../utils/schoolThemeUtils';
import { buildWidgetDeepLink } from '../../../../utils/oneNoteClipboard';

// Small pill per skill — reused for both the unit-level "Skills Covered"
// card and inline under a lesson's Objectives cell, so a lesson's skill
// tags show without needing their own table column (the roadmap table
// already grows to 7 columns with every Content Option ticked — see the
// Portrait/Landscape fix — an 8th would only make that worse).
function skillChipsHtml(skills: string[] | undefined, bg: string, color: string, marginTop: string = '6px', label: string = ''): string {
  if (!skills || skills.length === 0) return '';
  const labelHtml = label
    ? `<span style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: ${color}; margin-right: 4px;">${label}</span>`
    : '';
  // Joined with a literal space, not just relying on each span's own
  // margin — a paste target that strips/collapses inline CSS (several
  // do, see parseMarkdownToHtml's own note on this) left consecutive
  // chips with zero space between them, running their text together
  // into one unreadable word (e.g. "SkillsAcademic Goal SettingSelf
  // Assessment..."). A real space character survives regardless of
  // what happens to the styling.
  return `<div style="margin-top: ${marginTop};">${labelHtml}${skills.map((s) => `<span style="display: inline-block; background-color: ${bg}; color: ${color}; border-radius: 5px; padding: 2px 7px; font-size: 10px; font-weight: 700; margin: 2px 4px 0 0;">${escapeHtml(s)}</span>`).join(' ')}</div>`;
}

// Opt-in "Inspection Evidence" block: Sequencing Rationale, Named-Group
// Provision, Impact/Review, and the Last Reviewed stamp — only rendered
// when the export's includeInspectionEvidence toggle is on (see
// ExportControlsPanel.tsx for why it defaults off) and the unit actually
// has at least one of these filled in.
function inspectionEvidenceHtml(unit: SowExportContext['unitsToExport'][number]): string {
  const rows: string[] = [];
  if (unit.sequencingRationale?.trim()) {
    rows.push(`<div style="margin-bottom: 8px;"><strong style="color: #4338ca;">Sequencing Rationale:</strong> ${escapeHtml(unit.sequencingRationale)}</div>`);
  }
  if (unit.namedGroupProvision?.trim()) {
    rows.push(`<div style="margin-bottom: 8px;"><strong style="color: #b45309;">Named-Group Provision (SEND/PP/EAL):</strong> ${escapeHtml(unit.namedGroupProvision)}</div>`);
  }
  if (unit.impactReview?.trim()) {
    rows.push(`<div style="margin-bottom: 8px;"><strong style="color: #047857;">Impact / Review:</strong> ${escapeHtml(unit.impactReview)}</div>`);
  }
  if (unit.lastReviewedDate || unit.reviewedBy?.trim()) {
    rows.push(`<div style="color: #64748b; font-size: 11px;">Last reviewed ${escapeHtml(unit.lastReviewedDate || '—')}${unit.reviewedBy?.trim() ? ` by ${escapeHtml(unit.reviewedBy)}` : ''}</div>`);
  }
  if (rows.length === 0) return '';

  return `
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border: 1px solid #e2e8f0; background-color: #f8fafc; border-radius: 8px; overflow: hidden;" cellpadding="0" cellspacing="0" border="0">
      <tr style="background-color: #334155;">
        <td style="padding: 8px 14px; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
          Inspection & Review Evidence (Teacher-Only)
        </td>
      </tr>
      <tr>
        <td style="padding: 14px 16px; font-size: 12px; color: #334155; line-height: 1.55;">
          ${rows.join('')}
        </td>
      </tr>
    </table>
  `;
}

/** OneNote / HTML Generator (Clean, spacious, HTML table layout for web and OneNote paste) */
export function generateOneNoteHtml(ctx: SowExportContext): string {
  const { theme, block, unitsToExport, includeOverview, includeActivities, includeResources, includeAssessment, allBlocks, includeInspectionEvidence } = ctx;
  if (!unitsToExport || unitsToExport.length === 0) return '';

  let html = `
    <div style="font-family: ${theme.fontFamily}; color: #0f172a; padding: 20px; background-color: #ffffff; max-width: 1100px; line-height: 1.6;">
      <div style="border-bottom: 3px solid #0f172a; padding-bottom: 14px; margin-bottom: 24px;">
        <h1 style="font-size: 24px; font-weight: 800; color: #0f172a; margin: 0 0 6px 0; letter-spacing: -0.5px;">${block.title}</h1>
        <p style="font-size: 13px; color: #475569; margin: 0; font-weight: 600;">Course / Scheme of Work: <strong>${block.schemeOfWorkData?.title || ''}</strong></p>
      </div>
  `;

  unitsToExport.forEach((unit) => {
    const summaryText = unit.summaryOfTopic?.trim() || `Overview of ${unit.unitTitle}`;
    const priorText = unit.priorKnowledge?.trim() || `Basic digital literacy and computer usage.`;
    const vocabText = unit.coreVocabulary?.trim() || `Core domain terminology.`;

    html += `
      <div style="margin-bottom: 36px;">
        <!-- Unit Header Bar using Table -->
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; background-color: ${theme.tableHeaderBg}; border-radius: 8px; overflow: hidden;" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="padding: 14px 18px; color: ${theme.tableHeaderText}; font-size: 16px; font-weight: bold; border: none; vertical-align: middle;">
              ${unit.unitTitle}
            </td>
            <td style="padding: 14px 18px; color: ${theme.tableHeaderText}; font-size: 12px; font-weight: normal; border: none; text-align: right; vertical-align: middle;">
              <span style="background-color: rgba(255,255,255,0.25); padding: 5px 12px; border-radius: 6px; font-family: sans-serif; font-weight: 700; color: #ffffff;">${unit.duration}</span>
            </td>
          </tr>
        </table>
    `;

    if (includeOverview) {
      html += `
        <!-- Unit Topic Overview 2-Column Table -->
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <!-- Summary of Topic (Left Column) -->
            <td style="width: 56%; vertical-align: top; padding-right: 12px;">
              <table style="width: 100%; border-collapse: collapse; border: 1px solid ${theme.cardBorderSummary}; background-color: ${theme.cardBgSummary}; border-radius: 8px; overflow: hidden;" cellpadding="0" cellspacing="0" border="0">
                <tr style="background-color: ${theme.cardHeaderSummary};">
                  <td style="padding: 8px 14px; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                    Summary of Topic
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px; font-size: 12px; color: #334155; line-height: 1.65;">
                    ${parseMarkdownToHtml(summaryText)}
                  </td>
                </tr>
              </table>
            </td>

            <!-- Prior Knowledge & Core Vocabulary Stacked (Right Column) -->
            <td style="width: 44%; vertical-align: top; padding-left: 12px;">
              <!-- Prior Knowledge Required Box -->
              <table style="width: 100%; border-collapse: collapse; border: 1px solid ${theme.cardBorderPrior}; background-color: ${theme.cardBgPrior}; border-radius: 8px; overflow: hidden; margin-bottom: 12px;" cellpadding="0" cellspacing="0" border="0">
                <tr style="background-color: ${theme.cardHeaderPrior};">
                  <td style="padding: 7px 12px; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                    Prior Knowledge Required
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 14px; font-size: 12px; color: #334155; line-height: 1.6;">
                    ${parseMarkdownToHtml(priorText)}
                  </td>
                </tr>
              </table>

              <!-- Core Vocabulary Box -->
              <table style="width: 100%; border-collapse: collapse; border: 1px solid ${theme.cardBorderVocab}; background-color: ${theme.cardBgVocab}; border-radius: 8px; overflow: hidden;" cellpadding="0" cellspacing="0" border="0">
                <tr style="background-color: ${theme.cardHeaderVocab};">
                  <td style="padding: 7px 12px; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                    Core Vocabulary
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 14px; font-size: 12px; color: #334155; line-height: 1.6;">
                    ${parseMarkdownToHtml(vocabText)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        ${unit.skills && unit.skills.length > 0 ? `
        <!-- Skills Covered (Whole Unit) -->
        <table style="width: 100%; border-collapse: collapse; margin: -12px 0 24px 0; border: 1px solid ${theme.cardBorderVocab}; background-color: ${theme.cardBgVocab}; border-radius: 8px; overflow: hidden;" cellpadding="0" cellspacing="0" border="0">
          <tr style="background-color: ${theme.cardHeaderVocab};">
            <td style="padding: 8px 14px; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
              Skills Covered
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 16px;">
              ${skillChipsHtml(unit.skills, '#f5d0fe', '#86198f', '0')}
            </td>
          </tr>
        </table>
        ` : ''}
        ${unit.themeTags && unit.themeTags.length > 0 ? `
        <!-- School Theme (Whole Unit) Two-Row Table -->
        <table style="width: 100%; border-collapse: collapse; margin: -12px 0 24px 0; border: 1px solid #fde047; background-color: #fefce8; border-radius: 8px; overflow: hidden;" cellpadding="0" cellspacing="0" border="0">
          <tr style="background-color: #fef08a;">
            <td colspan="${unit.themeTags.length}" style="padding: 8px 14px; color: #713f12; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
              ✨ School Theme Mapping (Whole Unit)
            </td>
          </tr>
          <tr style="background-color: #fef9c3;">
            ${unit.themeTags.map((t) => {
              const { point } = parseThemeTag(t);
              return `<th style="padding: 8px 12px; font-size: 11px; font-weight: bold; color: #713f12; text-align: left; border: 1px solid #fde047; vertical-align: top;">${escapeHtml(point)}</th>`;
            }).join('')}
          </tr>
          <tr>
            ${unit.themeTags.map((t) => {
              const { point, rationale } = parseThemeTag(t);
              const reason = unit.themeTagNotes?.[point] || unit.themeTagNotes?.[t] || rationale || 'Applied across unit curriculum';
              return `<td style="padding: 10px 14px; font-size: 11px; color: #451a03; border: 1px solid #fde047; vertical-align: top; line-height: 1.5;">${parseMarkdownToHtml(reason)}</td>`;
            }).join('')}
          </tr>
        </table>
        ` : ''}
      `;
    }

    if (includeInspectionEvidence) {
      html += inspectionEvidenceHtml(unit);
    }

    html += `
        <!-- Unit Lesson Roadmap Table -->
        <table style="width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; border: 1px solid ${theme.tableBorder}; border-radius: 8px; overflow: hidden;">
          <thead>
            <tr style="background-color: ${theme.tableHeaderBg}; color: ${theme.tableHeaderText}; text-align: left; font-weight: bold;">
              <th style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; width: 8%; text-align: center;">No.</th>
              <th style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; width: 12%;">Lesson Topic</th>
              <th style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; width: 22%;">Learning Objectives</th>
              ${includeActivities ? `<th style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; width: 22%;">Suggested Activities</th>` : ''}
              ${includeActivities ? `<th style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; width: 12%;">Differentiation & Support</th>` : ''}
              ${includeResources ? `<th style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; width: 16%;">Resources</th>` : ''}
              ${includeAssessment ? `<th style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; width: 8%; text-align: center;">Assessment</th>` : ''}
            </tr>
          </thead>
          <tbody>
    `;

    unit.lessons.forEach((l, idx) => {
      const itemLinks = getNormalizedLinks(l, allBlocks);
      let resourcesContent = parseMarkdownToHtml(l.resources || '');
      if (itemLinks.length > 0) {
        // Real <a href> tags rather than plain link titles — OneNote/Word/
        // Outlook all preserve real hyperlinks on paste (this export
        // already relies on that for its rich-HTML clipboard write), so a
        // resource opens the widget/URL directly from the pasted page
        // instead of just naming it as inert text. Matches the same fix
        // already applied to sowOneNoteExport.ts's older, separate copy of
        // this export — this is the one the Export modal's "Copy to
        // OneNote" button actually calls, which that earlier fix missed.
        const linksHtml = itemLinks
          .map((lk) => {
            const href = lk.type === 'widget' && lk.linkToBlockId
              ? buildWidgetDeepLink(lk.linkToBlockId)
              : lk.externalUrl;
            const label = escapeHtml(lk.title || lk.externalUrl || 'Link');
            if (!href) return label;
            return `<a href="${escapeHtml(href)}" style="color: #4f46e5; text-decoration: underline;">${label}</a>`;
          })
          .join(', ');
        resourcesContent = resourcesContent ? `${resourcesContent}<br/><small style="color: #64748b;">(Links: ${linksHtml})</small>` : `<small style="color: #64748b;">(Links: ${linksHtml})</small>`;
      }

      const bgStyle = idx % 2 === 0 ? 'background-color: #ffffff;' : 'background-color: #f8fafc;';

      html += `
        <tr style="${bgStyle}">
          <td style="padding: 12px 10px; border: 1px solid ${theme.tableBorder}; font-weight: bold; text-align: center; vertical-align: top;">
            <div style="background-color: ${theme.tableHeaderBg}; color: #ffffff; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 800; display: inline-block;">L${l.lessonNumber}</div>
          </td>
          <td style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; font-weight: bold; color: #0f172a; vertical-align: top;">${l.title}</td>
          <td style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; vertical-align: top;">
            ${parseMarkdownToHtml(l.objectives || '')}${skillChipsHtml(l.skills, '#f5d0fe', '#86198f', '6px', 'Skills:')}
            ${l.themeTags && l.themeTags.length > 0 ? `
              <div style="margin-top: 10px;">
                <table style="width: 100%; border-collapse: collapse; border: 1px solid #fde047; background-color: #fefce8; border-radius: 6px; overflow: hidden; font-size: 11px;">
                  <thead>
                    <tr style="background-color: #fef08a;">
                      ${l.themeTags.map((t) => {
                        const { point } = parseThemeTag(t);
                        return `<th style="padding: 5px 8px; font-size: 10px; font-weight: bold; color: #713f12; text-align: left; border: 1px solid #fde047;">${escapeHtml(point)}</th>`;
                      }).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    <tr style="background-color: #fefce8;">
                      ${l.themeTags.map((t) => {
                        const { point, rationale } = parseThemeTag(t);
                        const reason = l.themeTagNotes?.[point] || l.themeTagNotes?.[t] || rationale || 'Applied in lesson activities';
                        return `<td style="padding: 6px 8px; font-size: 10px; color: #451a03; border: 1px solid #fde047; vertical-align: top; line-height: 1.45;">${parseMarkdownToHtml(reason)}</td>`;
                      }).join('')}
                    </tr>
                  </tbody>
                </table>
              </div>
            ` : ''}
          </td>
          ${includeActivities ? `<td style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; vertical-align: top;">${parseMarkdownToHtml(l.suggestedActivities || '-')}</td>` : ''}
          ${includeActivities ? `<td style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; vertical-align: top;">${parseMarkdownToHtml(l.differentiationAndSupport || '-')}</td>` : ''}
          ${includeResources ? `<td style="padding: 12px 14px; border: 1px solid ${theme.tableBorder}; font-style: italic; vertical-align: top;">${resourcesContent || '-'}</td>` : ''}
          ${includeAssessment ? `
            <td style="padding: 12px 10px; border: 1px solid ${theme.tableBorder}; vertical-align: top; text-align: center;">
              ${l.assessment ? `<div style="background-color: #e0e7ff; color: #3730a3; padding: 4px 8px; border-radius: 6px; font-weight: 800; font-size: 11px; display: inline-block;">${l.assessment}</div>` : '-'}
            </td>
          ` : ''}
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;
  });

  html += `</div>`;
  return html;
}
