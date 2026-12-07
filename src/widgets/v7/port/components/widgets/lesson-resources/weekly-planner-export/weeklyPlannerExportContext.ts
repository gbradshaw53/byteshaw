/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock, WeeklyPlannerWeek, WeeklyPlannerItem, WeeklyPlannerTerm, WeeklyPlannerTopic } from '../../../../types';
import { ThemeConfig } from './weeklyPlannerExportThemes';

/**
 * Everything the four export-format generators (OneNote, PDF, Word, plain
 * text) need, gathered from WeeklyPlannerExportModal's props/state so these
 * pure HTML/text builders don't have to be component closures.
 */
export interface ExportContext {
  theme: ThemeConfig;
  block: CurriculumBlock;
  selectedWeeks: WeeklyPlannerWeek[];
  completedPlannerItems: string[];
  includeCompletedStatus: boolean;
  includeObjectives: boolean;
  includeLinks: boolean;
  getNormalizedLinks: (item: WeeklyPlannerItem) => any[];
  allBlocks: CurriculumBlock[];
  useTerms: boolean;
  useTopics: boolean;
  terms: WeeklyPlannerTerm[];
  topics: WeeklyPlannerTopic[];
  scopeLabel: string;
}

/**
 * A lesson/day description here is often composed markdown (see
 * weeklyPlannerSowLink.ts, which builds "🎯 **Objectives:**" style
 * section labels, and any SOW field text under it can carry its own
 * "### Starter (10 mins)"-style headings) — the old version of this
 * only turned newlines into <br/>, leaving every ** and # marker
 * showing up literally in the exported document. Handles the markdown
 * this content actually uses: **bold**, *italic*, `code`, #/##/###
 * headings (rendered as bold paragraphs — a plain doc has no h1-h6
 * styling of its own to size a real heading against), and "- " lists.
 */
/**
 * `rich` controls how a "- "/"* "/"• " list line is indented:
 *  - false (default): a plain <p> with a literal non-breaking-space
 *    prefix, because this HTML is also used for the clipboard "Copy for
 *    OneNote" export, and OneNote's paste sanitizer strips/rewrites
 *    inline CSS (padding/margin included) on pasted markup — no <ul>
 *    padding-left reliably survives that trip, only literal characters do.
 *  - true: a real <ul>/<li> with padding-left carrying the indent, the
 *    normal way to build an HTML list — safe wherever this HTML is
 *    rendered directly rather than pasted through OneNote's sanitizer
 *    (e.g. the Graph API "Push to OneNote" export, which creates the page
 *    directly and never touches that sanitizer at all).
 *
 * `accent`, only used when rich=true, turns each "🎯 **Objectives:**"-style
 * section label into a small tinted callout block (background/left-border/
 * text in the export theme's own accent colors) instead of a plain bold
 * line — the same idea as the same-page Objectives box, just applied to
 * every section label rather than only the first one.
 */
