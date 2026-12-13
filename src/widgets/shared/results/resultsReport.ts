/**
 * A pupil's results and feedback from an assessment widget, as something they can keep: formatted text to
 * paste into OneNote, or a Word file to attach in Teams. Made in the browser only: nothing is sent anywhere.
 */

export interface ResultItem {
  question: string;
  /** What the pupil answered ('' = not answered). */
  answer?: string;
  /** true / false when it can be marked; null or undefined when it isn't marked (written answers). */
  correct?: boolean | null;
  /** The right answer or a model answer. */
  expected?: string;
  expectedLabel?: string;
  feedback?: string;
  /** e.g. "3 / 5" */
  marks?: string;
}

export interface ResultSection {
  heading: string;
  /** e.g. "4 / 5 correct" */
  summary?: string;
  items: ResultItem[];
}

export interface ResultsReport {
  title: string;
  /** The kind of activity, e.g. "Assessment". */
  activity: string;
  score?: { got: number; of: number };
  sections: ResultSection[];
  /** A line under the score, e.g. "Written answers aren't marked: compare yours with the model answer." */
  note?: string;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const percent = (r: ResultsReport) => (r.score && r.score.of ? Math.round((r.score.got / r.score.of) * 100) : null);
const when = () => new Date().toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' });
const mark = (i: ResultItem) => (i.correct === true ? '✓ Correct' : i.correct === false ? '✗ Not quite' : i.marks ? i.marks : '');
const answerText = (i: ResultItem) => (i.answer?.trim() ? i.answer : '(not answered)');

function headerLines(r: ResultsReport, name: string): string[] {
  const lines = [`${r.activity} · ${when()}`];
  if (name.trim()) lines.unshift(`Name: ${name.trim()}`);
  if (r.score) lines.push(`Score: ${r.score.got} / ${r.score.of}${percent(r) !== null ? ` (${percent(r)}%)` : ''}`);
  if (r.note) lines.push(r.note);
  return lines;
}

/** Formatted for pasting (OneNote keeps headings, bold and tables). */
export function reportHtml(r: ResultsReport, name = ''): string {
  const cell = 'border:1px solid #cbd5e1;padding:6px 8px;vertical-align:top;';
  const head = `${cell}background:#e2e8f0;font-weight:bold;text-align:left;`;
  const sections = r.sections
    .filter((s) => s.items.length)
    .map((s) => {
      const rows = s.items
        .map((i, n) => {
          const colour = i.correct === true ? '#15803d' : i.correct === false ? '#b91c1c' : '#334155';
          const extra = [i.expected ? `<b>${esc(i.expectedLabel || 'Answer')}:</b> ${esc(i.expected)}` : '', i.feedback ? `<b>Feedback:</b> ${esc(i.feedback)}` : ''].filter(Boolean).join('<br>');
          return `<tr><td style="${cell}">${n + 1}. ${esc(i.question)}</td><td style="${cell}">${esc(answerText(i))}</td><td style="${cell}color:${colour};font-weight:bold;">${esc(mark(i))}</td><td style="${cell}">${extra}</td></tr>`;
        })
        .join('');
      return `<h3 style="margin:14px 0 6px;">${esc(s.heading)}${s.summary ? ` <span style="font-weight:normal;color:#475569;">(${esc(s.summary)})</span>` : ''}</h3>
<table style="border-collapse:collapse;width:100%;font-size:11pt;"><tr><th style="${head}">Question</th><th style="${head}">My answer</th><th style="${head}">Result</th><th style="${head}">Answer and feedback</th></tr>${rows}</table>`;
    })
    .join('\n');
  return `<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt;"><h2 style="margin:0 0 4px;">${esc(r.title)}</h2>${headerLines(r, name).map((l) => `<p style="margin:2px 0;">${esc(l)}</p>`).join('')}${sections}</div>`;
}

/** Plain text (for apps that don't take formatting). */
export function reportText(r: ResultsReport, name = ''): string {
  const out = [r.title, ...headerLines(r, name), ''];
  for (const s of r.sections.filter((x) => x.items.length)) {
    out.push(`${s.heading}${s.summary ? ` (${s.summary})` : ''}`);
    s.items.forEach((i, n) => {
      out.push(`${n + 1}. ${i.question}`, `   My answer: ${answerText(i)}${mark(i) ? `  [${mark(i)}]` : ''}`);
      if (i.expected) out.push(`   ${i.expectedLabel || 'Answer'}: ${i.expected}`);
      if (i.feedback) out.push(`   Feedback: ${i.feedback}`);
    });
    out.push('');
  }
  return out.join('\n');
}

// ---- Word (.docx): a minimal document built here (WordprocessingML in a zip). ----

const x = (s: string) => esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
function run(text: string, opts: { bold?: boolean; size?: number; colour?: string } = {}): string {
  const props = `${opts.bold ? '<w:b/>' : ''}${opts.colour ? `<w:color w:val="${opts.colour}"/>` : ''}${opts.size ? `<w:sz w:val="${opts.size}"/>` : ''}`;
  return text.split('\n').map((line, i) => `${i ? '<w:br/>' : ''}<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ''}<w:t xml:space="preserve">${x(line)}</w:t></w:r>`).join('');
}
const para = (runs: string, after = 80) => `<w:p><w:pPr><w:spacing w:after="${after}"/></w:pPr>${runs}</w:p>`;
const WIDTHS = [3000, 2400, 1300, 3300];
function tc(content: string, width: number, shade?: string): string {
  return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${shade}"/>` : ''}</w:tcPr>${content || para('')}</w:tc>`;
}
function table(s: ResultSection): string {
  const border = '<w:top w:val="single" w:sz="4" w:color="CBD5E1"/><w:left w:val="single" w:sz="4" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="4" w:color="CBD5E1"/><w:right w:val="single" w:sz="4" w:color="CBD5E1"/><w:insideH w:val="single" w:sz="4" w:color="CBD5E1"/><w:insideV w:val="single" w:sz="4" w:color="CBD5E1"/>';
  const header = `<w:tr>${['Question', 'My answer', 'Result', 'Answer and feedback'].map((h, i) => tc(para(run(h, { bold: true }), 0), WIDTHS[i], 'E2E8F0')).join('')}</w:tr>`;
  const rows = s.items
    .map((i, n) => {
      const colour = i.correct === true ? '15803D' : i.correct === false ? 'B91C1C' : '334155';
      const extra = [i.expected ? para(run(`${i.expectedLabel || 'Answer'}: `, { bold: true }) + run(i.expected), 40) : '', i.feedback ? para(run('Feedback: ', { bold: true }) + run(i.feedback), 0) : ''].join('');
      return `<w:tr>${tc(para(run(`${n + 1}. ${i.question}`), 0), WIDTHS[0])}${tc(para(run(answerText(i)), 0), WIDTHS[1])}${tc(para(run(mark(i), { bold: true, colour }), 0), WIDTHS[2])}${tc(extra, WIDTHS[3])}</w:tr>`;
    })
    .join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="10000" w:type="dxa"/><w:tblBorders>${border}</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${WIDTHS.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${header}${rows}</w:tbl>`;
}

export async function reportDocx(r: ResultsReport, name = ''): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const body = [
    para(run(r.title, { bold: true, size: 36 }), 120),
    ...headerLines(r, name).map((l) => para(run(l, { size: 22 }), 40)),
    ...r.sections.filter((s) => s.items.length).flatMap((s) => [para(run(s.heading, { bold: true, size: 28 }) + (s.summary ? run(`  (${s.summary})`, { size: 22, colour: '475569' }) : ''), 80).replace('<w:spacing w:after="80"/>', '<w:spacing w:before="240" w:after="80"/>'), table(s)]),
  ].join('');
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="950" w:bottom="1000" w:left="950" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const zip = new JSZip();
  // Files only (no folder entries), like Word's own files.
  const put = (name: string, data: string) => zip.file(name, data, { createFolders: false });
  put('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  put('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  put('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  put('word/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>');
  put('word/document.xml', document);
  return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

export function reportFileName(r: ResultsReport): string {
  const base = (r.title || r.activity).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Results';
  return `${base} - my results.docx`;
}
