/**
 * Turns V7 widgets into ByteShaw pages ("plans") for import-v7.ts.
 * Pages with the same key are one page: a second source adds only the
 * widgets that page doesn't have yet (same id, or same content).
 */
import { existsSync, readFileSync } from 'node:fs';
import { BLOCK_FIELDS, BLOCK_TYPES, type CurriculumBlock, type StageKey } from '../src/content/types';
import type { Picture } from './v7Lessons';
import { removeEmails, type RemoteFile } from './v7Assets';
import { convertHtml, convertTabs, rehostData } from './v7Html';

export type V7Block = Record<string, unknown> & { id: string; type: string; title?: string; content?: string; subSection?: string };

export interface PagePlan {
  key: string;
  stage: StageKey;
  section: string;
  title: string;
  blocks: CurriculumBlock[];
  pictures: Map<string, Picture[]>;
  remote: RemoteFile[];
}

/** V7 card decks: their widgets become pages, and the deck links to them. */
export interface DeckSource {
  units?: { id: string; name: string }[];
  unitAllocations?: Record<string, string>;
  containedBlockIds?: string[];
}

/**
 * Never imported, even once ported: they hold pupils' names, photos, staff
 * details or class results, and ByteShaw is a public site.
 */
export const PRIVATE_TYPES = new Set([
  'stars_of_week', 'gallery', 'staff_welcome', 'group_generator', 'name_picker', 'group_work_teams',
  'assessment', 'realtime_exam', 'media', 'markbook',
]);

const known = new Set<string>(BLOCK_TYPES);
export const skipped = new Set<string>();
export const leftOut = new Set<string>();
export const plans: PagePlan[] = [];
export const decks = new Map<string, DeckSource>(); // deck widget id -> its V7 settings
export const lessonPages = new Map<string, string>(); // V7 widget id -> key of its own page

export const missingFiles: string[] = [];

function htmlBlock(b: V7Block, plan: PagePlan): CurriculumBlock {
  const r = convertHtml(b);
  plan.remote.push(...r.remote);
  if (r.pictures.length) plan.pictures.set(r.folder, r.pictures);
  missingFiles.push(...r.missing.map((m) => `${b.title || b.id}: ${m}`));
  return r.block;
}

/** A V7 block as a ByteShaw widget, or null if it isn't ported (or is private). */
/** V7's short description for the widget's card, shown on its icon tile. */
function withDescription(block: CurriculumBlock | null, raw: V7Block): CurriculumBlock | null {
  const d = typeof raw.cardDescription === 'string' ? raw.cardDescription.trim() : '';
  return block && d ? { ...block, cardDescription: d.slice(0, 300) } : block;
}

function convert(raw: V7Block, plan: PagePlan): CurriculumBlock | null {
  // V7's "Copy page" left "(Copy)" on copied widgets; without it a copy matches its original and is dropped.
  const b: V7Block = { ...raw, title: raw.title?.replace(/\s*\(Copy\)\s*$/i, '') };
  if (PRIVATE_TYPES.has(b.type)) {
    leftOut.add(b.type);
    return null;
  }
  if (!known.has(b.type)) {
    skipped.add(b.type);
    return null;
  }
  if (b.type === 'html') {
    return withDescription(htmlBlock(b, plan), b);
  }
  if (b.type === 'tabbed_html') {
    const r = convertTabs(b);
    for (const [folder, pictures] of r.folders) plan.pictures.set(folder, pictures);
    plan.remote.push(...r.remote);
    missingFiles.push(...r.missing.map((m) => `${b.title || b.id}: ${m}`));
    return withDescription(r.block, b);
  }
  if (b.type === 'card_container') decks.set(b.id, b.cardContainerData as DeckSource);
  const { subSection: _s, gridColSpan: _g, gridRowSpan: _r, ...rest } = b;
  const clean = JSON.parse(removeEmails(JSON.stringify(rest))) as CurriculumBlock;
  // GCSE Python Milestone Labs: the school's own units, saved by export-downe.ts (else the default units).
  const config = `.v7-export/gcse_python_config-${b.id}.json`;
  if (b.type === 'gcse_python' && existsSync(config)) {
    const { milestones, timePlan } = JSON.parse(removeEmails(readFileSync(config, 'utf8')));
    clean.gcsePythonData = { milestones, timePlan };
  }
  const r = rehostData({ ...clean, title: clean.title ?? '', content: clean.content ?? '' });
  if (r.pictures.length) plan.pictures.set(r.folder, r.pictures);
  missingFiles.push(...r.missing.map((m) => `${b.title || b.id}: ${m}`));
  return r.block;
}

