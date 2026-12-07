/**
 * Where import-v7.ts's pages come from:
 *  - V7's built-in curriculum (CompshawV7/src/data), and
 *  - a school's curriculum exported by export-downe.ts (Downe House).
 * Both use the same page keys ("year7/Scratch Coding"), so the same page
 * from both sources becomes one ByteShaw page.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { StageKey } from '../src/content/types';
import { setMediaLookup } from './v7Html';
import { addLessonPage, addToPlan, decks, lessonPages, normaliseSubSection, plans, subSectionTitle, type V7Block } from './v7Plans';

interface Group {
  id: string;
  stage: StageKey;
  section: string;
}

/** ByteShaw's year-group sections, in page order. */
export const GROUPS: Group[] = [
  { id: 'year7', stage: 'ks3', section: 'Year 7: Digital Citizens' },
  { id: 'year8', stage: 'ks3', section: 'Year 8: Coding Explorers' },
  { id: 'year9', stage: 'ks3', section: 'Year 9: Web Creators' },
  { id: 'games-ks3', stage: 'ks3', section: 'Games' },
  { id: 'teacher_ideas', stage: 'ks3', section: 'For teachers' },
  { id: 'dept-ks3', stage: 'ks3', section: 'For teachers' },
  { id: 'year10_11', stage: 'gcse', section: '' }, // by topic, see TOPICS
  { id: 'games-gcse', stage: 'gcse', section: 'Games' },
  { id: 'dept-gcse', stage: 'gcse', section: 'For teachers' },
  { id: 'year12_13', stage: 'alevel', section: '' }, // by topic
  { id: 'tech_updates', stage: 'alevel', section: 'Latest tech: the future is now' },
  { id: 'dept-alevel', stage: 'alevel', section: 'For teachers' },
];
const group = (id: string) => GROUPS.find((g) => g.id === id)!;

/**
 * GCSE and A Level have one year group each, so their pages are grouped by
 * topic: the first rule matching a page's V7 sub-section path wins.
 */
const TOPICS: Record<string, [string, RegExp][]> = {
  year10_11: [
    ['Getting started', /^(intro|general overview)$/i],
    ['Networks', /network/i],
    ['Issues and impacts', /issue|impact|ethic|cyber|security/i],
    ['Computer systems', /hardware|computers|cpu|fetch|storage|architecture|software/i],
    ['Data representation', /data rep|\/ ?data$|numbers|compression|graphics|sound|binary/i],
    ['Programming in Python', /python|paper 2|programming|develop code|sql|database/i],
    ['Computational thinking and algorithms', /computational thinking|algorithm/i],
    ['Revision and exams', /revision|exam|assessment|paper 1/i],
    ['Getting started', /./],
  ],
  year12_13: [
    ['Getting started', /^(intro|general overview)$/i],
    ['Data structures and algorithms', /data structure|algorithm|recursion/i],
    ['Programming and the NEA', /nea|programming|preliminary/i],
    ['Theory of computation', /computation/i],
    ['Data representation', /data rep/i],
    ['Databases', /database/i],
    ['Computer architecture', /architecture|hardware/i],
    ['Networks', /network/i],
    ['Social issues', /social|ethic/i],
    ['Revision', /revision|exam/i],
    ['Getting started', /./],
  ],
};
/** Section order on each stage page (sections not listed come after). */
const SECTION_ORDER = [
  'Getting started', 'Computational thinking and algorithms', 'Data structures and algorithms', 'Programming in Python',
  'Programming and the NEA', 'Theory of computation', 'Data representation', 'Databases', 'Computer systems',
  'Computer architecture', 'Networks', 'Issues and impacts', 'Social issues', 'Revision and exams', 'Revision',
];

/** Pages that are the same page under another name. */
const ALIASES: Record<string, string> = {
  'year7/Scratch': 'Scratch Coding',
  'year7/Scratch Coding': 'Scratch Coding',
  'year9/AI': 'Artificial Intelligence',
  'year12_13/Computation / Widget Interactive Exercises': 'Interactive exercises',
};

/** Where a V7 sub-section's page goes: its section heading, title and page key. */
function place(g: Group, sub: string): { section: string; title: string; key: string } {
  const topics = TOPICS[g.id];
  let title = ALIASES[`${g.id}/${sub}`] ?? subSectionTitle(sub);
  let section = g.section;
  if (topics) {
    section = topics.find(([, rule]) => rule.test(sub))![0];
    // Under a topic heading the page needs only its own name ("Hardware / CPU" -> "CPU").
    const parts = sub.split('/').map((x) => x.trim());
    title = ALIASES[`${g.id}/${sub}`] ?? subSectionTitle(parts.pop()!);
    if (/^overview$/i.test(title) && parts.length) title = `${parts.pop()!.split(' - ')[0]}: overview`;
    if (/^paper \d/i.test(title)) title = title.replace(/ - /, ': ');
  }
  return { section, title, key: `${g.id}/${section}/${title.toLowerCase()}` };
}

