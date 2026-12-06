/**
 * Python Basics' "server" for ByteShaw: there are no pupil accounts, so
 * progress is kept only in this browser (pyBasicsGuestStore, localStorage)
 * and answers are checked here too. Nothing is sent anywhere.
 * (CompshawV7 also saved progress for signed-in pupils and used AI help
 * and AI marking; ByteShaw adds AI only once it runs in London.)
 */
import { loadGuestProgress, saveGuestProgress, guestCheck } from './pyBasicsGuestStore';

export interface PyBasicsProgress {
  studentUid: string;
  studentName: string;
  completedItemIds: string[];
  starsByItem: Record<string, number>;
  unlockedBadges: string[];
  codeDrafts: Record<string, string>;
  /** When each item was first passed. */
  completedAt?: Record<string, string>;
  updatedAt: string;
}

export async function fetchMyPyBasicsProgress(instanceId: string): Promise<PyBasicsProgress | null> {
  return loadGuestProgress(instanceId);
}

export async function saveMyPyBasicsProgress(
  instanceId: string,
  patch: Partial<Omit<PyBasicsProgress, 'studentUid' | 'updatedAt'>>,
): Promise<{ success: boolean }> {
  saveGuestProgress(instanceId, patch);
  return { success: true };
}

export async function getPyBasicsHelp(_params: { itemId: string; studentCode: string; output: string; stage: number; failedAttempts: number }): Promise<{ help: string; stage: number }> {
  throw new Error('AI help isn’t available on ByteShaw yet. The hints below will help you get unstuck.');
}

export async function checkPyBasicsAnswer(params: {
  itemTitle: string;
  instructions: string;
  expectedHints: string[];
  studentCode: string;
  output: string;
  startingCode?: string;
}): Promise<{ passed: boolean; feedback: string; checkFailed?: boolean }> {
  return guestCheck(params);
}
