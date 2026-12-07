/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CurriculumBlock, SchemeOfWorkLesson, SchemeOfWorkUnit } from '../../../../types';
import { AiModalState } from './types';
import { API_BASE } from '../../../../utils/api';

interface UseSowAiSuggestionsParams {
  block: CurriculumBlock;
  handleUpdateSowUnit: (unitId: string, updatedFields: Partial<SchemeOfWorkUnit>) => void;
  handleUpdateSowLesson: (unitId: string, lessonId: string, updatedFields: Partial<SchemeOfWorkLesson>) => void;
}

/**
 * Client-side pedagogical suggestion generator as a smart, resilient fallback
 * if the network is offline or the server AI endpoint is unreachable.
 * Dynamically synthesizes from actual planned lessons, objectives, preceding topics, and syllabus specs.
 */
function getClientFallbackSowContent(
  target: 'unit' | 'lesson',
  unit: SchemeOfWorkUnit,
  lesson?: SchemeOfWorkLesson
) {
  const topic = (lesson?.title || unit.unitTitle || 'Computer Science Topic').trim();
  const lessons = unit.lessons || [];

  if (target === 'unit') {
    const lessonTitles = lessons.map(l => l.title.trim()).filter(Boolean);
    const lessonCount = lessonTitles.length;

    let progressionSummary = '';
    if (lessonCount >= 3) {
      progressionSummary = `Across this ${lessonCount}-lesson unit, learning progresses sequentially from foundational concepts in **"${lessonTitles[0]}"**, through intermediate development in **"${lessonTitles.slice(1, -1).join('", "')}"**, culminating in **"${lessonTitles[lessonCount - 1]}"**.`;
    } else if (lessonCount > 0) {
      progressionSummary = `This unit covers ${lessonTitles.map(t => `**"${t}"**`).join(' and ')}, building student understanding from core principles to practical application.`;
    } else {
      progressionSummary = `This unit establishes deep conceptual and practical understanding of ${topic}, guiding students from initial principles to applied problem-solving.`;
    }

    // Build vocabulary candidates from actual lesson titles, skills, and syllabus references
    const vocabSet = new Set<string>();
    lessons.forEach(l => {
      if (l.title) vocabSet.add(l.title);
      (l.skills || []).forEach(s => vocabSet.add(s));
    });
    (unit.skills || []).forEach(s => vocabSet.add(s));
    (unit.syllabusReferences || []).forEach(s => vocabSet.add(s.label));

    const vocabList = Array.from(vocabSet).slice(0, 8);
    const vocabMarkdown = vocabList.length > 0
      ? vocabList.map(v => `* **${v}**: Key domain concept and practical skill targeted across this unit.`).join('\n')
      : `* **${topic}**: Core subject domain and primary curriculum focus.\n* **Key Principles**: Fundamental theoretical mechanisms governing ${topic}.\n* **Practical Application**: Hands-on problem-solving and implementation.\n* **Evaluation & Testing**: Verifying correctness, efficiency, and robustness.`;

    const priorKnowledgeMarkdown = lessonCount > 0
      ? `* Foundational digital literacy and standard computing environment navigation.\n* Prerequisite understanding required prior to commencing **"${lessonTitles[0]}"**.\n* Familiarity with basic algorithmic thinking and structured problem breakdown.`
      : `* Basic understanding of digital devices and computer system operations.\n* Familiarity with structured problem-solving and algorithmic thinking.\n* Key digital literacy skills and software tool navigation.`;

    return {
      summaryOfTopic: `### Overview of ${unit.unitTitle}\n${progressionSummary} Students engage in theoretical exploration alongside hands-on tasks, developing fluency in key terminology, analytical techniques, and GCSE examination competencies. By the conclusion of the unit, students will be equipped to explain key mechanisms, evaluate solutions, and apply their knowledge with confidence.`,
      priorKnowledge: priorKnowledgeMarkdown,
      coreVocabulary: vocabMarkdown,
    };
  }

  // Targeted lesson synthesis: analyze position, preceding lessons, and objectives
  const lessonIdx = lessons.findIndex(l => l.id === lesson?.id);
  const preceding = lessonIdx > 0 ? lessons.slice(0, lessonIdx) : [];
  const prevLesson = preceding.length > 0 ? preceding[preceding.length - 1] : undefined;
  const objectivesText = (lesson?.objectives || '').trim();
  const objectivesClause = objectivesText ? ` specifically focusing on ${objectivesText}` : '';

  const starterRecap = prevLesson
    ? `Starter retrieval check on **"${prevLesson.title}"**`
    : `Starter diagnostic check on **"${topic}"**`;

  const suggestedActivities = `* **Starter**: ${starterRecap}.\n* **Main**: Guided modeling of **${topic}**, followed by practical task${objectivesClause}.\n* **Plenary**: Exit ticket checking mastery of **${topic}**.`;

  const differentiationSupport = `* **Support**: Syntax structure strips & code skeletons for **${topic}**.\n* **Extension**: Edge-case testing and algorithmic optimization for **${topic}**.`;

  const suggestedResources = `* **BBC Bitesize**: ${topic} Guide\n* Starter workbook & code templates`;

  return {
    suggestedResources,
    coreVocabulary: `* **${topic}**: Primary concept covered in this lesson.\n* **Key Mechanism**: Essential technical process governing ${topic}.`,
    suggestedActivities,
    differentiationSupport
  };
}

