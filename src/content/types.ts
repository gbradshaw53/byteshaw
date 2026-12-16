/**
 * Content model shared by the browser and the server (server/ imports this
 * file too). A page is a list of blocks ("widgets"). Block fields follow
 * CompshawV7's CurriculumBlock names (content, youtubeId, quizData,
 * dictionaryData, webLinks, binaryConverterData, ...) so V7 widgets can be
 * ported across without reshaping their data.
 */

export const STAGE_IDS = ['ks3', 'gcse', 'alevel'] as const;
export type StageKey = (typeof STAGE_IDS)[number];

import type { PageCard } from './pageCard';
import type { PageTheme } from './pageTheme';
import type { FlowchartData } from './flowchart';
import { V7_BLOCK_TYPES, V7_DATA_FIELDS, type V7WidgetFields } from './v7Fields';

export const BLOCK_TYPES = [
  'text',
  'image',
  'youtube',
  'divider',
  'callout',
  'quiz',
  'code',
  'dictionary',
  'links',
  'bubble_sort',
  'binary_converter',
  'logic_gate_builder',
  'html',
  'server_app',
  'block_coding_intro',
  'space_platform_jump',
  'hero',
  'spotlight',
  'activities',
  'resources',
  'card_container',
  'widget_link',
  'computational_thinking',
  'ai',
  'recursion',
  'py_basics',
  'gcse_python',
  'flowchart',
  'system_flowchart',
  ...V7_BLOCK_TYPES,
] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizData {
  title: string;
  questions: QuizQuestion[];
}

export interface DictionaryTerm {
  id: string;
  term: string;
  definition: string;
  category?: string;
}

export interface DictionaryData {
  title: string;
  description: string;
  terms: DictionaryTerm[];
}

export interface WebLinkItem {
  id: string;
  title: string;
  url: string;
  description: string;
  badge: string;
}

export type CodeLanguage = 'python' | 'csharp' | 'pseudo';

export interface CodeData {
  language: CodeLanguage;
  code: string;
  /** Shown when the reader presses Run (ByteShaw doesn't execute code). */
  output: string;
  fileName?: string;
}

export interface ImageData {
  url: string;
  alt: string;
  caption?: string;
  /** Width as a percentage of the space the widget has (10–100; missing = 100). */
  width?: number;
  /** Where a narrower picture sits (missing = centre). */
  align?: 'left' | 'center' | 'right';
  /**
   * Banner: the picture fills the width at a set height (px, 80–600), cropped to fit;
   * zoom (100–400 %) enlarges it and x/y (0–100 %) choose which part shows. Missing = a normal picture.
   */
  banner?: { height: number; zoom: number; x: number; y: number };
}

export interface CalloutData {
  tone: 'info' | 'tip' | 'warning' | 'exam';
}

export interface BubbleSortData {
  title: string;
  values?: number[];
}

export interface BinaryConverterData {
  title?: string;
  bitWidth: 8 | 16;
  bits: boolean[];
}

export interface LogicGateBuilderData {
  title?: string;
  gate: 'AND' | 'OR' | 'NOT' | 'XOR' | 'NAND' | 'NOR' | 'XNOR';
  inputCount: number;
}

export interface HtmlAppData {
  html?: string;
  /** Frame height in pixels. */
  height?: number;
  /** Readers get the full-window view straight away (like V7's "Open full screen by default"). */
  defaultFullWindow?: boolean;
  /** Storage folder for this widget's uploaded files, e.g. "widgets/<id>" (served at /uploads/widgets/<id>/). */
  assetFolder?: string;
}

/** Server app widget: Node.js code an admin uploaded, run by ByteShaw's app runner at <APPS_URL>/apps/<widget id>/. */
export interface ServerAppData {
  /** The uploaded version (part of its content hash), so readers' frames reload when it changes. */
  version?: string;
  /** The file that starts it, e.g. "server.js". */
  entry?: string;
  fileCount?: number;
  size?: number;
  uploadedAt?: string;
  /** Page the frame opens at, e.g. "host.html" ("" = the app's home page). */
  startPath?: string;
  /** Frame height in pixels. */
  height?: number;
  /** Readers get the full-window view straight away. */
  defaultFullWindow?: boolean;
}

