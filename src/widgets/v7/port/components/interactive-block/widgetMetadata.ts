import React from 'react';
import {
  HelpCircle, Code, Table, RefreshCw, GitBranch, BookOpen, CheckSquare,
  Image as ImageIcon, Calendar, PenTool, Download, Upload, Youtube,
  Globe, Cloud, Award, Presentation, Brain, Cpu, FileText, BookA,
  Sparkles, ExternalLink, Layers3, AppWindow, ClipboardList, Minus, Map,
  Turtle, CircuitBoard, Bot, Wand2, Milestone, FileCheck, Network, ArrowUpDown, Route, CalendarRange, Compass, MessageCircleQuestion, Newspaper, ListChecks, Users, PanelsTopLeft,
  Shuffle, Boxes, Timer, TrafficCone, CircleDot, Binary, BarChart3, Link2, Star, Waypoints, ClipboardCheck, Gamepad2, Component, Swords, ListTree, FunctionSquare, GraduationCap, Puzzle, Rocket, Target, Database, Dices, Camera, FileSignature, Terminal,
} from 'lucide-react';
import { CurriculumBlock } from '../../types';
import { getHtmlCardTypeMeta } from './htmlCardTypes';

export const WIDGET_ICONS: Record<string, React.ComponentType<any>> = {
  hero: Sparkles,
  text: FileText,
  quiz: HelpCircle,
  qa: MessageCircleQuestion,
  sandbox: Code,
  excel: Table,
  recursion: RefreshCw,
  flowchart: GitBranch,
  flowgorithm: Code,
  resources: BookOpen,
  spotlight: Sparkles,
  activities: CheckSquare,
  gallery: ImageIcon,
  scheduler: Calendar,
  diary: PenTool,
  downloads: Download,
  handin: Upload,
  links: ExternalLink,
  youtube: Youtube,
  weekly_planner: Calendar,
  scheme_of_work: FileText,
  lesson_planner: ClipboardList,
  html: Globe,
  tabbed_html: PanelsTopLeft,
  onedrive: Cloud,
  assessment: Award,
  powerpoint: Presentation,
  ppt_presentation: Presentation,
  ppt_to_app: AppWindow,
  computational_thinking: Brain,
  ai: Cpu,
  von_neumann: Cpu,
  card_container: Layers3,
  divider: Minus,
  curriculum_map: Map,
  year_planner: CalendarRange,
  what_now: Compass,
  turtle: Turtle,
  microbit: CircuitBoard,
  robot_game: Bot,
  ai_prompter: Wand2,
  gcse_python: Milestone,
  py_basics: Rocket,
  past_exams: FileCheck,
  network_topology: Network,
  bubble_sort: ArrowUpDown,
  learning_path: Route,
  dictionary: BookA,
  mind_map: GitBranch,
  news: Newspaper,
  do_now: ListChecks,
  staff_welcome: Users,
  notebook: BookOpen,
  whiteboard: PenTool,
  flowchart_practice: GitBranch,
  name_picker: Shuffle,
  group_generator: Boxes,
  group_work_teams: Users,
  classroom_timer: Timer,
  traffic_light: TrafficCone,
  spinner_wheel: CircleDot,
  binary_converter: Binary,
  logic_gate_builder: GitBranch,
  quick_poll: BarChart3,
  linked_widget: Link2,
  stars_of_week: Star,
  programme_map: Waypoints,
  aqa_nea_guide: ClipboardCheck,
  aqa_paper1_2027: GraduationCap,
  oo_class_designer: Component,
  block_coding_intro: Puzzle,
  spreadsheet_qa: Table,
  ai_data_explorer: Database,
  cpu_walkthrough: Cpu,
  space_platform_jump: Rocket,
  block_coding_branches: GitBranch,
  weak_spot_booster: Target,
  adaptive_computers_quiz: Cpu,
  program_structure: ListTree,
  system_flowchart: Network,
  haskell_workbench: FunctionSquare,
  text_adventure: Gamepad2,
  tile_adventure: Compass,
  queue_ds: Layers3,
  data_structures_exam: ListChecks,
  hex_clash: Swords,
  blooket_game: Swords,
  bytepoly: Dices,
  schoolmon_ar: Camera,
  prep_coding: Terminal,
  office_balloon: Gamepad2,
  realtime_exam: FileSignature,
  script_marking: ClipboardCheck,
};

