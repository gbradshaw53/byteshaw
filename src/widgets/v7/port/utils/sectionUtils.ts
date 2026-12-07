/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock } from '../types';

/**
 * Whether a block with this id lives anywhere in this list — including
 * nested inside a Card Container's own blocks, not just at the top level.
 * A plain `blocks.some(b => b.id === targetId)` (used in a few places that
 * predate Card Containers, e.g. resolving which Section a widget lives in)
 * silently misses anything filed inside a card deck, which then falls back
 * to "uncategorized"/a hardcoded default Section elsewhere — this is the
 * one to use instead wherever that matters (moving/duplicating a widget,
 * or anything else keyed on which Section actually owns it).
 */
export function blockTreeContainsId(blocks: CurriculumBlock[] | undefined, targetId: string): boolean {
  if (!Array.isArray(blocks)) return false;
  for (const b of blocks) {
    if (b.id === targetId) return true;
    if (b.cardContainerData?.blocks && blockTreeContainsId(b.cardContainerData.blocks, targetId)) return true;
  }
  return false;
}

/**
 * Parses a category string into a parent category and optional sub-category.
 * E.g., "Planning / Induction" -> { parentCategory: "Planning", subCategory: "Induction" }
 * "Planning > Induction" -> { parentCategory: "Planning", subCategory: "Induction" }
 * "Algorithms" -> { parentCategory: "Algorithms", subCategory: null }
 */
export function parseCategoryPath(category?: string | null): { parentCategory: string; subCategory: string | null } {
  if (!category || !category.trim()) {
    return { parentCategory: '', subCategory: null };
  }
  const trimmed = category.trim();
  // Support either "/" or ">" as a hierarchy delimiter. "/" and ">" only count
  // as delimiters when surrounded by whitespace (as every real category path
  // is written, e.g. "Planning / Induction") — otherwise a category name that
  // legitimately contains one of these characters, like "A/B Testing", would
  // get silently split into a fake parent/child pair. "❯" is never used in a
  // real category name, so it always acts as a delimiter.
  const parts = trimmed.split(/\s+[\/>]\s+|❯/);
  if (parts.length > 1 && parts[0].trim() && parts.slice(1).join(' / ').trim()) {
    return {
      parentCategory: parts[0].trim(),
      subCategory: parts.slice(1).join(' / ').trim(),
    };
  }
  return { parentCategory: trimmed, subCategory: null };
}

/**
 * Formats a parent category and sub-category into a standard category path.
 */
export function formatCategoryPath(parent: string, sub?: string | null): string {
  const p = parent.trim();
  const s = sub ? sub.trim() : '';
  if (p && s) return `${p} / ${s}`;
  return p || s || '';
}

/**
 * Extracts unique top-level parent categories from a list of category paths.
 */
export function getParentCategories(subSections: string[] = []): string[] {
  const parents = new Set<string>();
  for (const sec of subSections) {
    if (!sec || !sec.trim()) continue;
    const { parentCategory } = parseCategoryPath(sec);
    if (parentCategory) parents.add(parentCategory);
  }
  return Array.from(parents);
}

/**
 * Gets all child sub-category names belonging to a specific parent category.
 */
export function getChildSubCategories(parentCategory: string, subSections: string[] = []): string[] {
  const pLower = parentCategory.trim().toLowerCase();
  const children = new Set<string>();
  for (const sec of subSections) {
    if (!sec || !sec.trim()) continue;
    const { parentCategory: p, subCategory: s } = parseCategoryPath(sec);
    if (p.toLowerCase() === pLower && s) {
      children.add(s);
    }
  }
  return Array.from(children);
}

/**
 * Resolves a block's subSection against the valid subSections list for a year group,
 * handling exact matches, parent category fallbacks, and case-insensitivity.
 */
