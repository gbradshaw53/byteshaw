/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// A user account can hold more than one role at once (e.g. a school admin
// who also teaches a class) — the authoritative source is the `roles`
// array on their Firestore users/{uid} doc and on their Auth custom claims.
// The old singular `role` field/claim still exists everywhere for accounts
// that predate this, and is kept in sync as the "primary" role (highest in
// PRIMARY_ROLE_ORDER) so any code that still only reads `role` keeps working.
// Shared between client and server (the server already imports plain
// data/logic modules straight out of src/, e.g. authRoutes.ts pulling
// defaultCurriculum from src/data) so both sides agree on exactly one
// definition of "primary role" and one normalization rule.
export type UserRole = 'super_admin' | 'school_admin' | 'hod' | 'teacher' | 'student';

export const PRIMARY_ROLE_ORDER: UserRole[] = ['super_admin', 'school_admin', 'hod', 'teacher', 'student'];

/** Human-readable label for a role — used anywhere a role needs to show up in UI (badges, dropdowns, the per-widget access grid). */
export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  school_admin: 'School Admin',
  hod: 'HOD',
  teacher: 'Teacher',
  student: 'Student',
};

export function normalizeRoles(input: { roles?: unknown; role?: unknown }): UserRole[] {
  const fromArray = Array.isArray(input.roles)
    ? input.roles.filter((r): r is UserRole => typeof r === 'string' && PRIMARY_ROLE_ORDER.includes(r as UserRole))
    : [];
  if (fromArray.length > 0) return Array.from(new Set(fromArray));

  const fromSingular = typeof input.role === 'string' && PRIMARY_ROLE_ORDER.includes(input.role as UserRole)
    ? [input.role as UserRole]
    : [];
  return fromSingular;
}

// The single "primary" role to keep writing into the legacy `role` field —
// highest-privilege role wins, so e.g. a teacher+school_admin account's
// primary role is school_admin.
export function pickPrimaryRole(roles: UserRole[]): UserRole {
  for (const r of PRIMARY_ROLE_ORDER) {
    if (roles.includes(r)) return r;
  }
  return roles[0] || 'student';
}

export function hasAnyRole(roles: UserRole[] | undefined | null, want: UserRole[]): boolean {
  if (!roles) return false;
  return roles.some(r => want.includes(r));
}

export function isStaffRole(userRole?: string | null, isAdmin?: boolean): boolean {
  if (isAdmin) return true;
  if (typeof window !== 'undefined') {
    if (localStorage.getItem('cs_is_admin') === 'true') return true;
    try {
      const roles: string[] = JSON.parse(localStorage.getItem('cs_user_roles') || '[]');
      if (roles.some(r => ['super_admin', 'school_admin', 'hod', 'teacher', 'admin'].includes(r.toLowerCase()))) return true;
    } catch {}
    const single = localStorage.getItem('cs_user_role');
    if (single && ['super_admin', 'school_admin', 'hod', 'teacher', 'admin'].includes(single.toLowerCase())) return true;
  }
  const norm = (userRole || '').toLowerCase().replace('-', '_');
  return ['super_admin', 'school_admin', 'hod', 'teacher', 'admin'].includes(norm);
}

// --- Per-widget read/write access ---------------------------------------
//
// Each CurriculumBlock can optionally carry a `roleAccess` map that overrides,
// per role, whether that role can see the widget at all ('read'/'write') or
// not ('none'), and whether it can edit it ('write') vs. view only ('read').
// A role with no explicit entry falls back to the pre-existing behavior:
// students follow the widget's `isVisibleToStudents` flag (read-only when
// visible), every other (staff) role gets full 'write' access — exactly how
// every widget behaved before this map existed, so blocks with no
// `roleAccess` set at all are completely unaffected.

export type WidgetAccessLevel = 'none' | 'read' | 'write';
export type WidgetRoleAccess = Partial<Record<UserRole, WidgetAccessLevel>>;

/** Roles shown as rows in the per-widget read/write access editor, ranked highest-privilege first. */
export const WIDGET_ACCESS_ROLES: UserRole[] = ['super_admin', 'school_admin', 'hod', 'teacher', 'student'];

export function getWidgetAccessLevel(
  roleAccess: WidgetRoleAccess | undefined,
  role: UserRole,
  isVisibleToStudents?: boolean,
  /** Ancestor overrides (e.g. sub-category, category, section), most-specific first — consulted, in order, only when the widget itself has no explicit entry for this role. See widgetAccessResolver.ts for building this from a real Section/Category hierarchy. */
  ancestors?: WidgetRoleAccess[]
): WidgetAccessLevel {
  const override = roleAccess?.[role];
  if (override) return override;
  if (ancestors) {
    for (const ancestor of ancestors) {
      const ancestorOverride = ancestor?.[role];
      if (ancestorOverride) return ancestorOverride;
    }
  }
  if (role === 'student') return isVisibleToStudents === false ? 'none' : 'read';
  return 'write';
}

export function canReadWidget(roleAccess: WidgetRoleAccess | undefined, role: UserRole, isVisibleToStudents?: boolean, ancestors?: WidgetRoleAccess[]): boolean {
  return getWidgetAccessLevel(roleAccess, role, isVisibleToStudents, ancestors) !== 'none';
}

export function canWriteWidget(roleAccess: WidgetRoleAccess | undefined, role: UserRole, isVisibleToStudents?: boolean, ancestors?: WidgetRoleAccess[]): boolean {
  return getWidgetAccessLevel(roleAccess, role, isVisibleToStudents, ancestors) === 'write';
}
