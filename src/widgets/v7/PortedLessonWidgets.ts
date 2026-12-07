/** Lesson, coding and AI widgets copied from CompshawV7 (code in ./port/). */
import {
  BookOpenCheck, Bot, Boxes, BrainCircuit, Code2, Cpu, Database, Download, FileCode2, FileSpreadsheet,
  ClipboardCheck, GitFork, GraduationCap, Lightbulb, ListTree, Network, ScrollText, Sheet, Sparkles, SquareFunction, Table2, Turtle, Workflow,
} from 'lucide-react';
import type { CurriculumBlock } from '../../content/types';
import { ported } from './portedWidget';


/* eslint-disable @typescript-eslint/no-explicit-any */
/** V7's download-list handlers (InteractiveBlock supplied these). */
function downloadHandlers(p: Record<string, any>) {
  const block = p.block as CurriculumBlock & { downloadItems?: Record<string, unknown>[] };
  const update = p.onUpdateBlock as (b: CurriculumBlock) => void;
  const items = block.downloadItems ?? [];
  return {
    downloadedIds: [],
    setDownloadedIds: () => {},
    handleTextChange: (field: string, value: string) => update({ ...block, [field]: value }),
    handleAddDownloadItem: () => update({ ...block, downloadItems: [...items, { id: `d-${Date.now()}`, title: 'New file', description: '', fileSize: '', url: '' }] }),
    handleUpdateDownloadItem: (idx: number, item: Record<string, unknown>) => update({ ...block, downloadItems: items.map((x, i) => (i === idx ? { ...x, ...item } : x)) }),
    handleDeleteDownloadItem: (idx: number) => update({ ...block, downloadItems: items.filter((_, i) => i !== idx) }),
    availableSubSections: [],
  };
}