export function formatTextContent(raw: string, rich = false, accent?: { bg: string; border: string; text: string }): string {
  if (!raw) return '';
  if (/<[a-z][\s\S]*>/i.test(raw)) {
    return raw;
  }

  const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const parseInline = (text: string): string => {
    let out = escapeHtml(text);
    out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[^*])\*([^*]+?)\*(?!\*)/g, '$1<em>$2</em>');
    out = out.replace(/`([^`]+?)`/g, '<code style="background:#f1f5f9;padding:1px 4px;border-radius:3px;">$1</code>');
    return out;
  };

  const lines = raw.split('\n');
  const htmlParts: string[] = [];

  // Only used when rich=true, to batch consecutive list lines into one
  // real <ul> rather than opening/closing one per line.
  let listItems: string[] = [];
  const flushList = () => {
    if (listItems.length > 0) {
      htmlParts.push(`<ul style="margin:2px 0 6px 0;padding:0 0 0 24px;">${listItems.join('')}</ul>`);
      listItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (rich) flushList();
      continue;
    }

    const headingMatch = line.match(/^#{1,6}\s+(.*)$/);
    if (headingMatch) {
      if (rich) flushList();
      htmlParts.push(`<p style="margin:10px 0 3px;"><strong>${parseInline(headingMatch[1])}</strong></p>`);
      continue;
    }

    // weeklyPlannerSowLink.ts composes each section as an emoji + a fully
    // bold label on its own line ("🎯 **Objectives:**"), not a markdown
    // heading — so headingMatch above never catches it, and it fell into
    // the plain-paragraph branch below with the same tight 2px margin as
    // ordinary body text. That's most of why the whole block read as
    // cramped: every section ("Objectives", "Activities", "Assessment"...)
    // butted straight up against the text above it with no visual
    // separation. Detect "optional icon + a bold span spanning the rest
    // of the line" and give it the same breathing room as a real heading.
    const sectionLabelMatch = line.match(/^(\S+\s+)?\*\*(.+?)\*\*\s*$/);
    if (sectionLabelMatch) {
      if (rich) flushList();
      const icon = sectionLabelMatch[1] ? escapeHtml(sectionLabelMatch[1].trim()) + ' ' : '';
      if (rich && accent) {
        // A light tint background/border here (the same colors the
        // Objectives box already uses) turned out too subtle against a
        // white page to register as "styled" at all — just looked like
        // slightly-off bold text. A solid pill fill in the theme's own
        // darker accent color, white text, reads unambiguously as a label
        // regardless of which theme/colors are in play.
        htmlParts.push(
          `<div style="margin:16px 0 8px 0;"><span style="display:inline-block; padding:4px 14px; background:${accent.text}; border-radius:999px; font-size:9.5pt; font-weight:800; letter-spacing:0.04em; text-transform:uppercase; color:#ffffff;">${icon}${parseInline(sectionLabelMatch[2])}</span></div>`
        );
      } else {
        htmlParts.push(`<p style="margin:10px 0 3px;">${icon}<strong>${parseInline(sectionLabelMatch[2])}</strong></p>`);
      }
      continue;
    }

    // SOW content (and this app's own default planner text, e.g.
    // defaultPlannerData.ts's successCriteria) is just as often authored
    // with a literal "• " bullet character as with markdown "- "/"* ".
    //
    // This used to render as a real <ul>/<li> with padding-left carrying
    // the indent. That's the right way to build a list in HTML, but it
    // doesn't survive the trip into OneNote: pasting goes through
    // OneNote's own clipboard-paste sanitizer, which is well known to
    // strip or rewrite inline CSS on pasted markup (padding/margin
    // included) rather than pass it through — so no padding value on a
    // <ul>, however large, reliably shows up as an indent once pasted.
    // Indenting with literal non-breaking spaces baked into the text
    // instead sidesteps that entirely: characters aren't styling, so a
    // paste sanitizer has nothing to strip.
    const listMatch = line.match(/^[-*•]\s+(.*)$/);
    if (listMatch) {
      if (rich) {
        listItems.push(`<li style="margin-bottom: 7px;">${parseInline(listMatch[1])}</li>`);
      } else {
        htmlParts.push(`<p style="margin:0 0 7px 0;">&nbsp;&nbsp;&nbsp;&nbsp;•&nbsp;${parseInline(listMatch[1])}</p>`);
      }
      continue;
    }

    if (rich) flushList();
    htmlParts.push(`<p style="margin:2px 0;">${parseInline(line)}</p>`);
  }
  if (rich) flushList();

  return htmlParts.join('');
}

export function stripTags(html: string): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').trim();
}

// bgcolor is a legacy HTML *attribute*, not CSS — unlike an inline
// `style="background: ..."`, it tends to survive OneNote's clipboard-paste
// sanitizer even when that strips every other bit of inline styling (see
// formatTextContent above for the same problem with list indentation). It
// can only ever express one flat color though, so a CSS gradient — which
// the sanitizer drops entirely, leaving no background at all rather than
// falling back to anything close — needs a solid stand-in: this pulls the
// first color out of it (or just returns the value unchanged if it was
// already solid).
export function solidColorFallback(bg: string): string {
  const match = bg.match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)/);
  return match ? match[0] : bg;
}

/**
 * A resource link's display text falls back to its raw URL whenever it has
 * no title. The old version just truncated the whole "host/path" string
 * with an ellipsis — fine when the interesting part came first, but a
 * SharePoint/Forms/OneDrive share link puts its host first and its most
 * identifying part last (".../:p:/s/DHC1a2b3c…"), so mid-string truncation
 * consistently cut the link off right as it got to anything useful,
 * leaving something like "downehouseschool.sharepoint.com/:p:/s/DHC…" that
 * tells the reader nothing beyond "this is a SharePoint link".
 *
 * Looks for the last path segment that actually reads as a name (has
 * letters, isn't just a hex-looking id) and shows that alongside the host
 * instead. Falls back to the bare host with no path when nothing in the
 * URL reads as a name — a same-length slice of an opaque token is no more
 * informative than the host on its own, so there's no reason to show one.
 */
export function shortenUrlForDisplay(url: string, maxLen = 42): string {
  if (!url) return '';

  let parsed: URL | null = null;
  try {
    parsed = new URL(url);
  } catch {
    parsed = null;
  }

  if (!parsed) {
    const display = url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');
    return display.length > maxLen ? `${display.slice(0, maxLen - 1)}…` : display;
  }

  const host = parsed.hostname.replace(/^www\./i, '');
  const prettifySegment = (seg: string) =>
    decodeURIComponent(seg).replace(/[-_+]/g, ' ').replace(/\.[a-z0-9]{2,5}$/i, '').trim();

  const segments = parsed.pathname.split('/').filter(Boolean);
  const readableSegment = [...segments].reverse()
    .map(prettifySegment)
    .find((decoded) => /[a-z]{3,}/i.test(decoded) && !/^[0-9a-f]{6,}$/i.test(decoded.replace(/\s+/g, '')));

  const label = readableSegment ? `${host} – ${readableSegment}` : host;
  return label.length > maxLen ? `${label.slice(0, maxLen - 1)}…` : label;
}
