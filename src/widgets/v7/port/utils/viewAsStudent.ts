export interface ImpersonationState {
  studentId: string;
  studentName: string;
}
/** ByteShaw has no pupil accounts, so nobody views as a pupil. */
export function getImpersonationState(): ImpersonationState | null {
  return null;
}