export const resolveBlockSubSection = (
  blockSubSection: string | undefined,
  currentSubSections: string[] = []
): string | undefined => {
  if (!blockSubSection) return undefined;
  const trimmed = blockSubSection.trim();
  if (!trimmed) return undefined;
  if (!currentSubSections || currentSubSections.length === 0) return trimmed;

  // 1. Exact match against full string
  if (currentSubSections.includes(trimmed)) return trimmed;

  // 2. Case-insensitive exact match against full string
  const lowerSubSec = trimmed.toLowerCase();
  const exactCaseInsensitive = currentSubSections.find(s => s.trim().toLowerCase() === lowerSubSec);
  if (exactCaseInsensitive) return exactCaseInsensitive;

  // 3. Match against parent category while preserving any sub-category suffix
  const { parentCategory } = parseCategoryPath(trimmed);
  if (parentCategory) {
    const parentMatch = currentSubSections.find(
      s => s.trim().toLowerCase() === parentCategory.toLowerCase()
    );
    if (parentMatch) {
      // Keep the " / " exactly as written: trimming it to "/ Child" broke
      // the whitespace-delimited split, so the widget belonged nowhere and
      // vanished (e.g. "Data Rep. / Numbers" when only "Data Rep." is listed).
      return `${parentMatch}${trimmed.slice(parentCategory.length)}`;
    }
  }

  return trimmed;
};

/**
 * Whether a block's subSection is exactly the given category path, or nested
 * anywhere underneath it (e.g. "Algorithms / Sorting / Bubble Sort" is a
 * descendant of "Algorithms / Sorting"). Case-insensitive and segment-aware.
 *
 * This is the correct test for "does this block belong to this category (or
 * one of its sub-category folders)" — used when deleting, renaming,
 * duplicating, or moving a category's widgets. resolveBlockSubSection() is
 * NOT a substitute for this: it always falls back to returning the block's
 * own (trimmed) subSection when nothing better matches, so it never returns
 * undefined for a non-empty subSection — checking `!== undefined` against it
 * is a tautology that matches every block, not just ones under this path.
 */
export function isBlockUnderCategoryPath(blockSubSection: string | undefined, categoryPath: string): boolean {
  if (!blockSubSection || !blockSubSection.trim()) return false;
  const blockSegs = splitCategoryPathSegments(blockSubSection).map(s => s.toLowerCase());
  const pathSegs = splitCategoryPathSegments(categoryPath).map(s => s.toLowerCase());
  if (pathSegs.length === 0 || blockSegs.length < pathSegs.length) return false;
  return pathSegs.every((seg, i) => blockSegs[i] === seg);
}

/**
 * Splits a category path string into every segment, at any depth, using
 * "/" or ">" as the hierarchy delimiter — "Algorithms / Sorting / Advanced"
 * -> ["Algorithms", "Sorting", "Advanced"]. Unlike parseCategoryPath (which
 * only ever separates a first segment from "everything else"), this is what
 * lets a sub-category folder itself contain further sub-category folders,
 * to whatever depth a teacher nests them.
 */
export function splitCategoryPathSegments(category?: string | null): string[] {
  if (!category || !category.trim()) return [];
  // Keep this delimiter rule identical to parseCategoryPath above: "/" and
  // ">" only split when surrounded by whitespace, so a literal slash inside
  // a category's own name isn't mistaken for hierarchy nesting.
  return category
    .split(/\s+[\/>]\s+|❯/)
    .map(s => s.trim())
    .filter(Boolean);
}

/**
 * Partitions blocks that fall under a given category path (which may
 * itself already be several levels deep, e.g. "Algorithms / Sorting") into:
 * - rootBlocks: blocks assigned directly at that path (no further nesting)
 * - subCategoryGroups: blocks grouped by the *immediate next* path segment
 *   only — each group's `blocks` still includes everything filed anywhere
 *   underneath it, so a caller can recurse (passing the group's fullPath
 *   back in as the new parentCategoryPath) to reveal further nested
 *   sub-category folders, to any depth.
 */
