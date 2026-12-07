/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Code, Terminal, Award, Sparkles, BookOpen, Check, ChevronRight, Upload, Download, Users
} from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { SandboxProgressReviewModal } from './SandboxProgressReviewModal';
import { SandboxMyProgressModal } from './SandboxMyProgressModal';
import { isStaffRole } from '../../../../utils/userRoles';
import { safeLocalStorageGet } from '../../../../utils/safeStorage';

// Distinct per-topic colour themes for cards that haven't been started yet.
// Before this, every "Not Started" card shared the exact same muted indigo
// accent (see --topic-card-*-notstarted in overrides.css/themes.css) — with
// a fresh Lab (the common case, and the audience is 13/14-year-olds) that
// meant a whole grid of identical near-black cards with one repeated purple
// badge, no visual variety at all. Cycling a distinct, energetic colour per
// topic index makes the grid instantly scannable and lively. Deliberately
// avoids the two hues already reserved as universal progress signals
// (emerald = completed, cyan = in progress) so a not-started card is never
// mistaken for one with real progress — the moment a topic gets its first
// solve, it switches over to that shared cyan/emerald language regardless
// of which accent it had here.
const TOPIC_ACCENTS = [
  { border: 'border-violet-400/25 dark:border-violet-400/20', topBar: 'bg-violet-500 dark:bg-violet-400', iconBox: 'bg-violet-400/15 text-violet-600 dark:text-violet-400 border-violet-400/30', badge: 'bg-violet-400/15 text-violet-600 dark:text-violet-400 border-violet-400/30', badgeIcon: 'text-violet-600 dark:text-violet-400', title: 'group-hover:text-violet-600 dark:group-hover:text-violet-400', cta: 'text-violet-600 dark:text-violet-400', shadow: 'hover:shadow-violet-500/15', glow: 'from-violet-400/10', chip: 'bg-violet-400/10 border-violet-400/25 text-violet-600 dark:text-violet-400' },
  { border: 'border-amber-400/25 dark:border-amber-400/20', topBar: 'bg-amber-500 dark:bg-amber-400', iconBox: 'bg-amber-400/15 text-amber-600 dark:text-amber-400 border-amber-400/30', badge: 'bg-amber-400/15 text-amber-600 dark:text-amber-400 border-amber-400/30', badgeIcon: 'text-amber-600 dark:text-amber-400', title: 'group-hover:text-amber-600 dark:group-hover:text-amber-400', cta: 'text-amber-600 dark:text-amber-400', shadow: 'hover:shadow-amber-500/15', glow: 'from-amber-400/10', chip: 'bg-amber-400/10 border-amber-400/25 text-amber-600 dark:text-amber-400' },
  { border: 'border-rose-400/25 dark:border-rose-400/20', topBar: 'bg-rose-500 dark:bg-rose-400', iconBox: 'bg-rose-400/15 text-rose-600 dark:text-rose-400 border-rose-400/30', badge: 'bg-rose-400/15 text-rose-600 dark:text-rose-400 border-rose-400/30', badgeIcon: 'text-rose-600 dark:text-rose-400', title: 'group-hover:text-rose-600 dark:group-hover:text-rose-400', cta: 'text-rose-600 dark:text-rose-400', shadow: 'hover:shadow-rose-500/15', glow: 'from-rose-400/10', chip: 'bg-rose-400/10 border-rose-400/25 text-rose-600 dark:text-rose-400' },
  { border: 'border-blue-400/25 dark:border-blue-400/20', topBar: 'bg-blue-500 dark:bg-blue-400', iconBox: 'bg-blue-400/15 text-blue-600 dark:text-blue-400 border-blue-400/30', badge: 'bg-blue-400/15 text-blue-600 dark:text-blue-400 border-blue-400/30', badgeIcon: 'text-blue-600 dark:text-blue-400', title: 'group-hover:text-blue-600 dark:group-hover:text-blue-400', cta: 'text-blue-600 dark:text-blue-400', shadow: 'hover:shadow-blue-500/15', glow: 'from-blue-400/10', chip: 'bg-blue-400/10 border-blue-400/25 text-blue-600 dark:text-blue-400' },
  { border: 'border-fuchsia-400/25 dark:border-fuchsia-400/20', topBar: 'bg-fuchsia-500 dark:bg-fuchsia-400', iconBox: 'bg-fuchsia-400/15 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-400/30', badge: 'bg-fuchsia-400/15 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-400/30', badgeIcon: 'text-fuchsia-600 dark:text-fuchsia-400', title: 'group-hover:text-fuchsia-600 dark:group-hover:text-fuchsia-400', cta: 'text-fuchsia-600 dark:text-fuchsia-400', shadow: 'hover:shadow-fuchsia-500/15', glow: 'from-fuchsia-400/10', chip: 'bg-fuchsia-400/10 border-fuchsia-400/25 text-fuchsia-600 dark:text-fuchsia-400' },
  { border: 'border-orange-400/25 dark:border-orange-400/20', topBar: 'bg-orange-500 dark:bg-orange-400', iconBox: 'bg-orange-400/15 text-orange-600 dark:text-orange-400 border-orange-400/30', badge: 'bg-orange-400/15 text-orange-600 dark:text-orange-400 border-orange-400/30', badgeIcon: 'text-orange-600 dark:text-orange-400', title: 'group-hover:text-orange-600 dark:group-hover:text-orange-400', cta: 'text-orange-600 dark:text-orange-400', shadow: 'hover:shadow-orange-500/15', glow: 'from-orange-400/10', chip: 'bg-orange-400/10 border-orange-400/25 text-orange-600 dark:text-orange-400' },
  { border: 'border-teal-400/25 dark:border-teal-400/20', topBar: 'bg-teal-500 dark:bg-teal-400', iconBox: 'bg-teal-400/15 text-teal-600 dark:text-teal-400 border-teal-400/30', badge: 'bg-teal-400/15 text-teal-600 dark:text-teal-400 border-teal-400/30', badgeIcon: 'text-teal-600 dark:text-teal-400', title: 'group-hover:text-teal-600 dark:group-hover:text-teal-400', cta: 'text-teal-600 dark:text-teal-400', shadow: 'hover:shadow-teal-500/15', glow: 'from-teal-400/10', chip: 'bg-teal-400/10 border-teal-400/25 text-teal-600 dark:text-teal-400' },
  { border: 'border-pink-400/25 dark:border-pink-400/20', topBar: 'bg-pink-500 dark:bg-pink-400', iconBox: 'bg-pink-400/15 text-pink-600 dark:text-pink-400 border-pink-400/30', badge: 'bg-pink-400/15 text-pink-600 dark:text-pink-400 border-pink-400/30', badgeIcon: 'text-pink-600 dark:text-pink-400', title: 'group-hover:text-pink-600 dark:group-hover:text-pink-400', cta: 'text-pink-600 dark:text-pink-400', shadow: 'hover:shadow-pink-500/15', glow: 'from-pink-400/10', chip: 'bg-pink-400/10 border-pink-400/25 text-pink-600 dark:text-pink-400' },
];

