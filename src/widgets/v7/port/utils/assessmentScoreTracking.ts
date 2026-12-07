/** No markbook on ByteShaw: scores stay on the pupil's screen and aren't recorded. */
export async function saveAssessmentScore(_params: Record<string, unknown>): Promise<{ success: boolean; error?: string }> {
  return { success: false, error: 'Scores aren’t recorded on ByteShaw' };
}
export async function fetchAttemptCount(_blockId: string): Promise<number> {
  return 0;
}
export async function fetchRecordedScore(_blockId: string): Promise<{ earned: number; max: number } | null> {
  return null;
}
