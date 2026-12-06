/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Star, CheckCircle2, BookOpen, Dumbbell, Sparkles as SparklesIcon, Trophy, X, HelpCircle, TrendingUp, ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react';
import { PY_BASICS_WEEKS, TOTAL_POSSIBLE_STARS, PyBasicsItem } from './pyBasicsContent';
import { usePyBasicsProgress } from './usePyBasicsProgress';
import { PyBasicsIde } from './PyBasicsIde';
import { SimpleMarkdown } from './SimpleMarkdown';
import { PyBasicsPupilProgress } from './PyBasicsPupilProgress';
import { PyBasicsIntro } from './PyBasicsIntro';

const INTRO_SEEN_PREFIX = 'pyBasicsIntroSeen:';

interface PyBasicsStudentViewProps {
  instanceId: string;
  studentName: string;
  isStaff: boolean;
  themeMode?: 'dark' | 'light';
}

const TYPE_ICON = { lesson: BookOpen, exercise: Dumbbell, bonus: SparklesIcon, extension: Trophy };
const TYPE_COLOR: Record<string, string> = { extension: 'text-amber-500 dark:text-amber-400' };

export function PyBasicsStudentView({ instanceId, studentName, isStaff, themeMode = 'dark' }: PyBasicsStudentViewProps) {
  const progress = usePyBasicsProgress(instanceId, studentName, isStaff);
  const [weekId, setWeekId] = useState(PY_BASICS_WEEKS[0].id);
  const [itemId, setItemId] = useState(PY_BASICS_WEEKS[0].items[0].id);
  // Split from the exercise itself (too much on one screen otherwise: a
  // units graph, a badge bar and the week/item nav were all stacked above
  // the actual instructions + editor a student came here to use).
  const [view, setView] = useState<'learn' | 'progress'>('learn');
  // Bonus/extension items start collapsed — a week can have 15+ items in
  // total, and only the core lesson + exercises are what a student needs
  // to see by default.
  const [expandedGroups, setExpandedGroups] = useState<Set<'bonus' | 'extension'>>(new Set());
  const toggleGroup = (g: 'bonus' | 'extension') =>
    setExpandedGroups((prev) => { const next = new Set(prev); next.has(g) ? next.delete(g) : next.add(g); return next; });
  const introKey = INTRO_SEEN_PREFIX + instanceId;
  const [showIntro, setShowIntro] = useState(() => {
    if (isStaff) return false;
    try { return localStorage.getItem(introKey) !== 'true'; } catch { return false; }
  });
  const closeIntro = () => {
    setShowIntro(false);
    try { localStorage.setItem(introKey, 'true'); } catch { /* ignore */ }
  };

  const week = PY_BASICS_WEEKS.find((w) => w.id === weekId)!;
  const item: PyBasicsItem = week.items.find((i) => i.id === itemId) || week.items[0];

  useEffect(() => {
    if (!week.items.some((i) => i.id === itemId)) setItemId(week.items[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekId]);

  if (!progress.loaded) {
    return <div className="py-16 text-center text-sm text-slate-400">Loading your progress…</div>;
  }

  return (
    <div className="space-y-4">
      {showIntro && <PyBasicsIntro onClose={closeIntro} />}

      {/* Badge unlock celebration */}
      {progress.lastBadgeUnlock && (
        <div className="fixed inset-0 z-[12000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={progress.clearLastBadgeUnlock}>
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl shadow-2xl p-8 text-center max-w-xs animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="text-6xl mb-3 animate-bounce">{progress.lastBadgeUnlock.badgeEmoji}</div>
            <p className="text-white/90 text-xs font-black uppercase tracking-widest mb-1">Badge Unlocked!</p>
            <p className="text-white text-xl font-black mb-4">{progress.lastBadgeUnlock.badgeName}</p>
            <button
              type="button"
              onClick={progress.clearLastBadgeUnlock}
              className="px-5 py-2 rounded-xl bg-white text-orange-600 text-xs font-black uppercase tracking-wide shadow-lg cursor-pointer"
            >
              Awesome!
            </button>
          </div>
        </div>
      )}

      {/* Compact top bar — always visible, everything else below is one of two views. */}
      <div className="flex items-center justify-between flex-wrap gap-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-1.5 text-amber-500 dark:text-amber-400 font-black text-sm">
          <Star className="w-4 h-4 fill-amber-500 dark:fill-amber-400" />
          <span>{progress.totalStars} / {TOTAL_POSSIBLE_STARS} stars</span>
        </div>
        <div className="flex items-center gap-1">
          {!isStaff && (
            <button
              type="button"
              onClick={() => setShowIntro(true)}
              title="How does this work?"
              className="p-1 rounded-full text-slate-500 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          )}
          {view === 'learn' ? (
            <button
              type="button"
              onClick={() => setView('progress')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <TrendingUp className="w-3.5 h-3.5" /> My Progress
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setView('learn')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to learning
            </button>
          )}
        </div>
      </div>

      {view === 'progress' ? (
        <PyBasicsPupilProgress
          totalStars={progress.totalStars}
          completedItemIds={progress.completedItemIds}
          completedAt={progress.completedAt}
          unlockedBadges={progress.unlockedBadges}
          week={week}
          onOpenWeek={(id) => { setWeekId(id); setView('learn'); }}
          themeMode={themeMode}
        />
      ) : (
        <>
          {/* Week tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PY_BASICS_WEEKS.map((w) => {
              const doneCount = w.items.filter((i) => progress.completedItemIds.has(i.id)).length;
              const active = w.id === weekId;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWeekId(w.id)}
                  className={`flex flex-col gap-1 px-3 py-2.5 rounded-xl text-left border transition cursor-pointer ${
                    active ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white border-indigo-400 shadow-lg' : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-700'
                  }`}
                >
                  <span className="text-[11px] font-black uppercase tracking-wider opacity-90">Week {w.weekNumber}</span>
                  <span className="text-xs font-bold truncate">{w.title}</span>
                  <span className={`text-[10px] font-mono ${active ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>{doneCount}/{w.items.length} done</span>
                </button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-[220px_1fr] gap-4">
            {/* Item list — core (lesson + exercises) always shown; bonus
                and extension collapsed behind a toggle so a 15+ item week
                doesn't dump its whole list on screen at once. */}
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1">
              {(() => {
                const core = week.items.filter((i) => i.type === 'lesson' || i.type === 'exercise');
                const groups: { key: 'bonus' | 'extension'; label: string; items: PyBasicsItem[] }[] = [
                  { key: 'bonus', label: 'Bonus', items: week.items.filter((i) => i.type === 'bonus') },
                  { key: 'extension', label: 'Extension', items: week.items.filter((i) => i.type === 'extension') },
                ];
                const renderItem = (i: PyBasicsItem) => {
                  const Icon = TYPE_ICON[i.type];
                  const done = progress.completedItemIds.has(i.id);
                  const active = i.id === item.id;
                  return (
                    <button
                      key={i.id}
                      type="button"
                      onClick={() => setItemId(i.id)}
                      className={`shrink-0 lg:w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left text-xs font-bold border transition cursor-pointer ${
                        active ? 'bg-indigo-100 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-500 text-indigo-700 dark:text-indigo-200' : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${TYPE_COLOR[i.type] || ''}`} />
                      <span className="flex-1 min-w-0 truncate">{i.title}</span>
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </button>
                  );
                };
                return (
                  <>
                    {core.map(renderItem)}
                    {groups.filter((g) => g.items.length > 0).map((g) => {
                      const expanded = expandedGroups.has(g.key) || g.items.some((i) => i.id === item.id);
                      const doneInGroup = g.items.filter((i) => progress.completedItemIds.has(i.id)).length;
                      return (
                        <div key={g.key} className="contents lg:block">
                          <button
                            type="button"
                            onClick={() => toggleGroup(g.key)}
                            className="shrink-0 lg:w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100/60 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                          >
                            {expanded ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
                            <span className="flex-1">{g.label} ({doneInGroup}/{g.items.length})</span>
                          </button>
                          {expanded && g.items.map(renderItem)}
                        </div>
                      );
                    })}
                  </>
                );
              })()}
            </div>

            {/* Instructions + IDE */}
            <div className="space-y-4">
              <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">{item.title}</h3>
                <SimpleMarkdown text={item.instructions} />
              </div>

              <PyBasicsIde
                themeMode={themeMode}
                // Forces a full remount per exercise — PyBasicsIde's "was this
                // run genuinely checked yet" effect only depends on [isRunning],
                // not item.id, so a student who starts Run then switches to a
                // DIFFERENT exercise before it finishes could have that run's
                // eventual result silently judged against the new exercise's
                // title/instructions and call onPassed() for it — marking an
                // exercise complete the student never actually ran. Remounting
                // tears down the old instance (its in-flight run, refs, and
                // closures) entirely instead of letting it resolve into the
                // new exercise's state. Reported as "students marked passed
                // without completing the exercise."
                key={item.id}
                instanceId={instanceId}
                item={item}
                initialCode={progress.codeDrafts[item.id] ?? item.initialCode}
                onCodeChange={(code) => progress.saveCodeDraft(item.id, code)}
                onPassed={() => progress.recordPass(item.id)}
                alreadyPassed={progress.completedItemIds.has(item.id)}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
