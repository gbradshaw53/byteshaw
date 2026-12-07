/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getFreshIdToken } from '../../../../utils/firebaseClient';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../../../lib/firebase';

const STAFF_ROLES = ['teacher', 'school_admin', 'super_admin'];

function rolesIncludeStaff(roles: unknown): boolean {
  if (!Array.isArray(roles)) return false;
  return roles.some((r) => typeof r === 'string' && STAFF_ROLES.includes(r));
}

/**
 * Checks whether the currently signed-in Firebase user is a teacher/admin
 * in the MAIN app — not the Robot Game's own separate classroom-login
 * system. Robot Game reuses the same shared Firebase Auth instance as the
 * rest of the site (see lib/firebase.ts), so a teacher who's already
 * logged into the main app is already signed in here too the moment this
 * widget mounts; the only thing missing was ever checking that before
 * defaulting every new profiles/{uid} doc to role: 'student'. That's what
 * forced teachers through a second, separate "Classroom Login" just to be
 * recognized as staff.
 *
 * Checks localStorage first — cs_user_roles/cs_user_role are set
 * synchronously at main-app login (see src/utils/authLogin.ts) and are
 * exactly what the rest of the app already trusts to gate teacher/admin-
 * only UI, so this needs no network round trip and can't fail just because
 * a users/{uid} doc lookup has some edge case (e.g. a super_admin account
 * seeded before that doc existed). Falls back to the server's /api/auth/me
 * (the authoritative Firestore-backed role) only if localStorage has
 * nothing at all, in case a live Firebase session exists without having
 * gone through the normal login flow.
 *
 * Best-effort throughout: any failure (offline, no main-app session for
 * this uid, etc.) resolves to false rather than throwing, so it never
 * blocks the Robot Game's own profile creation/loading — a genuine
 * student/cadet account (registered only through the Robot Game's own
 * classroom-code login) simply has no main-app session to find here.
 */
export interface MainAppStudentIdentity {
  uid: string;
  displayName: string;
  /** The main app's own class id — used as Robot Game's classCode, so a
      student lands straight in their real class's sector/squad list with
      no code to distribute or type in. */
  classId: string;
  className: string;
}

/**
 * The signed-in Firebase user's real main-app STUDENT identity (name +
 * class), for the same reason isMainAppTeacher() exists above: Robot Game
 * shares the same Firebase Auth session as the main app, so a student
 * already logged into the main platform is already signed in here the
 * moment this widget mounts — they just land in a generic "Sandbox"
 * profile with no connection to their real class/group. This resolves
 * that, so their classCode becomes their real classId automatically.
 *
 * cs_student_doc_id is set to the student's own Firebase Auth uid at
 * main-app login (see firebaseClient.ts/useStudentXp.ts) — checking it
 * against the uid this was called with confirms the signed-in Firebase
 * user really is a main-app student session, not some other uid that
 * happens to be signed in (e.g. a Robot-Game-only cadet account created
 * on a previous visit to this same browser).
 *
 * Best-effort throughout, same as isMainAppTeacher(): any failure
 * (offline, no main-app student session, no students/{uid} doc, no
 * classId set yet, Firestore rules reject the read, ...) resolves to
 * null rather than throwing, so a genuine Robot-Game-only cadet account
 * is completely unaffected.
 */
export async function getMainAppStudentIdentity(uid: string): Promise<MainAppStudentIdentity | null> {
  try {
    if (typeof localStorage === 'undefined') return null;
    const loggedInUser = localStorage.getItem('cs_logged_in_user');
    const studentDocId = localStorage.getItem('cs_student_doc_id');
    if (!loggedInUser || !studentDocId || studentDocId !== uid) return null;

    const studentSnap = await getDoc(doc(db, 'students', uid));
    if (!studentSnap.exists()) return null;
    const student = studentSnap.data() as { name?: string; username?: string; classId?: string };
    const classId = typeof student.classId === 'string' ? student.classId.trim() : '';
    if (!classId) return null;

    let className = classId;
    try {
      const classSnap = await getDoc(doc(db, 'classes', classId));
      if (classSnap.exists()) {
        const cls = classSnap.data() as { name?: string };
        if (typeof cls.name === 'string' && cls.name.trim()) className = cls.name.trim();
      }
    } catch {
      // Keep classId as the display fallback — the classCode value itself
      // (what actually groups students into the same sector) is unaffected.
    }

    return {
      uid,
      displayName: (student.name || student.username || loggedInUser).trim(),
      classId,
      className,
    };
  } catch {
    return null;
  }
}

export async function isMainAppTeacher(): Promise<boolean> {
  try {
    if (typeof localStorage !== 'undefined') {
      const rawRoles = localStorage.getItem('cs_user_roles');
      if (rawRoles) {
        try {
          if (rolesIncludeStaff(JSON.parse(rawRoles))) return true;
        } catch {
          // malformed JSON — fall through to the singular-role key below
        }
      }
      const singleRole = localStorage.getItem('cs_user_role');
      if (singleRole && STAFF_ROLES.includes(singleRole)) return true;
    }

    const token = await getFreshIdToken();
    if (!token) return false;
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (!data) return false;
    const roles: string[] = Array.isArray(data.roles)
      ? data.roles
      : (typeof data.role === 'string' ? [data.role] : []);
    return rolesIncludeStaff(roles);
  } catch {
    return false;
  }
}
