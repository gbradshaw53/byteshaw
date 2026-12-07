/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumMapData } from './curriculumMapTypes';

// Sensible out-of-the-box content (a real GCSE Computer Science Year 7-11
// curriculum journey) so the widget is immediately useful when first added,
// before a teacher customises it via the widget's settings panel.
export const CURRICULUM_MAP_DEFAULT_DATA: CurriculumMapData = {
  heading: 'CS CURRICULUM MAP',
  issues: ['Social Issues', 'Ethics', 'AI', 'Legislation'],
  review: ['Comp Arch.', 'Data Rep', 'Networks', 'Algorithms', 'Programming'],
  furtherStudy: ['A Level Computer Science'],
  careerPaths: ['Programmer / Engineer', 'Data Scientist / Research', 'Web Developer / Database / AI Engineer'],
  skills: ['Problem Solving', 'Data Analysis', 'Coding'],
  interestNote: 'A continued passion for love of coding…',
  aoObjectives: [
    { label: 'AO1', title: 'Key Concepts', desc: 'Demonstrating knowledge & understanding' },
    { label: 'AO2', title: 'Apply Knowledge', desc: 'Apply knowledge and understanding of key concepts' },
    { label: 'AO3', title: 'Analyse Problems', desc: 'Analysis, evaluation & judgment of sources' },
  ],
  years: [
    {
      id: 'y11',
      num: '11',
      tag: 'Trial Exams',
      badgeIndex: 0,
      reverse: true,
      connectorAssessment: undefined,
      upper: [
        { id: 'u1', title: 'Networks', color: 'blue', items: ['Recap', 'Network Security', 'Software', 'Op. Systems'] },
      ],
      chevron: [
        { id: 'c1', title: 'Review & Exams', color: 'gold', items: ['Revision Techniques', 'Programming', 'All topics'] },
        { id: 'c2', title: 'Algorithms', color: 'gold', items: ['Linear Search', 'Binary Search', 'Bubble Sort', 'Merge Sort', 'Flowcharts'] },
        { id: 'c3', title: 'Networks', color: 'gold', items: ['LANS/WANs', 'The Internet', 'Wired / Wireless', 'Topologies', 'Protocols'] },
      ],
    },
    {
      id: 'y10',
      num: '10',
      tag: 'Exams',
      badgeIndex: 1,
      reverse: false,
      connectorAssessment: 'Assessment',
      upper: [
        { id: 'u1', title: 'AI', color: 'blue', items: ['Data, Models', 'Bias / Ethics', 'Neural Nets.', 'Generative AI, Deep Fakes, Media Literacy', 'Automation'] },
        { id: 'u2', title: 'Social Issues', color: 'blue', items: ['Legislation', 'Ethics', 'Security', 'Data Privacy'] },
        { id: 'u3', title: 'Data Rep', color: 'blue', items: ['Binary / Hex', 'Arithmetic', 'Graphics', 'Data Measure.'] },
      ],
      chevron: [
        { id: 'c1', title: 'Exams', color: 'blue', items: ['Review', 'Quizzes', 'Planning'] },
        { id: 'c2', title: 'Prog. Fund. & Comp. Arch.', color: 'gold', items: ['Flowcharts', 'FDE Cycle', 'Storage', 'Op. Systems'] },
        { id: 'c3', title: 'Data Rep', color: 'gold', items: ['Binary', "2's Complement", 'Graphics', 'Sound', 'Programming – iteration/selection'] },
      ],
      noteAfter: 'On-Line Assessment.',
    },
    {
      id: 'y9',
      num: '9',
      tag: 'Exams',
      badgeIndex: 1,
      reverse: true,
      connectorAssessment: 'Assessment',
      upper: [
        { id: 'u1', title: 'Python', color: 'blue', items: ['Sequence', 'Variables', 'Selection', 'Iteration', 'Functions'] },
      ],
      chevron: [
        { id: 'c1', title: 'Computation', color: 'blue', items: ['Abstraction', 'Data Comp.', 'Flowcharts', 'BEBRAS'] },
        { id: 'c2', title: 'Exams', color: 'gold', items: ['Review', 'Revision.', 'AI', 'Security'] },
        { id: 'c3', title: 'Data Rep', color: 'gold', items: ['Binary', 'Images', 'Sound', 'Text'] },
        { id: 'c4', title: 'AI', color: 'gold', items: ['What is AI?', 'Data Training', 'AI in Society', 'Generative AI'] },
        { id: 'c5', title: 'Cryptography', color: 'gold', items: ['Ciphers', 'Code Cracking', 'Review'] },
      ],
      leftNotes: ['Coding Assessment', 'Computation Assessment'],
      rightNotes: ['Coding Assessment'],
    },
    {
      id: 'y8',
      num: '8',
      badgeIndex: 1,
      reverse: false,
      connectorAssessment: 'End of Year',
      upper: [
        { id: 'u1', title: 'Python Turtle', color: 'blue', items: ['Turtle Graphics', 'Sequence', 'Shapes', 'Repetition', 'Patterns'] },
        { id: 'u2', title: 'Data Rep', color: 'blue', items: ['Binary', 'ASCII / Unicode', 'Bitmap Graphics'] },
        { id: 'u3', title: 'Revision', color: 'blue', items: ['Techniques', 'Quizzes', 'Mind Map', 'AI'] },
      ],
      chevron: [
        { id: 'c1', title: 'Data Science', color: 'blue', items: ['Spreadsheets', 'Data Collection', 'Data Interpretation', 'Data Presentation'] },
        { id: 'c2', title: 'Python', color: 'gold', items: ['Introduction', 'Input/output', 'Variables', 'Arithmetic', 'Selection', 'Loops'] },
      ],
      rightNotes: ['Topic Test'],
    },
    {
      id: 'y7',
      num: '7',
      badgeIndex: 2,
      reverse: true,
      mascot: true,
      upper: [
        { id: 'u1', title: 'Spreadsheets', color: 'blue', items: ['Cols, Rows, Cells', 'Formula', 'Formatting', 'Scenarios'] },
      ],
      chevron: [
        { id: 'c1', title: 'Micro:bits', color: 'gold', items: ['Programming Cars', 'Block Code', 'BEBRAS Comp.', 'Repetition'] },
        { id: 'c2', title: 'Computation & E-Safety', color: 'blue', items: ['A look at sequencing', 'Variables', 'Selection', 'Viruses', 'Security / Phishing'] },
      ],
      leftNotes: ['ASK: Scenarios'],
    },
  ],
};
