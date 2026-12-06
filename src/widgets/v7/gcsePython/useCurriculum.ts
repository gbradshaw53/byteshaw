import React, { useState, useEffect, useRef } from 'react';
import {
  DEFAULT_MILESTONES, DEFAULT_TIME_PLAN,
  Milestone, Submission, TimePlanRow
} from './curriculumData';
import { getSchoolId, safeLocalStorageSet } from './gcsePythonUtils';
import { appConfirm } from '../shims';

const logTimelineEvent = (..._args: unknown[]) => {};

/**
 * ByteShaw has no pupil accounts and no Labs server: the curriculum comes
 * from the widget itself (setGcsePythonConfig, from the page data) and
 * progress stays in this browser. This stands in for V7's API calls:
 * the config request is answered locally, everything else "isn't there".
 */
const configs = new Map<string, { milestones?: unknown[]; timePlan?: unknown[] }>();
export function setGcsePythonConfig(instanceId: string, config: { milestones?: unknown[]; timePlan?: unknown[] } | undefined) {
  if (config) configs.set(instanceId, config);
  else configs.delete(instanceId);
}
async function gcsePythonFetch(path: string, _options?: RequestInit): Promise<Response> {
  const m = /^\/api\/gcse-python\/config\/([^/?]+)$/.exec(path);
  const config = m && configs.get(decodeURIComponent(m[1]));
  return config ? new Response(JSON.stringify(config), { status: 200 }) : new Response(null, { status: 404 });
}

export interface ToastMessage {
  text: string;
  type: 'success' | 'error' | 'info';
}

function normalizeFiles(filesObj: any): Record<string, string> | undefined {
  if (!filesObj || typeof filesObj !== 'object' || Array.isArray(filesObj)) return undefined;
  const res: Record<string, string> = {};
  for (const [k, v] of Object.entries(filesObj)) {
    if (typeof k === 'string' && typeof v === 'string' && k.trim()) {
      res[k.trim()] = v;
    }
  }
  return Object.keys(res).length > 0 ? res : undefined;
}

function normalizeMilestones(list: any): Milestone[] {
  if (!Array.isArray(list) || list.length === 0) return DEFAULT_MILESTONES;
  return list.map((m: any) => ({
    ...m,
    targets: Array.isArray(m?.targets) ? m.targets : [],
    exercises: Array.isArray(m?.exercises) ? m.exercises.map((ex: any) => ({
      ...ex,
      videoUrl: ex?.videoUrl || ex?.mediaUrl || undefined,
      mediaUrl: ex?.mediaUrl || ex?.videoUrl || undefined,
      files: normalizeFiles(ex?.files)
    })) : [],
    examQuestions: Array.isArray(m?.examQuestions) ? m.examQuestions.map((eq: any) => ({
      ...eq,
      videoUrl: eq?.videoUrl || eq?.mediaUrl || undefined,
      mediaUrl: eq?.mediaUrl || eq?.videoUrl || undefined,
      files: normalizeFiles(eq?.files)
    })) : [],
    files: normalizeFiles(m?.files)
  }));
}