interface SandboxDashboardProps {
  block: CurriculumBlock;
  completedExerciseIds: string[];
  setSelectedSetId: (id: string | null) => void;
  setSelectedExerciseId: (id: string | null) => void;
  isTeacherMode: boolean;
  handleUploadJSON: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleDownloadJSON: () => void;
}

export function SandboxDashboard({
  block,
  completedExerciseIds,
  setSelectedSetId,
  setSelectedExerciseId,
  isTeacherMode,
  handleUploadJSON,
  handleDownloadJSON,
}: SandboxDashboardProps) {
  const [showProgressReview, setShowProgressReview] = useState(false);
  const [showMyProgress, setShowMyProgress] = useState(false);
  // isTeacherMode is actually "Admin Builder" edit mode is switched on
  // (see TeacherToolbar.tsx's Normal View / Admin Builder toggle) — a
  // teacher in plain Normal View has it false. Student Progress is a
  // read-only review, not an edit, so it should be reachable by any
  // staff account regardless of that toggle; isStaff checks the actual
  // account role instead, same helper SchoolMonBlock.tsx uses for the
  // same "staff-only, independent of edit mode" need.
  const isStaff = isStaffRole(safeLocalStorageGet('cs_user_role'));
  if (!block.sandboxData) return null;

  return (
    <div className="space-y-6 animate-fade-in" id={`block-sandbox-dashboard-${block.id}`}>
      {/* Student View Interactive Sandbox Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/30 text-cyan-600 dark:text-cyan-400 border border-cyan-100/50 dark:border-cyan-900/20">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">{block.title}</h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">Interactive Coding Lab Workspace</p>
          </div>
        </div>
        {(
          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            {/* Everyone: their own profile for this Lab (staff see their own - a preview of what pupils get). */}
            {block.sandboxData.exerciseSets && block.sandboxData.exerciseSets.length > 0 && (
              <button
                type="button"
                onClick={() => setShowMyProgress(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50/80 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100/60 dark:border-emerald-900/40 transition-all cursor-pointer shadow-xs shrink-0"
                title={isStaff ? 'Preview the progress profile pupils see (shows your own progress)' : 'See your progress, units and milestones'}
              >
                <span aria-hidden>📊</span>
                <span>My progress</span>
              </button>
            )}
            {isStaff && block.sandboxData.exerciseSets && block.sandboxData.exerciseSets.length > 0 && (
              <button
                type="button"
                onClick={() => setShowProgressReview(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50/80 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border border-indigo-100/60 dark:border-indigo-900/40 transition-all cursor-pointer shadow-xs shrink-0"
                title="See which exercises each student has completed"
              >
                <Users size={14} className="text-indigo-600 dark:text-indigo-400" />
                <span>Student Progress</span>
              </button>
            )}
            {isTeacherMode && (
              <>
                <label
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-50/80 hover:bg-cyan-100 dark:bg-cyan-950/40 dark:hover:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 border border-cyan-100/60 dark:border-cyan-900/40 transition-all cursor-pointer shadow-xs shrink-0"
                  title="Upload entire Interactive Coding Lab configuration as JSON"
                >
                  <Upload size={14} className="text-cyan-600 dark:text-cyan-400 animate-pulse" />
                  <span>Upload JSON</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleUploadJSON}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleDownloadJSON}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-50/80 hover:bg-cyan-100 dark:bg-cyan-950/40 dark:hover:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 border border-cyan-100/60 dark:border-cyan-900/40 transition-all cursor-pointer shadow-xs shrink-0"
                  title="Download entire Interactive Coding Lab configuration as JSON"
                >
                  <Download size={14} className="text-cyan-600 dark:text-cyan-400" />
                  <span>Download JSON</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {block.sandboxData.exerciseSets && block.sandboxData.exerciseSets.length > 0 && (() => {
        const allEx = block.sandboxData.exerciseSets.flatMap(s => s.exercises || []);
        const totalCount = allEx.length;
        const solvedCount = allEx.filter(e => completedExerciseIds.includes(e.id)).length;
        const percent = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;
        
        return (
          <div className="bg-white dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/30 rounded-2xl p-4 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Total Lab Progress
                </span>
                {percent === 100 && (
                  <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 px-1.5 py-0.5 rounded-md font-black flex items-center gap-1">
                    🏆 All Topics Complete!
                  </span>
                )}
              </div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {solvedCount} of {totalCount} Challenges Solved ({percent}%)
              </div>
            </div>
            
            {/* Progress bar line */}
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800/60 rounded-full overflow-hidden p-[1.5px] border border-slate-200/50 dark:border-slate-800/20">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-500 ease-out shadow-xs"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      })()}

      {/* Banner explaining */}
      <div className="bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 dark:from-cyan-950/30 dark:to-indigo-950/30 border border-cyan-100/40 dark:border-cyan-900/20 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          <span>Select a Learning Topic</span>
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          Welcome to the coding playground. Pick a concept card below to open its step-by-step challenges, read explanations, and write validation-checked code with live AI pet companion support.
        </p>
      </div>

      {/* Grid of Topic Cards */}
      {block.sandboxData.exerciseSets && block.sandboxData.exerciseSets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {block.sandboxData.exerciseSets.map((set, setIdx) => {
            const setExercises = set.exercises || [];
            const setTotal = setExercises.length;
            const setDone = setExercises.filter(ex => completedExerciseIds.includes(ex.id)).length;
            const percent = setTotal > 0 ? Math.round((setDone / setTotal) * 100) : 0;
            const isCompleted = setTotal > 0 && setDone === setTotal;
            
            let IconComponent = BookOpen;
            if (set.title.toLowerCase().includes('variable') || set.title.toLowerCase().includes('data')) {
              IconComponent = Code;
            } else if (set.title.toLowerCase().includes('loop') || set.title.toLowerCase().includes('condition') || set.title.toLowerCase().includes('flow')) {
              IconComponent = Terminal;
            } else if (set.title.toLowerCase().includes('function') || set.title.toLowerCase().includes('method')) {
              IconComponent = Award;
            } else if (set.title.toLowerCase().includes('class') || set.title.toLowerCase().includes('object')) {
              IconComponent = Sparkles;
            } else if (setIdx === 1) {
              IconComponent = Terminal;
            } else if (setIdx === 2) {
              IconComponent = Award;
            }

            const cardStyles = isCompleted
              ? {
                  container: "group bg-[var(--topic-card-bg-completed)] hover:bg-[var(--topic-card-bg-completed-hover)] border border-[var(--topic-card-border-completed)] hover:border-[var(--topic-card-border-active)] rounded-2xl p-6 shadow-xs hover:shadow-xl hover:shadow-[var(--topic-card-accent-completed)]/15 hover:-translate-y-2 transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden animate-fade-in",
                  glow: "absolute inset-0 bg-radial from-[var(--topic-card-glow-completed)] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none",
                  topBar: "bg-[var(--topic-card-accent-completed)]",
                  iconBox: "bg-[var(--topic-card-iconbox-bg-completed)] text-[var(--topic-card-accent-completed)] border border-[var(--topic-card-iconbox-border-completed)] group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300",
                  title: "group-hover:text-[var(--topic-card-accent-completed)] transition-colors",
                  ctaText: "text-[var(--topic-card-accent-completed)] hover:text-[var(--topic-card-accent-completed)]",
                  badge: undefined as string | undefined,
                  badgeIcon: undefined as string | undefined,
                  chip: undefined as string | undefined,
                }
              : percent > 0
              ? {
                  container: "group bg-[var(--topic-card-bg-inprogress)] hover:bg-[var(--topic-card-bg-inprogress-hover)] border border-[var(--topic-card-border-inprogress)] hover:border-[var(--topic-card-border-active)] rounded-2xl p-6 shadow-xs hover:shadow-xl hover:shadow-[var(--topic-card-accent-inprogress)]/15 hover:-translate-y-2 transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden animate-fade-in",
                  glow: "absolute inset-0 bg-radial from-[var(--topic-card-glow-inprogress)] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none",
                  topBar: "bg-[var(--topic-card-accent-inprogress)]",
                  iconBox: "bg-[var(--topic-card-iconbox-bg-inprogress)] text-[var(--topic-card-accent-inprogress)] border border-[var(--topic-card-iconbox-border-inprogress)] group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300",
                  title: "group-hover:text-[var(--topic-card-accent-inprogress)] transition-colors",
                  ctaText: "text-[var(--topic-card-accent-inprogress)] hover:text-[var(--topic-card-accent-inprogress)]",
                  badge: undefined as string | undefined,
                  badgeIcon: undefined as string | undefined,
                  chip: undefined as string | undefined,
                }
              : (() => {
                  const accent = TOPIC_ACCENTS[setIdx % TOPIC_ACCENTS.length];
                  return {
                    container: `group bg-[var(--topic-card-bg-notstarted)] hover:bg-[var(--topic-card-bg-notstarted-hover)] border ${accent.border} hover:border-[var(--topic-card-border-active)] rounded-2xl p-6 shadow-xs hover:shadow-xl ${accent.shadow} hover:-translate-y-2 transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden animate-fade-in`,
                    glow: `absolute inset-0 bg-radial ${accent.glow} via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`,
                    topBar: accent.topBar,
                    iconBox: `${accent.iconBox} group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300`,
                    title: `${accent.title} transition-colors`,
                    ctaText: accent.cta,
                    badge: accent.badge,
                    badgeIcon: accent.badgeIcon,
                    chip: accent.chip,
                  };
                })();

            return (
              <div
                key={set.id}
                onClick={() => {
                  setSelectedSetId(set.id);
                  if (set.exercises?.[0]) {
                    setSelectedExerciseId(set.exercises[0].id);
                  }
                }}
                className={cardStyles.container}
              >
                {/* Background subtle radial glow on hover */}
                <div className={cardStyles.glow} />

                {/* Optional topic card image — a bit of colour/personality
                    per topic instead of the flat icon-only card; zooms
                    gently on hover for a touch of animation. */}
                {set.imageUrl && (
                  <div className="-mx-6 -mt-6 mb-4 h-24 overflow-hidden">
                    <img
                      src={set.imageUrl}
                      alt=""
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                    />
                    <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-t from-black/40 via-transparent to-black/10 pointer-events-none" />
                  </div>
                )}

                {/* Top status indicator bar */}
                <div className={`absolute top-0 left-0 right-0 h-1 transition-colors duration-300 ${cardStyles.topBar}`} />

                <div>
                  {/* Badge & Icon Row */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className={`p-2.5 rounded-xl border transition-colors ${cardStyles.iconBox}`}>
                      <IconComponent className="w-4.5 h-4.5" />
                    </div>
                    
                    {isCompleted ? (
                      <span className="text-[10px] bg-[var(--topic-card-iconbox-bg-completed)] text-[var(--topic-card-accent-completed)] px-2.5 py-0.5 rounded-full font-black tracking-wider uppercase flex items-center gap-1 border border-[var(--topic-card-iconbox-border-completed)]">
                        <Check className="w-3 h-3 text-[var(--topic-card-accent-completed)]" />
                        <span>Completed</span>
                      </span>
                    ) : percent > 0 ? (
                      <span className="text-[10px] bg-[var(--topic-card-iconbox-bg-inprogress)] text-[var(--topic-card-accent-inprogress)] px-2.5 py-0.5 rounded-full font-black tracking-wider uppercase flex items-center gap-1 border border-[var(--topic-card-iconbox-border-inprogress)]">
                        <Sparkles className="w-3 h-3 text-[var(--topic-card-accent-inprogress)]" />
                        <span>{percent}% Done</span>
                      </span>
                    ) : (
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black tracking-wider uppercase flex items-center gap-1 border ${cardStyles.badge}`}>
                        <BookOpen className={`w-3 h-3 ${cardStyles.badgeIcon}`} />
                        <span>Not Started</span>
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h4 className={`text-base font-black text-slate-900 dark:text-[var(--topic-card-heading)] tracking-tight leading-snug transition-colors ${cardStyles.title}`}>
                    {set.title}
                  </h4>

                  {/* Mini inline progress line */}
                  {percent > 0 && (
                    <div className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-2.5">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : 'bg-cyan-500'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  )}

                  {/* Challenges Checklist List */}
                  <div className="mt-4 space-y-2 border-t border-slate-200/60 dark:border-slate-800/60 pt-3">
                    {setExercises.slice(0, 3).map((ex, idx) => {
                      const isExDone = completedExerciseIds.includes(ex.id);
                      return (
                        <div 
                          key={ex.id} 
                          className={`flex items-center justify-between gap-3 text-xs p-1.5 rounded-lg border transition-colors ${
                            isExDone
                              ? 'bg-emerald-500/10 dark:bg-emerald-500/5 border-emerald-500/10 dark:border-emerald-500/10 text-slate-700 dark:text-slate-300'
                              : 'bg-transparent border-transparent text-slate-600 dark:text-[var(--topic-card-body)] hover:bg-slate-200/30 dark:hover:bg-slate-800/30'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate min-w-0">
                            <div className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black shrink-0 border ${
                              isExDone
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 border-transparent'
                                : cardStyles.chip || 'bg-[var(--topic-card-checkbox-bg)] border-[var(--topic-card-checkbox-border)] text-[var(--topic-card-checkbox-text)]'
                            }`}>
                              {idx + 1}
                            </div>
                            <span className="truncate font-semibold">{ex.title}</span>
                          </div>
                          {isExDone && (
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          )}
                        </div>
                      );
                    })}
                    {setExercises.length > 3 && (
                      <div className="text-[10px] text-slate-500 dark:text-[var(--topic-card-muted)] font-extrabold tracking-wider uppercase pl-2.5 pt-1">
                        + {setExercises.length - 3} more challenges
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Status / CTA Row */}
                <div className="mt-5 pt-3 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-[var(--topic-card-muted)]">
                    {setDone} of {setTotal} Solved
                  </span>
                  <div className={`flex items-center gap-1 text-xs font-black ${cardStyles.ctaText}`}>
                    <span className="group-hover:mr-1 transition-all duration-300">
                      {isCompleted ? 'Review Topic' : percent > 0 ? 'Resume Topic' : 'Begin Topic'}
                    </span>
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-2xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[240px]">
          <BookOpen className="w-8 h-8 text-slate-300 mb-2" />
          <h4 className="font-bold text-gray-800 text-sm">No topics available</h4>
          <p className="text-xs text-gray-500 mt-1 max-w-xs">There are no interactive topics configured in this Lab yet.</p>
        </div>
      )}

      {showProgressReview && block.sandboxData.exerciseSets && (
        <SandboxProgressReviewModal
          blockId={block.id}
          blockTitle={block.title || 'Coding Lab'}
          exerciseSets={block.sandboxData.exerciseSets}
          onClose={() => setShowProgressReview(false)}
        />
      )}

      {showMyProgress && (
        <SandboxMyProgressModal
          block={block}
          completedExerciseIds={completedExerciseIds}
          onOpenExercise={(setId, exId) => { setSelectedSetId(setId); setSelectedExerciseId(exId); }}
          onClose={() => setShowMyProgress(false)}
        />
      )}
    </div>
  );
}
