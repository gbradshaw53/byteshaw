import type { Stage, StageId, StageTopics } from '../types';

export const STAGES: Stage[] = [
  {
    id: 'ks3',
    tabLabel: 'Key Stage 3',
    image: '/images/stage-ks3.webp',
    imageAlt: 'Younger pupils building a robot and using block coding on a tablet',
    ages: 'Ages 11–14',
    years: 'Years 7–9',
    title: 'Key Stage 3 — Discover',
    blurb:
      'Curiosity first. Pupils code in Scratch and Python, program micro:bits and build websites, while the core ideas bed in.',
    tags: ['Scratch → Python', 'micro:bits', 'Websites', 'Staying safe online'],
  },
  {
    id: 'gcse',
    tabLabel: 'GCSE',
    image: '/images/stage-gcse.webp',
    imageAlt: 'GCSE student studying binary, networks and data on a laptop',
    ages: 'Ages 14–16',
    years: 'Years 10–11',
    title: 'GCSE — Master the spec',
    blurb:
      'Topic-by-topic lessons for Paper 1 theory, and plenty of Python practice for the on-screen Paper 2.',
    tags: ['Edexcel 1CP2', 'Python Paper 2', 'Python labs', 'Revision'],
  },
  {
    id: 'alevel',
    tabLabel: 'A Level',
    image: '/images/stage-alevel.webp',
    imageAlt: 'A Level students discussing binary trees and data structures',
    ages: 'Ages 16–18',
    years: 'Years 12–13',
    title: 'A Level — Think like a computer scientist',
    blurb:
      'Data structures, algorithms, databases and networks, with resources for the programming project (NEA).',
    tags: ['AQA 7517', 'Python', 'NEA resources', 'Theory in depth'],
  },
];

export const STAGE_TOPICS: Record<StageId, StageTopics> = {
  ks3: {
    title: 'Key Stage 3 topics',
    subtitle: 'The areas Years 7–9 cover. Open Key Stage 3 to see every page.',
    topics: [
      { code: 'KS3 · 1', title: 'Algorithms & Computational Thinking', description: 'Decomposition, abstraction, flowcharts and pseudocode — thinking before coding.', level: 'Beginner' },
      { code: 'KS3 · 2', title: 'Programming in Python', description: 'From blocks to text: sequence, selection, iteration, variables and lists.', level: 'Beginner' },
      { code: 'KS3 · 3', title: 'Data & Binary', description: 'Why computers count in 1s and 0s — binary, images and sound.', level: 'Beginner' },
      { code: 'KS3 · 4', title: 'Hardware & Networks', description: 'Inside the machine, and how machines talk to each other.', level: 'Beginner' },
      { code: 'KS3 · 5', title: 'Physical Computing & Robotics', description: 'micro:bit and robot challenges that make code move in the real world.', level: 'Hands-on' },
      { code: 'KS3 · 6', title: 'Digital Literacy & E-Safety', description: 'Searching well, spotting misinformation, and staying safe online.', level: 'All levels' },
    ],
  },
  gcse: {
    title: 'GCSE topics — Edexcel 1CP2',
    subtitle: 'Topics 1–5 are assessed in Paper 1. Topic 6 is the on-screen Python Paper 2.',
    topics: [
      { code: 'Topic 1', title: 'Computational Thinking', description: 'Decomposition, abstraction, algorithms, bubble & merge sort, linear & binary search, trace tables.', level: 'Paper 1 + 2' },
      { code: 'Topic 2', title: 'Data', description: 'Binary & hex, shifts, character sets, images, sound, compression — RLE, lossy and lossless.', level: 'Paper 1' },
      { code: 'Topic 3', title: 'Computers', description: 'CPU & fetch–decode–execute, memory, storage, logic gates, systems software and languages.', level: 'Paper 1' },
      { code: 'Topic 4', title: 'Networks', description: 'LAN / WAN, bus, star & mesh topologies, protocols, and network security including firewalls.', level: 'Paper 1' },
      { code: 'Topic 5', title: 'Issues & Impact', description: 'Environmental, ethical, legal and cultural impact — and cybersecurity in the real world.', level: 'Paper 1' },
      { code: 'Topic 6', title: 'Programming in Python', description: 'Data types, selection, loops, lists, file handling, functions, validation, testing and debugging.', level: 'Paper 2 · On-screen' },
    ],
  },
  alevel: {
    title: 'A Level topics — AQA 7517',
    subtitle: 'Sections 4.1–4.14. Paper 1 is on-screen, Paper 2 is written, and 4.14 is the NEA project.',
    topics: [
      { code: '4.1–4.2', title: 'Data Structures & Algorithms', description: 'Stacks, queues, trees, graphs, hashing, Dijkstra, Big-O and complexity.', level: 'Paper 1 + 2' },
      { code: '4.3–4.4', title: 'Theory & Problem Solving', description: 'Abstraction, finite state machines, Turing machines and computability.', level: 'Paper 1 + 2' },
      { code: '4.5–4.6', title: 'Data Representation & Organisation', description: 'Number systems, floating point, files, and structured data.', level: 'Paper 2' },
      { code: '4.7–4.8', title: 'Computer Systems & Architecture', description: 'Hardware, software, assembly language, and CPU architecture in depth.', level: 'Paper 2' },
      { code: '4.9–4.11', title: 'Databases, Networks & Web', description: 'SQL, normalisation, client-server, and web technologies.', level: 'Paper 2' },
      { code: '4.12–4.14', title: 'Consequences, OOP & NEA Project', description: 'Legal and ethical issues, object-oriented programming, and resources for the NEA.', level: 'NEA · 20%' },
    ],
  },
};

export const JOURNEY = [
  { year: 'YEAR 7', title: 'Digital citizens', text: 'Digital literacy, staying safe online, Scratch and micro:bits.' },
  { year: 'YEAR 8', title: 'Coding explorers', text: 'Python basics, binary, spreadsheets and cyber security.' },
  { year: 'YEAR 9', title: 'Web creators', text: 'How the internet works, building websites, AI and more Python.' },
  { year: 'YEAR 10', title: 'GCSE Topics 1–3', text: 'Computational thinking, data, and computers.' },
  { year: 'YEAR 11', title: 'GCSE Topics 4–6 + mocks', text: 'Networks, issues, and Paper 2 programming fluency.' },
  { year: 'YEAR 12', title: 'A Level foundations', text: 'Data structures, theory of computation, databases.' },
  { year: 'YEAR 13', title: 'Project & finals', text: 'NEA build, evaluation, and exam mastery.' },
];
