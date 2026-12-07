/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { RefreshCw, CheckCircle2, X, Sparkles, Loader2 } from 'lucide-react';
import { CurriculumBlock, SectionConfig } from '../../../../types';
import { getSchoolYearGroupConfigs, YearGroupDefinition } from '../../../../utils/yearGroupUtils';
import { syncWeeksFromYearPlannerAndSow, WeeklyPlannerSyncDiagnostics } from './weeklyPlannerSowLink';
import { API_BASE } from '../../../../utils/api';

interface SyncFromYearPlannerButtonProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  allBlocks: CurriculumBlock[];
  getBlockPathInfo: (targetBlockId: string) => string;
  sections?: SectionConfig[];
}

function normaliseStandardYear(val: string): string {
  if (!val) return '';
  const m = val.match(/\d+/);
  return m ? m[0] : '';
}

/** Match the block path string against curriculum sections and school
 *  settings year group names to auto-detect which year group this Weekly Planner belongs to. */
export function detectYearGroupKey(
  pathInfo: string,
  sections: SectionConfig[] = [],
  yearGroupConfigs: YearGroupDefinition[]
): string {
  const pathRaw = (pathInfo || '').replace(/^\[|\]$/g, '').trim();
  const pathLower = pathRaw.toLowerCase();

  // 1. Match against curriculum sections (longest title/shortName first)
  if (sections && sections.length > 0) {
    const sortedSections = [...sections].sort((a, b) => (b.title?.length || 0) - (a.title?.length || 0));
    const matched = sortedSections.find(s => {
      const sTitle = (s.title || '').toLowerCase().trim();
      const sShort = (s.shortName || '').toLowerCase().trim();
      const sId = (s.id || '').toLowerCase().trim();
      return (
        (sTitle && pathLower.includes(sTitle)) ||
        (sShort && pathLower.includes(sShort)) ||
        (sId && pathLower.includes(sId))
      );
    });
    if (matched) {
      if (matched.standardYear) {
        const norm = normaliseStandardYear(matched.standardYear);
        if (norm) return norm;
      }
      const idNum = (matched.id || '').replace(/\D/g, '');
      if (idNum) return idNum;
    }
  }

  // 2. Match against school settings year group names (longest name first so "Year 10" beats "Year 1")
  const sorted = [...yearGroupConfigs].sort(
    (a, b) => Math.max(
      (b.customName?.length || 0), (b.defaultName?.length || 0), (b.shortName?.length || 0)
    ) - Math.max(
      (a.customName?.length || 0), (a.defaultName?.length || 0), (a.shortName?.length || 0)
    )
  );

  for (const yg of sorted) {
    const custom  = (yg.customName  || '').toLowerCase().trim();
    const def     = (yg.defaultName || '').toLowerCase().trim();
    const short   = (yg.shortName   || '').toLowerCase().trim();
    if (
      (custom && pathLower.includes(custom)) ||
      (def    && pathLower.includes(def))    ||
      (short  && pathLower.includes(short))
    ) {
      return String(yg.key);
    }
  }

  // 3. Digit fallback — handles "Year 9", "Y10", bare "11", etc.
  const digitMatch =
    pathLower.match(/(?:year|y)\s*(\d{1,2})/) ||
    pathLower.match(/\b(7|8|9|10|11|12|13)\b/);
  if (digitMatch?.[1]) return digitMatch[1];

  if (pathLower.includes('gcse'))                                    return '10';
  if (pathLower.includes('alevel') || pathLower.includes('a-level')) return '12';

  return String(yearGroupConfigs[0]?.key ?? '7');
}

