/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Subroutine } from './evaluator';
import { CurriculumBlock } from '../../../../types';
import { saveWidgetProgress, fetchWidgetProgress } from '../../../../utils/widgetProgressSync';
import { isStaffRole } from '../../../../utils/userRoles';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';

/**
 * The subroutines state + its load/save wiring — pulled out of
 * useFlowgorithmData.ts (which was over the project's 500-line convention).
 *
 * block.flowgorithmData is the TEACHER's authored starting template (set
 * via onUpdateBlock in the save effect below, same save pipeline every
 * other widget's authored content uses) — not a mirror of whichever
 * student edited it last. A student's own in-progress work is a separate
 * per-student backup, scoped by blockId + their own login via
 * saveWidgetProgress/fetchWidgetProgress, exactly the gap that let one
 * student's flowchart silently overwrite the whole class's shared widget
 * before this: onUpdateBlock used to fire unconditionally on every
 * keystroke here, regardless of role, so the LAST person to touch this
 * widget in the whole school was whichever flowchart everyone else saw.
 */

const BLANK_SUBROUTINES: Subroutine[] = [
  {
    name: 'Main',
    returnType: 'None',
    parameters: [],
    blocks: [
      { id: `node-${Math.random().toString(36).substr(2, 9)}`, type: 'start' },
      { id: `node-${Math.random().toString(36).substr(2, 9)}`, type: 'end' }
    ]
  }
];

interface PersistedFlowgorithmProgress {
  subroutines: Subroutine[];
  savedAt?: number;
}

/** Reads this widget's local cache in either the old raw-array shape
 * (`JSON.stringify(subroutines)`, no timestamp — what every save wrote
 * before per-student server backup existed) or the new `{subroutines,
 * savedAt}` shape, so a student's already-saved local flowchart doesn't
 * vanish just because of this format change. */
function loadLocalFlowgorithmProgress(key: string): { subroutines: Subroutine[] | null; savedAt: number } {
  const saved = safeLocalStorageGet(key);
  if (!saved) return { subroutines: null, savedAt: 0 };
  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) return { subroutines: parsed.length > 0 ? parsed : null, savedAt: 0 };
    if (parsed && Array.isArray(parsed.subroutines)) {
      return { subroutines: parsed.subroutines.length > 0 ? parsed.subroutines : null, savedAt: parsed.savedAt || 0 };
    }
  } catch (e) {
    console.error('Error loading subroutines:', e);
  }
  return { subroutines: null, savedAt: 0 };
}

export function useFlowgorithmPersistence({
  block, onUpdateBlock, resolvedBlockId, isTeacherMode, userRole,
}: {
  block?: CurriculumBlock;
  onUpdateBlock?: (updatedBlock: CurriculumBlock) => void;
  resolvedBlockId?: string;
  isTeacherMode?: boolean;
  userRole?: string;
}) {
  const localStorageKey = `flowgorithm_sim_subroutines_${resolvedBlockId || 'standalone'}`;
  const progressKey = `${resolvedBlockId || 'standalone'}_flowgorithm`;
  const isStaff = isStaffRole(userRole);

  // Initial state loads synchronously in priority order: (1) this device's
  // own local cache (fast, no flash of blank/template while the server
  // fetch below resolves); (2) the teacher's template, for a student who's
  // never touched this widget before; (3) a blank Start/End canvas.
  const [subroutines, setSubroutines] = useState<Subroutine[]>(() => {
    const local = loadLocalFlowgorithmProgress(localStorageKey);
    if (local.subroutines) return local.subroutines;
    if (block?.flowgorithmData?.subroutines && Array.isArray(block.flowgorithmData.subroutines) && block.flowgorithmData.subroutines.length > 0) {
      return block.flowgorithmData.subroutines;
    }
    return JSON.parse(JSON.stringify(BLANK_SUBROUTINES));
  });
  // Gates the save effect below so the very first render (before the
  // server-reconciliation fetch resolves) never overwrites a genuinely
  // newer server copy with this device's possibly-stale local one — same
  // pattern as every other widget's progressive-sync this session
  // (BlockCodingIntroWidget.tsx, useAssessmentState.ts, ...).
  const [loaded, setLoaded] = useState(false);
  const highWaterSavedAtRef = useRef(0);

  useEffect(() => {
    highWaterSavedAtRef.current = loadLocalFlowgorithmProgress(localStorageKey).savedAt;
    if (isStaff) { setLoaded(true); return; }
    let active = true;
    fetchWidgetProgress(progressKey).then(({ data, savedAt }) => {
      if (!active) return;
      const remote = data as PersistedFlowgorithmProgress | null;
      if (remote && Array.isArray(remote.subroutines) && remote.subroutines.length > 0 && savedAt > highWaterSavedAtRef.current) {
        highWaterSavedAtRef.current = savedAt;
        setSubroutines(remote.subroutines);
      }
      setLoaded(true);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedBlockId]);

  // Teacher (edit rights on this exact widget): saves the authored starting
  // template straight to the CurriculumBlock, same pipeline every other
  // widget's own content uses. Student: their edits are THEIR work, not the
  // shared template — backed up per-student via saveWidgetProgress, never
  // touching block.flowgorithmData at all. Skipped entirely before the
  // reconciliation load above finishes (loaded === false) so this device's
  // possibly-stale initial state can't stomp a genuinely newer server copy
  // the instant the component mounts.
  useEffect(() => {
    if (isTeacherMode) {
      if (block && onUpdateBlock) onUpdateBlock({ ...block, flowgorithmData: { subroutines } });
    } else if (loaded) {
      const savedAt = Date.now();
      highWaterSavedAtRef.current = savedAt;
      safeLocalStorageSet(localStorageKey, JSON.stringify({ subroutines, savedAt }));
      if (!isStaff) saveWidgetProgress(progressKey, { subroutines, savedAt }, savedAt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subroutines, loaded]);

  return { subroutines, setSubroutines };
}
