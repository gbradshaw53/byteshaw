/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Print-ready CSS for the Scheme of Work PDF export window — split out of
// sowExport.ts (which had grown past 500 lines) so the markup-generation
// logic in sowPdfExport.ts isn't buried under this styling block.
export const SOW_PDF_STYLES = `
  @media print {
    @page {
      size: A4 portrait;
      margin: 10mm 10mm 12mm 10mm;
    }
    body {
      background: #ffffff !important;
      padding: 0 !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .no-print {
      display: none !important;
    }
  }

  body {
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: #f1f5f9;
    color: #0f172a;
    margin: 0;
    padding: 24px;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  .no-print-bar {
    position: sticky;
    top: 0;
    z-index: 999;
    background: #0f172a;
    color: #ffffff;
    padding: 12px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-radius: 12px;
    margin-bottom: 24px;
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.2);
  }

  .btn-print {
    background: #38bdf8;
    color: #0f172a;
    font-weight: 800;
    padding: 8px 18px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .btn-close {
    background: #334155;
    color: #ffffff;
    font-weight: 700;
    padding: 8px 14px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    font-size: 13px;
  }

  .pdf-container {
    max-width: 1050px;
    margin: 0 auto;
    background: #ffffff;
    border-radius: 16px;
    padding: 32px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.06);
  }

  .header-banner {
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: #ffffff;
    padding: 28px 32px;
    border-radius: 14px;
    margin-bottom: 28px;
    position: relative;
    overflow: hidden;
  }

  .header-banner-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
  }

  .header-logo {
    max-height: 52px;
    max-width: 150px;
    object-fit: contain;
    background: #ffffff;
    padding: 6px 10px;
    border-radius: 8px;
    flex-shrink: 0;
  }

  .header-badge {
    display: inline-block;
    background: rgba(255, 255, 255, 0.15);
    color: #e2e8f0;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1px;
    text-transform: uppercase;
    padding: 4px 10px;
    border-radius: 6px;
    margin-bottom: 12px;
  }

  .header-title {
    font-size: 26px;
    font-weight: 800;
    margin: 0 0 6px 0;
    letter-spacing: -0.5px;
    line-height: 1.2;
  }

  .header-course {
    font-size: 14px;
    color: #cbd5e1;
    font-weight: 600;
    margin: 0 0 16px 0;
  }

  .header-meta {
    display: flex;
    gap: 16px;
    font-size: 11px;
    color: #94a3b8;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    padding-top: 14px;
  }

  .unit-section {
    margin-bottom: 36px;
    page-break-inside: avoid;
  }

  .unit-title-bar {
    background: #0f172a;
    color: #ffffff;
    padding: 12px 18px;
    border-radius: 10px;
    font-size: 16px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .unit-duration-pill {
    background: #334155;
    color: #e2e8f0;
    font-size: 11px;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 6px;
    font-family: monospace;
  }

  .overview-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-bottom: 20px;
  }

  .overview-card {
    border-radius: 12px;
    padding: 14px 16px;
    font-size: 11px;
    display: flex;
    flex-direction: column;
  }

  .overview-card.summary {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-top: 4px solid #4f46e5;
  }

  .overview-card.prior {
    background: #fffbeb;
    border: 1px solid #fef3c7;
    border-top: 4px solid #d97706;
  }

  .overview-card.vocab {
    background: #f0fdf4;
    border: 1px solid #d1fae5;
    border-top: 4px solid #059669;
  }

  .card-header {
    font-weight: 800;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 10px;
    padding-bottom: 6px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .card-header.summary { color: #3730a3; border-bottom: 1px solid #e0e7ff; }
  .card-header.prior { color: #92400e; border-bottom: 1px solid #fef3c7; }
  .card-header.vocab { color: #065f46; border-bottom: 1px solid #d1fae5; }

  .card-body {
    color: #334155;
    line-height: 1.55;
    flex: 1;
  }

  .roadmap-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 11px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #cbd5e1;
    margin-top: 12px;
    table-layout: fixed;
  }

  .roadmap-table th {
    background: #0f172a;
    color: #ffffff;
    font-weight: 800;
    text-align: left;
    padding: 10px 12px;
    text-transform: uppercase;
    font-size: 10px;
    letter-spacing: 0.5px;
  }

  .roadmap-table td {
    padding: 10px 12px;
    border-bottom: 1px solid #e2e8f0;
    border-right: 1px solid #f1f5f9;
    vertical-align: top;
    color: #1e293b;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }

  .roadmap-table td:last-child {
    border-right: none;
  }

  .roadmap-table tr:last-child td {
    border-bottom: none;
  }

  .roadmap-table tr:nth-child(even) td {
    background: #f8fafc;
  }

  .lesson-num-badge {
    display: inline-block;
    background: #0f172a;
    color: #ffffff;
    font-weight: 800;
    font-size: 10px;
    padding: 3px 8px;
    border-radius: 6px;
    white-space: nowrap;
  }

  .assessment-badge {
    display: inline-block;
    background: #e0e7ff;
    color: #3730a3;
    font-weight: 700;
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 10.5px;
    border: 1px solid #c7d2fe;
    max-width: 100%;
    white-space: normal;
    word-break: break-word;
  }

  .footer-note {
    margin-top: 32px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: #94a3b8;
    font-weight: 600;
  }
`;
