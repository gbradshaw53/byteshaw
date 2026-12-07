import { CurriculumBlock, SchemeOfWorkUnit } from '../../../../types';
import { ThemeConfig } from './sowExportThemes';
// parseMarkdownToHtml/getNormalizedLinks used to be duplicated here — a
// byte-for-byte copy of parseMarkdownToHtml, and a getNormalizedLinks that
// (missing an allBlocks param) silently dropped any lesson resource linked
// via the legacy single linkToBlockId/externalUrl fields instead of the
// newer `links` array, so a Word/OneNote/PDF export via this modal could
// show fewer resources than the live editor for the same lesson. Now
// shares the one, correct implementation of both with the editor's own
// quick-export toolbar (sowPdfExport.ts/sowOneNoteExport.ts).
export { parseMarkdownToHtml, getNormalizedLinks, escapeHtml } from '../scheme-of-work/sowExportHelpers';

/**
 * Everything the export-format generators (OneNote, Word, PDF) need,
 * gathered from SchemeOfWorkExportModal's props/state so these pure
 * HTML builders don't have to be component closures.
 */
export interface SowExportContext {
  theme: ThemeConfig;
  block: CurriculumBlock;
  unitsToExport: SchemeOfWorkUnit[];
  includeOverview: boolean;
  includeActivities: boolean;
  includeResources: boolean;
  includeAssessment: boolean;
  /** Needed by getNormalizedLinks to resolve a legacy linkToBlockId reference to its widget's title. */
  allBlocks: CurriculumBlock[];
  /** Page orientation for the Word export's @page size — the lesson roadmap table gains columns as content options are ticked, and can run wider than a portrait page's printable width. */
  pageOrientation: 'portrait' | 'landscape';
  /** Opt-in (default off) — includes each unit's Sequencing Rationale,
   * Named-Group Provision, Impact/Review, and Last Reviewed stamp. Off by
   * default because Named-Group Provision names support needs (SEND/PP/
   * EAL), which shouldn't end up in a document exported/shared casually. */
  includeInspectionEvidence: boolean;
}