/**
 * Widgets that get a page of their own instead of sharing their sub-section's page
 * (V7 put them all on "Python Coding"), by widget id: [section, page title, widget title?].
 */
const OWN_PAGE: Record<string, [string, string, string?]> = {
  'html-1794577526006-0bq1fuv': ['Computational thinking and algorithms', 'Trace Tables'],
  'html-1795180919459-f4w7600': ['Programming in Python', 'Python Cars'],
  'gcse-python-milestones-master': ['Programming in Python', 'Python Milestone Labs', 'Year 10: the full course (116 exercises)'],
  'gcse_python-1789753195000-i6soswq': ['Programming in Python', 'Python Milestone Labs', 'Year 10: core labs with exam questions'],
  'gcse_python-1787829841191-d2l55kq': ['Programming in Python', 'Python Milestone Labs', 'Year 11: exam preparation labs'],
};

/** One year group's widgets as pages: an intro page, a page per sub-section, a page per deck lesson. */
function addGroup(g: Group, blocks: V7Block[], subOrder: string[], introTitle: string, lessonRule = false) {
  const inDecks = new Set(blocks.flatMap((b) => (b.type === 'card_container' ? ((b.cardContainerData as { containedBlockIds?: string[] })?.containedBlockIds ?? []) : [])));
  const isLesson = (b: V7Block) => inDecks.has(b.id) || (lessonRule && b.type === 'html' && /^lesson \d+/i.test(b.title ?? ''));
  for (const b of blocks.filter((x) => OWN_PAGE[x.id])) {
    const [section, title, widgetTitle] = OWN_PAGE[b.id];
    addToPlan(`${g.id}/${section}/${title.toLowerCase()}`, g.stage, section, title, [{ ...b, title: widgetTitle ?? b.title }]);
  }
  const onPage = blocks.filter((b) => !isLesson(b) && !OWN_PAGE[b.id]);

  const intro = onPage.filter((b) => !b.subSection);
  const introPlace = place(g, 'intro');
  if (intro.length) {
    const hero = intro.find((b) => b.type === 'hero');
    addToPlan(TOPICS[g.id] ? introPlace.key : `${g.id}/intro`, g.stage, introPlace.section, hero?.title?.replace(/!$/, '') || introTitle, intro);
  }
  const subs = [...new Set([...subOrder, ...blocks.map((b) => b.subSection ?? '')].map(normaliseSubSection).filter(Boolean))];
  for (const sub of subs) {
    const here = (b: V7Block) => !!b.subSection && normaliseSubSection(b.subSection) === sub;
    const at = place(g, sub);
    const pageBlocks = onPage.filter(here);
    if (pageBlocks.length) addToPlan(at.key, g.stage, at.section, at.title, pageBlocks);
    for (const l of blocks.filter((b) => here(b) && isLesson(b))) addLessonPage(g.id, g.stage, at.section, l);
  }
  // Deck lessons that sit outside any sub-section.
  for (const l of blocks.filter((b) => !b.subSection && isLesson(b))) addLessonPage(g.id, g.stage, introPlace.section, l);
}

/** CompshawV7's built-in curriculum. */
export function addV7Default(v7: string) {
  const curriculum = JSON.parse(readFileSync(path.join(v7, 'src/data/defaultCurriculum.json'), 'utf8')).DEFAULT_CURRICULUM as Record<string, V7Block[]>;
  const yearGroups = JSON.parse(readFileSync(path.join(v7, 'src/data/yearGroupsData.json'), 'utf8')) as { id: string; subSections: string[] }[];
  for (const g of GROUPS) {
    if (!curriculum[g.id]) continue;
    addGroup(g, curriculum[g.id], yearGroups.find((y) => y.id === g.id)?.subSections ?? [], 'Introduction', true);
  }
  // V7 stored a Year 7 Scratch slide deck in GCSE Lesson 03's HTML by mistake: rescue it for Year 7.
  const l3 = curriculum.year10_11?.find((b) => b.id === 'gcse-py-l03');
  const l3html = (l3?.htmlAppData as { html?: string } | undefined)?.html;
  if (l3html && /Year 7 Scratch/i.test(l3html.match(/<title>([^<]*)/)?.[1] ?? '')) {
    const g = group('year7');
    addToPlan(place(g, 'Scratch Coding').key, g.stage, g.section, 'Scratch Coding', [
      { id: 'y7-scratch-operators-deck', type: 'html', title: 'Lesson 4: Operators and selection (slides)', htmlAppData: { html: l3html } },
    ]);
  }
}

interface SchoolExport {
  sections: { id: string; title: string; subtitle: string; order: number; subSections: string[] }[];
  pages: Record<string, V7Block[]>;
  /** media path -> its copy in files/ next to the export (null if V7 didn't have it). */
  files?: Record<string, { file: string; contentType: string } | null>;
}

