// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
import { CurriculumBlock, BlockType } from '../types';
import { DEFAULT_ADVENTURE_DATA } from '../components/widgets/games/text-adventure/defaultAdventureStory';
import { getDefaultAqaNeaGuideData } from './defaultAqaNeaGuideData';

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

// Second half of createDefaultBlock's per-type default-data branches
// ('html' through 'linked_widget') -- split out of defaultBlockFactory.ts
// purely to keep that file under the 500-line limit. Mutates newBlock in
// place, same as the first half; since `type` can only ever match one
// branch across both halves, calling this unconditionally after the first
// half is equivalent to the original single if/else-if chain.
export function applyDefaultBlockDataPart2(newBlock: CurriculumBlock, type: BlockType, defaultSubSection: string | undefined): void {
  if (type === 'html') {
    newBlock.title = 'Interactive HTML Widget';
    newBlock.content = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: sans-serif; background: #fafafa; text-align: center; padding: 20px; color: #333; }
  h1 { color: #4f46e5; }
</style>
</head>
<body>
  <h1>Hello from HTML Widget!</h1>
  <p>Click "Edit Content" in Admin Mode to replace this with your custom HTML/CSS/JS page.</p>
</body>
</html>`;
  } else if (type === 'tabbed_html') {
    newBlock.title = 'Tabbed HTML Widget';
    const defaultTabHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: sans-serif; background: #fafafa; text-align: center; padding: 20px; color: #333; }
  h1 { color: #0891b2; }
</style>
</head>
<body>
  <h1>Hello from Tab 1!</h1>
  <p>Click "Edit Content" in Admin Mode to replace this with your custom HTML/CSS/JS page, and use "+ Add Tab" to add more pages.</p>
</body>
</html>`;
    newBlock.tabbedHtmlTabs = [
      { id: generateId('tab'), label: 'Tab 1', content: defaultTabHtml, codeFiles: { 'index.html': defaultTabHtml } }
    ];
  } else if (type === 'assessment') {
    // block.title (the widget card's own title, shown in folders/list/grid
    // views) and assessmentData.title (shown in the assessment's own
    // student-facing header) used to be two independent strings that could
    // drift apart — starting them identical here, and keeping them synced
    // wherever assessmentData.title is edited or AI-regenerated, means the
    // widget card always reflects the assessment's actual title.
    newBlock.title = 'Diagnostic Term Assessment';
    newBlock.content = 'Complete this comprehensive multi-part unit assessment covering theory, written reflections, coding, and terminology matching!';
    newBlock.assessmentData = {
      title: 'Diagnostic Term Assessment',
      mcqQuestions: [
        { id: generateId('asm-mcq'), question: 'Which component represents the primary arithmetic and logic engine inside the CPU?', options: ['Arithmetic Logic Unit (ALU)', 'Control Unit (CU)', 'Internal Registers', 'L1 Cache Memory'], correctAnswer: 0, explanation: 'The ALU handles all math operations and logical comparisons.' }
      ],
      textQuestions: [
        { id: generateId('asm-txt'), question: 'Describe the main differences between RAM and ROM.', placeholder: 'Write your explanatory response here...', sampleAnswer: 'RAM is volatile memory that stores temporary data currently in use by the CPU, whereas ROM is non-volatile.' }
      ],
      youtubeQuestions: [
        { id: generateId('asm-yt'), youtubeId: 'zjkBMFhNj_g', question: 'Watch the featured video lesson. Briefly explain what primary function the RAM serves in the computer.', type: 'text', sampleAnswer: 'RAM holds active instructions and data ready to be processed by the CPU, enabling fast access.' }
      ],
      dragDropQuestions: [
        {
          id: generateId('asm-dd'),
          instruction: 'Categorise the following computer peripherals into Input or Output devices:',
          zones: ['Input Devices', 'Output Devices'],
          items: [
            { id: generateId('asm-dd-i1'), text: 'Keyboard', correctZone: 'Input Devices' },
            { id: generateId('asm-dd-i2'), text: 'Flatbed Scanner', correctZone: 'Input Devices' },
            { id: generateId('asm-dd-i3'), text: 'LED Monitor', correctZone: 'Output Devices' },
            { id: generateId('asm-dd-i4'), text: 'Laser Printer', correctZone: 'Output Devices' }
          ]
        }
      ],
      matchQuestions: [
        {
          id: generateId('asm-m'),
          instruction: 'Match each computer hardware term to its correct system definition:',
          pairs: [
            { id: generateId('asm-m-p1'), keyword: 'CPU', definition: 'Main processing chip that executes instruction cycles.' },
            { id: generateId('asm-m-p2'), keyword: 'RAM', definition: 'Volatile memory storing active apps and working data.' },
            { id: generateId('asm-m-p3'), keyword: 'ROM', definition: 'Non-volatile chips holding permanent BIOS boot instructions.' }
          ]
        }
      ]
    };
  } else if (type === 'onedrive') {
    newBlock.title = 'OneDrive File Management Lab';
    newBlock.content = 'Welcome to the interactive OneDrive cloud storage simulator! In this hands-on lab, you will learn how to organize, rename, move, delete, and add files and folders — crucial digital literacy skills for school and future careers.';
  } else if (type === 'computational_thinking') {
    newBlock.title = 'Computational Thinking Science Lab';
    newBlock.content = 'Computational thinking allows us to take complex problems, break them down into smaller tasks (Decomposition), find repeating patterns (Pattern Recognition), and focus only on the essential details while filtering out irrelevant clutter (Abstraction).';
  } else if (type === 'flowgorithm') {
    newBlock.title = 'Flowgorithm Programming Simulator';
    newBlock.content = 'Visually build, run, and debug flowchart programs. Step through execution to see variables change live!';
  } else if (type === 'past_exams') {
    const defaultTopic = defaultSubSection && defaultSubSection !== 'all' && defaultSubSection !== 'unassigned'
      ? defaultSubSection.replace(/[_-]/g, ' ')
      : 'Algorithms & Python Programming';
    // Keep newBlock.title (the widget CARD title) matching
    // pastExamsData.title exactly — they used to drift apart from
    // creation, same bug as the Assessment widget's title used to have.
    newBlock.title = 'Edexcel GCSE Computer Science Exam Practice';
    newBlock.content = 'Practice authentic exam board questions generated by AI according to Edexcel, AQA, OCR, and CIE standards.';
    newBlock.pastExamsData = {
      title: 'Edexcel GCSE Computer Science Exam Practice',
      examBoard: 'Edexcel',
      level: 'GCSE',
      subjectTopic: defaultTopic,
      numQuestions: 3,
      questions: []
    };
  } else if (type === 'flowchart_practice') {
    const defaultTopic = defaultSubSection && defaultSubSection !== 'all' && defaultSubSection !== 'unassigned'
      ? defaultSubSection.replace(/[_-]/g, ' ')
      : 'Algorithms & Pseudocode';
    newBlock.title = 'Flowchart Practise';
    newBlock.content = 'AI sets a flowchart question — build your answer by dragging shapes and arrows onto the canvas, then submit it to be checked against the model solution.';
    newBlock.flowchartPracticeData = {
      topic: defaultTopic,
      difficulty: 'medium',
      marks: 5,
      question: '',
      solution: undefined
    };
  } else if (type === 'network_topology') {
    newBlock.title = 'Interactive Network Topology & Traffic Flow Simulator';
    newBlock.content = 'Drag and drop LAN and WAN components, connect ethernet or fiber cables, and simulate real packet data flow across switches, routers, and firewalls.';
  } else if (type === 'robot_game') {
    newBlock.title = 'Codewars Cyber-Arena Robot Game';
    newBlock.content = 'Visual programming arena where you construct robot command sequences, program combat logic, complete research labs, and battle in live AI simulations!';
  } else if (type === 'ai_prompter') {
    newBlock.title = 'Prompt Like a Pro — Copilot Skills & Source Evaluation';
    newBlock.content = 'Copilot can only be as good as the question you give it. Learn the four ingredients of a great prompt, refine prompts with real Gemini AI, and evaluate AI sources critically!';
    newBlock.aiPrompterData = {
      title: 'Prompt Like a Pro — Copilot Skills',
      defaultTask: 'Explain how volcanoes form',
      defaultContext: 'for a Year 7 geography project',
      defaultFormat: 'a few bullet points',
      defaultTone: 'friendly and simple'
    };
  } else if (type === 'gcse_python') {
    newBlock.title = 'GCSE Python Milestone Labs';
    newBlock.content = 'Interactive Python sandboxes structured around sequential GCSE coding Milestones. Explore lessons, independent exercises, stretch challenges, and practice GCSE exam questions!';
  } else if (type === 'py_basics') {
    newBlock.title = 'Python Basics';
    newBlock.content = "A Year 8 introduction to Python — four 75-minute lessons (variables & print, input & arithmetic, if/elif/else, loops) with a reacting mascot, stars, and unlockable badges. Teachers get a class progress view and a one-click Publish to Markbook.";
  } else if (type === 'card_container') {
    newBlock.title = 'Card Deck';
    newBlock.content = 'A shuffled deck of widgets — click through to explore each one.';
    newBlock.cardContainerData = {
      containedBlockIds: []
    };
  } else if (type === 'notebook') {
    newBlock.title = 'Jupyter Notebook (.ipynb) Lab';
    newBlock.content = 'Interactive Python notebook supporting cell-by-cell execution, Markdown notes, and .ipynb import/export.';
    newBlock.notebookData = {
      title: 'Interactive Python Notebook',
      cells: [
        {
          id: generateId('cell'),
          type: 'markdown',
          content: '# 🐍 Jupyter Notebook (.ipynb) Lab\nWelcome! You can write **Markdown text** and execute **Python code cells** directly in your browser.',
        },
        {
          id: generateId('cell'),
          type: 'code',
          content: '# Simple Python script\nname = "Python Student"\nprint(f"Welcome to the notebook lab, {name}!")',
          output: 'Welcome to the notebook lab, Python Student!',
          executionCount: 1,
        },
      ],
    };
  } else if (type === 'mind_map') {
    newBlock.title = 'Interactive Mind Map';
    newBlock.content = 'Interactive mind map for classroom brainstorming and presentation with pen drawing, shapes, and touch support.';
    const rootId = generateId('node-root');
    const b1Id = generateId('node-b1');
    const b2Id = generateId('node-b2');
    const b3Id = generateId('node-b3');
    newBlock.mindMapData = {
      title: 'Classroom Mind Map',
      subtitle: 'Brainstorming & Concept Mapping',
      centralTopic: 'Central Concept',
      layoutStyle: 'organic',
      lineStyle: 'curved',
      theme: 'midnight',
      nodes: [
        {
          id: rootId,
          parentId: null,
          text: 'Central Concept',
          shape: 'rounded',
          color: '#6366f1',
          textColor: '#ffffff',
          fontSize: 20,
          icon: '💡',
          x: 0,
          y: 0,
        },
        {
          id: b1Id,
          parentId: rootId,
          text: 'Key Principle 1',
          shape: 'rounded',
          color: '#10b981',
          textColor: '#ffffff',
          fontSize: 15,
          icon: '🎯',
          side: 'right',
          x: 240,
          y: -100,
        },
        {
          id: b2Id,
          parentId: rootId,
          text: 'Key Principle 2',
          shape: 'rounded',
          color: '#f59e0b',
          textColor: '#ffffff',
          fontSize: 15,
          icon: '⚡',
          side: 'right',
          x: 240,
          y: 100,
        },
        {
          id: b3Id,
          parentId: rootId,
          text: 'Applications & Examples',
          shape: 'rounded',
          color: '#ec4899',
          textColor: '#ffffff',
          fontSize: 15,
          icon: '🌟',
          side: 'left',
          x: -240,
          y: 0,
        },
      ],
      shapes: [],
      drawings: [],
    };
  }
}
