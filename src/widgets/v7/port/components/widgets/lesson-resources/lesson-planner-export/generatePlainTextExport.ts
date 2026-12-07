import { LessonPlannerExportContext, getPhaseLinkHref, splitPhaseLinksByTarget } from './lessonPlannerExportContext';
import { getPhaseLinks } from '../lesson-planner/lessonPlannerPhaseLinks';
import { LessonPlannerPhaseLink, CurriculumBlock } from '../../../../types';
import { parseThemeTag } from '../../../../utils/schoolThemeUtils';

// Plain text can't carry a real hyperlink, so a widget's deep link is
// spelled out in full here instead — the reader can still copy/paste or
// click it manually wherever this text ends up. Reused for whichever of
// the four lines (Phase header, Teacher/Student/CfU) a link is tagged for
// via appliesTo.
function renderLinkStr(links: LessonPlannerPhaseLink[], allBlocks: CurriculumBlock[]): string {
  return links.map((l) => {
    const href = getPhaseLinkHref(l);
    if (l.type === 'widget' && l.linkToBlockId) {
      const linkedBlock = allBlocks.find((b) => b.id === l.linkToBlockId);
      return ` [Linked Widget: ${linkedBlock?.title || l.title || 'Widget'}${href ? ` — ${href}` : ''}]`;
    }
    if (l.type === 'external' && l.externalUrl) return ` [URL: ${href || l.externalUrl}]`;
    return '';
  }).join('');
}

/** Generates clean Markdown / plain text export */
export function generatePlainText(ctx: LessonPlannerExportContext): string {
  const {
    block,
    data,
    includeSetup,
    includeIntent,
    includePhases,
    includeAdaptive,
    includeImpact,
    allBlocks,
    studentFriendly,
  } = ctx;

  // Student-Friendly Version forces off the teacher-only sections
  // regardless of the individual toggles.
  const showAdaptive = includeAdaptive && !studentFriendly;
  const showImpact = includeImpact && !studentFriendly;

  let text = `# ${block.title || 'Lesson Plan'}\n`;
  if (studentFriendly) text += `[STUDENT-FRIENDLY VERSION]\n`;
  text += `Topic: ${data.subjectTopic || 'N/A'}\n`;
  if (data.yearGroupClass) text += `Class / Year: ${data.yearGroupClass}\n`;
  text += `\n${'='.repeat(60)}\n\n`;

  if (includeSetup) {
    text += `1. CONTEXT & SETUP\n`;
    text += `-----------------\n`;
    text += `• Topic / Subject: ${data.subjectTopic || 'N/A'}\n`;
    text += `• Class / Year: ${data.yearGroupClass || 'N/A'}\n`;
    text += `• Prior Learning: ${data.priorLearning || 'N/A'}\n`;
    text += `• Key Vocabulary: ${data.keyVocabulary || 'N/A'}\n\n`;
  }

  if (includeIntent) {
    text += `2. CURRICULUM INTENT\n`;
    text += `--------------------\n`;
    text += `• Learning Objective (LO): ${data.learningObjective || 'N/A'}\n`;
    text += `• Success Criteria:\n${data.successCriteria || 'N/A'}\n`;
    if (!studentFriendly) text += `• End Goal Connections: ${data.endGoalConnections || 'N/A'}\n`;
    if (!studentFriendly && data.themeTags && data.themeTags.length > 0) {
      text += `• School Themes:\n`;
      data.themeTags.forEach((t) => {
        const { point, rationale } = parseThemeTag(t);
        const reason = data.themeTagNotes?.[point] || data.themeTagNotes?.[t] || rationale || 'Applied in lesson activities';
        text += `  - ${point}: ${reason}\n`;
      });
    }
    text += `\n`;
  }

  if (includePhases) {
    text += `3. IMPLEMENTATION & DELIVERY PHASES\n`;
    text += `-----------------------------------\n`;
    (data.phases || []).forEach((p, idx) => {
      const byTarget = splitPhaseLinksByTarget(getPhaseLinks(p));

      text += `[Phase ${idx + 1}] ${p.phaseName} (${p.timing})${renderLinkStr(byTarget.general, allBlocks)}\n`;
      if (p.phaseDescription) text += `  Description: ${p.phaseDescription}\n`;
      if (!studentFriendly) text += `  Teacher Activity: ${p.teacherActivity || '-'}${renderLinkStr(byTarget.teacherActivity, allBlocks)}\n`;
      text += `  Student Activity: ${p.studentActivity || '-'}${renderLinkStr(byTarget.studentActivity, allBlocks)}\n`;
      if (!studentFriendly) text += `  CfU: ${p.cfu || '-'}${renderLinkStr(byTarget.cfu, allBlocks)}\n`;
      text += `\n`;
    });
  }

  if (showAdaptive) {
    text += `4. ADAPTIVE TEACHING & INCLUSIVITY\n`;
    text += `----------------------------------\n`;
    text += `• SEND / Low Prior Attainers: ${data.sendLowPriorAttainers || 'N/A'}\n`;
    text += `• High Prior Attainers: ${data.highPriorAttainers || 'N/A'}\n`;
    text += `• Common Misconceptions: ${data.commonMisconceptions || 'N/A'}\n\n`;
  }

  if (showImpact) {
    text += `5. REFLECTION & IMPACT\n`;
    text += `----------------------\n`;
    text += `• Formative Assessment Notes: ${data.formativeAssessmentNotes || 'N/A'}\n`;
    text += `• Teacher Evaluation: ${data.teacherEvaluation || 'N/A'}\n\n`;
  }

  return text;
}