/** Which ByteShaw group a school's year group belongs to (by its title, e.g. "Lower 4th : Explorers"). */
function groupForSection(title: string): string | null {
  const t = title.toLowerCase();
  if (/welcome|department/.test(t)) return 'dept';
  if (/games/.test(t)) return 'games';
  if (/remove|year 7/.test(t)) return 'year7';
  if (/lower 4|lower fourth|year 8/.test(t)) return 'year8';
  if (/upper 4|upper fourth|year 9/.test(t)) return 'year9';
  if (/fifth|gcse|year 1[01]/.test(t)) return 'year10_11';
  if (/a-level|a level|sixth|year 1[23]/.test(t)) return 'year12_13';
  return null;
}

/** Department and games pages go to the key stage their sub-section names (KS3 if none). */
function stageFor(sub: string): StageKey {
  if (/sixth|upper school.*a.?level|a-?level/i.test(sub)) return 'alevel';
  if (/fifth|upper school|gcse/i.test(sub)) return 'gcse';
  return 'ks3';
}

/** A school's curriculum, from export-downe.ts's file. Returns the year groups it couldn't place. */
export function addSchoolExport(file: string): string[] {
  const data = JSON.parse(readFileSync(file, 'utf8')) as SchoolExport;
  const dir = path.join(path.dirname(file), 'files');
  setMediaLookup((ref) => {
    const f = data.files?.[ref] ?? data.files?.[ref.split(/[?#]/)[0]];
    const p = f && path.join(dir, f.file);
    return p && existsSync(p) ? { bytes: readFileSync(p), contentType: f.contentType } : null;
  });
  const unplaced: string[] = [];
  for (const s of [...data.sections].sort((a, b) => a.order - b.order)) {
    const blocks = data.pages[s.id] ?? [];
    const id = groupForSection(s.title);
    if (!id) {
      unplaced.push(s.title);
      continue;
    }
    if (id === 'dept' || id === 'games') {
      // Split by key stage, keeping each sub-section's widgets together.
      for (const stage of ['ks3', 'gcse', 'alevel'] as StageKey[]) {
        const g = GROUPS.find((x) => x.id === `${id}-${stage}`);
        const mine = blocks.filter((b) => stageFor(b.subSection ?? '') === stage);
        if (!g || !mine.length) continue;
        if (id === 'games') addToPlan(`${g.id}/all`, g.stage, g.section, 'Games', mine);
        else addGroup(g, mine, s.subSections.filter((x) => stageFor(x) === stage), 'Department resources');
      }
      continue;
    }
    addGroup(group(id), blocks, s.subSections, s.title, id === 'year10_11');
  }
  return unplaced;
}

/** Keeps pages in GROUPS order (stable within a group). */
export function sortPlans() {
  const rank = (key: string) => GROUPS.findIndex((g) => key.startsWith(`${g.id}/`));
  const topic = (section: string) => (SECTION_ORDER.includes(section) ? SECTION_ORDER.indexOf(section) : 99);
  plans.sort((a, b) => rank(a.key) - rank(b.key) || topic(a.section) - topic(b.section));
}

const PAGE_BUDGET = 850_000; // ByteShaw refuses pages over 900 KB

/**
 * A page too big to save gives its biggest HTML (and tabbed HTML) widgets pages of their own,
 * leaving a tile in each one's place that opens it there (widget_link).
 */
export function splitLargePages() {
  for (const p of [...plans]) {
    const size = () => Buffer.byteLength(JSON.stringify(p.blocks));
    if (size() <= PAGE_BUDGET) continue;
    const group = p.key.split('/')[0];
    let moved = 0;
    const big = p.blocks.filter((b) => b.type === 'html' || b.type === 'tabbed_html').sort((a, b) => JSON.stringify(b).length - JSON.stringify(a).length);
    for (const b of big) {
      if (size() <= PAGE_BUDGET - 20_000) break;
      const key = `${group}/lesson/${b.id}`;
      const own = `widgets/${b.id.replace(/[^A-Za-z0-9_-]/g, '_')}`;
      const pictures = [...p.pictures].filter(([folder]) => folder === own || folder.startsWith(`${own}-`)); // tabbed lessons: one folder per tab
      plans.push({ key, stage: p.stage, section: p.section, title: b.title?.trim() || 'Lesson', blocks: [b], pictures: new Map(pictures), remote: p.remote });
      lessonPages.set(b.id, key);
      // In its place, a tile that opens it on its own page (the address is filled in once the page exists).
      p.blocks.splice(p.blocks.indexOf(b), 1, {
        id: `link-${b.id}`.slice(0, 80), type: 'widget_link', title: b.title ?? '', content: '',
        ...(b.cardDescription ? { cardDescription: b.cardDescription } : {}),
        linkTarget: { href: '', widgetId: b.id, widgetType: b.type },
      });
      moved++;
    }
    console.log(`~ ${p.key} was too big: ${moved} widgets moved to pages of their own`);
  }
}