/** Same kind and title: V7 copies of one widget (e.g. a lesson copied to another class's page) count as one. */
export function sameWidget(a: CurriculumBlock, b: CurriculumBlock): boolean {
  return a.type === b.type && !!a.title && a.title === b.title;
}

/** What a widget is, ignoring its id: two widgets with the same fingerprint are duplicates. */
export function fingerprint(b: CurriculumBlock): string {
  // Only the fields ByteShaw keeps, in a fixed order, so a saved copy matches a fresh one.
  const { id } = b;
  const kept = (BLOCK_FIELDS as readonly string[]).filter((k) => k !== 'id' && k !== 'locked' && (b as unknown as Record<string, unknown>)[k] !== undefined && (b as unknown as Record<string, unknown>)[k] !== '');
  // An HTML widget's pictures sit in a folder named after its id.
  return JSON.stringify(kept.map((k) => [k, (b as unknown as Record<string, unknown>)[k]])).split(`widgets/${id.replace(/[^A-Za-z0-9_-]/g, '_')}/`).join('');
}

/** Adds blocks to the page with this key (creating it), skipping duplicates. */
export function addToPlan(key: string, stage: StageKey, section: string, title: string, blocks: V7Block[]): PagePlan {
  let plan = plans.find((p) => p.key === key);
  if (!plan) {
    plan = { key, stage, section, title, blocks: [], pictures: new Map(), remote: [] };
    plans.push(plan);
  }
  const ids = new Set(plan.blocks.map((b) => b.id));
  const prints = new Set(plan.blocks.map(fingerprint));
  for (const raw of blocks) {
    if (ids.has(raw.id)) continue;
    const b = convert(raw, plan);
    if (!b || prints.has(fingerprint(b)) || plan.blocks.some((x) => sameWidget(x, b))) continue;
    plan.blocks.push(b);
    ids.add(b.id);
    prints.add(fingerprint(b));
  }
  return plan;
}

/** A widget on a page of its own (a lesson), titled by the page instead of the widget. */
export function addLessonPage(group: string, stage: StageKey, section: string, b: V7Block) {
  const key = `${group}/lesson/${b.id}`;
  if (PRIVATE_TYPES.has(b.type) || !known.has(b.type)) {
    convert(b, { key, stage, section, title: '', blocks: [], pictures: new Map(), remote: [] }); // records why it was skipped
    return;
  }
  const plan = addToPlan(key, stage, section, b.title?.trim() || 'Lesson', [b]);
  plan.blocks.forEach((x) => (x.title = ''));
  lessonPages.set(b.id, key);
}

/** "Python Coding / Unit 1: Coding Basics" -> "Unit 1: Coding Basics"; "(Copy)" sub-sections join their original. */
/** "Hardware / CPU" -> "Hardware: CPU"; "Paper 1 - Principles of Computer Science / Data" -> "Paper 1: Data"; "Data Rep." -> "Data Representation". */
export function subSectionTitle(sub: string): string {
  const tidy = (s: string) => s.trim().replace(/^(Data Rep\.?|Data)$/i, 'Data Representation');
  const parts = sub.split('/').map((s) => s.trim()).filter(Boolean);
  const last = tidy(parts.pop()!);
  const parent = parts.pop();
  return parent ? `${tidy(parent.split(' - ')[0])}: ${last}` : last;
}
export function normaliseSubSection(sub: string): string {
  return sub.replace(/\s*\(copy\)\s*$/i, '').trim();
}
