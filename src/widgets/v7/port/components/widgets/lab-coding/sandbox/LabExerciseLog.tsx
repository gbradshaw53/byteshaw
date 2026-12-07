/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { highlight as prismHighlight, languages } from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/themes/prism-tomorrow.css';
import type { ExerciseSet } from '../../../../types';
import { Section, chartTokens, shortDate } from '../../../gcse-python/gcsePythonCharts';
import type { LabStudent } from './labInsights';
import type { LabLogEntry } from './labPassLog';

type T = ReturnType<typeof chartTokens>;

/** "45s", "6 min", "1 h 20 min". */
export const duration = (ms: number) => {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Under a third of the class's usual time (or under 30s), in one run - worth a look. */
const QUICK_MS = 30 * 1000;

/**
 * Staff: how each exercise was passed - time spent, runs, whether the model
 * solution was opened, compared with the class's usual time - and the code
 * that passed. Only covers passes since this started being recorded.
 */
export function LabExerciseLog({ t, s, group, sets }: { t: T; s: LabStudent; group: LabStudent[]; sets: ExerciseSet[] }) {
  const [codeFor, setCodeFor] = useState<string | null>(null);
  useEffect(() => { setCodeFor(null); }, [s.studentId]);
  const exercises = useMemo(() => sets.flatMap((set, si) => (set.exercises || []).map((ex) => ({ ex, set, si }))), [sets]);

  const rows = useMemo(() => exercises
    .map(({ ex, set, si }) => {
      const e = s.log?.[ex.id];
      if (!e?.passedAt) return null;
      const usual = median(group.filter((g) => g.studentId !== s.studentId).map((g) => g.log?.[ex.id]).filter((x): x is LabLogEntry => !!x?.passedAt).map((x) => x.ms));
      const quick = e.runs <= 1 && (e.ms < QUICK_MS || (usual !== null && e.ms < usual / 3));
      return { ex, set, si, e, usual, quick, revealed: !!e.revealedAt && e.revealedAt <= e.passedAt };
    })
    .filter((r): r is NonNullable<typeof r> => !!r)
    .sort((a, b) => b.e.passedAt! - a.e.passedAt!), [exercises, s, group]);

  const unlogged = s.completedIds.filter((id) => exercises.some((x) => x.ex.id === id) && !s.log?.[id]?.passedAt).length;
  const totalMs = rows.reduce((a, r) => a + r.e.ms, 0);
  const quickN = rows.filter((r) => r.quick).length;
  const revealedN = rows.filter((r) => r.revealed).length;
  const open = rows.find((r) => r.ex.id === codeFor);

  return (
    <Section t={t} title="How each exercise was done" hint="Time spent on it · runs · solution viewed · click for their code" maxBodyHeight={420}>
      <div className="flex flex-wrap gap-2 mb-2.5 text-[11px]">
        <Chip bg="#e0f2fe" fg="#075985">{rows.length} recorded · {duration(totalMs)} in total</Chip>
        {quickN > 0 && <Chip bg="#fef3c7" fg="#92400e">⚡ {quickN} very quick</Chip>}
        {revealedN > 0 && <Chip bg="#fee2e2" fg="#991b1b">👀 Solution viewed on {revealedN}</Chip>}
        {unlogged > 0 && <Chip bg="#f1f5f9" fg="#475569">{unlogged} done before this was recorded</Chip>}
      </div>
      {rows.length === 0 ? (
        <p className="text-xs" style={{ color: t.text2 }}>Nothing recorded yet. Time, runs and code are saved for each exercise passed from now on.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr style={{ color: t.muted }} className="text-left">
                <th className="font-bold py-1 pr-2">Exercise</th>
                <th className="font-bold py-1 pr-2 text-right">Time</th>
                <th className="font-bold py-1 pr-2 text-right">Class usual</th>
                <th className="font-bold py-1 pr-2 text-right">Runs</th>
                <th className="font-bold py-1 pr-2">Passed</th>
                <th className="font-bold py-1" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.ex.id} onClick={() => setCodeFor(codeFor === r.ex.id ? null : r.ex.id)}
                  className="cursor-pointer border-t hover:bg-black/5 dark:hover:bg-white/5" style={{ borderColor: t.border, background: codeFor === r.ex.id ? (t.light ? '#ecfeff' : '#083344') : undefined }}>
                  <td className="py-1.5 pr-2" style={{ color: t.text }}>
                    <span className="font-bold">{r.ex.title}</span>
                    <span className="block text-[10px]" style={{ color: t.muted }}>Unit {r.si + 1}: {r.set.title}</span>
                  </td>
                  <td className="py-1.5 pr-2 text-right font-bold tabular-nums" style={{ color: r.quick ? '#d97706' : t.text }}>{duration(r.e.ms)}</td>
                  <td className="py-1.5 pr-2 text-right tabular-nums" style={{ color: t.text2 }}>{r.usual !== null ? duration(r.usual) : '–'}</td>
                  <td className="py-1.5 pr-2 text-right tabular-nums" style={{ color: t.text2 }}>{r.e.runs}</td>
                  <td className="py-1.5 pr-2 whitespace-nowrap" style={{ color: t.text2 }}>{shortDate(r.e.passedAt!)} {new Date(r.e.passedAt!).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="py-1.5 whitespace-nowrap">
                    {r.quick && <span title="Passed in one run, much faster than usual" className="mr-1">⚡</span>}
                    {r.revealed && <span title="Opened the model solution before passing">👀</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && (
        <div className="mt-2.5">
          <div className="text-[11px] font-bold mb-1" style={{ color: t.text2 }}>Code that passed: {open.ex.title}</div>
          <pre className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono max-h-72 overflow-auto leading-relaxed text-slate-100">
            <code dangerouslySetInnerHTML={{ __html: open.e.code ? prismHighlight(open.e.code, languages.python, 'python') : '(no code saved)' }} />
          </pre>
          {open.ex.solution && open.e.code && open.ex.solution.replace(/\s+/g, '') === open.e.code.replace(/\s+/g, '') && (
            <p className="text-[11px] font-bold mt-1 text-rose-600 dark:text-rose-400">Identical to the model solution.</p>
          )}
        </div>
      )}
      <p className="text-[10px] mt-2" style={{ color: t.muted }}>Time counts while the exercise is open; long gaps with no runs count as 10 minutes at most. ⚡ = passed in one run, under 30s or under a third of the class's usual time. 👀 = opened the model solution first.</p>
    </Section>
  );
}

const Chip = ({ bg, fg, children }: { bg: string; fg: string; children: React.ReactNode }) => (
  <span className="px-2 py-0.5 rounded-full font-bold" style={{ background: bg, color: fg }}>{children}</span>
);