/** V7 "Tech spotlight" banner. imageTopic picks the colour (cyber_security, computer_network, artificial_intelligence, quantum_physics). */
export interface SpotlightData {
  title: string;
  techTag: string;
  description: string;
  imageTopic: string;
  activityIdea: string;
}

/** V7 checklist of activities; points are shown as a target, not recorded. */
export interface ActivityItem {
  id: string;
  text: string;
  points: number;
}
export interface ActivityData {
  title: string;
  items: ActivityItem[];
}

/** V7 resource link: type is video, website, pdf, document or other. */
export interface ResourceItem {
  id: string;
  title: string;
  type: string;
  url: string;
  description: string;
}

/** Lesson cards (V7's card container), each linking to a ByteShaw page, grouped into units. */
export interface CardContainerData {
  units: { id: string; name: string }[];
  cards: { id: string; title: string; summary?: string; href: string; unitId?: string; /** Small picture (a /thumbs/ address). */ picture?: string }[];
  /** A numbered label over each card ("Lesson 1", "Part 1"…); missing = no label. */
  numbering?: CardNumbering;
}

export type CardNumbering = 'lesson' | 'part' | 'step' | 'activity' | 'week';

/** A file of an HTML widget kept in file storage (V7's htmlImages entries). */
export interface HtmlAsset {
  /** Path relative to the widget's folder, as the HTML refers to it, e.g. "img/logo.png". */
  filename: string;
  /** Where it's served, e.g. "/uploads/widgets/<id>/img/logo.png". */
  url: string;
  size?: number;
  contentType?: string;
}

/** One tab of a "Tabbed HTML pages" widget: an HTML page of its own (same fields as the HTML widget). */
export interface TabbedHtmlTab {
  id: string;
  label: string;
  htmlAppData?: HtmlAppData;
  codeFiles?: Record<string, string>;
  htmlImages?: HtmlAsset[];
}

export interface CurriculumBlock extends V7WidgetFields {
  id: string;
  type: BlockType;
  title: string;
  /** Markdown text (text and callout widgets). */
  content: string;
  /** A locked widget can't be deleted until it's unlocked (enforced by the server too). */
  locked?: boolean;
  /** A school id: the widget shows only on that school's sub-domain (and to admins). Unset = public. */
  audience?: string;
  imageData?: ImageData;
  youtubeId?: string;
  calloutData?: CalloutData;
  quizData?: QuizData;
  codeData?: CodeData;
  dictionaryData?: DictionaryData;
  webLinks?: WebLinkItem[];
  bubbleSortData?: BubbleSortData;
  binaryConverterData?: BinaryConverterData;
  logicGateBuilderData?: LogicGateBuilderData;
  htmlAppData?: HtmlAppData;
  /** Server app widget: the uploaded app and how it's shown. */
  serverAppData?: ServerAppData;
  /** HTML widget: extra files by name (style.css, script.js, logo.png as a data: URL…). index.html is htmlAppData.html. */
  codeFiles?: Record<string, string>;
  /** HTML widget: uploaded files (pictures, sound, fonts…) in file storage. */
  htmlImages?: HtmlAsset[];
  spotlight?: SpotlightData;
  activities?: ActivityData;
  resources?: ResourceItem[];
  cardContainerData?: CardContainerData;
  /** GCSE Python Milestone Labs: a school's own units and time plan (V7's gcse_python config); default units when absent. */
  gcsePythonData?: { milestones?: unknown[]; timePlan?: unknown[] };
  /** Flowchart designers (V7's `data`): the starting diagram pupils see. */
  data?: FlowchartData;
  /** Tabbed HTML pages (V7's tabbed_html): its tabs. */
  tabbedHtmlTabs?: TabbedHtmlTab[];
  /** Short description on the widget's icon tile (V7's cardDescription). */
  cardDescription?: string;
  /** Icon chosen for the widget's tile (a key of TILE_ICONS in src/content/tileIcons.ts); empty = automatic. */
  tileIcon?: string;
  /** Picture uploaded for the widget's tile (an /uploads/... address); shown instead of any icon. */
  tilePicture?: string;
  /** Link to an activity on another page (widget_link): the page address and that widget's id and type. */
  linkTarget?: { href: string; widgetId: string; widgetType: string };
}

