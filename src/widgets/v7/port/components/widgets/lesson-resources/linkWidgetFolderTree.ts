/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of LinkWidgetModal.tsx (which was over the project's 500-line
// convention) — the pure folder-tree building/traversal logic behind the
// "Curriculum Sections" browser, extracted verbatim as standalone
// functions taking the state they used to close over as parameters.

import { CurriculumBlock, SectionConfig } from '../../../types';
import { getWidgetTypeGroupKey } from './widgetLinkTypeOrder';
import { resolveBlockSubSection, splitCategoryPathSegments, getParentCategories, parseCategoryPath } from '../../../utils/sectionUtils';

export interface FolderNode {
  files: CurriculumBlock[];
  folders: Record<string, FolderNode>;
}

// Ensure all candidate blocks are extracted (including any inside Card Decks)
export function getAllCandidateBlocks(blocksList: CurriculumBlock[]): CurriculumBlock[] {
  const list: CurriculumBlock[] = [];
  const seen = new Set<string>();
  const addBlock = (b: CurriculumBlock) => {
    if (!b || !b.id || b.type === 'divider') return;
    if (seen.has(b.id)) return;
    seen.add(b.id);
    list.push(b);
    if (b.cardContainerData?.blocks) {
      b.cardContainerData.blocks.forEach(addBlock);
    }
  };
  blocksList.forEach(addBlock);
  return list;
}

// A category can itself be a "/"- or ">"-delimited path several levels
// deep (e.g. "Paper 2 - Application of Computational Thinking, Algorithms
// and Programming / Sorting Algorithms") — every `parts` entry below is
// pushed through this before building the tree so each segment becomes
// its own folder level, instead of one folder literally named the whole
// path. Without it, several different sub-categories under the same long
// parent name each showed up as their own top-level-looking folder here,
// all truncated down to the same "Paper 2 - Application of..." text —
// indistinguishable duplicates with no way to actually drill into the
// parent to see its real sub-categories. Safe to apply to every part
// (section names, etc. included) since a plain name with no delimiter in
// it just passes through as a single segment.
const expandPathParts = (parts: string[]): string[] => parts.flatMap((p) => splitCategoryPathSegments(p));

interface BuildFolderTreeParams {
  sections: SectionConfig[];
  allPages?: Record<string, CurriculumBlock[]>;
  availableBlocks: CurriculumBlock[];
  currentBlockId: string;
  getBlockPathInfo: (id: string) => string;
}

// Group blocks into a tree structure organized by Section > Category > Subcategory > Unit
export function buildFolderTree({ sections, allPages, availableBlocks, currentBlockId, getBlockPathInfo }: BuildFolderTreeParams): FolderNode {
  const root: FolderNode = { files: [], folders: {} };

  // 1. Pre-seed with all configured Sections and their declared subSections
  // so empty/freshly created categories and sub-categories are fully navigable
  if (sections && Array.isArray(sections)) {
    sections.forEach((sec) => {
      const secName = sec.shortName || sec.title || sec.id;
      if (!root.folders[secName]) {
        root.folders[secName] = { files: [], folders: {} };
      }
      if (sec.subSections && Array.isArray(sec.subSections)) {
        sec.subSections.forEach((subSec) => {
          const parts = expandPathParts([secName, subSec]);
          let curr = root;
          parts.forEach((p) => {
            if (!curr.folders[p]) {
              curr.folders[p] = { files: [], folders: {} };
            }
            curr = curr.folders[p];
          });
        });
      }
    });
  }

  // Helper to add a block to the tree along a path of parts
  const addBlockToTree = (parts: string[], b: CurriculumBlock) => {
    const expanded = expandPathParts(parts);
    let currentFolder = root;
    expanded.forEach((part) => {
      if (!currentFolder.folders[part]) {
        currentFolder.folders[part] = { files: [], folders: {} };
      }
      currentFolder = currentFolder.folders[part];
    });
    if (!currentFolder.files.some((f) => f.id === b.id)) {
      currentFolder.files.push(b);
    }
  };

  // If allPages is passed, index page-by-page using the exact section and subSection
  if (allPages && Object.keys(allPages).length > 0) {
    Object.entries(allPages).forEach(([secId, blocksList]) => {
      const sec = sections.find((s) => s.id === secId || s.title === secId || s.shortName === secId);
      const secName = sec ? sec.shortName || sec.title : secId;
      const pageCandidates = getAllCandidateBlocks(blocksList).filter((b) => b.id !== currentBlockId);

      pageCandidates.forEach((b) => {
        const resolvedCat = resolveBlockSubSection(b.subSection, sec?.subSections || []) || b.subSection || (sec?.generalOverviewName || 'General Overview');
        const rawParts = [secName, resolvedCat];
        addBlockToTree(rawParts, b);
      });
    });
    return root;
  }

  // Fallback if allPages is not passed: use getBlockPathInfo and candidateBlocks
  availableBlocks.forEach((b) => {
    let parts: string[] = [];

    const pathStr = getBlockPathInfo(b.id) || '';
    const cleanPathStr = pathStr.replace(/^\[|\]$/g, '');
    if (cleanPathStr.trim()) {
      parts = cleanPathStr.split(' > ').map((p) => p.trim()).filter(Boolean);
    }

    if (parts.length === 0) {
      let foundSectionName: string | null = null;
      let foundCategoryName: string | null = null;

      if (sections && sections.length > 0) {
        for (const sec of sections) {
          // resolveBlockSubSection() falls back to returning the block's
          // own (trimmed) subSection unchanged whenever nothing in
          // sec.subSections matches it — so it's truthy for virtually
          // every block regardless of which section actually owns that
          // category. Only trust it once we've confirmed its resolved
          // top-level category is genuinely one this section declares.
          const resolvedSub = resolveBlockSubSection(b.subSection, sec.subSections || []);
          const resolvedParent = resolvedSub ? parseCategoryPath(resolvedSub).parentCategory : '';
          const secParents = getParentCategories(sec.subSections || []);
          const belongsToSec = resolvedSub && secParents.some((p) => p.toLowerCase() === resolvedParent.toLowerCase());
          if (belongsToSec) {
            foundSectionName = sec.shortName || sec.title;
            foundCategoryName = resolvedSub;
            break;
          }
        }
      }

      if (foundSectionName && (foundCategoryName || b.subSection)) {
        parts = [foundSectionName, foundCategoryName || b.subSection!];
      } else if (b.subSection) {
        parts = ['Other Sections', b.subSection];
      } else {
        parts = ['Other Sections', 'General Widgets'];
      }
    }

    addBlockToTree(parts, b);
  });

  return root;
}

export function getAllWidgetsInNode(node: FolderNode): CurriculumBlock[] {
  let list = [...node.files];
  for (const sub of Object.values(node.folders)) {
    list = list.concat(getAllWidgetsInNode(sub));
  }
  return list;
}

export function getFolderWidgetCount(node: FolderNode, selectedTypeFilter: string | null): number {
  const matchingFiles = selectedTypeFilter
    ? node.files.filter(b => getWidgetTypeGroupKey(b) === selectedTypeFilter)
    : node.files;
  let count = matchingFiles.length;
  for (const sub of Object.values(node.folders)) {
    count += getFolderWidgetCount(sub, selectedTypeFilter);
  }
  return count;
}
