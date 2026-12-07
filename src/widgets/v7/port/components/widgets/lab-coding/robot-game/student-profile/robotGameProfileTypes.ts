/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared shapes for the Robot Game's Firestore-backed student/teacher
 * profile system — split out so useStudentProfileData.ts,
 * useClassroomManagement.ts, ClassLeagues.tsx etc. stop each re-declaring
 * `profile: any`/`profiles: any[]` for the same `profiles/{uid}` and
 * `classroom_codes/{code}` documents.
 */

import { RobotConfig } from '../types';

/** A `profiles/{uid}` document — the signed-in student or teacher's Robot Game profile. */
export interface RobotGameProfile {
  uid?: string;
  role: 'student' | 'teacher';
  displayName: string;
  email?: string;
  classCode?: string;
  className?: string;
  hideDefaultSectors?: boolean;
  completedChallenges?: string[];
  totalScore?: number;
  createdAt?: string;
  updatedAt?: string;
  /** This student's own saved robot loadouts — falls back to the shared default roster when absent. */
  robots?: RobotConfig[];
  matchesPlayed?: number;
}

/** A squad/team within a classroom, stored in the parent classroom_codes doc's `teams` array. */
export interface SquadTeam {
  id: string;
  name: string;
  creatorUid?: string;
  creatorName?: string;
  robotId?: string;
  memberUids: string[];
  wins?: number;
  createdAt?: string;
}

/** A `classroom_codes/{code}` document — a teacher-created classroom join code. */
export interface ClassroomCode {
  code: string;
  className: string;
  createdBy: string;
  createdAt?: string;
  teams?: SquadTeam[];
  hideDefaultSectors?: boolean;
}
