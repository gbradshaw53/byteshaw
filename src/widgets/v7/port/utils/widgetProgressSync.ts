/**
 * V7 copied a pupil's widget progress to their account. ByteShaw has no pupil
 * accounts: progress stays in the browser (each widget's own localStorage), so
 * there is nothing to sync.
 */
export interface StudentProgressRecord {
  studentId: string;
  studentName: string;
  blockId: string;
  data: unknown;
  savedAt: number;
  updatedAt: string;
}
export function saveWidgetProgress(_blockId: string, _data: unknown, _savedAt: number): void {}
export async function fetchWidgetProgress(_blockId: string): Promise<{ data: unknown; savedAt: number }> {
  return { data: null, savedAt: 0 };
}
export async function fetchProgressForBlocks(_blockIds: string[]): Promise<StudentProgressRecord[]> {
  return [];
}
