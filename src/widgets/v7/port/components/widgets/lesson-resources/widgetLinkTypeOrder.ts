/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock } from '../../../types';
import { HTML_CARD_TYPES, HtmlCardType } from '../../interactive-block/htmlCardTypes';
import { getWidgetMetadata } from '../../interactive-block/widgetMetadata';
import { getWidgetIcon } from '../../../utils/widgetUtils';

/**
 * Lets a teacher order the widgets shown in the "link a widget" picker
 * (LinkWidgetModal, reused by the Lesson Planner, Scheme of Work, Card
 * Deck, Learning Path, Scheduler and Weekly Planner) by widget type instead
 * of just insertion order — e.g. Presentations before Apps before
 * Starters. Every widget carries its own Widget Type (App/Presentation/
 * Notes/Starter/Quiz/Media/Coding/Diagram, set in Card Styling & Widget
 * Options — defaults to App if never chosen), regardless of the block's
 * underlying implementation type, so this always groups into exactly
 * those 8 buckets. The chosen order is a per-browser preference (not
 * curriculum data), shared across every place the picker appears.
 */

const STORAGE_KEY = 'cs_widget_link_type_order';

// Seed order for the HTML sub-types specifically, since they're the
// clearest, most common case (a teacher picking between several HTML
// widgets) — everything else falls back to first-seen order until the
// teacher customizes it.
const DEFAULT_HTML_GROUP_ORDER = ['coding', 'app', 'presentation', 'starter', 'notes', 'quiz', 'media', 'diagram', 'planner', 'calculator', 'file']
  .map((id) => `html:${id}`);

export function getDefaultCardTypeForBlock(block: CurriculumBlock): HtmlCardType {
  if (block.htmlCardType) return block.htmlCardType;

  // `|| ''` alone isn't a safe string guard — it only catches falsy
  // values (undefined/null/''), not a truthy NON-string (some widget
  // types store non-string data in these fields). That let a single
  // block with e.g. object-typed `content` crash every "link a widget"
  // picker (Card Deck, Lesson Planner, Scheme of Work, Learning Path,
  // Scheduler, Weekly Planner all share this function) with
  // "TypeError: ... .toLowerCase is not a function" for the WHOLE list,
  // not just that one block.
  const asString = (v: unknown) => (typeof v === 'string' ? v : '');
  const title = asString(block.title).toLowerCase();
  const subSec = asString(block.subSection).toLowerCase();
  const content = asString(block.content).toLowerCase();
  const sbTitle = asString(block.sandboxData?.title).toLowerCase();
  const sbLang = asString(block.sandboxData?.language).toLowerCase();

  // Smart keyword inference for coding widgets
  if (
    title.includes('python') || title.includes('coding') || title.includes('script') || title.includes('programming') || title.includes('code lab') ||
    subSec.includes('python') || subSec.includes('coding') || subSec.includes('programming') ||
    content.includes('python') || sbLang.includes('python') || sbTitle.includes('python')
  ) {
    return 'coding';
  }

  switch (block.type) {
    case 'sandbox':
    case 'notebook':
    case 'turtle':
    case 'flowgorithm':
    case 'robot_game':
    case 'gcse_python':
    case 'microbit':
    case 'text_adventure':
    case 'tile_adventure':
    case 'hex_clash':
    case 'office_balloon':
    case 'queue_ds':
    case 'data_structures_exam':
    case 'aqa_paper1_2027':
      return 'coding';
    case 'quiz':
    case 'assessment':
    case 'past_exams':
    case 'realtime_exam':
    case 'script_marking':
      return 'quiz';
    case 'ppt_presentation':
    case 'powerpoint':
      return 'presentation';
    case 'youtube':
    case 'media':
      return 'media';
    case 'curriculum_map':
    case 'flowchart':
    case 'network_topology':
    case 'von_neumann':
    case 'recursion':
    case 'bubble_sort':
      return 'diagram';
    case 'lesson_planner':
    case 'weekly_planner':
    case 'year_planner':
    case 'scheme_of_work':
    case 'scheduler':
    case 'learning_path':
    case 'revision_planner':
      return 'planner';
    case 'excel':
      return 'calculator';
    case 'downloads':
    case 'links':
    case 'onedrive':
    case 'handin':
      return 'file';
    case 'hero':
    case 'text':
    case 'spotlight':
    case 'diary':
    case 'computational_thinking':
    case 'resources':
      return 'notes';
    default:
      return 'app';
  }
}

// Every block has an assignable Widget Type (block.htmlCardType or derived
// from block.type), so widgets always land in their natural bucket (e.g.
// Python sandbox / GCSE Python in Coding, Quizzes in Quiz, etc.).
export function getWidgetTypeGroupKey(block: CurriculumBlock): string {
  return `html:${getDefaultCardTypeForBlock(block)}`;
}

// Backward-compatible with a stray `block:*` group key from a saved
// per-browser order predating this change — getWidgetTypeGroupKey itself
// never produces one anymore, but buildEffectiveTypeOrder reads whatever
// was in localStorage before filtering it against what's present now.
export function getWidgetTypeGroupLabel(groupKey: string, allBlocks: CurriculumBlock[]): string {
  if (groupKey.startsWith('html:')) {
    const cardType = groupKey.slice(5) as HtmlCardType;
    return HTML_CARD_TYPES.find((t) => t.id === cardType)?.label || cardType;
  }
  const type = groupKey.slice('block:'.length);
  const sample = allBlocks.find((b) => b.type === type) || ({ type } as CurriculumBlock);
  return getWidgetMetadata(type, sample).label;
}

export function getWidgetTypeGroupIcon(groupKey: string) {
  if (groupKey.startsWith('html:')) {
    const cardType = groupKey.slice(5) as HtmlCardType;
    return HTML_CARD_TYPES.find((t) => t.id === cardType)?.icon || HTML_CARD_TYPES[0].icon;
  }
  return getWidgetIcon(groupKey.slice('block:'.length));
}

function loadSavedOrder(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function saveWidgetTypeOrder(order: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  } catch (err) {
    console.warn('[Widget Link Order] Failed to save preference:', err);
  }
}

/**
 * Combines the teacher's saved order (if any) with whatever type groups are
 * actually present right now, in a stable, sensible way: saved order first
 * (dropping any groups no longer present), then any newly-seen groups
 * appended — HTML sub-types in their default sequence, everything else in
 * first-seen order.
 */
export function buildEffectiveTypeOrder(presentGroupKeys: string[]): string[] {
  const present = new Set(presentGroupKeys);
  const saved = loadSavedOrder().filter((k) => present.has(k));
  const seen = new Set(saved);

  const remaining = presentGroupKeys.filter((k) => !seen.has(k));
  remaining.sort((a, b) => {
    const ai = DEFAULT_HTML_GROUP_ORDER.indexOf(a);
    const bi = DEFAULT_HTML_GROUP_ORDER.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0; // preserve first-seen order for everything else
  });

  return [...saved, ...remaining];
}

export function sortBlocksByTypeOrder<T extends CurriculumBlock>(blocks: T[], order: string[]): T[] {
  const indexOf = (block: CurriculumBlock) => {
    const idx = order.indexOf(getWidgetTypeGroupKey(block));
    return idx === -1 ? order.length : idx;
  };
  return [...blocks].sort((a, b) => {
    const diff = indexOf(a) - indexOf(b);
    if (diff !== 0) return diff;
    return (typeof a.title === 'string' ? a.title : '').localeCompare(typeof b.title === 'string' ? b.title : '');
  });
}
