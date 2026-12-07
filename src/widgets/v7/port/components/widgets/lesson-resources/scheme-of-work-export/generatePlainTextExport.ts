import { SowExportContext } from './sowExportContext';
import { parseThemeTag } from '../../../../utils/schoolThemeUtils';

// Opt-in Inspection Evidence block — see generateOneNoteExport.ts's
// inspectionEvidenceHtml for why includeInspectionEvidence defaults off.
function inspectionEvidenceText(u: SowExportContext['unitsToExport'][number]): string {
  const lines: string[] = [];
  if (u.sequencingRationale?.trim()) lines.push(`Sequencing Rationale: ${u.sequencingRationale}`);
  if (u.namedGroupProvision?.trim()) lines.push(`Named-Group Provision (SEND/PP/EAL): ${u.namedGroupProvision}`);
  if (u.impactReview?.trim()) lines.push(`Impact / Review: ${u.impactReview}`);
  if (u.lastReviewedDate || u.reviewedBy?.trim()) {
    lines.push(`Last reviewed ${u.lastReviewedDate || '—'}${u.reviewedBy?.trim() ? ` by ${u.reviewedBy}` : ''}`);
  }
  return lines.length > 0 ? `\n\n[ INSPECTION & REVIEW EVIDENCE (TEACHER-ONLY) ]\n${lines.join('\n')}` : '';
}

export function generatePlainText(ctx: SowExportContext): string {
  const { unitsToExport, includeInspectionEvidence } = ctx;
  return unitsToExport.map(u => {
    const sText = u.summaryOfTopic?.trim() || `Overview of ${u.unitTitle}`;
    const pText = u.priorKnowledge?.trim() || `Basic digital literacy...`;
    const vText = u.coreVocabulary?.trim() || `Core concepts...`;
    const skillsSection = u.skills && u.skills.length > 0 ? `\n\n[ SKILLS COVERED ]\n${u.skills.join(', ')}` : '';
    const themeSection = u.themeTags && u.themeTags.length > 0
      ? `\n\n[ SCHOOL THEME MAPPING (WHOLE UNIT) ]\n${u.themeTags.map(t => {
          const { point, rationale } = parseThemeTag(t);
          const reason = u.themeTagNotes?.[point] || u.themeTagNotes?.[t] || rationale || 'Applied across unit curriculum';
          return `• ${point}: ${reason}`;
        }).join('\n')}`
      : '';
    const evidenceSection = includeInspectionEvidence ? inspectionEvidenceText(u) : '';
    const lessonsText = u.lessons.map(l => {
      const lThemeStr = l.themeTags && l.themeTags.length > 0
        ? `\n  - School Themes: ${l.themeTags.map(t => {
            const { point, rationale } = parseThemeTag(t);
            const reason = l.themeTagNotes?.[point] || l.themeTagNotes?.[t] || rationale || 'Applied in lesson activities';
            return `${point} (${reason})`;
          }).join(', ')}`
        : '';
      return `L${l.lessonNumber}: ${l.title}\n  - Objectives: ${l.objectives}${l.skills && l.skills.length > 0 ? `\n  - Skills: ${l.skills.join(', ')}` : ''}${lThemeStr}\n  - Activities: ${l.suggestedActivities || 'N/A'}\n  - Differentiation & Support: ${l.differentiationAndSupport || 'N/A'}\n  - Resources: ${l.resources || 'N/A'}\n  - Assessment: ${l.assessment || 'N/A'}`;
    }).join('\n\n');

    return `=== UNIT: ${u.unitTitle} (${u.duration}) ===\n\n[ SUMMARY OF TOPIC ]\n${sText}\n\n[ PRIOR KNOWLEDGE REQUIRED ]\n${pText}\n\n[ CORE VOCABULARY ]\n${vText}${skillsSection}${themeSection}${evidenceSection}\n\n[ LESSON ROADMAP ]\n${lessonsText}`;
  }).join('\n\n=========================================\n\n');
}