export const getWidgetMetadata = (type: string, block: CurriculumBlock) => {
  switch (type) {
    case 'hero': return { label: 'Intro Module', desc: 'Overview, key questions, and unit objectives.', color: 'from-pink-500 to-rose-500 bg-pink-50 text-pink-700 dark:text-pink-300 dark:bg-pink-950/40' };
    case 'text': return { label: 'Theory Notes', desc: 'Lesson readings, explanations, and core vocabulary.', color: 'from-blue-500 to-indigo-500 bg-blue-50 text-blue-700 dark:text-blue-300 dark:bg-blue-950/40' };
    case 'quiz': return { label: 'Knowledge Quiz', desc: 'Quick check-for-understanding questions.', color: 'from-amber-500 to-orange-500 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'qa': {
      const count = block.qaData?.questions?.length || 0;
      return { label: 'Question & Answer', desc: `${count} question${count === 1 ? '' : 's'} with AI-checked written responses.`, color: 'from-cyan-500 to-sky-500 bg-cyan-50 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40' };
    }
    case 'sandbox': return { label: 'Coding Playground', desc: `Interactive ${block.sandboxData?.language || 'Python'} code editor and compiler.`, color: 'from-emerald-500 to-teal-500 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    case 'excel': return { label: 'Spreadsheet Lab', desc: 'Interactive Excel grid for cell formula practices.', color: 'from-green-500 to-emerald-600 bg-green-50 text-green-700 dark:text-green-300 dark:bg-green-950/40' };
    case 'recursion': return { label: 'Recursion Visualizer', desc: 'Step-by-step tree and graph visualizer tool.', color: 'from-violet-500 to-purple-500 bg-violet-50 text-violet-700 dark:text-violet-300 dark:bg-violet-950/40' };
    case 'flowchart': return { label: 'Flowchart Editor', desc: 'Interactive canvas to build and test system flowcharts.', color: 'from-cyan-500 to-blue-500 bg-cyan-50 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40' };
    case 'flowgorithm': return { label: 'Flowgorithm Lab', desc: 'Visual algorithm designer with dynamic evaluator.', color: 'from-sky-500 to-indigo-500 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    case 'resources': return { label: 'Resources Block', desc: 'Syllabus guidelines, video links, and specifications.', color: 'from-slate-500 to-slate-700 bg-slate-50 text-slate-700 dark:text-slate-300 dark:bg-slate-950/40' };
    case 'spotlight': return { label: 'Tech Spotlight', desc: 'Deep dive into emerging technology with custom illustration.', color: 'from-fuchsia-500 to-pink-500 bg-fuchsia-50 text-fuchsia-700 dark:text-fuchsia-300 dark:bg-fuchsia-950/40' };
    case 'activities': return { label: 'Learning Checklist', desc: 'Checklist of tasks to complete during this lesson.', color: 'from-orange-500 to-red-500 bg-orange-50 text-orange-700 dark:text-orange-300 dark:bg-orange-950/40' };
    case 'gallery': return { label: 'Showcase Gallery', desc: 'Display board of exemplary student work submissions.', color: 'from-violet-500 to-fuchsia-500 bg-violet-50 text-violet-700 dark:text-violet-300 dark:bg-violet-950/40' };
    case 'scheduler': return { label: 'Planner Scheduler', desc: 'Sign up for slots, workshops, or classroom feedback.', color: 'from-teal-500 to-cyan-500 bg-teal-50 text-teal-700 dark:text-teal-300 dark:bg-teal-950/40' };
    case 'diary': return { label: 'Reflective Journal', desc: 'Private student journal for lesson self-reflection.', color: 'from-rose-500 to-pink-500 bg-rose-50 text-rose-700 dark:text-rose-300 dark:bg-rose-950/40' };
    case 'downloads': return { label: 'Downloads Hub', desc: `${block.downloadItems?.length || 0} worksheets, files, and templates for this class.`, color: 'from-indigo-500 to-blue-500 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'handin': return { label: 'Hand-In Portal', desc: 'Submit completed classroom assignments and feedback.', color: 'from-emerald-500 to-green-500 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    case 'links': return { label: 'Web References', desc: 'Important external links, websites, and learning portals.', color: 'from-indigo-500 to-purple-500 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'youtube': return { label: 'Video Lecture', desc: 'Stream explanatory video tutorial with tracking.', color: 'from-red-500 to-rose-600 bg-red-50 text-red-700 dark:text-red-300 dark:bg-red-950/40' };
    case 'weekly_planner': return { label: 'Weekly Planner', desc: 'Interactive curriculum schedule and milestones.', color: 'from-blue-500 to-teal-500 bg-blue-50 text-blue-700 dark:text-blue-300 dark:bg-blue-950/40' };
    case 'revision_planner': return { label: 'Revision Planner', desc: `${block.revisionPlannerData?.topics?.length || 0} key topics — each student builds their own revision calendar.`, color: 'from-fuchsia-500 to-purple-500 bg-fuchsia-50 text-fuchsia-700 dark:text-fuchsia-300 dark:bg-fuchsia-950/40' };
    case 'scheme_of_work': return { label: 'Scheme of Work', desc: 'Teacher syllabus layout, learning goals, and timeline.', color: 'from-slate-600 to-indigo-500 bg-slate-50 text-slate-700 dark:text-slate-300 dark:bg-slate-950/40' };
    case 'lesson_planner': return { label: 'Lesson Planner', desc: 'Comprehensive lesson structure, intent, 5 delivery phases, adaptive teaching, and reflection.', color: 'from-amber-500 to-orange-500 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'html': {
      const meta = getHtmlCardTypeMeta(block.htmlCardType);
      return { label: meta.label, desc: meta.desc, color: meta.color };
    }
    case 'tabbed_html': {
      const count = block.tabbedHtmlTabs?.length || 1;
      return { label: 'Tabbed HTML', desc: `${count} switchable HTML page${count === 1 ? '' : 's'} in one widget — upload files and edit each tab independently.`, color: 'from-cyan-500 to-blue-600 bg-cyan-50 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40' };
    }
    case 'onedrive': return { label: 'OneDrive Lab', desc: 'Access and complete files stored in shared class folder.', color: 'from-blue-600 to-indigo-600 bg-blue-50 text-blue-700 dark:text-blue-300 dark:bg-blue-950/40' };
    case 'assessment': return { label: 'Full Assessment', desc: 'Comprehensive mock examination and grading suite.', color: 'from-amber-600 to-orange-600 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'powerpoint': return { label: 'PowerPoint Deck', desc: 'Interactive presentation slides with note-taking.', color: 'from-orange-600 to-red-500 bg-orange-50 text-orange-700 dark:text-orange-300 dark:bg-orange-950/40' };
    case 'ppt_presentation': return { label: 'PowerPoint Presentation', desc: 'Imported PowerPoint deck with full screen and overlay viewing.', color: 'from-orange-600 to-amber-500 bg-orange-50 text-orange-700 dark:text-orange-300 dark:bg-orange-950/40' };
    case 'ppt_to_app': return { label: 'PowerPoint to App', desc: 'AI-converted PowerPoint deck turned into a bespoke interactive lesson app.', color: 'from-violet-600 to-fuchsia-500 bg-violet-50 text-violet-700 dark:text-violet-300 dark:bg-violet-950/40' };
    case 'computational_thinking': return { label: 'Computational Thinking', desc: 'Learn and apply decomposition, patterns, abstraction, and algorithms.', color: 'from-emerald-600 to-indigo-600 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    case 'ai': return { label: 'AI Learning Agent', desc: 'Interact with AI Tutor for helpful explanations and reviews.', color: 'from-violet-600 to-indigo-600 bg-violet-50 text-violet-700 dark:text-violet-300 dark:bg-violet-950/40' };
    case 'von_neumann': return { label: 'Von Neumann Architecture', desc: 'Interactive CPU, Memory and Bus visualization.', color: 'from-amber-600 to-orange-600 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'turtle': return { label: 'Turtle Graphics', desc: 'Interactive block-based drawing using turtle graphics.', color: 'from-green-500 to-emerald-600 bg-green-50 text-green-700 dark:text-green-300 dark:bg-green-950/40' };
    case 'microbit': return { label: 'micro:bit Explorer', desc: 'Interactive BBC micro:bit board explorer, component quiz, and project scenarios.', color: 'from-fuchsia-600 to-indigo-600 bg-fuchsia-50 text-fuchsia-700 dark:text-fuchsia-300 dark:bg-fuchsia-950/40' };
    case 'ai_prompter': return { label: 'AI Prompting Pro & Sources', desc: 'Prompt engineering builder with real Gemini AI refinement, source evaluation & critical thinking skills.', color: 'from-purple-600 to-indigo-600 bg-purple-50 text-purple-700 dark:text-purple-300 dark:bg-purple-950/40' };
    case 'card_container': {
      const count = block.cardContainerData?.containedBlockIds?.length || 0;
      return { label: 'Card Deck', desc: `A shuffled deck of ${count} widget${count === 1 ? '' : 's'} — click to spread them out.`, color: 'from-indigo-600 to-violet-600 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    }
    case 'divider': return { label: 'Section Divider', desc: 'A styled divider line to separate sections of the page.', color: 'from-slate-400 to-slate-600 bg-slate-50 text-slate-700 dark:text-slate-300 dark:bg-slate-950/40' };
    case 'curriculum_map': return { label: 'Curriculum Map', desc: 'Animated year-by-year topic roadmap with checklists, career paths, and assessment objectives.', color: 'from-sky-500 to-blue-600 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    case 'year_planner': return { label: 'Year Planner', desc: 'Week-by-week academic year curriculum planner with topics allocated per year group.', color: 'from-indigo-500 to-sky-500 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'what_now': return { label: 'What Now?', desc: 'Live tree of what each year group should be teaching now (or on a future date), with a one-click "New Lesson" for anything not planned yet.', color: 'from-indigo-500 to-sky-500 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'dictionary': return { label: 'Dictionary & Glossary', desc: 'Interactive dictionary of keywords for students to compile and test themselves on.', color: 'from-amber-500 to-orange-500 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'mind_map': return { label: 'Interactive Mind Map', desc: 'Presentation-ready mind map with pen drawing, touch support, shapes, spotlight mode, and classroom brainstorming.', color: 'from-purple-500 to-indigo-500 bg-purple-50 text-purple-700 dark:text-purple-300 dark:bg-purple-950/40' };
    case 'news': return { label: 'Tech News Gallery', desc: 'Live gallery of the latest tech headlines from major news outlets.', color: 'from-sky-500 to-blue-600 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    case 'do_now': {
      const count = (block.doNowData?.markdownTasks || '').split('\n').filter(l => l.trim() && !/^#{1,6}\s*/.test(l.trim())).length;
      return { label: 'Do Now', desc: `A tick-off task list of ${count} task${count === 1 ? '' : 's'} students work through at the start of the lesson.`, color: 'from-emerald-500 to-teal-600 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    }
    case 'staff_welcome': {
      const count = block.staffWelcomeData?.staff?.length || 0;
      return { label: 'Staff Welcome', desc: `Introduces ${count} staff member${count === 1 ? '' : 's'} with photos and bios — pick from several visual themes.`, color: 'from-sky-500 to-indigo-600 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    }
    case 'notebook': return { label: 'Jupyter Notebook (.ipynb)', desc: 'Interactive Python notebook supporting cell execution, Markdown notes, and .ipynb import/export.', color: 'from-amber-500 to-orange-500 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'whiteboard': return { label: 'Mini-Whiteboard', desc: 'Interactive dry-wipe whiteboard for student working out, stylus/pen writing, and Show-Me answers on Surface Pro.', color: 'from-cyan-500 to-blue-600 bg-cyan-50 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40' };
    case 'flowchart_practice': return { label: 'Flowchart Practise', desc: 'AI sets a flowchart question — students build their answer with drag-and-drop shapes and arrows, then get it AI-marked against the model solution.', color: 'from-cyan-500 to-indigo-500 bg-cyan-50 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40' };
    case 'name_picker': {
      const count = block.namePickerData?.names?.length || 0;
      return { label: 'Random Name Picker', desc: `Cold-calling tool over a class list of ${count} name${count === 1 ? '' : 's'} — picks a random student with an optional "don't repeat" pool.`, color: 'from-fuchsia-500 to-purple-600 bg-fuchsia-50 text-fuchsia-700 dark:text-fuchsia-300 dark:bg-fuchsia-950/40' };
    }
    case 'group_generator': return { label: 'Group Generator', desc: 'Splits a class list into random groups, by group count or group size.', color: 'from-emerald-500 to-teal-600 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    case 'group_work_teams': return { label: 'Group Work Teams', desc: "Builds teams from a real class's roster (Year Group + Class) — random, mixed-ability, or SEN-spread. Teacher-only, never shown to students.", color: 'from-sky-500 to-indigo-600 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    case 'classroom_timer': return { label: 'Classroom Timer', desc: 'A big, fullscreen-friendly countdown/stopwatch for the front of the room.', color: 'from-amber-500 to-orange-600 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'traffic_light': return { label: 'Traffic Light', desc: 'A big three-state noise/behaviour indicator — click a colour to change what\'s expected right now.', color: 'from-rose-500 to-amber-500 bg-rose-50 text-rose-700 dark:text-rose-300 dark:bg-rose-950/40' };
    case 'spinner_wheel': return { label: 'Spinner Wheel', desc: 'A spinning prize/selection wheel — add segments and spin to pick one at random.', color: 'from-rose-500 to-orange-500 bg-rose-50 text-rose-700 dark:text-rose-300 dark:bg-rose-950/40' };
    case 'binary_converter': return { label: 'Binary Converter', desc: 'Live front-of-class Binary ↔ Denary ↔ Hex conversion demo.', color: 'from-indigo-500 to-blue-600 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'logic_gate_builder': return { label: 'Logic Gate Truth Table', desc: 'Pick a logic gate and input count to auto-generate its truth table.', color: 'from-violet-500 to-purple-600 bg-violet-50 text-violet-700 dark:text-violet-300 dark:bg-violet-950/40' };
    case 'quick_poll': return { label: 'Quick Poll', desc: 'A live one-question class vote with instant results.', color: 'from-sky-500 to-cyan-600 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    case 'linked_widget': return { label: 'Linked Widget', desc: 'Live mirror of another widget across the curriculum. One copy in several places.', color: 'from-amber-500 to-indigo-600 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'stars_of_week': return { label: 'Stars of the Week', desc: 'Live top-10 XP leaderboard for a chosen Year Group.', color: 'from-amber-400 to-yellow-500 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'programme_map': return { label: 'Programme Map', desc: 'AI-generated interactive overview of everything in this section.', color: 'from-sky-500 to-indigo-500 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    case 'aqa_nea_guide': return { label: 'AQA NEA Guide', desc: 'Interactive stage-by-stage guidance and checklists for the Computer Science NEA.', color: 'from-teal-500 to-emerald-600 bg-teal-50 text-teal-700 dark:text-teal-300 dark:bg-teal-950/40' };
    case 'aqa_paper1_2027': return { label: "AQA Paper 1: Piles O' Tiles (2027)", desc: 'Interactive AQA Paper 1 Skeleton Program guide and simulator for Piles O\' Tiles, with Python code explorer, UML architecture, and Section D exam tasks.', color: 'from-rose-500 to-indigo-600 bg-rose-50 text-rose-700 dark:text-rose-300 dark:bg-rose-950/40' };
    case 'oo_class_designer': return { label: 'OO Class Designer', desc: 'Build a UML-style class diagram — classes, attributes, methods, and relationships.', color: 'from-cyan-500 to-blue-600 bg-cyan-50 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40' };
    case 'block_coding_intro': return { label: 'Block Coding Basics', desc: 'Year 7 introduction to Scratch-style block coding — a Learn & Practise tab plus a separate scored quiz tab, with marks combined across the sorting task, maze puzzle, and quiz.', color: 'from-violet-500 to-fuchsia-600 bg-violet-50 text-violet-700 dark:text-violet-300 dark:bg-violet-950/40' };
    case 'space_platform_jump': return { label: 'Robot Space Jump', desc: 'Year 7 block-coding platformer — sequence Jump and Repeat blocks to guide a robot across 5 stages of space platforms without falling into the void.', color: 'from-sky-500 to-indigo-600 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    case 'block_coding_branches': return { label: 'Block Coding: Decisions & Loops', desc: 'Year 8 block-coding stepping stone — assemble pre-written IF/ELIF/ELSE, WHILE, and REPEAT blocks into the one order that makes a Ride Checker, a Guessing Game, and a Multiplication Table actually work, then Run to see the real printed output.', color: 'from-amber-500 to-orange-600 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'weak_spot_booster': return { label: 'Weak Spot Booster', desc: "Personalised practice generated from a student's own weakest quiz topic — needs a few topic-tagged Quiz widgets answered first.", color: 'from-rose-500 to-orange-500 bg-rose-50 text-rose-700 dark:text-rose-300 dark:bg-rose-950/40' };
    case 'adaptive_computers_quiz': return { label: 'Computers: Adaptive AI Quiz', desc: 'Edexcel GCSE CS "Computers" (3.1.1-3.1.3) self-learning quiz — fresh AI-generated questions on Von Neumann/the Fetch-Decode-Execute cycle, secondary storage, and embedded systems, with a detailed explanation and a follow-up question on the same concept whenever a student gets one wrong.', color: 'from-indigo-500 to-blue-600 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'spreadsheet_qa': return { label: 'Spreadsheet Q&A (Year 7/8)', desc: 'Free-text AI helper strictly scoped to spreadsheet questions — formulas, functions, formatting, charts — with age-appropriate answers and off-topic questions redirected rather than answered.', color: 'from-emerald-500 to-teal-600 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    case 'ai_data_explorer': return { label: 'AI Data Explorer (Year 8)', desc: 'Student names a topic and the AI returns real, genuine facts/statistics on it (populations, mountains, planets, sport records...) — presented with deliberate messy-data problems (blanks, inconsistent formatting, duplicates) for the student to clean and analyse in a spreadsheet, without ever altering the real facts. Downloads as CSV.', color: 'from-sky-500 to-blue-600 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    case 'cpu_walkthrough': return { label: 'CPU Walkthrough (GCSE CS)', desc: 'Three-part GCSE Computer Science walkthrough — CPU components, Von Neumann architecture, then the Fetch-Execute cycle — each with an interactive activity and an AI-marked exam-style question, combined into one recorded Markbook score.', color: 'from-indigo-500 to-blue-600 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'program_structure': return { label: 'Program Structure Diagram', desc: 'Top-down structure chart builder — drag modules/presets onto the diagram to build up how a program calls its subroutines.', color: 'from-emerald-500 to-teal-600 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    case 'system_flowchart': return { label: 'System Flowchart', desc: 'ISO-style system-level flowchart builder — Document, Manual Input, Storage, Display, and Communication Link symbols, for showing how data moves through a whole system rather than one program\'s own logic.', color: 'from-slate-600 to-slate-800 bg-slate-50 text-slate-700 dark:text-slate-300 dark:bg-slate-950/40' };
    case 'haskell_workbench': return { label: 'Haskell Workbench', desc: 'Five-step interactive Haskell workbench for A-Level functional programming — pure functions, types, recursion, higher-order functions and lists — with a live in-browser interpreter that runs and checks the student\'s own code.', color: 'from-violet-600 to-fuchsia-700 bg-violet-50 text-violet-700 dark:text-violet-300 dark:bg-violet-950/40' };
    case 'text_adventure': return { label: 'AI Text Adventure Quest', desc: 'Interactive AI-driven RPG text adventure with character stats, graphical inventory, multi-week chapters and save states.', color: 'from-amber-500 to-indigo-600 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40' };
    case 'tile_adventure': return { label: 'CS Girls 2D Tile Dungeon', desc: 'Collaborative 2D tile-map RPG for GCSE Computer Science with 4-player lobbies, binary puzzles, and boss battles.', color: 'from-pink-500 to-indigo-600 bg-pink-50 text-pink-700 dark:text-pink-300 dark:bg-pink-950/40' };
    case 'queue_ds': return { label: 'Queues (Array & OO)', desc: 'Interactive A-Level Queue visualizer with circular ring buffer, pointer creep, OOP/procedural Python, and dry-run trace table.', color: 'from-indigo-600 to-purple-600 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'data_structures_exam': return { label: 'Data Structures Exam Skills', desc: 'AQA A-Level exam questions across stacks, queues, linked lists, trees, and hash tables — step through the answering technique, then get AI feedback on your own written response.', color: 'from-indigo-600 to-violet-600 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'hex_clash': return { label: 'Hex Clash', desc: '3D computer-scientist fighting game for up to 4 players sharing one screen — pick classmates or CPU for each fighter slot, then battle it out.', color: 'from-cyan-500 to-fuchsia-600 bg-cyan-50 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40' };
    case 'blooket_game': return { label: 'Blooket Game', desc: 'A live, AI-generated multiple-choice quiz race branded for Downe House — pick a subject/topic/year group, students auto-join with their own login, no code needed.', color: 'from-indigo-600 to-fuchsia-600 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    case 'bytepoly': return { label: 'BytePoly', desc: 'A Monopoly-style board game of CS topics — buy Hardware Assets, charge rent, dodge Segfaults, and survive System Interrupt cards. Play solo against bots, or invite year-group classmates online.', color: 'from-sky-500 to-indigo-600 bg-sky-50 text-sky-700 dark:text-sky-300 dark:bg-sky-950/40' };
    case 'schoolmon_ar': return { label: 'DowneMon', desc: 'Campus creature explorer — walk the real school map in AR, catch fictitious DowneMon, battle Gym Leaders, and synthesize creatures with AI. Teachers edit the shared map/quests for the whole class.', color: 'from-emerald-500 to-cyan-600 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    case 'office_balloon': return { label: 'Cyber Balloon Quest (Year 7)', desc: 'Arcade balloon-popping quest for Year 7 covering Office Apps, File Management, and Cyber Security with animated monsters and multi-level quizzes.', color: 'from-pink-500 to-rose-600 bg-pink-50 text-pink-700 dark:text-pink-300 dark:bg-pink-950/40' };
    case 'prep_coding': return { label: 'Prep Coding (AI + Teacher Reviewed)', desc: 'Set one or more coding prep/homework questions — each with its own task, optional starter code, and mark scheme. Students write their own Python in a syntax-highlighted editor and submit; the AI gives an instant suggested mark and feedback, then the teacher reviews each student\'s actual code in the Review Submissions panel and allocates the real mark, which is what gets recorded in Markbook.', color: 'from-cyan-500 to-blue-600 bg-cyan-50 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40' };
    case 'script_marking': return { label: 'Script Marking (AI + Teacher)', desc: 'Upload a class set of handwritten scripts and the mark scheme; AI marks each question with feedback and revision links, you check and annotate, then release each pupil\'s marked script.', color: 'from-emerald-600 to-teal-600 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    case 'py_basics': return { label: 'Python Basics (Year 8)', desc: 'A gamified Year 8 introduction to Python — four 75-minute lessons with a reacting mascot, stars, and unlockable badges. Teachers get a class progress view (see every student\'s own code) and a one-click Publish to Markbook.', color: 'from-emerald-500 to-teal-600 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40' };
    case 'realtime_exam': return { label: 'Realtime Exam (Surface & AI Marking)', desc: 'Live timed digital exam session with Microsoft Surface stylus handwriting/drawing, autosave heartbeat, AI mark cross-check, and 1-click Markbook sync.', color: 'from-indigo-600 to-violet-600 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40' };
    default: return { label: 'Curriculum Block', desc: 'Interactive curriculum module.', color: 'from-slate-500 to-indigo-500 bg-slate-50 text-slate-700 dark:text-slate-300 dark:bg-slate-950/40' };
  }
};


