import { CurriculumBlock, BlockType } from '../types';
import { YEAR_PLANNER_DEFAULT_DATA } from '../components/widgets/lesson-resources/year-planner/yearPlannerDefaultData';
import { applyDefaultBlockDataPart2 } from './defaultBlockFactoryPart2';
import { applyDefaultBlockDataPart3 } from './defaultBlockFactoryPart3';

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

export function createDefaultBlock(type: BlockType, activeSubSectionFilter: string): CurriculumBlock {
  const defaultSubSection = activeSubSectionFilter !== 'all' && activeSubSectionFilter !== 'unassigned' ? activeSubSectionFilter : undefined;
  const newBlock: CurriculumBlock = {
    id: generateId(type),
    type,
    title: `New ${type.toUpperCase()} Section`,
    content: `This is a newly created ${type} block. Double-click edit in the right settings menu to customize lessons, challenges, or quizzes!`,
    subSection: defaultSubSection,
  };

  if (type === 'quiz') {
    newBlock.quizData = {
      title: 'New Quiz Assessment',
      questions: [
        {
          id: generateId('q'),
          question: 'What does CPU stand for?',
          options: ['Central Processing Unit', 'Computer Power Utility', 'Core Processor Unifier', 'Central Power Unit'],
          correctAnswer: 0,
          explanation: 'The Central Processing Unit (CPU) executes software instructions and acts as the brain of the computer.',
        }
      ]
    };
  } else if (type === 'qa') {
    newBlock.title = 'Question & Answer';
    newBlock.content = 'Answer each question in your own words — an AI check gives you instant feedback, then copy your responses to OneNote once you\'re done.';
    newBlock.qaData = {
      title: 'Check Your Understanding',
      questions: [
        {
          id: generateId('qa-q'),
          question: 'What is the difference between RAM and ROM?',
          topic: 'Computer Systems',
          sampleAnswer: 'RAM is volatile memory that stores temporary data currently in use by the CPU, whereas ROM is non-volatile and holds permanent boot instructions.',
        },
      ],
    };
  } else if (type === 'sandbox') {
    newBlock.sandboxData = {
      title: 'Interactive Code Lab',
      instructions: 'Write a basic output message to satisfy the validation output!',
      initialCode: 'print("My CS Classroom!")',
      expectedOutput: 'My CS Classroom!',
      language: 'python',
      hint: 'Use the print() command.',
    };
  } else if (type === 'excel') {
    newBlock.excelData = {
      title: 'New Excel Spreadsheet',
      grid: {
        cells: {}
      }
    };
  } else if (type === 'spotlight') {
    newBlock.spotlight = {
      title: 'Tech Spotlight Insight',
      techTag: 'Emerging Tech',
      description: 'Detail a new scientific advancement here to spark learning discussions in the classroom.',
      imageTopic: 'artificial_intelligence',
      activityIdea: 'Break the class into pairs and ask them to research and summarize key ethical concerns.',
    };
  } else if (type === 'activities') {
    newBlock.activities = {
      title: 'Project Objectives',
      items: [
        { id: generateId('act1'), text: 'Explore the theoretical documentation', points: 10 },
        { id: generateId('act2'), text: 'Successfully run the simulator challenge', points: 20 },
      ]
    };
  } else if (type === 'resources') {
    newBlock.resources = [
      {
        id: generateId('res1'),
        title: 'Official Curriculum Specification',
        type: 'website',
        url: 'https://example.com',
        description: 'Official syllabus guidelines to review.'
      }
    ];
  } else if (type === 'gallery') {
    newBlock.title = 'CS Graphic Gallery';
    newBlock.content = 'Visual aid and diagram gallery for learning computer science concepts.';
    newBlock.galleryItems = [
      { id: generateId('g1'), url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=60', caption: 'High-performance workstation compiling code' },
      { id: generateId('g2'), url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=60', caption: 'Cybersecurity matrix stream illustrating data packets' },
      { id: generateId('g3'), url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop&q=60', caption: 'Advanced digital hardware circuitry and mainboard microchip' }
    ];
  } else if (type === 'news') {
    newBlock.title = 'Latest Tech News';
    newBlock.content = 'Live headlines from major tech news outlets.';
  } else if (type === 'do_now') {
    newBlock.title = 'Do Now';
    newBlock.content = 'A tick-off task list students work through at the start of the lesson.';
    newBlock.doNowData = {
      topicTitle: 'Do Now: Recap',
      markdownTasks: '## Starter\n- Write down 3 things you remember from last lesson\n- Define the key word on the board in your own words\n\n## Main task\n1. Open your workbook to today\'s page\n2. Complete question 1',
    };
  } else if (type === 'staff_welcome') {
    newBlock.title = 'Staff Welcome';
    newBlock.content = 'Introduces the staff teaching this subject, with photos and short bios.';
    newBlock.staffWelcomeData = {
      title: 'Meet the Department',
      subtitle: 'Say hello to the team teaching you this year',
      theme: 'modern',
      staff: [
        { id: generateId('staff'), name: 'Ms. Smith', role: 'Head of Department', subjects: 'GCSE & A-Level Computer Science', bio: 'Welcome to the department! I look forward to a great year of learning together.' },
      ],
    };
  } else if (type === 'scheduler') {
    newBlock.title = 'Class Study Planner';
    newBlock.content = 'Review upcoming interactive CS workshops, office hours, and revision sessions. Click to book your slot!';
    newBlock.schedulerSlots = [
      { id: generateId('s1'), time: 'Monday, 10:00 AM', title: 'Python Syntax Live Lab', instructor: 'Dr. Evelyn Harris', registered: false },
      { id: generateId('s2'), time: 'Wednesday, 2:00 PM', title: 'GCSE Databases & SQL Mastery', instructor: 'Mr. David Vance', registered: false },
      { id: generateId('s3'), time: 'Friday, 4:00 PM', title: 'A-Level Complex Data Structures Q&A', instructor: 'Prof. Sarah Lin', registered: false }
    ];
  } else if (type === 'diary') {
    newBlock.title = 'Interactive Student Diary';
    newBlock.content = 'Reflect on what you learned today! Write down your milestones, puzzlements, or breakthroughs, and track your mood progress.';
    newBlock.diaryEntries = [];
  } else if (type === 'downloads') {
    newBlock.title = 'Classwork & File Downloads';
    newBlock.content = 'Grab key worksheets, starter files, and cheat sheets for this lesson unit.';
    newBlock.downloadItems = [
      { id: generateId('d1'), title: 'Binary Math Revision Sheet', description: 'Interactive exercises covering 8-bit conversions, addition overflow, and shifts.', fileSize: '1.4 MB PDF', url: 'https://example.com/binary.pdf' },
      { id: generateId('d2'), title: 'Python Snake Game Template', description: 'Starter boilerplate code with graphics module setup for your term programming project.', fileSize: '45 KB ZIP', url: 'https://example.com/snake.zip' },
      { id: generateId('d3'), title: 'Machine Code Instruction Set Reference', description: 'Comprehensive lookup guide for LMC and assembly mnemonics.', fileSize: '820 KB PDF', url: 'https://example.com/lmc.pdf' }
    ];
  } else if (type === 'handin') {
    newBlock.title = 'Student Hand-In Workspace';
    newBlock.content = 'Submit your completed Python code, lab worksheets, or homework exercises here to earn 25 XP!';
  } else if (type === 'links') {
    newBlock.title = 'Curated Computing Portals';
    newBlock.content = 'Hand-picked external learning resources and coding sandboxes to supercharge your exploration.';
    newBlock.webLinks = [
      { id: generateId('l1'), title: 'W3Schools Python Tutorial', url: 'https://www.w3schools.com/python/', description: 'Highly interactive step-by-step documentation with live in-browser try-it-yourself sandbox.', badge: 'Tutorial' },
      { id: generateId('l2'), title: 'Repl.it Coding Environment', url: 'https://replit.com/', description: 'Vibrant cloud compiler for writing Python, HTML, Javascript, or C++ with zero local installation.', badge: 'Compiler' },
      { id: generateId('l3'), title: 'Computerphile YouTube Channel', url: 'https://www.youtube.com/@Computerphile', description: 'Fascinating computer science topics explained simply by real professors and software engineers.', badge: 'Video' }
    ];
  } else if (type === 'youtube') {
    newBlock.title = 'Featured Video Lesson';
    newBlock.content = 'Watch this curated computer science lesson to visualize the concepts before diving into the practical task.';
    newBlock.youtubeId = 'zjkBMFhNj_g';
  } else if (type === 'year_planner') {
    newBlock.title = 'Academic Year Curriculum Planner';
    newBlock.content = 'Comprehensive week-by-week academic year planner allocating core site curriculum topics across all year groups.';
    newBlock.yearPlannerData = YEAR_PLANNER_DEFAULT_DATA;
  } else if (type === 'what_now') {
    newBlock.title = 'What Now?';
    newBlock.content = 'A live look at what each year group should be teaching right now (or on any date you pick), pulled straight from their Year Planners and linked Schemes of Work.';
    newBlock.whatNowData = {
      title: 'What Now?',
      description: 'A live look at what each year group should be teaching, and what to line up next.',
    };
  } else if (type === 'revision_planner') {
    newBlock.title = 'Revision Planner';
    newBlock.content = 'Set the key topics students need to revise, then each student builds their own personal revision calendar.';
    newBlock.revisionPlannerData = {
      title: 'Revision Planner',
      topics: [
        { id: generateId('rt'), title: 'Add your first revision topic', priority: 'medium' }
      ]
    };
  } else if (type === 'weekly_planner') {
    newBlock.title = 'Interactive Weekly Planner';
    newBlock.content = 'Navigate through your weekly computing tasks, find lessons, and complete objectives!';
    newBlock.weeklyPlannerData = {
      title: 'Weekly Learning Roadmap',
      useTopics: true,
      topics: [
        { id: 'topic-1', title: 'Topic 1: Fundamentals & Computer Systems', description: 'Core computing principles, binary logic, and digital safety.' },
        { id: 'topic-2', title: 'Topic 2: Algorithms & Programming', description: 'Flowcharts, pseudocode, and hands-on coding in Python.' }
      ],
      weeks: [
        {
          id: generateId('wp-w1'),
          weekNumber: 1,
          title: 'Week 1: Fundamentals of Coding',
          topicId: 'topic-1',
          objectives: 'Understand basic safety concepts and learn basic terminal commands.',
          items: [
            { id: generateId('wp-i1'), day: 'Session 1', title: 'Introduction to Class Expectations', description: 'Understand the course outline and register your sandbox workspace.' },
            { id: generateId('wp-i2'), day: 'Session 2', title: 'First Sandbox Challenge', description: 'Write your first program inside the Code Lab playground!' }
          ]
        },
        {
          id: generateId('wp-w2'),
          weekNumber: 2,
          title: 'Week 2: Variables & Data Types',
          topicId: 'topic-1',
          objectives: 'Learn integers, strings, booleans, and floats in Python.',
          items: [
            { id: generateId('wp-i3'), day: 'Session 1', title: 'Memory & Variables', description: 'Assign variables and format outputs.' }
          ]
        },
        {
          id: generateId('wp-w3'),
          weekNumber: 3,
          title: 'Week 3: Logic & Flowcharts',
          topicId: 'topic-2',
          objectives: 'Design decision paths using standard flowchart symbols.',
          items: [
            { id: generateId('wp-i4'), day: 'Session 1', title: 'Algorithm Diagrams', description: 'Draw sequence and selection flowcharts for real-world processes.' }
          ]
        }
      ]
    };
  } else if (type === 'scheme_of_work') {
    newBlock.title = 'Scheme of Work Roadmap';
    newBlock.content = 'Overview of modules, duration, and terminal objectives for this class unit.';
    newBlock.schemeOfWorkData = {
      title: 'GCSE Course Outline & Objectives',
      units: [
        {
          id: generateId('sow-u1'),
          unitTitle: 'Unit 1: Fundamentals of Computation',
          duration: '4 Weeks',
          lessons: [
            { id: generateId('sow-l1'), lessonNumber: '1.1', title: 'What is Computer Science?', objectives: 'Identify core parts of von Neumann architecture: ALU, CU, Cache, Registers.', resources: 'Slides & Class Notes Section 1, Computer Architecture Video', assessment: 'Diagnostic Mini-Quiz' }
          ]
        }
      ]
    };
  } else if (type === 'lesson_planner') {
    newBlock.title = 'Structured Lesson Plan';
    newBlock.content = 'Pedagogical lesson plan framework covering Context, Intent, Delivery Phases, Adaptive Teaching, and Reflection.';
    newBlock.subSection = newBlock.subSection || 'Lesson Plans';
    newBlock.lessonPlannerData = {
      subjectTopic: 'Unit Topic / Lesson Title',
      yearGroupClass: 'Year Group / Class Name',
      priorLearning: 'Students understand foundational concepts from previous lessons and prerequisite knowledge.',
      keyVocabulary: 'Core Term 1, Key Concept 2, Terminology 3, Academic Vocab',
      learningObjective: 'To understand key concepts, analyze processes, and apply learning to problem scenarios.',
      successCriteria: '• I can define key terminology accurately.\n• I can explain the main process step-by-step.\n• I can apply this knowledge to solve a practical challenge.',
      endGoalConnections: 'Connects directly to the wider unit scheme of work, assessment criteria, and real-world application.',
      phases: [
        {
          id: generateId('lp-p1'),
          phaseName: 'Retrieval / Starter',
          timing: '5-10 mins',
          phaseDescription: 'Revisit prior knowledge. Address previous misconceptions.',
          teacherActivity: 'Lead a low-stakes retrieval activity or brain dump revisiting core concepts from prior lessons.',
          studentActivity: 'Complete low-stakes starter quiz or flashcard recall task on mini-whiteboards.',
          cfu: 'Cold-calling and mini-whiteboard check.'
        },
        {
          id: generateId('lp-p2'),
          phaseName: 'New Learning / Input',
          timing: '10-15 mins',
          phaseDescription: 'Break concepts into small, digestible chunks. Live modeling ("I Do, We Do").',
          teacherActivity: 'Explicit instruction and live modeling. Demonstrate worked examples step-by-step on the board.',
          studentActivity: 'Active listening, choral response, and structured note-taking.',
          cfu: 'Targeted questioning and tracking student attention.'
        },
        {
          id: generateId('lp-p3'),
          phaseName: 'Guided Practice',
          timing: '10-15 mins',
          phaseDescription: 'Scaffold learning. Step back as independence grows.',
          teacherActivity: 'Guide paired tasks with scaffolded prompt cards, sentence starters, and worked examples.',
          studentActivity: 'Pair work, structured matching tasks, or guided problem-solving.',
          cfu: 'Circulating the room and checking hinge questions.'
        },
        {
          id: generateId('lp-p4'),
          phaseName: 'Independent Practice',
          timing: '15-20 mins',
          phaseDescription: 'Monitor the classroom. Provide immediate feedback where needed.',
          teacherActivity: 'Monitor independent application and provide immediate targeted feedback.',
          studentActivity: 'Individual application of the core task ("You Do") targeting success criteria.',
          cfu: 'Assessing work against success criteria.'
        },
        {
          id: generateId('lp-p5'),
          phaseName: 'Plenary / Review',
          timing: '5 mins',
          phaseDescription: 'Summary of core learning. Preview next steps.',
          teacherActivity: 'Summarize key takeaways and frame an exit question on screen.',
          studentActivity: 'Complete exit ticket or quick self-reflection.',
          cfu: 'Reviewing exit tickets to identify learning gaps.'
        }
      ],
      sendLowPriorAttainers: 'Scaffolds, sentence starters, visual aids, word banks, physical manipulatives, or adult support.',
      highPriorAttainers: 'Deepening tasks, problem-solving, applying knowledge to abstract contexts.',
      commonMisconceptions: 'Anticipate common errors or misinterpretations and explicitly clarify them during modeling.',
      formativeAssessmentNotes: 'Record notes on student understanding and identify candidates for immediate follow-up.',
      teacherEvaluation: 'Evaluate what went well and note any adjustments needed for the next lesson.'
    };
  }

  applyDefaultBlockDataPart2(newBlock, type, defaultSubSection);
  applyDefaultBlockDataPart3(newBlock, type, defaultSubSection);

  return newBlock;
}