export function SyncFromYearPlannerButton({
  block,
  onUpdateBlock,
  allBlocks,
  getBlockPathInfo,
  sections = [],
}: SyncFromYearPlannerButtonProps) {
  const [status, setStatus] = useState<'idle' | 'success' | 'no-planner'>('idle');
  const [weekCount, setWeekCount] = useState(0);
  const [diagnostics, setDiagnostics] = useState<WeeklyPlannerSyncDiagnostics | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedYearKey, setSelectedYearKey] = useState('');
  const [simplifyLanguage, setSimplifyLanguage] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [simplifyResult, setSimplifyResult] = useState<{ requested: number; simplified: number; errorMsg?: string } | null>(null);

  const yearGroupConfigs: YearGroupDefinition[] = useMemo(() => getSchoolYearGroupConfigs(), []);

  const handleOpenSync = () => {
    const yearPlannerBlock = allBlocks.find(b => b.type === 'year_planner');
    if (!yearPlannerBlock) {
      setStatus('no-planner');
      setTimeout(() => setStatus('idle'), 4000);
      return;
    }

    // Auto-detect year group from the page section this widget lives on
    const pathInfo = getBlockPathInfo(block.id);
    const detectedKey = detectYearGroupKey(pathInfo, sections, yearGroupConfigs);
    setSelectedYearKey(detectedKey);
    setShowModal(true);
  };

  // Rewrites every week's objectives and item description to a reading
  // level appropriate for yearGroupLabel, via one batched AI call — opt-in
  // (the "Simplify language" checkbox below), since it changes the wording
  // a teacher wrote and costs a network round-trip, so it should never
  // happen silently on an ordinary sync. Any entry the AI call doesn't
  // return (timeout, no API key configured, a partial response) just keeps
  // its original text — this never blocks or fails the sync itself.
  const simplifyBlockLanguage = async (
    updatedBlock: CurriculumBlock,
    yearGroupLabel: string
  ): Promise<{ block: CurriculumBlock; requested: number; simplified: number; errorMsg?: string }> => {
    const weeks = updatedBlock.weeklyPlannerData?.weeks || [];
    const entries: { id: string; text: string }[] = [];
    const weekIdsWithEntries = new Set<string>();
    weeks.forEach((w) => {
      if (w.objectives?.trim()) { entries.push({ id: `wk-obj-${w.id}`, text: w.objectives }); weekIdsWithEntries.add(w.id); }
      w.items.forEach((it) => {
        if (it.description?.trim()) { entries.push({ id: `wk-item-${w.id}-${it.id}`, text: it.description }); weekIdsWithEntries.add(w.id); }
      });
    });
    if (entries.length === 0) return { block: updatedBlock, requested: 0, simplified: 0 };

    try {
      const response = await fetch(`${API_BASE}/api/simplify-lesson-language`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ yearGroupLabel, entries }),
      });
      const data = await response.json().catch(() => ({ entries: [] }));
      if (!response.ok) {
        return { block: updatedBlock, requested: entries.length, simplified: 0, errorMsg: data?.error || `Server returned ${response.status}` };
      }
      const resultMap = new Map<string, string>((data.entries || []).map((e: { id: string; text: string }) => [e.id, e.text]));
      if (resultMap.size === 0) {
        return { block: updatedBlock, requested: entries.length, simplified: 0, errorMsg: 'AI returned no rewritten text (Gemini may be unavailable right now) — kept the original wording.' };
      }

      // A week linked to a Scheme of Work lesson (sowLink set) always shows
      // that lesson's LIVE content, re-resolved fresh on every render (see
      // resolveWeekContent/isLinked in WeeklyPlannerActiveWeekEditor.tsx) —
      // exactly like "Detach & Customize" is meant to override. Without
      // clearing sowLink here, the simplified text written below would be
      // stored but immediately shadowed by the original SOW wording on
      // every render, making it look like simplification "didn't do
      // anything" unless the teacher manually detached each week first.
      // Only weeks that actually had text sent for simplification are
      // detached — a week with nothing to simplify keeps following its SOW
      // lesson live, same as an ordinary sync.
      const newWeeks = weeks.map((w) => ({
        ...w,
        objectives: resultMap.get(`wk-obj-${w.id}`) ?? w.objectives,
        items: w.items.map((it) => ({
          ...it,
          description: resultMap.get(`wk-item-${w.id}-${it.id}`) ?? it.description,
        })),
        sowLink: weekIdsWithEntries.has(w.id) ? undefined : w.sowLink,
        sowLinks: weekIdsWithEntries.has(w.id) ? undefined : w.sowLinks,
      }));
      return {
        block: { ...updatedBlock, weeklyPlannerData: { ...updatedBlock.weeklyPlannerData!, weeks: newWeeks } },
        requested: entries.length,
        simplified: resultMap.size,
      };
    } catch (err) {
      console.warn('[SyncFromYearPlanner] Language simplification failed, keeping original wording:', err);
      return { block: updatedBlock, requested: entries.length, simplified: 0, errorMsg: err instanceof Error ? err.message : 'Network error contacting the AI simplification service.' };
    }
  };

  const handleConfirmSync = async () => {
    setShowModal(false);
    const pathInfo = getBlockPathInfo(block.id);
    const { block: syncedBlock, diagnostics: syncDiagnostics } = syncWeeksFromYearPlannerAndSow(
      block,
      allBlocks,
      sections,
      pathInfo,
      undefined,        // no SOW override — follows topic→SOW links from Year Planner
      selectedYearKey,  // use the confirmed year group
      getBlockPathInfo  // lets the matcher restrict SOW/Lesson Plan candidates to this same year group, instead of matching topic text across every year group's blocks
    );

    let updatedBlock = syncedBlock;
    let simplifyErrorMsg: string | undefined;
    setSimplifyResult(null);
    if (simplifyLanguage) {
      const yearGroupLabel = yearGroupConfigs.find(cfg => String(cfg.key) === selectedYearKey)?.customName
        || yearGroupConfigs.find(cfg => String(cfg.key) === selectedYearKey)?.defaultName
        || `Year ${selectedYearKey}`;
      setIsSimplifying(true);
      const simplifyOutcome = await simplifyBlockLanguage(syncedBlock, yearGroupLabel);
      updatedBlock = simplifyOutcome.block;
      simplifyErrorMsg = simplifyOutcome.errorMsg;
      setSimplifyResult({ requested: simplifyOutcome.requested, simplified: simplifyOutcome.simplified, errorMsg: simplifyOutcome.errorMsg });
      setIsSimplifying(false);
    }

    onUpdateBlock(updatedBlock);
    const count = updatedBlock.weeklyPlannerData?.weeks.length || 0;
    setWeekCount(count);
    setDiagnostics(syncDiagnostics);
    setStatus('success');
    // Leave the diagnostic detail up long enough to actually read — linking
    // 0 weeks (or the AI simplification silently doing nothing) used to
    // look identical to a fully healthy sync, so the button reverting to
    // idle after only 4s hid the one thing that would explain why. Reads
    // simplifyErrorMsg (a local var set just above), not the simplifyResult
    // state — setSimplifyResult's update wouldn't be visible yet here.
    const needsExtraTime = (syncDiagnostics.linkedToSow + syncDiagnostics.linkedToLessonPlanOnly === 0) || !!simplifyErrorMsg;
    setTimeout(() => setStatus('idle'), needsExtraTime ? 15000 : 4000);
  };

  return (
    <div className="w-full space-y-2">
      <button
        type="button"
        onClick={handleOpenSync}
        disabled={isSimplifying}
        className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border font-black text-xs transition-all duration-200 shadow-xs ${
          isSimplifying
            ? 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700 cursor-wait'
            : status === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 cursor-pointer'
            : status === 'no-planner'
            ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 cursor-pointer'
            : 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-700 cursor-pointer'
        }`}
      >
        {isSimplifying ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : status === 'success' ? (
          <CheckCircle2 className="w-4 h-4 animate-bounce" />
        ) : (
          <RefreshCw className="w-4 h-4" />
        )}
        <span>
          {isSimplifying
            ? 'Simplifying language…'
            : status === 'success'
            ? `Synced ${weekCount} Weeks!`
            : status === 'no-planner'
            ? 'No Year Planner Found!'
            : 'Sync from Year Planner'}
        </span>
      </button>

      {status === 'no-planner' && (
        <p className="text-[10px] text-rose-600 font-semibold bg-rose-50/50 p-2 rounded-lg border border-rose-100">
          ⚠️ Please create a Year Planner widget in this curriculum first.
        </p>
      )}
      {status === 'success' && diagnostics && (() => {
        const linkedCount = diagnostics.linkedToSow + diagnostics.linkedToLessonPlanOnly;
        if (linkedCount === 0) {
          return (
            <div className="text-[10px] text-amber-800 font-semibold bg-amber-50 p-2.5 rounded-lg border border-amber-200 space-y-1">
              <p>⚠️ {weekCount} weeks synced, but none could be linked to a Scheme of Work lesson or Lesson Plan.</p>
              {diagnostics.noSowBlocksExist && diagnostics.noLessonPlanBlocksExist ? (
                <p>No Scheme of Work or Lesson Plan widgets exist anywhere in this curriculum yet — add one and link it to a topic first.</p>
              ) : diagnostics.unmatchedTopics.length > 0 ? (
                <p>
                  Couldn't match: <strong>{diagnostics.unmatchedTopics.join(', ')}</strong>. Check the Year Planner's "Link SOW" for that topic points at a real Scheme of Work — or that its unit/topic name is close to the Year Planner topic name.
                </p>
              ) : null}
            </div>
          );
        }
        return (
          <p className="text-[10px] text-emerald-700 font-semibold bg-emerald-50/50 p-2 rounded-lg border border-emerald-100">
            ✅ {weekCount} weeks synced — {diagnostics.linkedToSow} linked to a Scheme of Work lesson{diagnostics.linkedToLessonPlanOnly > 0 ? `, ${diagnostics.linkedToLessonPlanOnly} to a Lesson Plan only` : ''}
            {diagnostics.unmatchedTopics.length > 0 ? `, ${diagnostics.unmatchedTopics.length} topic(s) unmatched (${diagnostics.unmatchedTopics.join(', ')})` : ''}.
          </p>
        );
      })()}
      {/* Simplify-language result — surfaced separately from the sync
          diagnostics above so "the AI didn't do anything" always has a
          visible, specific reason instead of looking identical to a
          successful rewrite. */}
      {status === 'success' && simplifyResult && (
        simplifyResult.errorMsg ? (
          <p className="text-[10px] text-amber-800 font-semibold bg-amber-50 p-2.5 rounded-lg border border-amber-200">
            ⚠️ Language simplification didn't run: {simplifyResult.errorMsg}
          </p>
        ) : simplifyResult.simplified > 0 ? (
          <p className="text-[10px] text-fuchsia-700 font-semibold bg-fuchsia-50/60 p-2 rounded-lg border border-fuchsia-200">
            ✨ Simplified {simplifyResult.simplified} of {simplifyResult.requested} text block{simplifyResult.requested === 1 ? '' : 's'} for this year group.
          </p>
        ) : null
      )}

      {showModal && createPortal(
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 2147483647, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-sm p-6 space-y-5 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase text-white tracking-wider">Sync Weekly Planner</h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">
                Year Group
              </label>
              <select
                value={selectedYearKey}
                onChange={(e) => setSelectedYearKey(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {yearGroupConfigs.map((cfg) => (
                  <option key={cfg.key} value={cfg.key}>
                    {cfg.customName !== cfg.defaultName
                      ? `${cfg.customName} (${cfg.defaultName})`
                      : cfg.defaultName}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[10px] text-slate-500">
                Auto-detected from your page — change if needed.
              </p>
            </div>

            <label className="flex items-start gap-2.5 p-3 bg-fuchsia-950/30 border border-fuchsia-800/50 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={simplifyLanguage}
                onChange={(e) => setSimplifyLanguage(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-fuchsia-500 cursor-pointer shrink-0"
              />
              <span className="text-xs text-slate-200">
                <span className="flex items-center gap-1.5 font-black text-fuchsia-300">
                  <Sparkles className="w-3.5 h-3.5" /> Simplify language for this year group (AI)
                </span>
                <span className="block mt-0.5 text-slate-400">
                  Rewrites the objectives and lesson descriptions pulled from the Scheme of Work into wording suited to this year group's reading level, instead of showing students the teacher's own planning notes as-is. Takes a little longer.
                </span>
              </span>
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSync}
                className="px-5 py-2 rounded-xl text-xs font-black text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
              >
                Sync →
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