export function groupBlocksBySubCategory(
  parentCategoryPath: string,
  blocks: CurriculumBlock[] = [],
  declaredChildCategories: string[] = []
): {
  rootBlocks: CurriculumBlock[];
  subCategoryGroups: { subCategoryName: string; fullPath: string; blocks: CurriculumBlock[] }[];
} {
  const parentSegments = splitCategoryPathSegments(parentCategoryPath);
  const parentSegmentsLower = parentSegments.map(s => s.toLowerCase());
  const rootBlocks: CurriculumBlock[] = [];
  const groupMap = new Map<string, { subCategoryName: string; fullPath: string; blocks: CurriculumBlock[] }>();

  const matchesPrefix = (segs: string[]): boolean => {
    if (segs.length < parentSegments.length) return false;
    for (let i = 0; i < parentSegments.length; i++) {
      if (segs[i].toLowerCase() !== parentSegmentsLower[i]) return false;
    }
    return true;
  };

  // Pre-seed with any declared child categories one level directly below
  // this path, so a teacher's freshly-created empty sub-folder still shows
  // up before any widget is filed in it.
  for (const declared of declaredChildCategories) {
    const segs = splitCategoryPathSegments(declared);
    if (matchesPrefix(segs) && segs.length === parentSegments.length + 1) {
      const childName = segs[parentSegments.length];
      const key = childName.toLowerCase();
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          subCategoryName: childName,
          fullPath: [...parentSegments, childName].join(' / '),
          blocks: [],
        });
      }
    }
  }

  for (const block of blocks) {
    const segs = splitCategoryPathSegments(block.subSection);
    if (matchesPrefix(segs) && segs.length > parentSegments.length) {
      const childName = segs[parentSegments.length];
      const key = childName.toLowerCase();
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          subCategoryName: childName,
          fullPath: [...parentSegments, childName].join(' / '),
          blocks: [],
        });
      }
      groupMap.get(key)!.blocks.push(block);
    } else {
      rootBlocks.push(block);
    }
  }

  return {
    rootBlocks,
    subCategoryGroups: Array.from(groupMap.values()),
  };
}

/**
 * Known default GCSE Python units mapping for Lessons 1-32.
 * Matches the exact subSections configured in yearGroupsData.json.
 */
export const GCSE_PYTHON_UNIT_MAPPINGS: { name: string; lessons: number[] }[] = [
  { name: 'Unit 1: Coding Basics (Wks 1–3)', lessons: [1, 2, 3] },
  { name: 'Unit 2: Selection (Wks 4–7)', lessons: [4, 5, 6, 7] },
  { name: 'Unit 3: Iteration (Wks 8–10)', lessons: [8, 9, 10] },
  { name: 'Unit 4: Validation (Wks 11–12)', lessons: [11, 12] },
  { name: 'Unit 5: Strings (Wks 13–20)', lessons: [13, 14, 15, 16, 17, 18] },
  { name: 'Unit 6: Functions (Wks 21–22)', lessons: [19, 20, 21, 22] },
  { name: 'Unit 7: Lists & Algorithms (Wks 23–30)', lessons: [23, 24, 25, 26, 27, 28, 29] },
  { name: 'Unit 8: File Handling & Capstone (Wks 31–33)', lessons: [30, 31, 32] },
];

/**
 * Resolves a unit or sub-category name for a block if it belongs to a Card Deck
 * with configured unitAllocations or is one of the GCSE Python milestone lessons.
 */
export function getUnitSubCategoryForBlock(
  block: CurriculumBlock,
  allCandidateBlocks: CurriculumBlock[] = []
): string | null {
  if (!block || !block.id) return null;

  // If block's subSection is already categorized into a sub-category or unit, do not append another unit
  if (block.subSection && (block.subSection.includes('/') || block.subSection.includes('>') || /\bUnit\s*\d/i.test(block.subSection))) {
    return null;
  }

  // 1. Check if any card_container in allCandidateBlocks contains this block and has it assigned to a unit
  for (const candidate of allCandidateBlocks) {
    if (candidate.type === 'card_container' && candidate.cardContainerData) {
      const { units, unitAllocations, containedBlockIds, blocks } = candidate.cardContainerData;
      const isContained =
        (containedBlockIds && containedBlockIds.includes(block.id)) ||
        (blocks && blocks.some((b) => b.id === block.id));

      if (isContained && units && unitAllocations && unitAllocations[block.id]) {
        const unitId = unitAllocations[block.id];
        const unit = units.find((u) => u.id === unitId);
        if (unit) return unit.name;
      }
    }
  }

  // 2. Check if this block is a GCSE Python lesson
  const isGcseLessonId = block.id.startsWith('gcse-py-l');
  const isGcseLessonTitle = (block.subSection === 'Python Coding' || !block.subSection) && /Lesson\s*0?(\d+)/i.test(block.title || '');

  if (isGcseLessonId || isGcseLessonTitle) {
    const idMatch = block.id.match(/gcse-py-l0?(\d+)/);
    const titleMatch = (block.title || '').match(/Lesson\s*0?(\d+)/i);
    const numStr = idMatch ? idMatch[1] : titleMatch ? titleMatch[1] : null;
    if (numStr) {
      const lessonNum = parseInt(numStr, 10);
      const foundUnit = GCSE_PYTHON_UNIT_MAPPINGS.find((u) => u.lessons.includes(lessonNum));
      if (foundUnit) return foundUnit.name;
    }
  }

  return null;
}

