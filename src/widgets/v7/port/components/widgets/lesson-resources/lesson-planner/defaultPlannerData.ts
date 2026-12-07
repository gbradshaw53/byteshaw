/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LessonPlannerData } from '../../../../types';

export const DEFAULT_PLANNER_DATA: LessonPlannerData = {
  subjectTopic: 'Unit Topic / Lesson Title',
  yearGroupClass: 'Year Group / Class Name',
  priorLearning: 'Students understand foundational concepts from previous lessons and prerequisite knowledge.',
  keyVocabulary: 'Core Term 1, Key Concept 2, Terminology 3, Academic Vocab',
  learningObjective: 'To understand key concepts, analyze processes, and apply learning to problem scenarios.',
  successCriteria: '• I can define key terminology accurately.\n• I can explain the main process step-by-step.\n• I can apply this knowledge to solve a practical challenge.',
  endGoalConnections: 'Connects directly to the wider unit scheme of work, assessment criteria, and real-world application.',
  phases: [
    {
      id: 'p-1',
      phaseName: 'Retrieval / Starter',
      timing: '5-10 mins',
      phaseDescription: 'Revisit prior knowledge. Address previous misconceptions.',
      teacherActivity: 'Lead a low-stakes retrieval activity or brain dump revisiting core concepts from prior lessons.',
      studentActivity: 'Complete low-stakes starter quiz or flashcard recall task on mini-whiteboards.',
      cfu: 'Cold-calling and mini-whiteboard check.'
    },
    {
      id: 'p-2',
      phaseName: 'New Learning / Input',
      timing: '10-15 mins',
      phaseDescription: 'Break concepts into small, digestible chunks. Live modeling ("I Do, We Do").',
      teacherActivity: 'Explicit instruction and live modeling. Demonstrate worked examples step-by-step on the board.',
      studentActivity: 'Active listening, choral response, and structured note-taking.',
      cfu: 'Targeted questioning and tracking student attention.'
    },
    {
      id: 'p-3',
      phaseName: 'Guided Practice',
      timing: '10-15 mins',
      phaseDescription: 'Scaffold learning. Step back as independence grows.',
      teacherActivity: 'Guide paired tasks with scaffolded prompt cards, sentence starters, and worked examples.',
      studentActivity: 'Pair work, structured matching tasks, or guided problem-solving.',
      cfu: 'Circulating the room and checking hinge questions.'
    },
    {
      id: 'p-4',
      phaseName: 'Independent Practice',
      timing: '15-20 mins',
      phaseDescription: 'Monitor the classroom. Provide immediate feedback where needed.',
      teacherActivity: 'Monitor independent application and provide immediate targeted feedback.',
      studentActivity: 'Individual application of the core task ("You Do") targeting success criteria.',
      cfu: 'Assessing work against success criteria.'
    },
    {
      id: 'p-5',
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
