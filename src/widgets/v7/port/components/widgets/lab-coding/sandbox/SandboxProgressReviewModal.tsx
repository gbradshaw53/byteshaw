/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X, Loader2, CheckCircle2, Circle, Users, LayoutDashboard, ChevronDown } from 'lucide-react';
import { Class, ExerciseSet, Student } from '../../../../types';
import { fetchProgressForBlocks, StudentProgressRecord } from '../../../../utils/widgetProgressSync';
import { getFreshIdToken } from '../../../../utils/firebaseClient';
import { fetchSchoolYearGroupConfigs, getYearGroupShortName, YearGroupDefinition } from '../../../../utils/yearGroupUtils';
import { canonicalizeStudentYearGroups, CanonicalStudentYearGroup } from '../../../../utils/studentYearGroupUtils';
import { sortClassesByName } from '../../../../utils/classSort';
import { chartTokens, paletteColor, StatTile, Section, BarList, StatusBars, Columns, ProgressRing, Breadcrumb, lastWeeks, weekStart, shortDate } from '../../../gcse-python/gcsePythonCharts';
import { LabStudent, labUnits, pctDone, labVsMidyis, labPace } from './labInsights';
import type { LabLog } from './labPassLog';
import { LabExerciseLog } from './LabExerciseLog';

interface SandboxProgressReviewModalProps {
  blockId: string;
  blockTitle: string;
  exerciseSets: ExerciseSet[];
  onClose: () => void;
}

function getSchoolId(): string {
  return localStorage.getItem('cs_school_id') || 'default-school';
}

const DAY = 86400000;