/** HTML widget extra files: at most this many, named like "style.css" or "images/logo.png". */
export const MAX_CODE_FILES = 60;
export const CODE_FILE_NAME = /^(?:[A-Za-z0-9_][A-Za-z0-9 _.-]*\/)*[A-Za-z0-9_][A-Za-z0-9 _.-]*$/;

export function isValidCodeFileName(name: string): boolean {
  return name.length <= 120 && name !== 'index.html' && CODE_FILE_NAME.test(name);
}

/** Every block field the server keeps; anything else sent is dropped. */
export const BLOCK_FIELDS: (keyof CurriculumBlock)[] = [
  'id', 'type', 'title', 'content', 'locked', 'audience', 'imageData', 'youtubeId', 'calloutData', 'quizData', 'codeData',
  'dictionaryData', 'webLinks', 'bubbleSortData', 'binaryConverterData', 'logicGateBuilderData', 'htmlAppData', 'serverAppData',
  'codeFiles', 'htmlImages', 'spotlight', 'activities', 'resources', 'cardContainerData', 'gcsePythonData', 'data',
  'cardDescription', 'linkTarget', 'tileIcon', 'tilePicture',
  ...V7_DATA_FIELDS,
];

export interface PageSummary {
  id: string;
  stage: StageKey;
  slug: string;
  title: string;
  summary: string;
  /** Heading the page is listed under on its stage, e.g. "Year 7: Digital Citizens" (V7's year group). */
  section?: string;
  /** Heading within the section, e.g. "Unit 1: E-safety" (only used when the page has a section). */
  subsection?: string;
  /** Not listed on the stage page or sidebar: reached from a lesson-card widget instead (e.g. one lesson of a series). */
  unlisted?: boolean;
  /** A school id: the page shows only on that school's sub-domain (and to admins); hidden (404) elsewhere. Set by admins in the page editor bar. */
  audience?: string;
  /** Picture and counts for the page's card on its stage (see pageCard.ts). */
  card?: PageCard;
  order: number;
  updatedAt?: string;
}

/** A section's pages under their sub-section headings (pages with none are a group with subsection ''), keeping page order. */
export function groupBySubsection<T extends { subsection?: string }>(pages: T[]): { subsection: string; pages: T[] }[] {
  // One group per sub-section name, where its first page is (pages saved apart still show under one heading).
  // Pages with no sub-section keep their own places between sub-sections (one group per run of them).
  const groups: { subsection: string; pages: T[] }[] = [];
  for (const p of pages) {
    const subsection = p.subsection || '';
    const group = subsection ? groups.find((g) => g.subsection === subsection) : groups[groups.length - 1]?.subsection === '' ? groups[groups.length - 1] : undefined;
    if (group) group.pages.push(p);
    else groups.push({ subsection, pages: [p] });
  }
  return groups;
}

/** Pages listed under their section headings, keeping page order; one heading per section, where its first page is. */
export function groupBySection<T extends { section?: string }>(pages: T[]): { section: string; pages: T[] }[] {
  const groups: { section: string; pages: T[] }[] = [];
  for (const p of pages) {
    const section = p.section || '';
    const group = groups.find((g) => g.section === section);
    if (group) group.pages.push(p);
    else groups.push({ section, pages: [p] });
  }
  return groups;
}

/**
 * Pages in an order that keeps each section's pages together (and each sub-section's inside it), each
 * heading where its first page is: what the stage page, sidebar and page manager show.
 */
export function keepHeadingsTogether<T extends { section?: string; subsection?: string }>(pages: T[]): T[] {
  return groupBySection(pages).flatMap((g) => groupBySubsection(g.pages).flatMap((sub) => sub.pages));
}

export interface Page extends PageSummary {
  blocks: CurriculumBlock[];
  /** How readers see the widgets: as icon tiles that open when clicked (the default, like CompshawV7), or all at full size. */
  layout?: PageLayout;
  /** The page's theme (background, moving emoji, fonts, panel look), like CompshawV7's page themes. */
  theme?: PageTheme;
}

export type PageLayout = 'icons' | 'full';

export function isStage(value: unknown): value is StageKey {
  return typeof value === 'string' && (STAGE_IDS as readonly string[]).includes(value);
}
