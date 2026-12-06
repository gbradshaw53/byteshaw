import { useCallback, useRef, useState } from 'react';

const MAX_STEPS = 100;

interface Stack {
  steps: string[];
  at: number;
}

/**
 * Undo/redo for each file of the HTML editor (like CompshawV7's
 * useHtmlAppCodeHistory). Fast typing is grouped into one step; pastes and
 * other big changes are a step of their own.
 */
export function useCodeHistory() {
  const stacks = useRef<Record<string, Stack>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [, setVersion] = useState(0);
  const bump = () => setVersion((v) => v + 1);

  const stackFor = (file: string, current: string) => (stacks.current[file] ??= { steps: [current], at: 0 });

  /** File being typed in right now (its start state is already a step). */
  const typing = useRef<string | null>(null);

  const push = (stack: Stack, text: string) => {
    stack.steps = stack.steps.slice(0, stack.at + 1);
    if (stack.steps[stack.at] !== text) stack.steps.push(text);
    if (stack.steps.length > MAX_STEPS) stack.steps.splice(0, stack.steps.length - MAX_STEPS);
    stack.at = stack.steps.length - 1;
  };

  /** Call when a file changes from `before` to `after`. */
  const record = useCallback((file: string, before: string, after: string) => {
    const stack = stackFor(file, before);
    if (timer.current) clearTimeout(timer.current);
    if (typing.current !== file) push(stack, before);
    if (Math.abs(after.length - before.length) > 5) {
      push(stack, after);
      typing.current = null;
    } else {
      typing.current = file;
      timer.current = setTimeout(() => (typing.current = null), 600);
    }
    bump();
  }, []);

  const flush = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    typing.current = null;
  };

  /** Returns the text to restore, or null if there's nothing to undo. */
  const undo = useCallback((file: string, current: string): string | null => {
    flush();
    const stack = stackFor(file, current);
    // Unrecorded typing since the last step counts as a step to undo.
    if (stack.steps[stack.at] !== current) push(stack, current);
    if (stack.at === 0) return null;
    stack.at -= 1;
    bump();
    return stack.steps[stack.at];
  }, []);

  const redo = useCallback((file: string, current: string): string | null => {
    flush();
    const stack = stackFor(file, current);
    if (stack.steps[stack.at] !== current || stack.at >= stack.steps.length - 1) return null;
    stack.at += 1;
    bump();
    return stack.steps[stack.at];
  }, []);

  const canUndo = (file: string, current: string) => {
    const s = stacks.current[file];
    return !!s && (s.at > 0 || s.steps[s.at] !== current);
  };
  const canRedo = (file: string, current: string) => {
    const s = stacks.current[file];
    return !!s && s.steps[s.at] === current && s.at < s.steps.length - 1;
  };

  return { record, undo, redo, canUndo, canRedo };
}
