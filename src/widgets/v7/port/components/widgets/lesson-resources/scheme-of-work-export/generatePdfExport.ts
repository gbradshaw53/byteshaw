import { SowExportContext } from './sowExportContext';
import { generateOneNoteHtml } from './generateOneNoteExport';

/** PDF Printable HTML Generator (reuses the OneNote layout for print) */
export function generatePDFHtml(ctx: SowExportContext): string {
  return generateOneNoteHtml(ctx);
}
