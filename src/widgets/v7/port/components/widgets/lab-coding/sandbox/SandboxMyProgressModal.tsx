/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { X, ArrowRight } from 'lucide-react';
import type { CurriculumBlock } from '../../../../types';
import { fetchWidgetProgress } from '../../../../utils/widgetProgressSync';
import { safeLocalStorageGet } from '../../../../utils/safeStorage';
import { chartTokens, paletteColor, StatTile, Section, Columns, ProgressRing, lastWeeks, weekStart, shortDate } from '../../../gcse-python/gcsePythonCharts';
import { labUnits } from './labInsights';

/**
 * A pupil's own profile for this Coding Lab: only their own work - what
 * they've solved, units finished, when, milestones, and what to do next.
 * No classmates' data and nothing from MidYIS or other ability data.
 */
export function SandboxMyProgressModal({ block, completedExerciseIds, onOpenExercise, onClose }: {
  block: CurriculumBlock;
  completedExerciseIds: string[];
  onOpenExercise: (setId: string, exerciseId: string) => void;
  onClose: () => void;
}) {
  const sets = (block.sandboxData?.exerciseSets || []).filter((s) => (s.exercises || []).length);
  const allEx = sets.flatMap((s) => (s.exercises || []).map((e) => ({ ...e, setId: s.id, setTitle: s.title })));
  const done = new Set(completedExerciseIds);
  const solved = allEx.filter((e) => done.has(e.id));

  // When each one was solved: this device's record, merged with the server copy.
  const [times, setTimes] = useState<Record<string, number>>(() => {
    const user = (safeLocalStorageGet('cs_logged_in_user') || '').toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') || 'guest_student';
    try { return JSON.parse(localStorage.getItem(`sandbox-times-${block.id}-${user}`) || '{}') || {}; } catch { return {}; }
  });
  useEffect(() => {
    fetchWidgetProgress(`${block.id}__times`).then((r) => {
      if (!r.data || typeof r.data !== 'object') return;
      setTimes((prev) => {
        const merged = { ...prev };
        for (const [id, at] of Object.entries(r.data as Record<string, number>)) merged[id] = merged[id] ? Math.min(merged[id], at) : at;
        return merged;
      });
    }).catch(() => {});
  }, [block.id]);

  const units = labUnits(sets, { completedIds: completedExerciseIds, times });
  const unitsDone = units.filter((u) => u.complete).length;
  const pct = allEx.length ? (solved.length / allEx.length) * 100 : 0;
  const days = new Set(Object.values(times).map((ts) => new Date(ts).toDateString())).size;
  const thisWeek = Object.values(times).filter((ts) => ts >= weekStart(Date.now())).length;
  const next = allEx.find((e) => !done.has(e.id));
  const recent = Object.entries(times).filter(([id]) => done.has(id)).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id, at]) => ({ at, ex: allEx.find((e) => e.id === id) })).filter((r) => r.ex);

  const milestones = useMemo(() => [
    { emoji: '🚀', name: 'First challenge', got: solved.length >= 1 },
    { emoji: '🔟', name: '10 solved', got: solved.length >= 10 },
    { emoji: '🏅', name: '25 solved', got: solved.length >= 25 },
    { emoji: '🧩', name: 'First unit finished', got: unitsDone >= 1 },
    { emoji: '🔥', name: 'Halfway there', got: pct >= 50 },
    { emoji: '🏆', name: 'Lab complete', got: allEx.length > 0 && solved.length === allEx.length },
  ], [solved.length, unitsDone, pct, allEx.length]);

  const isDark = typeof document !== 'undefined' && !!document.querySelector('.dark');
  const t = chartTokens(isDark ? 'dark' : 'light');
  const weeks = lastWeeks(8);
  const weekCols = weeks.map((w) => {
    const ids = Object.entries(times).filter(([, ts]) => weekStart(ts) === w).map(([id]) => allEx.find((e) => e.id === id)?.title || id);
    return { key: String(w), label: shortDate(w), value: ids.length, tip: `Week of ${shortDate(w)}\n${ids.length ? ids.slice(0, 5).map((x) => `• ${x}`).join('\n') : 'Nothing solved'}` };
  });
  const go = (setId: string, exId: string) => { onOpenExercise(setId, exId); onClose(); };

  return createPortal(
    <div className="fixed inset-0 z-[100000] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">🧑‍💻 My progress</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{block.title}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ background: t.light ? '#f8fafc' : undefined }}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <StatTile t={t} label="Challenges solved" value={solved.length} sub={`of ${allEx.length}`} />
            <StatTile t={t} label="Progress" value={pct} suffix="%" sub="of the whole Lab" delay={0.05} />
            <StatTile t={t} label="Units finished" value={unitsDone} sub={`of ${units.length}`} delay={0.1} />
            <StatTile t={t} label="This week" value={thisWeek} sub={days ? `${days} day${days === 1 ? '' : 's'} of coding recorded` : 'solved so far'} delay={0.15} />
          </div>

          {/* Next up */}
          {next ? (
            <motion.button type="button" onClick={() => go(next.setId, next.id)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -2 }}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-xl text-left text-white cursor-pointer shadow-md"
              style={{ background: `linear-gradient(90deg, ${t.data}, #6250d6)` }}>
              <span className="min-w-0">
                <span className="block text-[10px] font-black uppercase tracking-wider opacity-80">Next up</span>
                <span className="block text-sm font-black truncate">{next.title}</span>
                <span className="block text-[11px] opacity-80">{next.setTitle}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-black shrink-0">Continue <ArrowRight className="w-4 h-4" /></span>
            </motion.button>
          ) : (
            <div className="p-3 rounded-xl text-center text-sm font-black text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40">🏆 You’ve solved every challenge in this Lab!</div>
          )}

          <Section t={t} title="My units" hint="Click a unit to carry on with it">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {units.map((u, i) => {
                const set = sets.find((s) => s.id === u.id);
                const target = (set?.exercises || []).find((e) => !done.has(e.id)) || (set?.exercises || [])[0];
                return (
                  <motion.button key={u.id} type="button" onClick={() => target && go(u.id, target.id)}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i }} whileHover={{ y: -2 }}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl border text-left cursor-pointer"
                    style={{ borderColor: u.complete ? '#16a34a' : t.border, background: t.card }}>
                    <ProgressRing t={t} color={paletteColor(t, i)} pct={u.total ? (u.done / u.total) * 100 : 0} size={50} delay={0.04 * i} />
                    <span className="min-w-0">
                      <span className="block text-xs font-black truncate" style={{ color: t.text }}>{u.complete ? '✓ ' : ''}{u.title}</span>
                      <span className="block text-[10px]" style={{ color: t.text2 }}>{u.done}/{u.total} solved{u.complete && u.completedAt ? ` · finished ${shortDate(u.completedAt)}` : ''}</span>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </Section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
            <Section t={t} title="Challenges solved each week" hint="Last 8 weeks">
              {Object.keys(times).length
                ? <Columns t={t} cols={weekCols} height={110} />
                : <p className="text-xs" style={{ color: t.muted }}>Your weekly chart fills in as you solve challenges from now on.</p>}
            </Section>
            <Section t={t} title="Milestones">
              <div className="grid grid-cols-3 gap-2">
                {milestones.map((m, i) => (
                  <motion.div key={m.name} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.05 * i, type: 'spring', stiffness: 300, damping: 20 }}
                    className="flex flex-col items-center text-center p-2 rounded-lg" style={{ background: t.track }} title={m.got ? 'Earned!' : 'Not yet'}>
                    <span className={`text-2xl ${m.got ? '' : 'grayscale opacity-30'}`}>{m.emoji}</span>
                    <span className="text-[10px] font-bold leading-tight mt-0.5" style={{ color: m.got ? t.text : t.muted }}>{m.name}</span>
                  </motion.div>
                ))}
              </div>
            </Section>
          </div>

          {recent.length > 0 && (
            <Section t={t} title="Recently solved">
              <ul className="divide-y" style={{ borderColor: t.border }}>
                {recent.map(({ at, ex }) => (
                  <li key={ex!.id} className="flex items-center justify-between gap-2 py-1.5 text-xs">
                    <span className="min-w-0 truncate" style={{ color: t.text }}>✅ {ex!.title} <span style={{ color: t.muted }}>· {ex!.setTitle}</span></span>
                    <span className="shrink-0 text-[11px]" style={{ color: t.text2 }}>{shortDate(at)}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
