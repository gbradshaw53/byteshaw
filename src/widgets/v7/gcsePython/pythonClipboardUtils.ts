/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { highlightPythonForClipboard } from '../python/PythonCodeEditor';

// Inline styles only — a pasted clipboard blob (OneNote, Word, Outlook) has
// none of this app's stylesheet loaded, so anything not set inline
// (background, font, line spacing) would be lost or fall back to the
// target app's own default paragraph style.
function codeBlockHtml(code: string): string {
  const highlightedLines = highlightPythonForClipboard(code).split('\n');
  const htmlLines = highlightedLines.map((line) => line || '&nbsp;').join('<br>');
  return `<div style="background-color:#0A0F1C;color:#E4E9F2;font-family:Consolas,'Courier New',monospace;font-size:12px;line-height:20px;padding:12px;border-radius:6px;white-space:pre;">${htmlLines}</div>`;
}

async function writeClipboardHtml(html: string, plainText: string): Promise<boolean> {
  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plainText], { type: 'text/plain' }),
        }),
      ]);
      return true;
    }
  } catch (err) {
    console.warn('[GCSE Python] Rich clipboard copy failed, falling back to plain text:', err);
  }

  // Fallback for browsers without ClipboardItem/HTML clipboard support —
  // plain code only, no formatting, but still gets the text into OneNote.
  try {
    await navigator.clipboard.writeText(plainText);
    return true;
  } catch (err) {
    console.warn('[GCSE Python] Clipboard write failed entirely:', err);
    return false;
  }
}

/**
 * Copies one exercise's Python code to the clipboard as BOTH syntax-
 * highlighted HTML and plain text in a single write, so a rich-text target
 * (OneNote, Word, Outlook) picks up the coloured/monospaced version on
 * paste while a plain-text target still gets the raw code. OneNote reads
 * the standard `text/html` clipboard entry on paste — there's no OneNote-
 * specific API involved, this is the same mechanism any "copy formatted
 * code" feature relies on.
 */
export async function copyCodeForOneNote(code: string): Promise<boolean> {
  return writeClipboardHtml(codeBlockHtml(code), code);
}

/** One exercise's title + the code to copy alongside it in a module dump. */
export interface ModuleCodeItem {
  title: string;
  code: string;
}

/**
 * Copies every exercise's code in a completed module in one go — each
 * exercise gets its title as a heading followed by its highlighted code
 * block, in order, so a fully-solved module can be pasted into OneNote as
 * one continuous page instead of copying each exercise one at a time.
 */
export async function copyModuleCodeForOneNote(moduleTitle: string, items: ModuleCodeItem[]): Promise<boolean> {
  const sections = items
    .filter((item) => item.code.trim() !== '')
    .map(
      (item) =>
        `<h4 style="font-family:Segoe UI,Arial,sans-serif;color:#E4E9F2;background-color:#121A2B;margin:16px 0 4px 0;padding:6px 10px;border-radius:4px;">${escapeHtmlHeading(item.title)}</h4>${codeBlockHtml(item.code)}`
    );
  if (sections.length === 0) return false;

  const html = `<div>${sections.join('')}</div>`;
  const plainText = items
    .filter((item) => item.code.trim() !== '')
    .map((item) => `# ${item.title}\n${item.code}`)
    .join('\n\n');

  return writeClipboardHtml(html, plainText);
}

function escapeHtmlHeading(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
