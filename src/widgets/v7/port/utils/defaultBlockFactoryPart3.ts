// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
import { CurriculumBlock, BlockType } from '../types';
import { DEFAULT_ADVENTURE_DATA } from '../components/widgets/games/text-adventure/defaultAdventureStory';
import { getDefaultAqaNeaGuideData } from './defaultAqaNeaGuideData';


// Third part of createDefaultBlock's per-type default-data branches ('whiteboard' onwards), split out of
// defaultBlockFactoryPart2.ts to keep files under 500 lines. Same rules: one branch per type, mutates newBlock.
export function applyDefaultBlockDataPart3(newBlock: CurriculumBlock, type: BlockType, defaultSubSection: string | undefined): void {
  if (type === 'whiteboard') {
    newBlock.title = 'Mini-Whiteboard';
    newBlock.content = 'Student mini-whiteboard for quick written working out, drawing diagrams, and Show-Me answers using a Surface Pro or stylus pen.';
    newBlock.whiteboardData = {
      title: 'Classroom Mini-Whiteboard',
      questionPrompt: '3, 2, 1 — Show Me! Write or sketch your answer below.',
      background: 'plain',
      penOnlyMode: false,
      strokes: [],
      timerSeconds: 60,
      isTimerRunning: false,
    };
  } else if (type === 'name_picker') {
    newBlock.title = 'Random Name Picker';
    newBlock.content = 'Cold-calling / random-selection tool — paste a class list and pick a random student.';
    newBlock.namePickerData = {
      title: 'Who\'s Next?',
      names: [],
      excludeAfterPick: true,
      pickedNames: [],
    };
  } else if (type === 'group_generator') {
    newBlock.title = 'Group Generator';
    newBlock.content = 'Splits a class list into random groups, by group count or group size.';
    newBlock.groupGeneratorData = {
      title: 'Group Generator',
      names: [],
      groupMode: 'byCount',
      groupValue: 4,
      lastGroups: [],
    };
  } else if (type === 'group_work_teams') {
    newBlock.title = 'Group Work Teams';
    newBlock.content = "Builds teams from a real class's roster — random, mixed-ability, or SEN-spread — teacher-only.";
    newBlock.groupWorkTeamsData = {
      title: 'Group Work Teams',
      groupSize: 4,
      mixType: 'random',
      teams: [],
    };
  } else if (type === 'classroom_timer') {
    newBlock.title = 'Classroom Timer';
    newBlock.content = 'A big, fullscreen-friendly countdown/stopwatch for the front of the room.';
    newBlock.classroomTimerData = {
      title: 'Classroom Timer',
      mode: 'countdown',
      durationSeconds: 300,
      isRunning: false,
      bankedSeconds: 0,
    };
  } else if (type === 'traffic_light') {
    newBlock.title = 'Traffic Light';
    newBlock.content = 'A big three-state noise/behaviour indicator — click a colour to change what\'s expected right now.';
    newBlock.trafficLightData = {
      title: 'Classroom Status',
      status: 'green',
      labels: { green: 'Independent Work — Silent', amber: 'Quiet Discussion Allowed', red: 'Stop — Whole Class Attention' },
    };
  } else if (type === 'spinner_wheel') {
    newBlock.title = 'Spinner Wheel';
    newBlock.content = 'A spinning prize/selection wheel — add segments and spin to pick one at random.';
    newBlock.spinnerWheelData = {
      title: 'Spin the Wheel',
      segments: [],
    };
  } else if (type === 'binary_converter') {
    newBlock.title = 'Binary Converter';
    newBlock.content = 'Live front-of-class Binary ↔ Denary ↔ Hex conversion demo.';
    newBlock.binaryConverterData = {
      title: 'Binary Converter',
      bitWidth: 8,
      bits: new Array(8).fill(false),
    };
  } else if (type === 'logic_gate_builder') {
    newBlock.title = 'Logic Gate Truth Table';
    newBlock.content = 'Pick a logic gate and input count to auto-generate its truth table.';
    newBlock.logicGateBuilderData = {
      title: 'Logic Gate Truth Table',
      gate: 'AND',
      inputCount: 2,
    };
  } else if (type === 'quick_poll') {
    newBlock.title = 'Quick Poll';
    newBlock.content = 'A live one-question class vote with instant results.';
    newBlock.quickPollData = {
      title: 'Quick Poll',
      question: 'What do you think?',
      options: [
        { id: `opt_${Date.now()}_a`, label: 'Option A', votes: 0 },
        { id: `opt_${Date.now()}_b`, label: 'Option B', votes: 0 },
      ],
      round: 1,
    };
  } else if (type === 'linked_widget') {
    newBlock.title = 'Linked Widget';
    newBlock.content = 'Live mirror of another widget across the curriculum. Updates to the original widget are automatically reflected here in real time.';
    newBlock.linkedBlockData = {
      targetBlockId: '',
    };
  } else if (type === 'stars_of_week') {
    newBlock.title = 'Stars of the Week';
    newBlock.content = 'Live top-10 XP leaderboard for a chosen Year Group — pick which one in edit mode.';
    newBlock.starsOfWeekData = {
      title: 'Stars of the Week',
      standardYear: '',
    };
  } else if (type === 'programme_map') {
    newBlock.title = 'Programme Map';
    newBlock.content = 'AI-generated interactive overview of this section\'s whole programme — generate it in edit mode.';
    newBlock.programmeMapData = {
      title: 'Programme Map',
      nodes: [],
      stages: [],
    };
  } else if (type === 'aqa_nea_guide') {
    newBlock.title = 'AQA NEA Guide';
    newBlock.content = 'Interactive guidance for the AQA Computer Science Non-Exam Assessment (the programming project) — everything below is editable, including the mark notes and deadlines.';
    newBlock.aqaNeaGuideData = getDefaultAqaNeaGuideData();
  } else if (type === 'aqa_paper1_2027') {
    newBlock.title = "AQA Paper 1: Piles O' Tiles (June 2027)";
    newBlock.content = "Interactive Preliminary Material guide, Python Skeleton Program explorer, UML class hierarchy, and Section D modification exercises for the AQA A-Level Paper 1 Piles O' Tiles game.";
  } else if (type === 'block_coding_intro') {
    newBlock.title = 'Block Coding Basics';
    newBlock.content = 'A Year 7 introduction to Scratch-style block coding — a Learn & Practise tab (concept explainer, category explorer, block-sorting task, and a rover/maze sequencing puzzle) plus a separate scored quiz tab. Marks from the sorting task, the maze puzzle, and the quiz are combined into one recorded score.';
    newBlock.blockCodingIntroData = {
      title: 'Block Coding Basics',
    };
  } else if (type === 'space_platform_jump') {
    newBlock.title = 'Robot Space Jump';
    newBlock.content = 'A Year 7 block-coding platformer — build a sequence of "Jump N" blocks (and, from Stage 3, "Repeat" loop blocks) to get a robot across 5 stages of space platforms without falling into the void.';
  } else if (type === 'block_coding_branches') {
    newBlock.title = 'Block Coding: Decisions & Loops';
    newBlock.content = 'A Year 8 block-coding stepping stone into that term\'s typed Python — assemble pre-written IF/ELIF/ELSE, WHILE, and REPEAT blocks into the one order that makes a Ride Checker, a Guessing Game, and a Multiplication Table actually work, mirroring that term\'s real "Python Review" Weeks 1-3.';
  } else if (type === 'adaptive_computers_quiz') {
    newBlock.title = 'Computers: Adaptive AI Quiz';
    newBlock.content = 'Edexcel GCSE Computer Science "Computers" (3.1.1-3.1.3) self-learning quiz — the AI generates a fresh multiple-choice question at a time across Von Neumann architecture/the Fetch-Decode-Execute cycle, secondary storage (magnetic/optical/solid state), and embedded systems. A wrong answer gets a detailed explanation and one follow-up question on the exact same concept before moving on.';
  } else if (type === 'weak_spot_booster') {
    newBlock.title = 'Weak Spot Booster';
    newBlock.content = "Personalised practice built from a student's own weakest quiz topic — reads their per-topic quiz accuracy (from topic-tagged questions across every quiz they've taken) and generates a fresh 5-question set targeting whichever topic they're struggling with most. Needs at least a few topic-tagged Quiz widgets answered first before it has anything to work from.";
  } else if (type === 'spreadsheet_qa') {
    newBlock.title = 'Spreadsheet Q&A';
    newBlock.content = 'A Year 7/8 AI helper for spreadsheet questions — students can ask anything about Excel/Google Sheets formulas, functions, and features and get an instant, age-appropriate answer. Strictly scoped to spreadsheet topics.';
    newBlock.spreadsheetQaData = {
      title: 'Spreadsheet Q&A',
      instructions: 'Stuck on a spreadsheet formula or function? Ask below and get an instant answer!',
    };
  } else if (type === 'ai_data_explorer') {
    newBlock.title = 'AI Data Explorer';
    newBlock.content = 'A Year 8 real-data generator — students name a topic (e.g. tallest mountains, country populations, planets) and the AI returns a table of real, genuine facts on it, deliberately presented with realistic messy-data problems (blanks, inconsistent formatting, duplicates — never altering the facts themselves) for them to clean and analyse in a spreadsheet.';
    newBlock.aiDataExplorerData = {
      title: 'AI Data Explorer',
      instructions: 'Type a real-world topic below (e.g. tallest mountains, country populations) to get real data, then download it and open it in a spreadsheet. It might need a bit of cleaning first!',
    };
  } else if (type === 'cpu_walkthrough') {
    newBlock.title = 'CPU Walkthrough: Components, Von Neumann & Fetch-Execute';
    newBlock.content = 'A GCSE Computer Science walkthrough covering CPU components, Von Neumann architecture, and the Fetch-Execute cycle in that order — each part combines an explainer, an interactive activity, and an AI-marked exam-style question. Marks from all three parts are combined into one recorded score.';
    newBlock.cpuWalkthroughData = {
      title: 'CPU Walkthrough: Components, Von Neumann & Fetch-Execute',
    };
  } else if (type === 'oo_class_designer') {
    newBlock.title = 'OO Class Designer';
    newBlock.content = "A UML-style class diagram builder — sketch out your own classes, attributes, methods, and relationships for your project's Documented Design section. Each student's design is their own (kept in this browser), not shared with anyone else viewing this page.";
    newBlock.ooClassDesignerData = {
      title: 'OO Class Designer',
      instructions: "Add a class for each real-world 'thing' your program models (e.g. Student, Club). Give each one its attributes and methods, then link related classes together — inheritance for an 'is-a' relationship, composition/aggregation for a 'has-a' relationship.",
    };
  } else if (type === 'program_structure') {
    newBlock.title = 'Program Structure Diagram';
    newBlock.content = "A top-down structure chart builder for showing how a program's main module calls its subroutines/modules (and those call their own) — drag preset modules in from the palette onto whichever box they should attach below, or click a preset to attach it to the selected box. Each student's diagram is their own (kept in this browser), not shared with anyone else viewing this page.";
    newBlock.programStructureData = {
      title: 'Program Structure Diagram',
      instructions: 'Drag a module or preset from the palette onto any box in the diagram to attach it below that module — or click a preset to attach it to whichever box is currently selected. Drag an existing box onto another box to move it there instead.',
    };
  } else if (type === 'haskell_workbench') {
    newBlock.title = 'The Haskell Workbench';
    newBlock.content = 'A five-step interactive Haskell workbench for A-Level functional programming: pure functions & immutability, types & type signatures, pattern matching & recursion, first-class & higher-order functions, and list construction/deconstruction — each with a live in-browser interpreter that runs and checks the student\'s own code.';
    newBlock.haskellWorkbenchData = {
      title: 'The Haskell Workbench',
      instructions: 'Work through the five activities in order — read the concept, complete the task in the sandbox, then Run and Check your code. Each student\'s own code and progress is kept in their own browser.',
    };
  } else if (type === 'prep_coding') {
    newBlock.title = 'Prep Coding';
    newBlock.content = 'Write the code asked for in each question below, then submit it. The AI gives you an instant suggested mark and feedback, and your teacher reviews your actual code and allocates the real mark.';
    newBlock.prepCodingData = {
      title: 'Prep Coding',
      instructions: 'Write the code asked for in each question, then click Submit. You\'ll get an instant AI-suggested mark and feedback — your teacher will review your actual code and allocate the real mark. You can only submit each question once, so check your code first.',
      questions: [
        {
          id: `prep-q-${Date.now()}`,
          prompt: 'Write a Python program that asks the user for their name and prints a greeting using it.',
          starterCode: '# Write your code here\n',
          markScheme: '1 mark: uses input() to get the name.\n1 mark: uses the name in a printed greeting (e.g. with print() and string concatenation or an f-string).',
          maxMarks: 2,
        },
      ],
    };
  } else if (type === 'system_flowchart') {
    newBlock.title = 'System Flowchart';
    newBlock.content = 'A system-level flowchart builder using ISO-style symbols (Document, Manual Input, Storage, Display, Communication Link, Process) for showing how data moves between devices and processes in a whole system — as opposed to a program flowchart, which shows one program\'s own algorithm logic.';
  } else if (type === 'text_adventure') {
    newBlock.title = DEFAULT_ADVENTURE_DATA.title || 'Silicon Odyssey: AI Text Adventure';
    newBlock.content = DEFAULT_ADVENTURE_DATA.synopsis || 'An epic multi-week computer science text adventure where your decisions and computing knowledge shape the mainframe destiny.';
    newBlock.textAdventureData = { ...DEFAULT_ADVENTURE_DATA };
  } else if (type === 'tile_adventure') {
    newBlock.title = 'CS Pioneer Quest: Collaborative 2D Dungeon (CS for Girls)';
    newBlock.content = 'Collaborative 2D tile-map RPG for Key Stage 4 / GCSE Computer Science. Form 4-player squads, crack binary/logic puzzles, and defeat system bugs!';
    newBlock.tileAdventureData = {
      title: 'CS Pioneer Quest: Collaborative 2D Dungeon',
      subtitle: 'Collaborative 2D RPG for GCSE Computer Science',
      allowMultiplayer: true
    };
  } else if (type === 'queue_ds') {
    newBlock.title = 'A-Level Queues Lab: Array & OO Implementation';
    newBlock.content = 'Interactive A-Level Computer Science lab exploring Linear, Circular, and Priority Queues with OOP & procedural Python, modulo wrap-around, pointer creep, and live dry-run trace table analysis.';
    newBlock.queueDsData = {
      queueType: 'circular',
      capacity: 5
    };
  } else if (type === 'data_structures_exam') {
    newBlock.title = 'Data Structures: Answering Exam Questions';
    newBlock.content = 'AQA A-Level exam-style questions across stacks, queues, linked lists, trees, and hash tables — step through the technique behind a strong answer, then get AI feedback on your own written response.';
  } else if (type === 'hex_clash') {
    newBlock.title = 'Hex Clash: Computer Scientist Showdown';
    newBlock.content = '3D fighting game for up to 4 players sharing one screen — pick classmates or CPU for each fighter slot, then battle it out. Needs Full Screen to play.';
  } else if (type === 'bytepoly') {
    newBlock.title = 'BytePoly';
    newBlock.content = 'A Monopoly-style board game of CS topics — buy Hardware Assets, charge rent, dodge Segfaults, and survive System Interrupt cards. Play solo against bots, or invite classmates in your year group to join online.';
  } else if (type === 'blooket_game') {
    newBlock.title = 'Downe House Quiz Race';
    newBlock.content = "A live, AI-generated multiple-choice quiz race — pick a subject, topic, and year group to start a round. Students on this page auto-join using their own school login, no code needed.";
  } else if (type === 'schoolmon_ar') {
    newBlock.title = 'DowneMon: Campus Creature Explorer';
    newBlock.content = 'Explore the real campus map, catch fictitious DowneMon creatures with an AR camera view, battle Gym Leaders, and synthesize your own creature with AI. Teachers can edit the shared campus map and class quests.';
  } else if (type === 'office_balloon') {
    newBlock.title = 'Cyber Balloon Quest: Office Apps & Security';
    newBlock.content = 'Year 7 Arcade Quest covering Microsoft Office (Word, Excel, PowerPoint), File Extensions & Storage, and Cyber Security. Move your student hero, pop floating balloons, answer quiz questions, and beware of guarding furry monsters!';
    newBlock.officeBalloonData = {
      theme: 'arcade',
      startingLevel: 1
    };
  } else if (type === 'script_marking') {
    newBlock.title = 'Marked Script'; newBlock.content = 'Your marked exam script with feedback from your teacher.';
  } else if (type === 'realtime_exam') {
    newBlock.title = 'Realtime Exam Session (Surface & AI Marking)';
    newBlock.content = 'Live timed digital examination with Microsoft Surface stylus digital ink handwriting, live host PIN join, auto-upload on timer expiry, AI mark cross-check, and 1-click Markbook sync.';
    newBlock.realtimeExamData = {
      title: 'Realtime Examination Paper',
      durationMinutes: 45,
      allowStylus: true,
      allowTyping: true,
      paperStyle: 'lined_with_margin',
      questions: [
        {
          id: generateId('rex-q1'),
          questionNumber: 1,
          questionText: 'Explain the purpose of the Program Counter (PC) and the Memory Address Register (MAR) during the Fetch stage of the Fetch-Execute cycle.',
          maxMarks: 4,
          markScheme: 'Award up to 4 marks:\n1 mark: Program Counter holds the memory address of the NEXT instruction to be fetched.\n1 mark: The address in the PC is copied across the address bus to the MAR.\n1 mark: The PC is incremented to point to the subsequent instruction address.\n1 mark: MAR holds the address in main memory (RAM) where the instruction/data is read from.',
          recommendedTimeMinutes: 8,
          paperStyle: 'lined_with_margin'
        },
        {
          id: generateId('rex-q2'),
          questionNumber: 2,
          questionText: 'Draw and annotate a diagram showing the relationship between a Primary Key and a Foreign Key in a relational database supporting a 1-to-many relationship.',
          maxMarks: 5,
          markScheme: 'Award up to 5 marks:\n1 mark: Two distinct entity tables drawn and labelled.\n1 mark: Primary key identified on 1-side with unique identifier constraint.\n1 mark: Foreign key placed on many-side referencing parent primary key.\n1 mark: Correct 1-to-many cardinality line/crows-foot notation shown.\n1 mark: Clear explanation of referential integrity prevent orphan rows.',
          recommendedTimeMinutes: 10,
          paperStyle: 'grid_graph'
        }
      ]
    };
  }
}
