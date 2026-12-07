/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LessonPlannerData, SchemeOfWorkLesson, SchemeOfWorkUnit } from '../../../../types';

// Builds a starting Lesson Plan template by importing what's available from a
// Scheme of Work unit/lesson (topic, objectives, prior knowledge, vocabulary,
// suggested activities, assessment). Phase timings/CfU are left as a sensible
// default 5-phase framework since the SOW doesn't model lesson phases itself.
export function buildLessonPlanFromSow(unit: SchemeOfWorkUnit, lesson: SchemeOfWorkLesson): LessonPlannerData {
  return {
    subjectTopic: lesson.title || unit.unitTitle,
    yearGroupClass: unit.unitTitle,
    priorLearning: unit.priorKnowledge?.trim() || 'Students understand foundational concepts from previous lessons and prerequisite knowledge.',
    keyVocabulary: unit.coreVocabulary?.trim() || 'Core Term 1, Key Concept 2, Terminology 3, Academic Vocab',
    learningObjective: lesson.objectives?.trim() || 'To understand key concepts, analyze processes, and apply learning to problem scenarios.',
    successCriteria: '• I can define key terminology accurately.\n• I can explain the main process step-by-step.\n• I can apply this knowledge to solve a practical challenge.',
    endGoalConnections: unit.summaryOfTopic?.trim() || `Connects directly to ${unit.unitTitle} and the wider scheme of work.`,
    skills: lesson.skills && lesson.skills.length > 0 ? [...lesson.skills] : (unit.skills ? [...unit.skills] : []),
    themeTags: lesson.themeTags && lesson.themeTags.length > 0 ? [...lesson.themeTags] : (unit.themeTags ? [...unit.themeTags] : []),
    themeTagNotes: lesson.themeTagNotes ? { ...lesson.themeTagNotes } : (unit.themeTagNotes ? { ...unit.themeTagNotes } : {}),
    phases: [
      {
        id: `lp-p1-${Date.now()}`,
        phaseName: 'Retrieval / Starter',
        timing: '5-10 mins',
        phaseDescription: 'Revisit prior knowledge. Address previous misconceptions.',
        teacherActivity: 'Lead a low-stakes retrieval activity or brain dump revisiting core concepts from prior lessons.',
        studentActivity: 'Complete low-stakes starter quiz or flashcard recall task on mini-whiteboards.',
        cfu: 'Cold-calling and mini-whiteboard check.'
      },
      {
        id: `lp-p2-${Date.now()}`,
        phaseName: 'New Learning / Input',
        timing: '10-15 mins',
        phaseDescription: lesson.suggestedActivities?.trim() || 'Break concepts into small, digestible chunks. Live modeling ("I Do, We Do").',
        teacherActivity: lesson.suggestedActivities?.trim() || 'Explicit instruction and live modeling. Demonstrate worked examples step-by-step on the board.',
        studentActivity: 'Active listening, choral response, and structured note-taking.',
        cfu: 'Targeted questioning and tracking student attention.'
      },
      {
        id: `lp-p3-${Date.now()}`,
        phaseName: 'Guided Practice',
        timing: '10-15 mins',
        phaseDescription: 'Scaffold learning. Step back as independence grows.',
        teacherActivity: 'Guide paired tasks with scaffolded prompt cards, sentence starters, and worked examples.',
        studentActivity: 'Pair work, structured matching tasks, or guided problem-solving.',
        cfu: 'Circulating the room and checking hinge questions.'
      },
      {
        id: `lp-p4-${Date.now()}`,
        phaseName: 'Independent Practice',
        timing: '15-20 mins',
        phaseDescription: 'Monitor the classroom. Provide immediate feedback where needed.',
        teacherActivity: 'Monitor independent application and provide immediate targeted feedback.',
        studentActivity: 'Individual application of the core task ("You Do") targeting success criteria.',
        cfu: lesson.assessment?.trim() || 'Assessing work against success criteria.'
      },
      {
        id: `lp-p5-${Date.now()}`,
        phaseName: 'Plenary / Review',
        timing: '5 mins',
        phaseDescription: 'Summary of core learning. Preview next steps.',
        teacherActivity: 'Summarize key takeaways and frame an exit question on screen.',
        studentActivity: 'Complete exit ticket or quick self-reflection.',
        cfu: 'Reviewing exit tickets to identify learning gaps.'
      }
    ],
    sendLowPriorAttainers: lesson.differentiationAndSupport?.trim() || 'Scaffolds, sentence starters, visual aids, word banks, physical manipulatives, or adult support.',
    highPriorAttainers: 'Deepening tasks, problem-solving, applying knowledge to abstract contexts.',
    commonMisconceptions: 'Anticipate common errors or misinterpretations and explicitly clarify them during modeling.',
    formativeAssessmentNotes: lesson.assessment?.trim() || 'Record notes on student understanding and identify candidates for immediate follow-up.',
    teacherEvaluation: 'Evaluate what went well and note any adjustments needed for the next lesson.'
  };
}
