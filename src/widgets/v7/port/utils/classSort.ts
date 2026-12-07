/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared "put classes in a sensible order" sort — classes come back from
 * the API in whatever order Firestore happens to return them (effectively
 * creation order, which gets messy after a CSV import creates a batch of
 * them in whatever order rows appeared in the sheet). `numeric: true` makes
 * "10A" sort after "9A" rather than before it (a plain string compare
 * would put "10" before "9" since '1' < '9'). Applied everywhere a
 * `classes`/`schoolClasses` list is set, so every dropdown/checklist that
 * reads it — Roster's Class filter, Student Analysis's Class filter, the
 * Markbook class picker, Staff & Admin's Assigned Classes checklist — stays
 * consistently ordered without each needing its own sort.
 */
export function sortClassesByName<T extends { name: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
}