export const lessonWidgets = [
  ported({ type: 'sandbox', label: 'Coding sandbox', description: 'Python or JavaScript exercises with an editor that runs code in the browser.', category: 'Interactive', icon: Code2, load: () => import('./port/components/widgets/lab-coding/sandbox/SandboxBlock'), name: 'SandboxBlock' }),
  ported({ type: 'prep_coding', label: 'Prep coding tasks', description: 'Python homework tasks with an editor and checks.', category: 'Interactive', icon: FileCode2, load: () => import('./port/components/widgets/lab-coding/prep-coding/PrepCodingBlock'), name: 'PrepCodingBlock' }),
  ported({ type: 'turtle', label: 'Turtle graphics', description: 'Draw with Python turtle commands.', category: 'Interactive', icon: Turtle, load: () => import('./port/components/widgets/lab-coding/TurtleBlock'), name: 'TurtleBlock' }),
  ported({ type: 'flowgorithm', label: 'Flowgorithm', description: 'Build flowcharts that run: variables, loops, input and output.', category: 'Interactive', icon: Workflow, load: () => import('./port/components/widgets/lab-coding/flowgorithm/FlowgorithmWidget'), name: 'FlowgorithmWidget' }),
  ported({ type: 'microbit', label: 'micro:bit', description: 'micro:bit parts, a quiz and MakeCode challenges.', category: 'Interactive', icon: Cpu, load: () => import('./port/components/widgets/lesson-resources/MicroBitBlock'), name: 'MicroBitBlock' }),
  ported({ type: 'cpu_walkthrough', label: 'CPU walkthrough', description: 'The parts of the CPU and the fetch–execute cycle, step by step.', category: 'Interactive', icon: Cpu, load: () => import('./port/components/widgets/lab-coding/cpu-walkthrough/CpuWalkthroughWidget'), name: 'CpuWalkthroughWidget' }),
  ported({ type: 'network_topology', label: 'Network topologies', description: 'Build and compare star, bus and mesh networks.', category: 'Interactive', icon: Network, load: () => import('./port/components/widgets/assessments/NetworkTopologyBlock'), name: 'NetworkTopologyBlock' }),
  ported({ type: 'program_structure', label: 'Program structure', description: 'Structure charts and decomposition of a program.', category: 'Interactive', icon: ListTree, load: () => import('./port/components/widgets/lesson-resources/ProgramStructureBlock'), name: 'ProgramStructureBlock' }),
  ported({ type: 'oo_class_designer', label: 'OO class designer', description: 'Design classes, attributes, methods and inheritance.', category: 'Interactive', icon: Boxes, load: () => import('./port/components/widgets/lesson-resources/OoClassDesignerBlock'), name: 'OoClassDesignerBlock' }),
  ported({ type: 'haskell_workbench', label: 'Haskell workbench', description: 'Functional programming activities in Haskell.', category: 'Interactive', icon: SquareFunction, load: () => import('./port/components/widgets/lesson-resources/HaskellWorkbenchBlock'), name: 'HaskellWorkbenchBlock' }),
  ported({ type: 'data_structures_exam', label: 'Data structures practice', description: 'Exam-style questions on stacks, queues, lists and trees.', category: 'Learning', icon: Database, titleOnly: true, load: () => import('./port/components/widgets/lab-coding/data-structures-exam/DataStructuresExamBlock'), name: 'DataStructuresExamBlock' }),
  ported({ type: 'past_exams', label: 'Past exam questions', description: 'Past-paper style questions with mark schemes.', category: 'Learning', icon: ScrollText, load: () => import('./port/components/widgets/assessments/PastExamsWidget'), name: 'PastExamsWidget' }),
  ported({ type: 'aqa_paper1_2027', label: 'AQA Paper 1 guide', description: 'A guide to AQA A Level Paper 1 (on-screen exam).', category: 'Learning', icon: GraduationCap, titleOnly: true, load: () => import('./port/components/widgets/lesson-resources/AqaPaper1GuideBlock'), name: 'AqaPaper1GuideBlock' }),
  ported({ type: 'aqa_nea_guide', label: 'AQA NEA guide', description: 'The A Level programming project (NEA), section by section.', category: 'Learning', icon: BookOpenCheck, load: () => import('./port/components/widgets/lesson-resources/AqaNeaGuideBlock'), name: 'AqaNeaGuideBlock' }),
  ported({ type: 'downloads', label: 'Downloads', description: 'Files for pupils to download.', category: 'Basics', icon: Download, props: downloadHandlers, load: () => import('./port/components/widgets/lesson-resources/DownloadsBlock'), name: 'DownloadsBlock' }),
  ported({ type: 'excel', label: 'Spreadsheet lessons', description: 'Learn spreadsheet formulas in a spreadsheet on the page.', category: 'Interactive', icon: FileSpreadsheet, titleOnly: true, load: () => import('./port/components/widgets/lab-coding/ExcelWidget'), name: 'ExcelWidget' }),
  ported({ type: 'spreadsheet_qa', label: 'Spreadsheet questions', description: 'Answer questions about a data table.', category: 'Learning', icon: Table2, load: () => import('./port/components/widgets/lab-coding/spreadsheet-qa/SpreadsheetQaWidget'), name: 'SpreadsheetQaWidget' }),
  ported({ type: 'flowchart_practice', label: 'Flowchart practice', description: 'Draw a flowchart for a problem and get feedback.', category: 'Interactive', icon: GitFork, load: () => import('./port/components/widgets/assessments/FlowchartPracticeWidget'), name: 'FlowchartPracticeWidget' }),
  ported({ type: 'assessment', label: 'Assessment', description: 'A unit quiz: multiple choice, drag and drop, matching and written answers.', category: 'Learning', icon: ClipboardCheck, load: () => import('./port/components/widgets/assessments/assessment-block/AssessmentBlock'), name: 'AssessmentBlock' }),
  ported({ type: 'adaptive_computers_quiz', label: 'Adaptive quiz', description: 'Questions that get harder or easier as you answer.', category: 'Learning', icon: BrainCircuit, titleOnly: true, load: () => import('./port/components/widgets/assessments/adaptive-computers-quiz/AdaptiveComputersQuizWidget'), name: 'AdaptiveComputersQuizWidget' }),
  ported({ type: 'ai_prompter', label: 'AI prompt lab', description: 'Practise writing prompts and see how an AI responds.', category: 'Interactive', icon: Sparkles, load: () => import('./port/components/widgets/lab-coding/AiPrompterBlock'), name: 'default' }),
  ported({ type: 'ai_data_explorer', label: 'AI data explorer', description: 'Explore a data set and how AI finds patterns in it.', category: 'Interactive', icon: Bot, load: () => import('./port/components/widgets/lab-coding/ai-data-explorer/AiDataExplorerWidget'), name: 'AiDataExplorerWidget' }),
  ported({ type: 'mind_map', label: 'Mind map', description: 'Build a mind map of a topic.', category: 'Interactive', icon: Lightbulb, load: () => import('./port/components/widgets/mind-map/MindMapBlock'), name: 'MindMapBlock' }),
  ported({ type: 'news', label: 'Tech news', description: 'Computing news stories for discussion.', category: 'Learning', icon: Sheet, load: () => import('./port/components/widgets/lesson-resources/NewsBlock'), name: 'NewsBlock' }),
];

