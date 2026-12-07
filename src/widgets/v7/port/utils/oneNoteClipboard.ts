import { appAlert } from './appDialog';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Shared plumbing for "Copy for OneNote" buttons across widgets: writes rich
// HTML (so OneNote/Word/Outlook/Teams all preserve formatting on paste) with
// a plain-text fallback for browsers without Clipboard API/ClipboardItem
// support. Mirrors the pattern already used by the Scheme of Work export
// (sowExportClipboard.ts) and the Q&A student-response export
// (qaClipboardExport.ts) — centralised here so each widget's export only
// needs to build its own HTML string, not re-implement the clipboard write.
export function writeOneNoteClipboard(html: string, plainText: string, onCopied: () => void): void {
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof window !== 'undefined' && window.ClipboardItem) {
    const clipboardItem = new ClipboardItem({
      'text/html': new Blob([html], { type: 'text/html' }),
      'text/plain': new Blob([plainText], { type: 'text/plain' }),
    });
    navigator.clipboard.write([clipboardItem]).then(() => {
      onCopied();
    }).catch((err) => {
      console.error('Failed to copy for OneNote', err);
      void appAlert('Failed to copy. Please try again.');
    });
  } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(plainText).then(() => {
      onCopied();
    });
  }
}

export function escapeHtml(s: string | undefined | null): string {
  return (s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Builds the same `?widget=<id>` deep link the "Copy Widget URL" button
 * (AdminControlsBar.tsx) generates, for exports that want to embed a
 * clickable "open this widget" link alongside their content. */
export function buildWidgetDeepLink(blockId: string): string {
  const rawPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const pathname = rawPath === '/index.html' ? '/' : rawPath;
  const cleanPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}${cleanPath}?widget=${blockId}`;
}
