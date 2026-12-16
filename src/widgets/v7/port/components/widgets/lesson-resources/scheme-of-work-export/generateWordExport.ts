import { SowExportContext, parseMarkdownToHtml, getNormalizedLinks, escapeHtml } from './sowExportContext';
import { parseThemeTag } from '../../../../utils/schoolThemeUtils';

// Same inline-pill approach as the OneNote/PDF generator (see
// generateOneNoteExport.ts) — Word's HTML parser is happy with plain
// inline <span> styling, no MSO-specific markup needed for something this
// small.
function skillChipsHtml(skills: string[] | undefined, bg: string, color: string, marginTop: string = '6pt', label: string = ''): string {
  if (!skills || skills.length === 0) return '';
  const labelHtml = label
    ? `<span style="font-size: 7.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; color: ${color}; margin-right: 3pt;">${label}</span>`
    : '';
  // ByteShaw: one piece of text, skills separated by " · " — OneNote dropped the spaces between
  // separate highlighted spans and ran the skills together.
  return `<div style="margin-top: ${marginTop};">${labelHtml}${label ? ' ' : ''}<span style="background-color: ${bg}; color: ${color}; border-radius: 3pt; padding: 2pt 6pt; font-size: 8.5pt; font-weight: bold; line-height: 1.6;">${skills.map((s) => escapeHtml(s)).join(' &middot; ')}</span></div>`;
}

// Same opt-in Inspection Evidence block as the OneNote export (see
// generateOneNoteExport.ts's inspectionEvidenceHtml for why it's opt-in),
// styled with Word-safe pt units and bgcolor attributes.
function inspectionEvidenceHtml(unit: SowExportContext['unitsToExport'][number]): string {
  const rows: string[] = [];
  if (unit.sequencingRationale?.trim()) {
    rows.push(`<p style="margin: 0 0 6pt 0;"><strong style="color: #4338ca;">Sequencing Rationale:</strong> ${escapeHtml(unit.sequencingRationale)}</p>`);
  }
  if (unit.namedGroupProvision?.trim()) {
    rows.push(`<p style="margin: 0 0 6pt 0;"><strong style="color: #b45309;">Named-Group Provision (SEND/PP/EAL):</strong> ${escapeHtml(unit.namedGroupProvision)}</p>`);
  }
  if (unit.impactReview?.trim()) {
    rows.push(`<p style="margin: 0 0 6pt 0;"><strong style="color: #047857;">Impact / Review:</strong> ${escapeHtml(unit.impactReview)}</p>`);
  }
  if (unit.lastReviewedDate || unit.reviewedBy?.trim()) {
    rows.push(`<p style="margin: 0; color: #64748b; font-size: 8.5pt;">Last reviewed ${escapeHtml(unit.lastReviewedDate || '—')}${unit.reviewedBy?.trim() ? ` by ${escapeHtml(unit.reviewedBy)}` : ''}</p>`);
  }
  if (rows.length === 0) return '';

  return `
    <table width="100%" cellpadding="0" cellspacing="0" border="1" bordercolor="#e2e8f0" bgcolor="#f8fafc" style="width: 100%; border-collapse: collapse; border: 1pt solid #e2e8f0; background-color: #f8fafc; margin-bottom: 16pt;">
      <tr bgcolor="#334155">
        <td bgcolor="#334155" style="background-color: #334155; padding: 6pt 10pt; color: #ffffff; font-size: 9pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; border: none;">
          INSPECTION &amp; REVIEW EVIDENCE (TEACHER-ONLY)
        </td>
      </tr>
      <tr>
        <td bgcolor="#f8fafc" style="background-color: #f8fafc; padding: 10pt 12pt; font-size: 9.5pt; color: #334155; line-height: 1.45; border: none;">
          ${rows.join('')}
        </td>
      </tr>
    </table>
  `;
}

