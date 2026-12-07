/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { evaluateExpression, formatValue } from './haskellEngine';
import {
  HASKELL_ACTIVITIES, HaskellTest, loadProgress, saveProgress, syncWorkbenchSummaryToServer,
} from './haskellActivities';

export interface HaskellConsoleLine { text: string; cls: 'info' | 'ok' | 'warn' | 'err' | 'prompt' }

interface UseHaskellWorkbenchStateParams { blockId: string; title: string }

/** All state/handlers for the Haskell Workbench — the current activity,
 * each activity's own draft code (persisted per browser, same "individual
 * student work" split as OO Class Designer / Program Structure), the GHCi-
 * style console transcript, and the Run/Check/Reset/navigation logic built
 * on top of haskellEngine.ts's interpreter. Split out of
 * HaskellWorkbenchBlock.tsx from the start (this project's 500-line
 * convention) since none of it is JSX. */
export function useHaskellWorkbenchState({ blockId, title }: UseHaskellWorkbenchStateParams) {
  const [progress, setProgress] = useState(() => loadProgress(blockId));
  useEffect(() => { setProgress(loadProgress(blockId)); }, [blockId]);

  const currentIndex = progress.current;
  const activity = HASKELL_ACTIVITIES[currentIndex];
  const [code, setCode] = useState<string>(() => progress.code[currentIndex] ?? activity.starter);
  const [status, setStatus] = useState<{ kind: 'idle' | 'ok' | 'warn' | 'error'; text: string }>({ kind: 'idle', text: 'Idle' });
  const [console_, setConsole] = useState<HaskellConsoleLine[]>([]);

  const persist = useCallback((next: typeof progress) => {
    setProgress(next);
    saveProgress(blockId, next);
  }, [blockId]);

  const commitCode = useCallback((value: string) => {
    setCode(value);
    persist({ ...progress, code: { ...progress.code, [currentIndex]: value } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, currentIndex, persist]);

  const printBanner = useCallback((lines: HaskellConsoleLine[]) => setConsole(lines), []);
  const appendLine = useCallback((line: HaskellConsoleLine) => setConsole((prev) => [...prev, line]), []);

  const goToActivity = useCallback((index: number) => {
    if (index < 0 || index >= HASKELL_ACTIVITIES.length) return;
    const next = { ...progress, current: index };
    persist(next);
    const a = HASKELL_ACTIVITIES[index];
    setCode(next.code[index] ?? a.starter);
    setStatus({ kind: 'idle', text: 'Idle' });
    printBanner([
      { text: 'GHCi, version 9.4.7: https://www.haskell.org/ghc/  :? for help', cls: 'info' },
      { text: `[Loaded] Activity ${index + 1}: ${a.title}`, cls: 'info' },
    ]);
  }, [progress, persist, printBanner]);

  // Load the banner once on first mount (goToActivity isn't called for the
  // initial index, since there's nothing to navigate to yet).
  useEffect(() => {
    printBanner([
      { text: 'GHCi, version 9.4.7: https://www.haskell.org/ghc/  :? for help', cls: 'info' },
      { text: `[Loaded] Activity ${currentIndex + 1}: ${activity.title}`, cls: 'info' },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockId]);

  const maxUnlocked = useMemo(() => {
    let m = 0;
    for (let i = 1; i < HASKELL_ACTIVITIES.length; i++) { if (progress.completed[i - 1]) m = i; else break; }
    return m;
  }, [progress.completed]);

  const compareResult = (res: ReturnType<typeof evaluateExpression>, test: Extract<HaskellTest, { kind: 'expr' }>) => {
    if (!res.ok) return false;
    if (typeof test.expected === 'number' && typeof res.value === 'number') return Math.abs(res.value - test.expected) < 1e-6;
    return formatValue(res.value) === formatValue(test.expected);
  };

  const runCode = useCallback(() => {
    const lines: HaskellConsoleLine[] = [
      { text: 'GHCi, version 9.4.7: https://www.haskell.org/ghc/  :? for help', cls: 'info' },
      { text: ':load Main.hs', cls: 'prompt' },
    ];
    const results = activity.sampleRun.map((expr) => ({ expr, res: evaluateExpression(code, expr) }));
    const firstParseFail = results.find((r) => !r.res.ok && r.res.kind === 'parse');
    if (firstParseFail) {
      lines.push({ text: 'Main.hs:1:1: error:', cls: 'err' });
      lines.push({ text: firstParseFail.res.message || 'Parse error', cls: 'err' });
      printBanner(lines);
      setStatus({ kind: 'error', text: 'Syntax Error' });
      return;
    }
    lines.push({ text: '[1 of 1] Compiling Main             ( Main.hs, interpreted )', cls: 'info' });
    lines.push({ text: 'Ok, one module loaded.', cls: 'ok' });
    let anyFail = false;
    results.forEach(({ expr, res }) => {
      lines.push({ text: expr, cls: 'prompt' });
      if (res.ok) lines.push({ text: formatValue(res.value), cls: 'ok' });
      else { anyFail = true; lines.push({ text: res.message || 'Error', cls: 'err' }); }
    });
    printBanner(lines);
    setStatus(anyFail ? { kind: 'warn', text: 'Ran with errors' } : { kind: 'ok', text: 'Compiled Successfully' });
  }, [activity, code, printBanner]);

  const checkAnswer = useCallback(() => {
    const lines: HaskellConsoleLine[] = [{ text: `Running ${activity.tests.length} check(s) for Activity ${currentIndex + 1}…`, cls: 'info' }];
    let allPass = true;
    for (const test of activity.tests) {
      if (test.kind === 'sig') {
        const pass = test.pattern.test(code);
        allPass = allPass && pass;
        lines.push({ text: `${pass ? '✓' : '✗'} ${test.label}`, cls: pass ? 'ok' : 'err' });
        continue;
      }
      const res = evaluateExpression(code, test.expr);
      if (!res.ok && res.kind === 'parse') {
        lines.push({ text: res.message || 'Parse error', cls: 'err' });
        printBanner(lines);
        setStatus({ kind: 'error', text: 'Syntax Error' });
        return;
      }
      const pass = compareResult(res, test);
      allPass = allPass && pass;
      lines.push(pass
        ? { text: `✓ ${test.label}`, cls: 'ok' }
        : { text: `✗ ${test.label} — ${res.ok ? `got ${formatValue(res.value)}` : res.message}`, cls: 'err' });
    }

    if (allPass) {
      const next = { ...progress, completed: { ...progress.completed, [currentIndex]: true } };
      persist(next);
      void syncWorkbenchSummaryToServer(blockId, title, next);
      lines.push({ text: 'All checks passed! — Activity complete.', cls: 'ok' });
      printBanner(lines);
      setStatus({ kind: 'ok', text: 'Success' });
    } else {
      lines.push({ text: 'Not quite — fix the failing check(s) above and try again.', cls: 'warn' });
      printBanner(lines);
      setStatus({ kind: 'warn', text: 'Try Again' });
    }
  }, [activity, code, currentIndex, progress, persist, blockId, title, printBanner]);

  const resetToStarter = useCallback(() => {
    commitCode(activity.starter);
    setStatus({ kind: 'idle', text: 'Idle' });
  }, [activity, commitCode]);

  return {
    activity, currentIndex, totalActivities: HASKELL_ACTIVITIES.length,
    code, setCode: commitCode,
    status, consoleLines: console_,
    completed: progress.completed, maxUnlocked,
    runCode, checkAnswer, resetToStarter,
    goToActivity,
    goPrev: () => goToActivity(currentIndex - 1),
    goNext: () => goToActivity(currentIndex + 1),
    canGoNext: !!progress.completed[currentIndex] && currentIndex < HASKELL_ACTIVITIES.length - 1,
    isLastComplete: currentIndex === HASKELL_ACTIVITIES.length - 1 && !!progress.completed[currentIndex],
  };
}