export function useCurriculum(
  loggedInUser: string,
  activeMilestoneId: string,
  activeItemId: string,
  activeTaskTab: string,
  isTeacher: boolean = false,
  // Scopes the milestones/timePlan config (both the localStorage cache and
  // the server doc) to THIS widget instance. Every GCSE Python widget used
  // to read/write one single school-wide config, so a school with e.g. a
  // Year 10 instance and a separate Year 11 instance were silently sharing
  // (and overwriting each other's) curriculum — uploading a new JSON into
  // one replaced the other's programme too. Defaults to 'default' only as
  // a safety net for any caller that doesn't pass one; every real render
  // path now does (see BlockRenderer.tsx, keyed on the block's own id).
  instanceId: string = 'default'
) {
  const localMilestonesKey = `gcse_python_milestones_${instanceId}`;
  const localTimePlanKey = `gcse_python_timeplan_${instanceId}`;

  const [milestones, setMilestones] = useState<Milestone[]>(() => {
    const local = localStorage.getItem(localMilestonesKey);
    if (!local) return DEFAULT_MILESTONES;
    try {
      return normalizeMilestones(JSON.parse(local));
    } catch {
      return DEFAULT_MILESTONES;
    }
  });

  const [timePlan, setTimePlan] = useState<TimePlanRow[]>(() => {
    const local = localStorage.getItem(localTimePlanKey);
    if (!local) return DEFAULT_TIME_PLAN;
    try {
      const parsed = JSON.parse(local);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_TIME_PLAN;
    } catch {
      return DEFAULT_TIME_PLAN;
    }
  });

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    const local = localStorage.getItem(`gcse_python_completed_${loggedInUser}`);
    return local ? JSON.parse(local) : ['u1_ex1'];
  });

  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

  const showToast = (text: string, type: ToastMessage['type'] = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync completions state to local storage when it changes
  useEffect(() => {
    safeLocalStorageSet(`gcse_python_completed_${loggedInUser}`, JSON.stringify(completedIds));
  }, [completedIds, loggedInUser]);

  // Load submissions from Firebase & LocalStorage
  const loadWorkspaceData = async () => {
    const sId = getSchoolId();
    let loadedSubmissions: Submission[] = [];

    const localSub = localStorage.getItem('gcse_python_submissions');
    if (localSub) {
      try {
        loadedSubmissions = JSON.parse(localSub);
      } catch (e) {
        console.error(e);
      }
    }

    try {
      const res = await gcsePythonFetch(`/api/gcse-python/config/${encodeURIComponent(instanceId)}`, { headers: { 'x-school-id': sId } });
      if (res.ok) {
        const data = await res.json();
        if (data?.milestones) {
          const cleanMilestones = normalizeMilestones(data.milestones);
          setMilestones(cleanMilestones);
          safeLocalStorageSet(localMilestonesKey, JSON.stringify(cleanMilestones));
        }
        if (data?.timePlan) {
          setTimePlan(data.timePlan);
          safeLocalStorageSet(localTimePlanKey, JSON.stringify(data.timePlan));
        }
      }
    } catch (err) {
      console.warn('[GCSE Python] Server config load skipped (using offline cache):', err);
    }

    try {
      // Fetch student's own completions
      const res = await gcsePythonFetch(`/api/gcse-python/completions/${encodeURIComponent(loggedInUser)}`, { headers: { 'x-school-id': sId } });
      if (res.ok) {
        const data = await res.json();
        const list = data?.completedIds || [];
        if (list.length > 0) {
          setCompletedIds(list);
        }
      }
    } catch (err) {
      console.warn('[GCSE Python] Server completions load skipped:', err);
    }

    // A teacher has no submissions of their own (they don't submit code) —
    // the per-student route below would always come back empty for them.
    // The Class Progress Hub needs every student's code to review/grade,
    // so teachers load the school-wide listing instead of (not in addition
    // to) their own, empty, per-student one.
    try {
      const path = isTeacher
        ? '/api/gcse-python/submissions/all'
        : `/api/gcse-python/submissions/student/${encodeURIComponent(loggedInUser)}`;
      const res = await gcsePythonFetch(path, { headers: { 'x-school-id': sId } });
      if (res.ok) {
        const data = await res.json();
        const serverSubs: Submission[] = Array.isArray(data?.submissions) ? data.submissions : [];
        if (isTeacher) {
          // The whole school's submissions is the real, authoritative set
          // for a teacher — no per-student offline cache to reconcile with.
          loadedSubmissions = serverSubs;
          safeLocalStorageSet('gcse_python_submissions', JSON.stringify(loadedSubmissions));
        } else if (serverSubs.length > 0) {
          const serverItemIds = new Set(serverSubs.map((s) => s.itemId));
          const localOnly = loadedSubmissions.filter((s) => !serverItemIds.has(s.itemId));
          loadedSubmissions = [...localOnly, ...serverSubs];
          safeLocalStorageSet('gcse_python_submissions', JSON.stringify(loadedSubmissions));
        }
      }
    } catch (err) {
      console.warn('[GCSE Python] Server submissions load skipped (using offline cache):', err);
    }

    setSubmissions(loadedSubmissions);
  };

  useEffect(() => {
    loadWorkspaceData();
  }, [loggedInUser, isTeacher, instanceId]);

  const saveCurriculumState = async (updated: Milestone[], updatedTime?: TimePlanRow[]) => {
    const cleanMilestones = normalizeMilestones(updated);
    const cleanTime = updatedTime || timePlan;
    setMilestones(cleanMilestones);
    safeLocalStorageSet(localMilestonesKey, JSON.stringify(cleanMilestones));
    if (updatedTime) {
      setTimePlan(cleanTime);
      safeLocalStorageSet(localTimePlanKey, JSON.stringify(cleanTime));
    }

    const sId = getSchoolId();
    try {
      const res = await gcsePythonFetch(`/api/gcse-python/config/${encodeURIComponent(instanceId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-school-id': sId },
        body: JSON.stringify({ milestones: cleanMilestones, timePlan: cleanTime })
      });
      if (!res.ok) throw new Error('Failed to save config');
      showToast('Curriculum synchronized to school database.');
    } catch (e) {
      console.error(e);
      showToast('Offline sync: Saved locally.');
    }
  };

  const resetToDefaultCurriculum = async () => {
    if ((await appConfirm('Are you sure you want to reset the GCSE Python curriculum to its original defaults? All current custom additions will be lost.'))) {
      saveCurriculumState(DEFAULT_MILESTONES, DEFAULT_TIME_PLAN);
    }
  };

  const handleAddMilestone = () => {
    const id = 'u' + (milestones.length + 1);
    const newMilestone: Milestone = {
      id,
      title: 'New GCSE Module',
      timePlan: 'Wk ' + (milestones.length * 2 + 1) + '–' + (milestones.length * 2 + 2),
      targets: ['Write clean code', 'Explain your algorithms'],
      exercises: [
        {
          id: id + '_ex1',
          title: 'Starter Exercise',
          instructions: 'Write a basic print statement.',
          initialCode: 'print("My New Module")\n',
          type: 'lesson'
        }
      ],
      examQuestions: [
        {
          id: id + '_eq1',
          title: 'Unit Practice Question',
          questionText: 'Write a simple python script to process values. [4 Marks]',
          initialCode: '# GCSE Question\n',
          maxMarks: 4,
          markScheme: ['1 Mark for valid structure', '1 Mark for printing outputs']
        }
      ]
    };

    const newTimeRow: TimePlanRow = {
      wk: newMilestone.timePlan.replace('Wk ', ''),
      unit: newMilestone.title,
      target: 'Complete starter exercise'
    };

    const nextMilestones = [...milestones, newMilestone];
    const nextTimePlan = [...timePlan, newTimeRow];
    saveCurriculumState(nextMilestones, nextTimePlan);
    showToast('Created new curriculum module successfully!');
    return id;
  };

  const handleDeleteMilestone = async (mId: string) => {
    if (milestones.length <= 1) {
      showToast('Cannot delete the last remaining module.', 'error');
      return null;
    }
    if ((await appConfirm('Delete this GCSE module entirely? All associated exercises, exam questions and targets will be removed.'))) {
      const index = milestones.findIndex(m => m.id === mId);
      const nextMilestones = milestones.filter(m => m.id !== mId);
      const nextTimePlan = timePlan.filter((_, idx) => idx !== index);
      
      saveCurriculumState(nextMilestones, nextTimePlan);
      showToast('Module deleted.');
      return nextMilestones[0].id;
    }
    return null;
  };

  const exportCurriculumToJSON = () => {
    const packageObj = {
      milestones,
      timePlan,
      exportedAt: Date.now(),
      schoolId: getSchoolId()
    };
    const blob = new Blob([JSON.stringify(packageObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gcse-python-curriculum-${getSchoolId()}.json`;
    link.click();
    showToast('Curriculum JSON file downloaded.');
  };

  const handleJSONUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const raw = event.target?.result as string;
        const data = JSON.parse(raw);
        const importedMilestones = Array.isArray(data)
          ? data
          : Array.isArray(data?.milestones)
          ? data.milestones
          : Array.isArray(data?.modules)
          ? data.modules
          : Array.isArray(data?.units)
          ? data.units
          : null;

        if (importedMilestones && importedMilestones.length > 0) {
          const cleanMilestones = normalizeMilestones(importedMilestones);
        const rawTimePlan = Array.isArray(data?.timePlan)
          ? data.timePlan
          : Array.isArray(data?.timeplan)
          ? data.timeplan
          : Array.isArray(data?.time_plan)
          ? data.time_plan
          : Array.isArray(data?.timeline)
          ? data.timeline
          : Array.isArray(data?.roadmap)
          ? data.roadmap
          : Array.isArray(data?.weeks)
          ? data.weeks
          : null;

        const cleanTimePlan: TimePlanRow[] = rawTimePlan
          ? rawTimePlan.map((r: any, idx: number) => ({
              wk: String(r?.wk || r?.week || r?.weeks || `${idx * 2 + 1}-${idx * 2 + 2}`),
              unit: String(r?.unit || r?.title || r?.module || cleanMilestones[idx]?.title || `Module ${idx + 1}`),
              target: String(r?.target || (Array.isArray(r?.targets) ? r.targets[0] : r?.description) || (cleanMilestones[idx]?.targets?.[0]) || 'Complete module exercises'),
              checkpoint: r?.checkpoint ? String(r.checkpoint) : undefined
            }))
          : cleanMilestones.map((m, idx) => ({
              wk: m.timePlan?.replace('Wk ', '') || `${idx * 2 + 1}-${idx * 2 + 2}`,
              unit: m.title || `Module ${idx + 1}`,
              target: (m.targets && m.targets[0]) || 'Complete module exercises',
              checkpoint: undefined
            }));

        await saveCurriculumState(cleanMilestones, cleanTimePlan);
        showToast('Curriculum & timeline roadmap JSON successfully uploaded and configured!');
        } else {
          showToast('Malformed JSON: Could not find valid milestone/module data array.', 'error');
        }
      } catch (err) {
        console.error('[GCSE Python] JSON Upload error:', err);
        showToast('Failed to parse or save JSON file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const draftTimerRef = useRef<any>(null);

  const saveDraft = (code: string) => {
    const draftKey = `gcse_draft_${instanceId}_${loggedInUser}_${activeMilestoneId}_${activeItemId}`;
    safeLocalStorageSet(draftKey, code);

    // Debounce cloud submission sync so keystrokes are 100% instant and unblocked
    if (draftTimerRef.current) {
      clearTimeout(draftTimerRef.current);
    }
    draftTimerRef.current = setTimeout(async () => {
      const sId = getSchoolId();
      const subId = `${loggedInUser}_${activeMilestoneId}_${activeItemId}`;
      
      const draft: Submission = {
        studentEmail: loggedInUser,
        milestoneId: activeMilestoneId,
        itemId: activeItemId,
        itemType: activeTaskTab === 'exam' ? 'exam' : 'exercise',
        code,
        completedAt: Date.now()
      };

      try {
        await gcsePythonFetch(`/api/gcse-python/submissions/${encodeURIComponent(subId)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-school-id': sId },
          body: JSON.stringify(draft)
        });
      } catch (e) {
        console.warn('[GCSE Python] Error saving draft:', e);
      }
    }, 1200);
  };

  const toggleCheckbox = (id: string, code: string) => {
    let nextCompleted: string[];
    const isNowDone = !completedIds.includes(id);

    if (!isNowDone) {
      nextCompleted = completedIds.filter(x => x !== id);
    } else {
      nextCompleted = [...completedIds, id];
      saveDraft(code);

      // Find unit and task info for student profile timeline logging
      const unit = milestones.find(m => m.id === activeMilestoneId);
      const task = unit?.exercises?.find(e => e.id === id) || unit?.examQuestions?.find(q => q.id === id);
      const taskTitle = task?.title || id;

      try {
        logTimelineEvent({
          type: 'lab_challenge',
          title: `Completed GCSE Python: ${unit?.title || 'Module'} - ${taskTitle}`,
          details: code ? `Saved ${code.split('\n').length} lines of Python code to student profile.` : 'Completed Python milestone activity.',
          areaId: 'gcse_python',
          areaTitle: 'GCSE Python Labs',
          subSection: unit?.title || 'Python Programming',
          icon: '🐍',
          xpGained: 25
        }, loggedInUser);

        window.dispatchEvent(new CustomEvent('student-completion-updated', { detail: { xpEarned: 25 } }));
      } catch (err) {
        console.warn('Failed to log student timeline event:', err);
      }
    }
    setCompletedIds(nextCompleted);
    
    // Save completion checklist to DB
    const sId = getSchoolId();
    gcsePythonFetch(`/api/gcse-python/completions/${encodeURIComponent(loggedInUser)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-school-id': sId },
      body: JSON.stringify({ completedIds: nextCompleted })
    }).catch((err) => console.warn(err));
  };

  const getUnitProgress = (unit: Milestone) => {
    const tasks = [
      ...(unit.exercises || []).map(e => e.id),
      ...(unit.examQuestions || []).map(q => q.id)
    ];
    if (tasks.length === 0) return 0;
    const done = tasks.filter(id => completedIds.includes(id)).length;
    return Math.round((done / tasks.length) * 100);
  };

  const overallProgress = (() => {
    let total = 0;
    let done = 0;
    milestones.forEach(m => {
      const ids = [
        ...(m.exercises || []).map(e => e.id),
        ...(m.examQuestions || []).map(q => q.id)
      ];
      total += ids.length;
      done += ids.filter(id => completedIds.includes(id)).length;
    });
    return total === 0 ? 0 : Math.round((done / total) * 100);
  })();

  return {
    milestones,
    setMilestones,
    timePlan,
    setTimePlan,
    submissions,
    setSubmissions,
    completedIds,
    setCompletedIds,
    toastMessage,
    showToast,
    saveCurriculumState,
    resetToDefaultCurriculum,
    handleAddMilestone,
    handleDeleteMilestone,
    exportCurriculumToJSON,
    handleJSONUpload,
    saveDraft,
    toggleCheckbox,
    getUnitProgress,
    overallProgress
  };
}
