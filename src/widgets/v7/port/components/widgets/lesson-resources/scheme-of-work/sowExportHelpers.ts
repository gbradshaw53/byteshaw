/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock, SchemeOfWorkLesson } from '../../../../types';
import { NormalizedLink } from './types';
import { 
  ClipboardList, HelpCircle, Code, Table, RefreshCw, GitBranch, PenTool, Sparkles, 
  Presentation, AppWindow, Brain, ArrowUpDown, Network, Award, Globe, Download, 
  Upload, PlayCircle, Cloud, Image as ImageIcon, Calendar, CheckSquare, BookOpen, 
  Layers3, Layers, FileText
} from 'lucide-react';
import { getHtmlCardTypeMeta } from '../../../interactive-block/htmlCardTypes';

// School branding lives client-side only (set in School Admin, cached here
// for exports/print views) — same source YearPlannerExportModal reads for
// its own header banner, so the logo is consistent across every exported
// document rather than each export having its own idea of where to find it.
export function getSchoolBranding(): { name?: string; logoUrl?: string; useCustomImage?: boolean } | null {
  try {
    const stored = localStorage.getItem('cs_school_branding');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

// Builds an in-site deep link to a widget block, honouring whatever host/path the
// site is currently served from (dev, staging, prod) instead of a hardcoded domain.
export function buildWidgetDeepLink(blockId: string, opts?: { sowId?: string; sowEdit?: boolean }): string {
  const path = window.location.pathname === '/index.html' ? '/' : window.location.pathname;
  const activeTheme = localStorage.getItem('cs_theme_mode') || 'light';
  const sowSuffix = opts?.sowId ? `&sowId=${opts.sowId}` : '';
  const sowEditSuffix = opts?.sowId && opts?.sowEdit ? '&sowEdit=true' : '';
  return `${window.location.origin}${path}?widget=${blockId}&theme=${activeTheme}${sowSuffix}${sowEditSuffix}`;
}

// Escapes text for safe inline HTML use without any markdown/list
// formatting — parseMarkdownToHtml below is block-level (wraps output in
// <p>/<ul>), which is wrong for a short inline label like a skill chip.
export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// --- Formatting Helper for Markdown to HTML Exports ---
export function parseMarkdownToHtml(text: string): string {
  if (!text) return '';
  let escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');

  const lines = escaped.split('\n');
  let htmlResult = '';

  for (const line of lines) {
    const trimmed = line.trim();
    // Lesson content (objectives/activities/assessment) is just as often
    // authored with a literal "• " bullet character as with markdown
    // "- "/"* ".
    //
    // This used to open a real <ul>/<li> with padding-left carrying the
    // indent. That's correct HTML, but it doesn't survive a paste into
    // OneNote (this export's main destination): OneNote's clipboard-paste
    // sanitizer is well known to strip or rewrite inline CSS — padding
    // and margin included — on pasted markup rather than pass it through,
    // so no padding value on a <ul> reliably shows up as an indent once
    // pasted, however large it's set. Indenting with literal
    // non-breaking spaces baked into the text instead sidesteps that:
    // characters aren't styling, so a paste sanitizer has nothing to
    // strip.
    // Markdown headings (#, ##, ### ... up to ######) were never handled at
    // all — content authored with them (e.g. AI-suggested activities using
    // "##### Starter (10 mins)" to break up a lesson's phases) pasted with
    // the literal "#####" still in the text instead of standing out as a
    // heading. Bold + a little extra top margin reads as a heading in a
    // narrow table cell without needing a real <h1>-<h6> (which some paste
    // targets render at a jarring, cell-breaking font size).
    const headingMatch = trimmed.match(/^#{1,6}\s+(.+)$/);
    if (headingMatch) {
      htmlResult += `<p style="margin: 10px 0 4px 0; font-weight: 800; line-height: 1.4;">${headingMatch[1]}</p>`;
    } else if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      const itemContent = trimmed.substring(2);
      htmlResult += `<p style="margin: 0 0 6px 0; line-height: 1.5;">&nbsp;&nbsp;&nbsp;&nbsp;•&nbsp;${itemContent}</p>`;
    } else if (trimmed.length > 0) {
      htmlResult += `<p style="margin: 4px 0 6px 0; line-height: 1.5;">${trimmed}</p>`;
    }
  }

  return htmlResult || escaped;
}

// --- Helper to identify resource type metadata (label, icon, styling) ---
export function getResourceTypeInfo(link: NormalizedLink, allBlocks: CurriculumBlock[] = []) {
  if (link.type === 'external' || !link.linkToBlockId) {
    return {
      label: 'WEB LINK',
      isLessonPlan: false,
      Icon: Globe,
      badgeClass: 'bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 group-hover:bg-teal-200/80 dark:group-hover:bg-teal-900/80 transition-colors',
      containerClass: 'bg-teal-50/60 dark:bg-teal-950/30 border-teal-200/70 dark:border-teal-800/60 hover:border-teal-400 dark:hover:border-teal-500 hover:bg-teal-100/50 dark:hover:bg-teal-900/40 hover:shadow-xs transition-all duration-200',
      textClass: 'text-teal-800 dark:text-teal-200 hover:text-teal-950 dark:hover:text-teal-100'
    };
  }

  const block = allBlocks.find(b => b.id === link.linkToBlockId);
  const isLessonPlan = block?.type === 'lesson_planner' || (link.title || '').toLowerCase().includes('lesson plan');

  if (isLessonPlan) {
    return {
      label: 'LESSON PLAN',
      isLessonPlan: true,
      Icon: ClipboardList,
      badgeClass: 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 group-hover:bg-amber-200/80 dark:group-hover:bg-amber-900/80 transition-colors',
      containerClass: 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-800/60 hover:border-amber-400 dark:hover:border-amber-500 hover:bg-amber-100/50 dark:hover:bg-amber-900/40 hover:shadow-xs transition-all duration-200',
      textClass: 'text-amber-900 dark:text-amber-200 hover:text-amber-950 dark:hover:text-amber-100'
    };
  }

  let label = 'WIDGET';
  let Icon = Layers;

  if (block) {
    switch (block.type) {
      case 'quiz': label = 'QUIZ'; Icon = HelpCircle; break;
      case 'sandbox': label = 'CODING'; Icon = Code; break;
      case 'notebook': label = 'JUPYTER NOTEBOOK'; Icon = BookOpen; break;
      case 'excel': label = 'SPREADSHEET'; Icon = Table; break;
      case 'recursion': label = 'RECURSION'; Icon = RefreshCw; break;
      case 'flowchart':
      case 'flowgorithm': label = 'FLOWCHART'; Icon = GitBranch; break;
      case 'turtle': label = 'TURTLE GRAPHICS'; Icon = PenTool; break;
      case 'powerpoint':
      case 'ppt_presentation': label = 'PRESENTATION'; Icon = Presentation; break;
      case 'ppt_to_app': label = 'INTERACTIVE APP'; Icon = AppWindow; break;
      case 'computational_thinking': label = 'COMPUTATIONAL THINKING'; Icon = Brain; break;
      case 'bubble_sort': label = 'ALGORITHM'; Icon = ArrowUpDown; break;
      case 'network_topology': label = 'NETWORK SIM'; Icon = Network; break;
      case 'assessment': label = 'ASSESSMENT'; Icon = Award; break;
      case 'downloads': label = 'DOWNLOADS'; Icon = Download; break;
      case 'handin': label = 'HAND-IN'; Icon = Upload; break;
      case 'youtube': label = 'VIDEO'; Icon = PlayCircle; break;
      case 'media': label = 'MEDIA'; Icon = PlayCircle; break;
      case 'onedrive': label = 'ONEDRIVE'; Icon = Cloud; break;
      case 'gallery': label = 'SHOWCASE'; Icon = ImageIcon; break;
      case 'diary': label = 'JOURNAL'; Icon = PenTool; break;
      case 'scheduler':
      case 'weekly_planner': label = 'PLANNER'; Icon = Calendar; break;
      case 'activities': label = 'CHECKLIST'; Icon = CheckSquare; break;
      case 'ai':
      case 'ai_prompter': label = 'AI TUTOR'; Icon = Sparkles; break;
      case 'von_neumann': label = 'CPU SIM'; Icon = Brain; break;
      case 'card_container': label = 'CARD DECK'; Icon = Layers3; break;
      case 'html': {
        if (block.htmlCardType) {
          const meta = getHtmlCardTypeMeta(block.htmlCardType);
          label = meta.label.toUpperCase();
        } else {
          label = 'WEB APP';
        }
        Icon = Globe;
        break;
      }
      default:
        label = block.type ? block.type.replace(/_/g, ' ').toUpperCase() : 'WIDGET';
        Icon = FileText;
        break;
    }
  }

  return {
    label,
    isLessonPlan: false,
    Icon,
    badgeClass: 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 group-hover:bg-indigo-200/80 dark:group-hover:bg-indigo-900/80 transition-colors',
    containerClass: 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-200/70 dark:border-indigo-800/60 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-100/50 dark:hover:bg-indigo-900/40 hover:shadow-xs transition-all duration-200',
    textClass: 'text-indigo-800 dark:text-indigo-200 hover:text-indigo-950 dark:hover:text-indigo-100'
  };
}

// --- Helper to get all combined links for a lesson (legacy single-link fields + new links array) ---
// Order follows the lesson's stored data (legacy fields first, then the `links`
// array in its stored order) so that manual reordering via handleMoveLessonLink
// is respected — this list is no longer force-sorted by resource type.
export function getNormalizedLinks(lesson: SchemeOfWorkLesson, allBlocks: CurriculumBlock[] = []): NormalizedLink[] {
  const list: NormalizedLink[] = [];

  const resolveBlockTitle = (b?: CurriculumBlock) => {
    if (!b) return '';
    if (b.type === 'lesson_planner' && b.lessonPlannerData?.subjectTopic?.trim()) {
      return b.lessonPlannerData.subjectTopic.trim();
    }
    return b.title || '';
  };

  if (lesson.linkToBlockId) {
    const linkedBlock = allBlocks.find(b => b.id === lesson.linkToBlockId);
    list.push({
      id: `legacy-widget-${lesson.linkToBlockId}`,
      type: 'widget',
      title: resolveBlockTitle(linkedBlock) || 'Interactive Widget',
      linkToBlockId: lesson.linkToBlockId
    });
  }

  if (lesson.externalUrl) {
    list.push({
      id: `legacy-external-${lesson.id}`,
      type: 'external',
      title: lesson.externalUrl,
      externalUrl: lesson.externalUrl
    });
  }

  if (lesson.links) {
    lesson.links.forEach(l => {
      if (l.type === 'widget' && l.linkToBlockId === lesson.linkToBlockId) return;
      if (l.type === 'external' && l.externalUrl === lesson.externalUrl) return;
      if (l.type === 'widget' && l.linkToBlockId) {
        const storedTitle = l.title && l.title.trim() ? l.title.trim() : '';
        const liveBlock = allBlocks.find(b => b.id === l.linkToBlockId);
        const liveTitle = resolveBlockTitle(liveBlock);
        list.push({ ...l, title: storedTitle || liveTitle || 'Interactive Widget' });
      } else {
        list.push(l);
      }
    });
  }

  return list;
}
