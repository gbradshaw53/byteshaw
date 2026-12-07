/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { isStaffRole } from '../../../../utils/userRoles';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { saveWidgetProgress } from '../../../../utils/widgetProgressSync';

/**
 * How each Coding Lab exercise was done, for the teacher's progress window:
 * time spent on it, how many runs, whether the model solution was opened
 * first, and the code that passed. Kept in its own progress record
 * ("<blockId>__log") so the completed-ids and times records stay exactly
 * as they were. Only covers work done since this was added.
 */
export interface LabLogEntry {
  /** First opened (ms). */
  openedAt: number;
  /** Time spent with it open before passing (ms, idle stretches capped). */
  ms: number;
  runs: number;
  /** When the model solution was first opened, if it was. */
  revealedAt?: number;
  passedAt?: number;
  /** The code that passed. */
  code?: string;
}
export type LabLog = Record<string, LabLogEntry>;

/** One stretch with no runs longer than this counts as this long (left open, gone for lunch...). */
const IDLE_CAP = 10 * 60 * 1000;
const MAX_CODE = 6000;

const userKey = () => {
  const u = (safeLocalStorageGet('cs_logged_in_user') || '').toLowerCase().trim();
  return u ? u.replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
};

export function usePassLog(blockId: string, userRole?: string) {
  const off = isStaffRole(userRole);
  const cur = useRef<{ id: string; since: number } | null>(null);
  const localKey = () => `sandbox-log-${blockId}-${userKey()}`;

  const read = (): LabLog => {
    try { return JSON.parse(localStorage.getItem(localKey()) || '{}') || {}; } catch { return {}; }
  };
  const write = (log: LabLog) => safeLocalStorageSet(localKey(), JSON.stringify(log));
  const entry = (log: LabLog, id: string) => (log[id] ||= { openedAt: Date.now(), ms: 0, runs: 0 });
  // Adds the time since the last event to the open exercise.
  const tick = (log: LabLog) => {
    const c = cur.current;
    if (!c) return;
    const e = entry(log, c.id);
    if (!e.passedAt) e.ms += Math.max(0, Math.min(Date.now() - c.since, IDLE_CAP));
    c.since = Date.now();
  };
  // Server copy: the record is merged field by field, so only this exercise is sent.
  const push = (id: string, e: LabLogEntry) => saveWidgetProgress(`${blockId}__log`, { [id]: e }, Date.now());

  const open = (id: string | null) => {
    if (off) return;
    const log = read();
    tick(log);
    cur.current = id ? { id, since: Date.now() } : null;
    if (id) entry(log, id);
    write(log);
  };
  const run = () => {
    if (off || !cur.current) return;
    const log = read();
    tick(log);
    const e = entry(log, cur.current.id);
    if (!e.passedAt) e.runs += 1;
    write(log);
  };
  const reveal = () => {
    if (off || !cur.current) return;
    const log = read();
    tick(log);
    const e = entry(log, cur.current.id);
    if (e.passedAt || e.revealedAt) { write(log); return; }
    e.revealedAt = Date.now();
    write(log);
    push(cur.current.id, e);
  };
  const pass = (id: string, code: string) => {
    if (off) return;
    const log = read();
    if (cur.current?.id === id) tick(log);
    const e = entry(log, id);
    if (e.passedAt) return;
    e.passedAt = Date.now();
    e.code = code.slice(0, MAX_CODE);
    write(log);
    push(id, e);
  };

  // Stop the clock when they leave the widget or hide the tab.
  useEffect(() => {
    if (off) return;
    const onVis = () => {
      if (!cur.current) return;
      if (document.visibilityState === 'hidden') { const log = read(); tick(log); write(log); }
      else cur.current.since = Date.now();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      open(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockId, off]);

  return { open, run, reveal, pass };
}