/** Pupil photo from the roster, or their initials if there isn't one. */
function Avatar({ s, size }: { s: Pick<LabStudent, 'name' | 'photoUrl'>; size: number }) {
  const [broken, setBroken] = useState(false);
  const style = { width: size, height: size, fontSize: Math.max(9, size * 0.36) };
  if (s.photoUrl && !broken) return <img src={s.photoUrl} alt="" onError={() => setBroken(true)} className="rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700" style={style} />;
  const initials = s.name.split(/\s+/).map((x) => x[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
  return <span className="rounded-full shrink-0 flex items-center justify-center font-black bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-100" style={style}>{initials}</span>;
}

/**
 * Teacher view of a Coding Lab: a class overview (units, spread, hardest
 * exercises, drill-down to each exercise) and a page per student (units
 * graph, against the class, against classmates of similar MidYIS, when
 * they did things). Completed exercise ids come from the widget-progress
 * backup each student's browser writes; completion times from the
 * "<blockId>__times" record useSandbox.ts writes on each new pass.
 *
 * With no Year Group/Class picked the list is whoever has started; picking
 * one shows that whole group, including anyone who hasn't started (0 / N).
 */
export function SandboxProgressReviewModal({ blockId, blockTitle, exerciseSets, onClose }: SandboxProgressReviewModalProps) {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<StudentProgressRecord[]>([]);
  // null = class overview; otherwise a student's page.
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'progress'>('name');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchProgressForBlocks([blockId, `${blockId}__times`, `${blockId}__log`])
      .then((data) => { if (!cancelled) setRecords(data); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [blockId]);

  const [rosterLoading, setRosterLoading] = useState(true);
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<(Student & { baseScore?: number | null })[]>([]);
  const [yearGroupConfigs, setYearGroupConfigs] = useState<YearGroupDefinition[]>([]);
  const [canonicalYearGroups, setCanonicalYearGroups] = useState<CanonicalStudentYearGroup[]>([]);
  const [selectedYearGroupId, setSelectedYearGroupId] = useState<string>('');
  const [selectedClassId, setSelectedClassId] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const schoolId = getSchoolId();
        const token = await getFreshIdToken();
        const authHeaders = { 'x-school-id': schoolId, 'Authorization': `Bearer ${token || ''}` };
        const [classesRes, ygRes, studentsRes, configs] = await Promise.all([
          fetch('/api/classes', { headers: authHeaders }),
          fetch('/api/student-year-groups', { headers: authHeaders }),
          fetch(`/api/students?schoolId=${encodeURIComponent(schoolId)}`, { headers: authHeaders }),
          fetchSchoolYearGroupConfigs(schoolId),
        ]);
        if (cancelled) return;
        const rawClasses = classesRes.ok ? await classesRes.json() : [];
        const rawYearGroups = ygRes.ok ? await ygRes.json() : [];
        const rawStudents = studentsRes.ok ? await studentsRes.json() : [];
        setClasses(sortClassesByName(Array.isArray(rawClasses) ? rawClasses : []));
        setStudents(Array.isArray(rawStudents) ? rawStudents : []);
        setYearGroupConfigs(configs);
        setCanonicalYearGroups(canonicalizeStudentYearGroups(Array.isArray(rawYearGroups) ? rawYearGroups : [], configs));
      } catch (err) {
        console.error('[SandboxProgressReviewModal] Failed to load roster for group picker:', err);
      } finally {
        if (!cancelled) setRosterLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const scopedYearGroup = useMemo(
    () => (selectedYearGroupId ? canonicalYearGroups.find((g) => g.id === selectedYearGroupId) : undefined),
    [selectedYearGroupId, canonicalYearGroups]
  );
  const classOptions = useMemo(() => {
    if (!scopedYearGroup) return classes;
    return classes.filter((c) => students.some((s) => s.classId === c.id && s.yearGroupId && scopedYearGroup.aliasIds.includes(s.yearGroupId)));
  }, [classes, students, scopedYearGroup]);
  const scopedStudentIds = useMemo(() => {
    if (!selectedYearGroupId && !selectedClassId) return null;
    return new Set(students
      .filter((s) => (!scopedYearGroup || (s.yearGroupId && scopedYearGroup.aliasIds.includes(s.yearGroupId))) && (!selectedClassId || s.classId === selectedClassId))
      .map((s) => s.id));
  }, [students, scopedYearGroup, selectedYearGroupId, selectedClassId]);

  const allExercises = useMemo(() => exerciseSets.flatMap((s) => (s.exercises || []).map((ex) => ({ ...ex, setId: s.id, setTitle: s.title }))), [exerciseSets]);
  const totalCount = allExercises.length;

  // Everyone in view, with their completed ids, times and MidYIS.
  const group: LabStudent[] = useMemo(() => {
    const prog = new Map<string, StudentProgressRecord>();
    const times = new Map<string, Record<string, number>>();
    const logs = new Map<string, LabLog>();
    records.forEach((r) => {
      if ((r as any).blockId === `${blockId}__log`) logs.set(r.studentId, (r.data && typeof r.data === 'object' ? r.data : {}) as LabLog);
      else if ((r as any).blockId === `${blockId}__times`) times.set(r.studentId, (r.data && typeof r.data === 'object' ? r.data : {}) as Record<string, number>);
      else prog.set(r.studentId, r);
    });
    const photo = (id: string) => students.find((s) => s.id === id)?.photoUrl || undefined;
    const score = (id: string) => { const v = students.find((s) => s.id === id)?.baseScore; return typeof v === 'number' && Number.isFinite(v) ? v : null; };
    const toLab = (id: string, name: string): LabStudent => {
      const r = prog.get(id);
      return { studentId: id, name, completedIds: Array.isArray(r?.data) ? (r!.data as string[]) : [], times: times.get(id) || {}, lastActive: typeof r?.savedAt === 'number' ? r.savedAt : 0, midyis: score(id), photoUrl: photo(id), log: logs.get(id) };
    };
    const base = scopedStudentIds
      ? students.filter((s) => scopedStudentIds.has(s.id)).map((s) => toLab(s.id, s.name))
      : [...prog.values()].map((r) => toLab(r.studentId, r.studentName));
    return base.sort((a, b) => a.name.localeCompare(b.name));
  }, [records, students, scopedStudentIds, blockId]);

  const sorted = useMemo(() => (sortBy === 'name' ? group : [...group].sort((a, b) => pctDone(exerciseSets, b) - pctDone(exerciseSets, a))), [group, sortBy, exerciseSets]);
  useEffect(() => { if (selectedStudentId && !group.some((g) => g.studentId === selectedStudentId)) setSelectedStudentId(null); }, [group, selectedStudentId]);
  const selected = group.find((g) => g.studentId === selectedStudentId) || null;

  const isDark = typeof document !== 'undefined' && !!document.querySelector('.dark');
  const t = chartTokens(isDark ? 'dark' : 'light');

  return createPortal(
    <div className="fixed inset-0 z-[100000] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0 gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Student Progress — {blockTitle}</h2>
          </div>
          <div className="flex items-center gap-2">
            <select value={selectedYearGroupId} onChange={(e) => { setSelectedYearGroupId(e.target.value); setSelectedClassId(''); }} disabled={rosterLoading}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none disabled:opacity-50">
              <option value="">All Year Groups</option>
              {canonicalYearGroups.map((g) => <option key={g.id} value={g.id}>{g.sortNum !== null ? getYearGroupShortName(g.sortNum, yearGroupConfigs) : g.title}</option>)}
            </select>
            <select value={selectedClassId} onChange={(e) => setSelectedClassId(e.target.value)} disabled={rosterLoading}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none disabled:opacity-50">
              <option value="">All Classes</option>
              {classOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center"><Loader2 className="w-5 h-5 animate-spin text-slate-400" /></div>
        ) : group.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-400 text-center px-6">{scopedStudentIds ? 'No students in this group yet.' : 'No student has started this Lab yet.'}</div>
        ) : (
          <div className="flex-1 flex min-h-0">
            {/* Left: overview + students */}
            <div className="w-60 shrink-0 border-r border-slate-100 dark:border-slate-800 flex flex-col min-h-0">
              <button type="button" onClick={() => setSelectedStudentId(null)}
                className={`flex items-center gap-2 px-4 py-3 text-left text-xs font-black border-b border-slate-100 dark:border-slate-800 cursor-pointer ${selected ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40' : 'bg-cyan-50 dark:bg-cyan-950/30 text-cyan-800 dark:text-cyan-200'}`}>
                <LayoutDashboard className="w-4 h-4" /> Class overview
              </button>
              <div className="flex items-center justify-between px-4 py-1.5 text-[10px] font-bold text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <span>{group.length} students</span>
                <span className="flex gap-1">
                  {(['name', 'progress'] as const).map((k) => (
                    <button key={k} type="button" onClick={() => setSortBy(k)} className={`px-1.5 py-0.5 rounded cursor-pointer ${sortBy === k ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white' : ''}`}>{k === 'name' ? 'A–Z' : 'Progress'}</button>
                  ))}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto">
                {sorted.map((g) => {
                  const pct = pctDone(exerciseSets, g);
                  const isSel = g.studentId === selectedStudentId;
                  const p = labPace(g, group, exerciseSets);
                  return (
                    <button key={g.studentId} type="button" onClick={() => setSelectedStudentId(g.studentId)}
                      className={`w-full text-left px-4 py-2 border-b border-slate-50 dark:border-slate-800/60 cursor-pointer ${isSel ? 'bg-cyan-50 dark:bg-cyan-950/30 shadow-[inset_3px_0_0_#0891b2]' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 min-w-0"><Avatar s={g} size={26} /><span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{g.name}</span></span>
                        <span className={`w-2 h-2 rounded-full shrink-0 ${p === 'ahead' ? 'bg-emerald-500' : p === 'behind' ? 'bg-amber-500' : p === 'on-track' ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-600'}`} title={p === 'ahead' ? 'Ahead of the group' : p === 'behind' ? 'Behind the group' : p === 'on-track' ? 'With the group' : 'Not started'} />
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: t.data }} />
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 tabular-nums w-14 text-right">{g.completedIds.filter((id) => allExercises.some((e) => e.id === id)).length}/{totalCount}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right */}
            <div className="flex-1 overflow-y-auto p-4" style={{ background: t.light ? '#f8fafc' : undefined }}>
              <AnimatePresence mode="wait">
                <motion.div key={selected?.studentId || 'overview'} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.18 }}>
                  {selected
                    ? <StudentPage t={t} s={selected} group={group} sets={exerciseSets} />
                    : <ClassOverview t={t} group={group} sets={exerciseSets} onOpen={setSelectedStudentId} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

type T = ReturnType<typeof chartTokens>;

function ClassOverview({ t, group, sets, onOpen }: { t: T; group: LabStudent[]; sets: ExerciseSet[]; onOpen: (id: string) => void }) {
  const [view, setView] = useState<{ kind: 'home' } | { kind: 'unit'; id: string } | { kind: 'exercise'; setId: string; exId: string }>({ kind: 'home' });
  const n = group.length;
  const started = group.filter((g) => g.completedIds.length).length;
  const avg = n ? group.reduce((a, g) => a + pctDone(sets, g), 0) / n : 0;
  const unitsDone = group.reduce((a, g) => a + labUnits(sets, g).filter((u) => u.complete).length, 0);
  const active7 = group.filter((g) => g.lastActive > Date.now() - 7 * DAY).length;
  const doneBy = (exId: string) => group.filter((g) => g.completedIds.includes(exId));
  const home = { label: 'Class overview', onClick: () => setView({ kind: 'home' }) };

  if (view.kind === 'unit') {
    const set = sets.find((s) => s.id === view.id);
    return (
      <div className="space-y-3">
        <Breadcrumb t={t} trail={[home, { label: set?.title || 'Unit' }]} />
        <Section t={t} title={set?.title || 'Unit'} hint="Students who have completed each exercise · click one">
          <BarList t={t} rows={(set?.exercises || []).map((ex) => {
            const d = doneBy(ex.id).length;
            return { key: ex.id, label: ex.title, pct: n ? (d / n) * 100 : 0, value: `${d}/${n}`, tip: `${ex.title}\n${d} of ${n} students completed it` };
          })} onSelect={(exId) => setView({ kind: 'exercise', setId: view.id, exId })} />
        </Section>
      </div>
    );
  }
  if (view.kind === 'exercise') {
    const set = sets.find((s) => s.id === view.setId);
    const ex = set?.exercises?.find((e) => e.id === view.exId);
    const rows = [...group].sort((a, b) => Number(b.completedIds.includes(view.exId)) - Number(a.completedIds.includes(view.exId)) || a.name.localeCompare(b.name));
    return (
      <div className="space-y-3">
        <Breadcrumb t={t} trail={[home, { label: set?.title || 'Unit', onClick: () => setView({ kind: 'unit', id: view.setId }) }, { label: ex?.title || 'Exercise' }]} />
        <Section t={t} title={ex?.title || 'Exercise'} hint={`${doneBy(view.exId).length} of ${n} completed · click a student`}>
          <div className="divide-y" style={{ borderColor: t.border }}>
            {rows.map((g) => {
              const done = g.completedIds.includes(view.exId);
              return (
                <button key={g.studentId} type="button" onClick={() => onOpen(g.studentId)} className="w-full flex items-center justify-between gap-2 px-2 py-1.5 text-left cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 rounded-md">
                  <span className="flex items-center gap-2 text-xs font-bold" style={{ color: t.text }}>
                    {done ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Circle className="w-3.5 h-3.5" style={{ color: t.muted }} />}<Avatar s={g} size={22} />{g.name}
                  </span>
                  <span className="text-[11px]" style={{ color: t.text2 }}>{done ? (g.times[view.exId] ? `Done ${shortDate(g.times[view.exId])}` : 'Done') : 'Not yet'}</span>
                </button>
              );
            })}
          </div>
        </Section>
      </div>
    );
  }

  const unitRows = sets.filter((s) => (s.exercises || []).length).map((s) => {
    const ex = s.exercises || [];
    const done = ex.reduce((a, e) => a + doneBy(e.id).length, 0);
    const completedBy = group.filter((g) => ex.every((e) => g.completedIds.includes(e.id))).length;
    return { key: s.id, label: s.title, sub: `${completedBy} of ${n} finished it · ${ex.length} exercises`, done, started: 0, total: ex.length * n };
  });
  const bands = ['0–19%', '20–39%', '40–59%', '60–79%', '80–100%'];
  const bandCols = bands.map((label, i) => {
    const inBand = group.filter((g) => Math.min(4, Math.floor(pctDone(sets, g) / 20)) === i);
    return { key: String(i), label, value: inBand.length, color: ['#ef4444', '#f97316', '#eab308', '#84cc16', '#16a34a'][i], tip: `${label}\n${inBand.length} student${inBand.length === 1 ? '' : 's'}${inBand.length ? `\n${inBand.slice(0, 6).map((g) => g.name).join(', ')}${inBand.length > 6 ? '…' : ''}` : ''}` };
  });
  // Hardest: lowest completion among students who've started that unit.
  const hardest = sets.flatMap((s) => (s.exercises || []).map((ex) => {
    const startedUnit = group.filter((g) => (s.exercises || []).some((e) => g.completedIds.includes(e.id)));
    const d = startedUnit.filter((g) => g.completedIds.includes(ex.id)).length;
    return { set: s, ex, startedN: startedUnit.length, pct: startedUnit.length ? (d / startedUnit.length) * 100 : 101, d };
  })).filter((x) => x.startedN >= 2 && x.pct < 100).sort((a, b) => a.pct - b.pct).slice(0, 6);
  const weeks = lastWeeks(10);
  const weekCols = weeks.map((w) => {
    const c = group.reduce((a, g) => a + Object.values(g.times).filter((ts) => weekStart(ts) === w).length, 0);
    return { key: String(w), label: shortDate(w), value: c, tip: `Week of ${shortDate(w)}\n${c} exercise${c === 1 ? '' : 's'} completed` };
  });

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatTile t={t} label="Students started" value={started} sub={`of ${n}`} />
        <StatTile t={t} label="Average progress" value={avg} suffix="%" sub={`of ${sets.reduce((a, s) => a + (s.exercises || []).length, 0)} exercises`} delay={0.05} />
        <StatTile t={t} label="Units finished" value={unitsDone} sub="across the group" delay={0.1} />
        <StatTile t={t} label="Active this week" value={active7} sub="saved progress in 7 days" delay={0.15} />
      </div>
      <Section t={t} title="Progress by unit" hint="Share of all student × exercise work done · click a unit">
        <StatusBars t={t} rows={unitRows} onSelect={(id) => setView({ kind: 'unit', id })} />
      </Section>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
        <Section t={t} title="Spread of progress" hint="Students by % done">
          <Columns t={t} cols={bandCols} height={110} />
        </Section>
        <Section t={t} title="Exercises completed per week" hint="Dates recorded from 12 Nov 2026">
          {weekCols.some((c) => c.value) ? <Columns t={t} cols={weekCols} height={110} /> : <p className="text-xs py-8 text-center" style={{ color: t.text2 }}>No dated completions yet. Dates are saved for exercises passed since 12 Nov 2026 (pupils may need to reload the page first).</p>}
        </Section>
      </div>
      <Section t={t} title="Where students get stuck" hint="Lowest completion among students who started that unit · click one">
        <BarList t={t} emptyText="Not enough work yet to tell."
          rows={hardest.map((h) => ({ key: `${h.set.id}|${h.ex.id}`, label: h.ex.title, sub: h.set.title, pct: h.pct, value: `${h.d}/${h.startedN}`, tip: `${h.ex.title}\n${h.d} of ${h.startedN} students who started ${h.set.title} have completed it` }))}
          onSelect={(k) => { const [setId, exId] = k.split('|'); setView({ kind: 'exercise', setId, exId }); }} />
      </Section>
    </div>
  );
}

function StudentPage({ t, s, group, sets }: { t: T; s: LabStudent; group: LabStudent[]; sets: ExerciseSet[] }) {
  const [openUnit, setOpenUnit] = useState<string | null>(null);
  useEffect(() => { setOpenUnit(null); }, [s.studentId]);
  const units = labUnits(sets, s);
  const total = sets.reduce((a, x) => a + (x.exercises || []).length, 0);
  const done = s.completedIds.filter((id) => sets.some((x) => (x.exercises || []).some((e) => e.id === id))).length;
  const pct = pctDone(sets, s);
  const classAvg = group.length ? group.reduce((a, g) => a + pctDone(sets, g), 0) / group.length : 0;
  const pace = labPace(s, group, sets);
  const mid = labVsMidyis(s, group, sets);
  const midTone = mid.verdict === 'above' ? '#16a34a' : mid.verdict === 'in-line' ? t.data : mid.verdict === 'below' ? '#d97706' : t.muted;
  const weeks = lastWeeks(10);
  const hasTimes = Object.keys(s.times).length > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-3">
          <Avatar s={s} size={56} />
          <div>
          <h3 className="text-base font-black" style={{ color: t.text }}>{s.name}</h3>
          <p className="text-[11px]" style={{ color: t.text2 }}>{s.lastActive ? `Last active ${shortDate(s.lastActive)}` : 'Not started yet'}</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-black text-white" style={{ background: pace === 'ahead' ? '#16a34a' : pace === 'behind' ? '#d97706' : pace === 'on-track' ? t.data : '#94a3b8' }}>
          {pace === 'ahead' ? 'Ahead of the group' : pace === 'behind' ? 'Behind the group' : pace === 'on-track' ? 'With the group' : 'Not started'}
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatTile t={t} label="Exercises done" value={done} sub={`of ${total}`} />
        <StatTile t={t} label="Progress" value={pct} suffix="%" sub={`group average ${Math.round(classAvg)}%`} delay={0.05} />
        <StatTile t={t} label="Units finished" value={units.filter((u) => u.complete).length} sub={`of ${units.length}`} delay={0.1} />
        <StatTile t={t} label="Last active" value={s.lastActive ? Math.floor((Date.now() - s.lastActive) / DAY) : 0} suffix={s.lastActive ? ' days ago' : ''} sub={s.lastActive ? shortDate(s.lastActive) : 'never'} delay={0.15} />
      </div>

      {/* Against classmates with a similar MidYIS (staff only) */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border-2 p-3" style={{ borderColor: midTone, background: t.card }}>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[10px] font-black uppercase tracking-wider" style={{ color: t.muted }}>Where they should be · MidYIS (staff only)</span>
          <span className="text-sm font-black" style={{ color: midTone }}>{mid.label}</span>
        </div>
        {mid.expected !== null && mid.verdict !== 'no-data' && (
          <div className="mt-2 relative h-3 rounded-full" style={{ background: t.track }}>
            <motion.span className="absolute inset-y-0 left-0 rounded-full" style={{ background: midTone }} initial={{ width: 0 }} animate={{ width: `${mid.actual}%` }} transition={{ duration: 0.8 }} />
            <span className="absolute -top-1 -bottom-1 w-[2px] rounded" style={{ left: `calc(${mid.expected}% - 1px)`, background: t.marker }} title={`Expected about ${Math.round(mid.expected)}%`} />
          </div>
        )}
        <p className="mt-1.5 text-[11px] leading-snug" style={{ color: t.text2 }}>{mid.explain}</p>
        {mid.expected !== null && mid.verdict !== 'no-data' && <p className="text-[10px]" style={{ color: t.muted }}>Bar = their progress · line = similar classmates' median.</p>}
      </motion.div>

      <Section t={t} title="Units" hint="Click a unit to see its exercises">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
          {units.map((u, i) => {
            const open = openUnit === u.id;
            const set = sets.find((x) => x.id === u.id);
            return (
              <motion.div key={u.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i }}
                className={`rounded-xl border ${open ? 'sm:col-span-2 xl:col-span-3' : ''}`} style={{ borderColor: u.complete ? '#16a34a' : t.border, background: t.light ? '#f8fafc' : '#0e1626' }}>
                <button type="button" onClick={() => setOpenUnit(open ? null : u.id)} className="w-full flex items-center gap-2.5 p-2.5 text-left cursor-pointer">
                  <ProgressRing t={t} color={paletteColor(t, i)} pct={u.total ? (u.done / u.total) * 100 : 0} size={50} delay={0.03 * i} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-black truncate" style={{ color: t.text }}>{u.title}</span>
                    <span className="block text-[10px]" style={{ color: t.text2 }}>{u.done}/{u.total} exercises{u.complete ? ` · ✓ finished${u.completedAt ? ` ${shortDate(u.completedAt)}` : ''}` : ''}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} style={{ color: t.muted }} />
                </button>
                <AnimatePresence>
                  {open && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="flex flex-wrap gap-1.5 px-2.5 pb-2.5">
                        {(set?.exercises || []).map((ex) => {
                          const d = s.completedIds.includes(ex.id);
                          return (
                            <span key={ex.id} title={d && s.times[ex.id] ? `Done ${shortDate(s.times[ex.id])}` : d ? 'Done' : 'Not yet'}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold ${d ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                              {d ? <CheckCircle2 className="w-3 h-3" /> : <Circle className="w-3 h-3" />}{ex.title}
                            </span>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </Section>

      <LabExerciseLog t={t} s={s} group={group} sets={sets} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
        <Section t={t} title="Compared with the group" hint="Thin line = group average">
          <BarList t={t} rows={units.map((u) => {
            const set = sets.find((x) => x.id === u.id);
            const ex = set?.exercises || [];
            const groupPct = group.length && ex.length ? group.reduce((a, g) => a + ex.filter((e) => g.completedIds.includes(e.id)).length / ex.length, 0) / group.length * 100 : 0;
            const mine = u.total ? (u.done / u.total) * 100 : 0;
            return { key: u.id, label: u.title, pct: mine, value: `${Math.round(mine)}%`, marker: groupPct, tip: `${u.title}\nThis student: ${Math.round(mine)}%\nGroup average: ${Math.round(groupPct)}%` };
          })} />
        </Section>
        <Section t={t} title="Exercises completed per week" hint={hasTimes ? 'Last 10 weeks' : 'Dates recorded from 12 Nov 2026'}>
          {!hasTimes ? <p className="text-xs py-8 text-center" style={{ color: t.text2 }}>No dated exercises for this student yet. Everything they've done was passed before dates started being saved (12 Nov 2026). New passes will appear here.</p> : <Columns t={t} height={110} cols={weeks.map((w) => {
            const ids = Object.entries(s.times).filter(([, ts]) => weekStart(ts) === w).map(([id]) => sets.flatMap((x) => x.exercises || []).find((e) => e.id === id)?.title || id);
            return { key: String(w), label: shortDate(w), value: ids.length, tip: `Week of ${shortDate(w)}\n${ids.length ? ids.slice(0, 5).map((x) => `• ${x}`).join('\n') : 'Nothing recorded'}` };
          })} />}
        </Section>
      </div>
    </div>
  );
}