/** Word Document HTML Generator (Fully compliant with MS Word HTML parser and Narrow Margins) */
export function generateWordHtml(ctx: SowExportContext): string {
  const { theme, block, unitsToExport, includeOverview, includeActivities, includeResources, includeAssessment, allBlocks, pageOrientation, includeInspectionEvidence } = ctx;
  if (!unitsToExport || unitsToExport.length === 0) return '';

  const isLandscape = pageOrientation === 'landscape';
  const pageSize = isLandscape ? '297mm 210mm' : '210mm 297mm';

  const wordFontFamily = theme.fontFamily.includes('Georgia') ? "Georgia, serif" : "Calibri, 'Segoe UI', Arial, sans-serif";

  let unitsWordHtml = '';

  unitsToExport.forEach((unit) => {
    const summaryText = unit.summaryOfTopic?.trim() || `Overview of ${unit.unitTitle}`;
    const priorText = unit.priorKnowledge?.trim() || `Basic digital literacy and computer usage.`;
    const vocabText = unit.coreVocabulary?.trim() || `Core domain terminology.`;

    unitsWordHtml += `
      <div style="margin-bottom: 24pt;">
        <!-- Unit Header Bar Table -->
        <table width="100%" cellpadding="10" cellspacing="0" border="0" bgcolor="${theme.tableHeaderBg}" style="background-color: ${theme.tableHeaderBg}; margin-bottom: 12pt; width: 100%;">
          <tr>
            <td bgcolor="${theme.tableHeaderBg}" style="background-color: ${theme.tableHeaderBg}; color: ${theme.tableHeaderText}; font-size: 13pt; font-weight: bold; vertical-align: middle; padding: 10pt 14pt;">
              ${unit.unitTitle}
            </td>
            <td align="right" bgcolor="${theme.tableHeaderBg}" style="background-color: ${theme.tableHeaderBg}; color: ${theme.tableHeaderText}; font-size: 10pt; font-weight: bold; text-align: right; vertical-align: middle; padding: 10pt 14pt; width: 120pt;">
              <span style="background-color: #ffffff; color: ${theme.tableHeaderBg}; padding: 3pt 10pt; font-size: 9.5pt; font-weight: bold; border-radius: 3pt;">
                ${unit.duration}
              </span>
            </td>
          </tr>
        </table>
    `;

    if (includeOverview) {
      unitsWordHtml += `
        <!-- Unit Topic Overview 3-Column Table (56% summary, 3% gap, 41% prior & vocab) -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; margin-bottom: 16pt;">
          <tr>
            <!-- Summary Card (Left Column) -->
            <td width="56%" valign="top" style="width: 56%; vertical-align: top;">
              <table width="100%" cellpadding="0" cellspacing="0" border="1" bordercolor="${theme.cardBorderSummary}" bgcolor="${theme.cardBgSummary}" style="width: 100%; border-collapse: collapse; border: 1pt solid ${theme.cardBorderSummary}; background-color: ${theme.cardBgSummary};">
                <tr bgcolor="${theme.cardHeaderSummary}">
                  <td bgcolor="${theme.cardHeaderSummary}" style="background-color: ${theme.cardHeaderSummary}; padding: 6pt 10pt; color: #ffffff; font-size: 9.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; border: none;">
                    SUMMARY OF TOPIC
                  </td>
                </tr>
                <tr>
                  <td bgcolor="${theme.cardBgSummary}" style="background-color: ${theme.cardBgSummary}; padding: 12pt; font-size: 10pt; color: #334155; line-height: 1.5; border: none;">
                    ${parseMarkdownToHtml(summaryText)}
                  </td>
                </tr>
              </table>
            </td>

            <!-- Spacer Column -->
            <td width="3%" style="width: 3%;">&nbsp;</td>

            <!-- Prior Knowledge & Core Vocab (Right Column) -->
            <td width="41%" valign="top" style="width: 41%; vertical-align: top;">
              <!-- Prior Knowledge Box -->
              <table width="100%" cellpadding="0" cellspacing="0" border="1" bordercolor="${theme.cardBorderPrior}" bgcolor="${theme.cardBgPrior}" style="width: 100%; border-collapse: collapse; border: 1pt solid ${theme.cardBorderPrior}; background-color: ${theme.cardBgPrior}; margin-bottom: 10pt;">
                <tr bgcolor="${theme.cardHeaderPrior}">
                  <td bgcolor="${theme.cardHeaderPrior}" style="background-color: ${theme.cardHeaderPrior}; padding: 5pt 8pt; color: #ffffff; font-size: 9pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; border: none;">
                    PRIOR KNOWLEDGE REQUIRED
                  </td>
                </tr>
                <tr>
                  <td bgcolor="${theme.cardBgPrior}" style="background-color: ${theme.cardBgPrior}; padding: 10pt; font-size: 9.5pt; color: #334155; line-height: 1.45; border: none;">
                    ${parseMarkdownToHtml(priorText)}
                  </td>
                </tr>
              </table>

              <!-- Core Vocabulary Box -->
              <table width="100%" cellpadding="0" cellspacing="0" border="1" bordercolor="${theme.cardBorderVocab}" bgcolor="${theme.cardBgVocab}" style="width: 100%; border-collapse: collapse; border: 1pt solid ${theme.cardBorderVocab}; background-color: ${theme.cardBgVocab};">
                <tr bgcolor="${theme.cardHeaderVocab}">
                  <td bgcolor="${theme.cardHeaderVocab}" style="background-color: ${theme.cardHeaderVocab}; padding: 5pt 8pt; color: #ffffff; font-size: 9pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; border: none;">
                    CORE VOCABULARY
                  </td>
                </tr>
                <tr>
                  <td bgcolor="${theme.cardBgVocab}" style="background-color: ${theme.cardBgVocab}; padding: 10pt; font-size: 9.5pt; color: #334155; line-height: 1.45; border: none;">
                    ${parseMarkdownToHtml(vocabText)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        ${unit.skills && unit.skills.length > 0 ? `
        <!-- Skills Covered (Whole Unit) -->
        <table width="100%" cellpadding="0" cellspacing="0" border="1" bordercolor="${theme.cardBorderVocab}" bgcolor="${theme.cardBgVocab}" style="width: 100%; border-collapse: collapse; border: 1pt solid ${theme.cardBorderVocab}; background-color: ${theme.cardBgVocab}; margin-bottom: 16pt;">
          <tr bgcolor="${theme.cardHeaderVocab}">
            <td bgcolor="${theme.cardHeaderVocab}" style="background-color: ${theme.cardHeaderVocab}; padding: 6pt 10pt; color: #ffffff; font-size: 9.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; border: none;">
              SKILLS COVERED
            </td>
          </tr>
          <tr>
            <td bgcolor="${theme.cardBgVocab}" style="background-color: ${theme.cardBgVocab}; padding: 10pt 12pt; border: none;">
              ${skillChipsHtml(unit.skills, '#f5d0fe', '#86198f', '0')}
            </td>
          </tr>
        </table>
        ` : ''}
        ${unit.themeTags && unit.themeTags.length > 0 ? `
        <!-- School Theme (Whole Unit) Two-Row Table -->
        <table width="100%" cellpadding="0" cellspacing="0" border="1" bordercolor="#fde047" bgcolor="#fefce8" style="width: 100%; border-collapse: collapse; border: 1pt solid #fde047; background-color: #fefce8; margin-bottom: 16pt;">
          <tr bgcolor="#fef08a">
            <td bgcolor="#fef08a" colspan="${unit.themeTags.length}" style="background-color: #fef08a; padding: 6pt 10pt; color: #713f12; font-size: 9.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; border: none;">
              ✨ SCHOOL THEME MAPPING (WHOLE UNIT)
            </td>
          </tr>
          <tr bgcolor="#fef9c3">
            ${unit.themeTags.map((t) => {
              const { point } = parseThemeTag(t);
              return `<th align="left" bgcolor="#fef9c3" style="padding: 6pt 8pt; color: #713f12; font-size: 9pt; font-weight: bold; text-align: left; border: 1pt solid #fde047; vertical-align: top;">${escapeHtml(point)}</th>`;
            }).join('')}
          </tr>
          <tr>
            ${unit.themeTags.map((t) => {
              const { point, rationale } = parseThemeTag(t);
              const reason = unit.themeTagNotes?.[point] || unit.themeTagNotes?.[t] || rationale || 'Applied across unit curriculum';
              return `<td bgcolor="#fefce8" style="padding: 8pt; color: #451a03; font-size: 9pt; line-height: 1.45; border: 1pt solid #fde047; vertical-align: top;">${parseMarkdownToHtml(reason)}</td>`;
            }).join('')}
          </tr>
        </table>
        ` : ''}
      `;
    }

    if (includeInspectionEvidence) {
      unitsWordHtml += inspectionEvidenceHtml(unit);
    }

    unitsWordHtml += `
        <!-- Unit Lesson Roadmap Table -->
        <table width="100%" cellpadding="8" cellspacing="0" border="1" bordercolor="${theme.tableBorder}" style="width: 100%; border-collapse: collapse; border: 1pt solid ${theme.tableBorder}; font-size: 9.5pt; margin-top: 10pt;">
          <thead>
            <tr bgcolor="${theme.tableHeaderBg}" style="background-color: ${theme.tableHeaderBg}; color: ${theme.tableHeaderText}; font-weight: bold;">
              <th width="8%" align="center" bgcolor="${theme.tableHeaderBg}" style="padding: 8pt 6pt; border: 1pt solid ${theme.tableBorder}; color: ${theme.tableHeaderText}; text-align: center; font-size: 9.5pt;">No.</th>
              <th width="12%" align="left" bgcolor="${theme.tableHeaderBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; color: ${theme.tableHeaderText}; text-align: left; font-size: 9.5pt;">Lesson Topic</th>
              <th width="22%" align="left" bgcolor="${theme.tableHeaderBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; color: ${theme.tableHeaderText}; text-align: left; font-size: 9.5pt;">Learning Objectives</th>
              ${includeActivities ? `<th width="22%" align="left" bgcolor="${theme.tableHeaderBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; color: ${theme.tableHeaderText}; text-align: left; font-size: 9.5pt;">Suggested Activities</th>` : ''}
              ${includeActivities ? `<th width="12%" align="left" bgcolor="${theme.tableHeaderBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; color: ${theme.tableHeaderText}; text-align: left; font-size: 9.5pt;">Differentiation &amp; Support</th>` : ''}
              ${includeResources ? `<th width="16%" align="left" bgcolor="${theme.tableHeaderBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; color: ${theme.tableHeaderText}; text-align: left; font-size: 9.5pt;">Resources</th>` : ''}
              ${includeAssessment ? `<th width="8%" align="center" bgcolor="${theme.tableHeaderBg}" style="padding: 8pt 6pt; border: 1pt solid ${theme.tableBorder}; color: ${theme.tableHeaderText}; text-align: center; font-size: 9.5pt;">Assessment</th>` : ''}
            </tr>
          </thead>
          <tbody>
    `;

    unit.lessons.forEach((l, idx) => {
      const itemLinks = getNormalizedLinks(l, allBlocks);
      let resourcesContent = parseMarkdownToHtml(l.resources || '');
      if (itemLinks.length > 0) {
        const linksText = itemLinks.map(lk => lk.title || lk.externalUrl).join(', ');
        resourcesContent = resourcesContent ? `${resourcesContent}<br/><small style="color: #64748b;">(Links: ${linksText})</small>` : `<small style="color: #64748b;">(Links: ${linksText})</small>`;
      }

      const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';

      unitsWordHtml += `
        <tr bgcolor="${rowBg}" style="background-color: ${rowBg};">
          <td align="center" valign="top" bgcolor="${rowBg}" style="padding: 8pt 6pt; border: 1pt solid ${theme.tableBorder}; vertical-align: top; text-align: center;">
            <div style="background-color: ${theme.tableHeaderBg}; color: #ffffff; padding: 4pt 6pt; font-weight: bold; font-size: 8.5pt; border-radius: 3pt; text-align: center; display: block;">
              L${l.lessonNumber}
            </div>
          </td>
          <td valign="top" bgcolor="${rowBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; font-weight: bold; color: #0f172a; vertical-align: top;">
            ${l.title}
          </td>
          <td valign="top" bgcolor="${rowBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; vertical-align: top;">
            ${parseMarkdownToHtml(l.objectives || '')}${skillChipsHtml(l.skills, '#f5d0fe', '#86198f', '6pt', 'Skills:')}
            ${l.themeTags && l.themeTags.length > 0 ? `
              <div style="margin-top: 8pt;">
                <table width="100%" cellpadding="0" cellspacing="0" border="1" bordercolor="#fde047" bgcolor="#fefce8" style="width: 100%; border-collapse: collapse; border: 1pt solid #fde047; font-size: 8.5pt;">
                  <thead>
                    <tr bgcolor="#fef08a">
                      ${l.themeTags.map((t) => {
                        const { point } = parseThemeTag(t);
                        return `<th align="left" bgcolor="#fef08a" style="padding: 4pt 6pt; color: #713f12; font-weight: bold; text-align: left; border: 1pt solid #fde047;">${escapeHtml(point)}</th>`;
                      }).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    <tr bgcolor="#fefce8">
                      ${l.themeTags.map((t) => {
                        const { point, rationale } = parseThemeTag(t);
                        const reason = l.themeTagNotes?.[point] || l.themeTagNotes?.[t] || rationale || 'Applied in lesson activities';
                        return `<td bgcolor="#fefce8" style="padding: 6pt; color: #451a03; border: 1pt solid #fde047; vertical-align: top; line-height: 1.4;">${parseMarkdownToHtml(reason)}</td>`;
                      }).join('')}
                    </tr>
                  </tbody>
                </table>
              </div>
            ` : ''}
          </td>
          </td>
          ${includeActivities ? `<td valign="top" bgcolor="${rowBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; vertical-align: top;">${parseMarkdownToHtml(l.suggestedActivities || '-')}</td>` : ''}
          ${includeActivities ? `<td valign="top" bgcolor="${rowBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; vertical-align: top;">${parseMarkdownToHtml(l.differentiationAndSupport || '-')}</td>` : ''}
          ${includeResources ? `<td valign="top" bgcolor="${rowBg}" style="padding: 8pt 8pt; border: 1pt solid ${theme.tableBorder}; font-style: italic; vertical-align: top;">${resourcesContent || '-'}</td>` : ''}
          ${includeAssessment ? `
            <td align="center" valign="top" bgcolor="${rowBg}" style="padding: 8pt 6pt; border: 1pt solid ${theme.tableBorder}; vertical-align: top; text-align: center;">
              ${l.assessment ? `
                <div style="background-color: #e0e7ff; color: #3730a3; padding: 4pt 6pt; border-radius: 3pt; font-weight: bold; font-size: 8.5pt; text-align: center; display: block;">
                  ${l.assessment}
                </div>
              ` : '-'}
            </td>
          ` : ''}
        </tr>
      `;
    });

    unitsWordHtml += `
          </tbody>
        </table>
      </div>
    `;
  });

  return `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <title>${block.title}</title>
      <!--[if gte mso 9]>
      <xml>
       <w:WordDocument>
        <w:View>Print</w:View>
        <w:Zoom>100</w:Zoom>
        <w:DoNotOptimizeForCustomXSL/>
       </w:WordDocument>
      </xml>
      <![endif]-->
      <style>
        @page Section1 {
          size: ${pageSize}; /* A4 ${isLandscape ? 'landscape' : 'portrait'} */
          margin: 0.5in 0.5in 0.5in 0.5in; /* NARROW MARGINS: 0.5 inches all sides */
          mso-header-margin: 0.5in;
          mso-footer-margin: 0.5in;
          mso-paper-source: 0;
        }
        div.Section1 {
          page: Section1;
          font-family: ${wordFontFamily};
        }
        body {
          font-family: ${wordFontFamily};
          font-size: 10.5pt;
          color: #0f172a;
          line-height: 1.4;
          background-color: #ffffff;
          margin: 0;
          padding: 0;
        }
        table {
          border-collapse: collapse;
          mso-table-lspace: 0pt;
          mso-table-rspace: 0pt;
        }
        td, th {
          vertical-align: top;
        }
        p, li {
          margin-top: 2pt;
          margin-bottom: 4pt;
        }
      </style>
    </head>
    <body>
      <div class="Section1">
        <!-- Document Header -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16pt; border-bottom: 2pt solid ${theme.tableHeaderBg}; width: 100%;">
          <tr>
            <td style="padding-bottom: 8pt;">
              <h1 style="font-family: ${wordFontFamily}; font-size: 20pt; font-weight: bold; color: #0f172a; margin: 0 0 4pt 0;">${block.title}</h1>
              <div style="font-size: 10.5pt; color: #475569; font-weight: bold;">
                Course / Scheme of Work: <span style="color: #0f172a;">${block.schemeOfWorkData?.title || ''}</span>
              </div>
            </td>
          </tr>
        </table>

        ${unitsWordHtml}
      </div>
    </body>
    </html>
  `;
}
