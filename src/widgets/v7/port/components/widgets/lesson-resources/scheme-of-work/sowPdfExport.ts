/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock } from '../../../../types';
import { parseMarkdownToHtml, getNormalizedLinks, getSchoolBranding } from './sowExportHelpers';
import { SOW_PDF_STYLES } from './sowPdfStyles';
import { appAlert } from '../../../../utils/appDialog';

// --- Open a print-ready PDF export in a new window ---
export function exportSowPdf(block: CurriculumBlock, allBlocks: CurriculumBlock[]): void {
  const units = block.schemeOfWorkData?.units || [];
  if (units.length === 0) return;

  const schoolBranding = getSchoolBranding();
  const schoolName = schoolBranding?.name || '';
  const schoolLogoUrl = schoolBranding?.useCustomImage !== false ? (schoolBranding?.logoUrl || '') : '';

  const printWin = window.open('', '_blank', 'width=1050,height=1000');
  if (!printWin) {
    void appAlert('Pop-up window blocked. Please allow popups to export as PDF.');
    return;
  }

  const unitsPdfHtml = units.map((unit) => {
    const summaryText = unit.summaryOfTopic?.trim() || `**Overview of ${unit.unitTitle}**\nThis unit provides students with a foundational understanding of key concepts, practical activities, and core theoretical principles for **${unit.unitTitle}**.`;
    const priorText = unit.priorKnowledge?.trim() || `* Basic digital literacy and computer usage.\n* Simple problem-solving and logical reasoning skills.\n* Familiarity with standard software tools.`;
    const vocabText = unit.coreVocabulary?.trim() || `* **${unit.unitTitle}**: Primary domain focus.\n* **Algorithm**: Step-by-step procedure to accomplish a task.\n* **Decomposition**: Breaking down complex problems into smaller parts.`;

    const lessonsRows = unit.lessons.map((l) => {
      const itemLinks = getNormalizedLinks(l, allBlocks);
      let resourcesContent = parseMarkdownToHtml(l.resources || '');
      if (itemLinks.length > 0) {
        const linksHtml = itemLinks.map(lk => {
          if (lk.externalUrl) {
            return `<a href="${lk.externalUrl}" target="_blank" style="color: #2563eb; text-decoration: underline;">${lk.title || lk.externalUrl}</a>`;
          }
          return `<span>${lk.title}</span>`;
        }).join(', ');
        resourcesContent = resourcesContent ? `${resourcesContent}<br/><small style="color: #64748b;">(Links: ${linksHtml})</small>` : `<small style="color: #64748b;">(Links: ${linksHtml})</small>`;
      }

      return `
        <tr>
          <td style="text-align: center;"><span class="lesson-num-badge">L${l.lessonNumber}</span></td>
          <td style="font-weight: 700; color: #0f172a;">${l.title}</td>
          <td>${parseMarkdownToHtml(l.objectives || '')}</td>
          <td>${parseMarkdownToHtml(l.suggestedActivities || '-')}</td>
          <td>${parseMarkdownToHtml(l.differentiationAndSupport || '-')}</td>
          <td style="font-style: italic; font-size: 10.5px;">${resourcesContent || '-'}</td>
          <td>${l.assessment ? `<span class="assessment-badge">${l.assessment}</span>` : '-'}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="unit-section">
        <!-- Unit Header Bar -->
        <div class="unit-title-bar">
          <span>${unit.unitTitle}</span>
          <span class="unit-duration-pill">${unit.duration}</span>
        </div>

        <!-- Unit Pedagogy & Topic Overview Grid -->
        <div class="overview-grid">
          <div class="overview-card summary">
            <div class="card-header summary">
              <span>📘 Summary of Topic</span>
            </div>
            <div class="card-body">
              ${parseMarkdownToHtml(summaryText)}
            </div>
          </div>

          <div class="overview-card prior">
            <div class="card-header prior">
              <span>💡 Prior Knowledge Required</span>
            </div>
            <div class="card-body">
              ${parseMarkdownToHtml(priorText)}
            </div>
          </div>

          <div class="overview-card vocab">
            <div class="card-header vocab">
              <span>🏷️ Core Vocabulary</span>
            </div>
            <div class="card-body">
              ${parseMarkdownToHtml(vocabText)}
            </div>
          </div>
        </div>

        <!-- Lesson Roadmap Table -->
        <table class="roadmap-table">
          <thead>
            <tr>
              <th style="width: 7%;">No.</th>
              <th style="width: 17%;">Lesson Topic</th>
              <th style="width: 21%;">Learning Objectives</th>
              <th style="width: 21%;">Suggested Activities</th>
              <th style="width: 14%;">Differentiation & Support</th>
              <th style="width: 10%;">Resources</th>
              <th style="width: 10%;">Assessment</th>
            </tr>
          </thead>
          <tbody>
            ${lessonsRows}
          </tbody>
        </table>
      </div>
    `;
  }).join('');

  const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0);
  const dateFormatted = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const pdfDocumentHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${block.title} - Scheme of Work Roadmap</title>
      <link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-400.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-500.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-600.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-700.css" rel="stylesheet"><link href="${window.location.origin}/vendor/fonts/plus-jakarta-sans/latin-800.css" rel="stylesheet">
      <style>${SOW_PDF_STYLES}</style>
    </head>
    <body>
      <div class="no-print-bar no-print">
        <div>
          <strong style="font-size: 14px;">Scheme of Work Roadmap — PDF Print Preview</strong>
          <span style="font-size: 11px; opacity: 0.8; margin-left: 12px;">Click 'Print / Save as PDF' below to export</span>
        </div>
        <div style="display: flex; gap: 10px;">
          <button onclick="window.print()" class="btn-print">
            🖨️ Print / Save as PDF
          </button>
          <button onclick="window.close()" class="btn-close">
            Close
          </button>
        </div>
      </div>

      <div class="pdf-container">
        <!-- Header Banner -->
        <div class="header-banner">
          <div class="header-banner-row">
            <div>
              <div class="header-badge">Scheme of Work Roadmap</div>
              <h1 class="header-title">${block.title}</h1>
              <div class="header-course">Course: ${block.schemeOfWorkData!.title}</div>
            </div>
            ${schoolLogoUrl ? `<img src="${schoolLogoUrl}" alt="${schoolName || 'School Logo'}" class="header-logo" />` : ''}
          </div>
          <div class="header-meta">
            ${schoolName ? `<span>🏫 ${schoolName}</span>` : ''}
            <span>📅 Date: ${dateFormatted}</span>
            <span>📚 Units: ${units.length}</span>
            <span>📝 Total Lessons: ${totalLessons}</span>
          </div>
        </div>

        <!-- Units -->
        ${unitsPdfHtml}

        <!-- Footer -->
        <div class="footer-note">
          <span>${block.title} &bull; ${block.schemeOfWorkData!.title}</span>
          <span>Generated via AI Studio Curriculum System</span>
        </div>
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 600);
        };
      </script>
    </body>
    </html>
  `;

  printWin.document.open();
  printWin.document.write(pdfDocumentHtml);
  printWin.document.close();
}