// Requests AI-suggested content for a unit or lesson and lets the teacher
// preview/apply it via the AI suggestion modal.
export function useSowAiSuggestions({ block, handleUpdateSowUnit, handleUpdateSowLesson }: UseSowAiSuggestionsParams) {
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [aiModalData, setAiModalData] = useState<AiModalState | null>(null);

  const handleGenerateAiSuggestions = async (unitId: string, lessonId?: string) => {
    const unit = block.schemeOfWorkData?.units.find(u => u.id === unitId);
    if (!unit) return;

    const isUnit = !lessonId;
    const lesson = lessonId ? unit.lessons.find(l => l.id === lessonId) : undefined;
    const titleText = isUnit ? unit.unitTitle : (lesson?.title || 'Lesson Suggestions');

    const loadingKey = lessonId || unitId;
    setAiLoading(loadingKey);

    const lessonIndex = lessonId ? unit.lessons.findIndex(l => l.id === lessonId) : -1;
    const precedingLessons = lessonIndex > 0 ? unit.lessons.slice(0, lessonIndex) : [];
    const subsequentLessons = (lessonIndex >= 0 && lessonIndex < unit.lessons.length - 1) 
      ? unit.lessons.slice(lessonIndex + 1) 
      : [];

    // Collect rich scheme of work and topic planning context
    const lessonsPayload = unit.lessons.map((l, idx) => ({
      number: idx + 1,
      lessonNumber: l.lessonNumber || `${idx + 1}`,
      title: l.title || `Lesson ${idx + 1}`,
      objectives: l.objectives || '',
      suggestedActivities: l.suggestedActivities || '',
      differentiationAndSupport: l.differentiationAndSupport || '',
      assessment: l.assessment || '',
      resources: l.resources || '',
      skills: l.skills || [],
      syllabusReferences: (l.syllabusReferences || []).map(s => `${s.examBoard || ''} ${s.code ? `${s.code} ` : ''}${s.label}`.trim()).filter(Boolean),
    }));

    const precedingPayload = precedingLessons.map((l, idx) => ({
      number: idx + 1,
      lessonNumber: l.lessonNumber || `${idx + 1}`,
      title: l.title || `Lesson ${idx + 1}`,
      objectives: l.objectives || '',
      suggestedActivities: l.suggestedActivities || '',
      skills: l.skills || [],
      differentiationAndSupport: l.differentiationAndSupport || '',
      assessment: l.assessment || '',
    }));

    const subsequentPayload = subsequentLessons.map((l, idx) => ({
      number: lessonIndex + idx + 2,
      lessonNumber: l.lessonNumber || `${lessonIndex + idx + 2}`,
      title: l.title || `Lesson ${lessonIndex + idx + 2}`,
      objectives: l.objectives || '',
    }));

    const unitSyllabusRefs = (unit.syllabusReferences || []).map(s => `${s.examBoard || ''} ${s.code ? `${s.code} ` : ''}${s.label}`.trim()).filter(Boolean);
    const lessonSyllabusRefs = (lesson?.syllabusReferences || []).map(s => `${s.examBoard || ''} ${s.code ? `${s.code} ` : ''}${s.label}`.trim()).filter(Boolean);

    try {
      const url = `${API_BASE}/api/suggest-sow-content`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: isUnit ? 'unit' : 'lesson',
          // The Scheme of Work's own title/topic/year group — set once for
          // the whole document, meant as the fallback whenever a unit
          // doesn't override them (see SchemeOfWorkData in
          // contentWidgetData.ts). These used to be looked up as
          // block.topicName/block.yearGroup, neither of which exists on
          // CurriculumBlock at all (a pre-existing TS error caught this) —
          // always undefined, so the AI never saw the SOW's own topic/year
          // group unless a unit happened to set its own, and the SOW's
          // title was never sent at all.
          schemeTitle: block.schemeOfWorkData?.title || block.title || '',
          unitTitle: unit.unitTitle || 'Computer Science Topic',
          duration: unit.duration || '',
          topicName: unit.topicName || block.schemeOfWorkData?.topicName || '',
          yearGroup: unit.yearGroupId || block.schemeOfWorkData?.yearGroupId || 'Year 8',
          summaryOfTopic: unit.summaryOfTopic || '',
          priorKnowledge: unit.priorKnowledge || '',
          coreVocabulary: unit.coreVocabulary || '',
          skills: unit.skills || [],
          syllabusReferences: unitSyllabusRefs,
          sequencingRationale: unit.sequencingRationale || '',
          lessons: lessonsPayload,
          lessonId: lesson?.id || '',
          lessonIndex: lessonIndex >= 0 ? lessonIndex : 0,
          precedingLessons: precedingPayload,
          subsequentLessons: subsequentPayload,
          lessonTitle: lesson?.title || '',
          objectives: lesson?.objectives || '',
          lessonActivities: lesson?.suggestedActivities || '',
          lessonDifferentiation: lesson?.differentiationAndSupport || '',
          lessonAssessment: lesson?.assessment || '',
          lessonResources: lesson?.resources || '',
          lessonSkills: lesson?.skills || [],
          lessonSyllabusReferences: lessonSyllabusRefs,
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data = await res.json();
      const fallback = getClientFallbackSowContent(
        isUnit ? 'unit' : 'lesson',
        unit,
        lesson
      );

      setAiModalData({
        targetType: isUnit ? 'unit' : 'lesson',
        unitId,
        lessonId,
        title: titleText,
        summaryOfTopic: data.summaryOfTopic || data.summary || data.description || fallback.summaryOfTopic,
        priorKnowledge: data.priorKnowledge || data.prerequisites || fallback.priorKnowledge,
        coreVocabulary: data.coreVocabulary || data.vocabulary || data.vocab || fallback.coreVocabulary,
        suggestedResources: data.suggestedResources || data.resources || fallback.suggestedResources,
        suggestedActivities: data.suggestedActivities || data.activities || fallback.suggestedActivities,
        differentiationSupport: data.differentiationSupport || data.differentiationAndSupport || data.differentiation || fallback.differentiationSupport,
      });
    } catch (err) {
      console.warn('[AI SOW Suggest] Fetch failed, using client fallback generator:', err);
      const fallback = getClientFallbackSowContent(
        isUnit ? 'unit' : 'lesson',
        unit,
        lesson
      );

      setAiModalData({
        targetType: isUnit ? 'unit' : 'lesson',
        unitId,
        lessonId,
        title: titleText,
        summaryOfTopic: fallback.summaryOfTopic,
        priorKnowledge: fallback.priorKnowledge,
        coreVocabulary: fallback.coreVocabulary,
        suggestedResources: fallback.suggestedResources,
        suggestedActivities: fallback.suggestedActivities,
        differentiationSupport: fallback.differentiationSupport,
      });
    } finally {
      setAiLoading(null);
    }
  };

  const handleApplyAiModalData = () => {
    if (!aiModalData) return;

    if (aiModalData.targetType === 'unit') {
      const unitUpdates: Partial<SchemeOfWorkUnit> = {};
      if (aiModalData.summaryOfTopic) unitUpdates.summaryOfTopic = aiModalData.summaryOfTopic;
      if (aiModalData.priorKnowledge) unitUpdates.priorKnowledge = aiModalData.priorKnowledge;
      if (aiModalData.coreVocabulary) unitUpdates.coreVocabulary = aiModalData.coreVocabulary;

      handleUpdateSowUnit(aiModalData.unitId, unitUpdates);
    } else if (aiModalData.targetType === 'lesson' && aiModalData.lessonId) {
      const lessonUpdates: Partial<SchemeOfWorkLesson> = {};
      if (aiModalData.suggestedResources) lessonUpdates.resources = aiModalData.suggestedResources;
      if (aiModalData.suggestedActivities) lessonUpdates.suggestedActivities = aiModalData.suggestedActivities;
      if (aiModalData.differentiationSupport) lessonUpdates.differentiationAndSupport = aiModalData.differentiationSupport;

      handleUpdateSowLesson(aiModalData.unitId, aiModalData.lessonId, lessonUpdates);
    }

    setAiModalData(null);
  };

  return {
    aiLoading,
    aiModalData,
    setAiModalData,
    handleGenerateAiSuggestions,
    handleApplyAiModalData,
  };
}
