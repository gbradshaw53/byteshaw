import { CurriculumBlock, LessonPlannerData, LessonPlannerPhaseLink } from '../../../../types';
import { ThemeConfig } from './lessonPlannerExportThemes';
import { buildWidgetDeepLink } from '../scheme-of-work/sowExportHelpers';

// 'portrait' — every page portrait (default, unchanged behaviour).
// 'landscape-phases' — only the Implementation & Phases page (the wide
// table) rotates to landscape; Setup/Intent before it and Adaptive/Impact
// after it stay portrait.
// 'landscape-all' — the whole document is landscape.
export type LessonPlannerPageOrientation = 'portrait' | 'landscape-phases' | 'landscape-all';

export interface LessonPlannerExportContext {
  theme: ThemeConfig;
  block: CurriculumBlock;
  data: LessonPlannerData;
  includeSetup: boolean;
  includeIntent: boolean;
  includePhases: boolean;
  includeAdaptive: boolean;
  includeImpact: boolean;
  allBlocks: CurriculumBlock[];
  pageOrientation: LessonPlannerPageOrientation;
  /** Strips everything that's only useful to the teacher delivering the
   * lesson — the Adaptive Teaching (SEND/stretch/misconceptions) and
   * Impact (Reflection) sections, the Teacher Activity column in the
   * Phases table, and the curriculum-planning notes (End Goal Connections,
   * theme-tag rationale) — so what's left is safe to hand straight to
   * students (e.g. as a printed lesson sheet or a OneNote page shared to a
   * class notebook). Rule-based only for now: it removes teacher-only
   * content, it doesn't rewrite/simplify the wording of what remains. */
  studentFriendly: boolean;
}

/**
 * Shortens a phase link's display label (a widget title or, more often, a
 * long raw external URL) so it can't stretch the Phase & Timing column
 * wider than its defined % width — the on-screen link chips already
 * `truncate` at a fixed pixel width for the same reason, but the export
 * tables had no equivalent, so a long unbroken URL happily won the CSS
 * table layout fight in every export mode (PDF, Word, OneNote) and pushed
 * the whole table off the page/screen.
 */
export function truncateLinkLabel(label: string, maxLen: number = 42): string {
  if (!label || label.length <= maxLen) return label;
  return `${label.slice(0, maxLen - 1)}…`;
}

/**
 * Resolves a phase link's actual clickable target — the same in-site deep
 * link `buildWidgetDeepLink` gives the on-screen "open in new window"
 * buttons for a 'widget' link, or the raw URL (defaulting to https if the
 * user typed one with no protocol) for an 'external' link. Shared by every
 * export mode (PDF, Word, OneNote/paste) so an exported link opens the
 * exact same place clicking it inside the app would, instead of degrading
 * to a plain-text label once it leaves the app.
 */
export function getPhaseLinkHref(link: LessonPlannerPhaseLink): string | undefined {
  if (link.type === 'widget' && link.linkToBlockId) {
    return buildWidgetDeepLink(link.linkToBlockId);
  }
  if (link.type === 'external' && link.externalUrl) {
    const trimmed = link.externalUrl.trim();
    return /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  }
  return undefined;
}

// Splits a phase's links by which column they're actually for —
// `general` (appliesTo undefined, the original whole-phase behaviour and
// every link saved before this field existed) goes in the Phase & Timing
// column same as always; the other three route into the matching
// Teacher/Student/CfU column instead, in every export mode.
export function splitPhaseLinksByTarget(links: LessonPlannerPhaseLink[]) {
  return {
    general: links.filter((l) => !l.appliesTo),
    teacherActivity: links.filter((l) => l.appliesTo === 'teacherActivity'),
    studentActivity: links.filter((l) => l.appliesTo === 'studentActivity'),
    cfu: links.filter((l) => l.appliesTo === 'cfu'),
  };
}

/** Simple helper to escape HTML entities for safety in plain text conversion */
export function escapeHtml(str: string = ''): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** Simple Markdown to HTML parser for line breaks, bold, and bullet points */
export function parseMarkdownToHtml(text: string = ''): string {
  if (!text) return '';

  const escaped = escapeHtml(text);

  // Convert bold **text** -> <strong>text</strong>
  let formatted = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Convert bullet points (lines starting with • or - or *)
  const lines = formatted.split('\n');
  let inList = false;
  let resultHtml = '';

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!inList) {
        inList = true;
        resultHtml += '<ul style="margin: 4px 0 8px 0; padding-left: 20px;">';
      }
      const itemText = trimmed.replace(/^[•\-\*]\s*/, '');
      resultHtml += `<li style="margin-bottom: 3px;">${itemText}</li>`;
    } else {
      if (inList) {
        inList = false;
        resultHtml += '</ul>';
      }
      if (trimmed) {
        resultHtml += `<p style="margin: 0 0 6px 0;">${line}</p>`;
      } else {
        resultHtml += '<br/>';
      }
    }
  });

  if (inList) {
    resultHtml += '</ul>';
  }

  return resultHtml;
}
