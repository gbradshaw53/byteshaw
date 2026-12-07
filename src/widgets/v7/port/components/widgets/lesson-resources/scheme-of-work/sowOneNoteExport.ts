/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock } from '../../../../types';
import { parseMarkdownToHtml, getNormalizedLinks, getSchoolBranding } from './sowExportHelpers';
import { buildWidgetDeepLink, escapeHtml } from '../../../../utils/oneNoteClipboard';
import { appAlert } from '../../../../utils/appDialog';

// --- Copy formatted Scheme of Work to clipboard (rich HTML for OneNote/Word + plain text fallback) ---
export function copySowForOneNote(
  block: CurriculumBlock,
  allBlocks: CurriculumBlock[],
  onCopied: () => void
): void {
  const units = block.schemeOfWorkData?.units || [];
  if (units.length === 0) return;

  const schoolBranding = getSchoolBranding();
  const schoolName = schoolBranding?.name || '';
  const schoolLogoUrl = schoolBranding?.useCustomImage !== false ? (schoolBranding?.logoUrl || '') : '';

  let html = `
    <div style="font-family: 'Segoe UI', Calibri, Arial, sans-serif; color: #0f172a; padding: 16px; background-color: #ffffff; max-width: 1000px;">
      <div style="border-bottom: 3px solid #0f172a; padding-bottom: 12px; margin-bottom: 20px; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;">
        <div>
          ${schoolName ? `<p style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin: 0 0 3px 0;">${schoolName}</p>` : ''}
          <h1 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 4px 0; letter-spacing: -0.5px;">${block.title}</h1>
          <p style="font-size: 13px; color: #475569; margin: 0; font-weight: 600;">Course / Scheme of Work: <strong>${block.schemeOfWorkData!.title}</strong></p>
        </div>
      </div>
  `;

  units.forEach((unit) => {
    const summaryText = unit.summaryOfTopic?.trim() || `**Overview of ${unit.unitTitle}**\nThis unit provides students with a foundational understanding of key concepts, practical activities, and core theoretical principles for **${unit.unitTitle}**.`;
    const priorText = unit.priorKnowledge?.trim() || `* Basic digital literacy and computer usage.\n* Simple problem-solving and logical reasoning skills.\n* Familiarity with standard software tools.`;
    const vocabText = unit.coreVocabulary?.trim() || `* **${unit.unitTitle}**: Primary domain focus.\n* **Algorithm**: Step-by-step procedure to accomplish a task.\n* **Decomposition**: Breaking down complex problems into smaller parts.`;

    html += `
      <div style="margin-bottom: 32px; page-break-inside: avoid;">
        <!-- Unit Section Title Bar -->
        <div style="background-color: #0f172a; color: #ffffff; padding: 10px 16px; border-radius: 6px; font-size: 15px; font-weight: bold; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
          <span>${unit.unitTitle}</span>
          <span style="font-size: 11px; font-weight: normal; opacity: 0.9; background-color: #334155; padding: 3px 8px; border-radius: 4px; font-family: monospace;">${unit.duration}</span>
        </div>

        <!-- Unit Pedagogy & Topic Overview 3-Column Table for OneNote -->
        <table style="width: 100%; border-collapse: separate; border-spacing: 8px; margin-bottom: 16px; table-layout: fixed;">
          <tr>
            <td style="width: 33.3%; vertical-align: top; padding: 0;">
              <div style="background-color: #f8fafc; border: 1px solid #c7d2fe; border-top: 4px solid #4f46e5; border-radius: 10px; padding: 14px;">
                <div style="font-size: 11px; font-weight: 800; color: #3730a3; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; border-bottom: 1px solid #e0e7ff; padding-bottom: 4px;">
                  Summary of Topic
                </div>
                <div style="font-size: 12px; color: #334155; line-height: 1.5;">
                  ${parseMarkdownToHtml(summaryText)}
                </div>
              </div>
            </td>

            <td style="width: 33.3%; vertical-align: top; padding: 0;">
              <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-top: 4px solid #d97706; border-radius: 10px; padding: 14px;">
                <div style="font-size: 11px; font-weight: 800; color: #92400e; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; border-bottom: 1px solid #fef3c7; padding-bottom: 4px;">
                  Prior Knowledge Required
                </div>
                <div style="font-size: 12px; color: #334155; line-height: 1.5;">
                  ${parseMarkdownToHtml(priorText)}
                </div>
              </div>
            </td>

            <td style="width: 33.3%; vertical-align: top; padding: 0;">
              <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-top: 4px solid #059669; border-radius: 10px; padding: 14px;">
                <div style="font-size: 11px; font-weight: 800; color: #065f46; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; border-bottom: 1px solid #d1fae5; padding-bottom: 4px;">
                  Core Vocabulary
                </div>
                <div style="font-size: 12px; color: #334155; line-height: 1.5;">
                  ${parseMarkdownToHtml(vocabText)}
                </div>
              </div>
            </td>
          </tr>
        </table>

        <!-- Unit Lesson Roadmap Table -->
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; border: 1px solid #cbd5e1; table-layout: fixed;">
          <thead>
            <tr style="background-color: #0f172a; color: #ffffff; text-align: left; font-weight: bold;">
              <th style="padding: 10px; border: 1px solid #334155; width: 6%;">No.</th>
              <th style="padding: 10px; border: 1px solid #334155; width: 16%;">Lesson Topic</th>
              <th style="padding: 10px; border: 1px solid #334155; width: 22%;">Learning Objectives</th>
              <th style="padding: 10px; border: 1px solid #334155; width: 22%;">Suggested Activities</th>
              <th style="padding: 10px; border: 1px solid #334155; width: 14%;">Differentiation & Support</th>
              <th style="padding: 10px; border: 1px solid #334155; width: 10%;">Resources</th>
              <th style="padding: 10px; border: 1px solid #334155; width: 10%;">Assessment</th>
            </tr>
          </thead>
          <tbody>
    `;

    unit.lessons.forEach((l, idx) => {
      const itemLinks = getNormalizedLinks(l, allBlocks);
      let resourcesContent = parseMarkdownToHtml(l.resources || '');
      if (itemLinks.length > 0) {
        // Actual clickable <a> tags rather than plain link titles — OneNote/
        // Word/Outlook all preserve real hyperlinks on paste (this whole
        // export already relies on that for its rich-HTML clipboard write),
        // so a resource opens the widget/URL directly from the pasted page
        // instead of just naming it as inert text a teacher has to go find
        // and open separately. A widget link resolves to this app's own
        // `?widget=<id>` deep link (same one "Copy Widget URL" generates);
        // an external link uses its URL as-is.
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
          <td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold; text-align: center; word-wrap: break-word; overflow-wrap: break-word;">
            <span style="display: inline-block; padding: 2px 6px; background-color: #0f172a; color: #ffffff; border-radius: 4px; font-size: 10px;">L${l.lessonNumber}</span>
          </td>
          <td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold; color: #0f172a; word-wrap: break-word; overflow-wrap: break-word;">${l.title}</td>
          <td style="padding: 10px; border: 1px solid #cbd5e1; word-wrap: break-word; overflow-wrap: break-word;">${parseMarkdownToHtml(l.objectives || '')}</td>
          <td style="padding: 10px; border: 1px solid #cbd5e1; word-wrap: break-word; overflow-wrap: break-word;">${parseMarkdownToHtml(l.suggestedActivities || '-')}</td>
          <td style="padding: 10px; border: 1px solid #cbd5e1; word-wrap: break-word; overflow-wrap: break-word;">${parseMarkdownToHtml(l.differentiationAndSupport || '-')}</td>
          <td style="padding: 10px; border: 1px solid #cbd5e1; font-style: italic; word-wrap: break-word; overflow-wrap: break-word;">${resourcesContent || '-'}</td>
          <td style="padding: 10px; border: 1px solid #cbd5e1; word-wrap: break-word; overflow-wrap: break-word;">
            ${l.assessment ? `<span style="display: inline-block; max-width: 100%; padding: 3px 6px; background-color: #e0e7ff; color: #3730a3; border-radius: 4px; font-weight: bold; font-size: 11px; white-space: normal; word-break: break-word;">${l.assessment}</span>` : '-'}
          </td>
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

  // Format plain text fallback payload
  const plainText = units.map(u => {
    const sText = u.summaryOfTopic?.trim() || `Overview of ${u.unitTitle}`;
    const pText = u.priorKnowledge?.trim() || `Basic digital literacy...`;
    const vText = u.coreVocabulary?.trim() || `Core concepts...`;
    const lessonsText = u.lessons.map(l =>
      `L${l.lessonNumber}: ${l.title}\n  - Objectives: ${l.objectives}\n  - Suggested Activities: ${l.suggestedActivities || 'N/A'}\n  - Differentiation & Support: ${l.differentiationAndSupport || 'N/A'}\n  - Resources: ${l.resources || 'N/A'}\n  - Assessment: ${l.assessment || 'N/A'}`
    ).join('\n\n');

    return `=== UNIT: ${u.unitTitle} (${u.duration}) ===\n\n[ SUMMARY OF TOPIC ]\n${sText}\n\n[ PRIOR KNOWLEDGE REQUIRED ]\n${pText}\n\n[ CORE VOCABULARY ]\n${vText}\n\n[ LESSON ROADMAP ]\n${lessonsText}`;
  }).join('\n\n=========================================\n\n');

  if (navigator.clipboard && window.ClipboardItem) {
    const clipboardItem = new ClipboardItem({
      'text/html': new Blob([html], { type: 'text/html' }),
      'text/plain': new Blob([plainText], { type: 'text/plain' }),
    });
    navigator.clipboard.write([clipboardItem]).then(() => {
      onCopied();
    }).catch(err => {
      console.error('Failed to copy to clipboard', err);
      void appAlert('Failed to copy for OneNote. Please try again.');
    });
  } else {
    navigator.clipboard.writeText(plainText).then(() => {
      onCopied();
    });
  }
}
