/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { getAuthInstance, getFreshIdToken } from '../../../../utils/firebaseClient';

export interface HaskellBreakdownRow { token: string; meaning: string }

export type HaskellTest =
  | { kind: 'expr'; label: string; expr: string; expected: number | boolean | any[] }
  | { kind: 'sig'; label: string; pattern: RegExp };

export interface HaskellActivity {
  label: string;
  badge: string;
  title: string;
  concept: string[];
  snippet: string;
  breakdown: HaskellBreakdownRow[];
  task: string;
  hint: string;
  starter: string;
  solution: string;
  sampleRun: string[];
  tests: HaskellTest[];
}

// Five progressive activities covering A-Level functional-programming
// requirements: pure functions/immutability, type signatures, pattern
// matching/recursion, first-class/higher-order functions, and list
// construction/deconstruction. Every solution here is verified against
// haskellEngine.ts's evaluator (see the interpreter's own test suite).
export const HASKELL_ACTIVITIES: HaskellActivity[] = [
  {
    label: 'Purity', badge: 'double, circleArea',
    title: 'Pure Functions & Immutability',
    concept: [
      'In Haskell, a function is “pure” if it always produces the same result for the same arguments, and causes no side effects — no changing a global variable, no printing, no mutating anything.',
      'This is very different from languages like Python or Java, where a function might quietly update an object or a counter behind the scenes. Purity means you can reason about a Haskell function purely by reading its equation — no hidden state, no execution order to worry about.',
    ],
    snippet: 'double x = x * 2',
    breakdown: [
      { token: 'double', meaning: 'the function name, defined by you' },
      { token: 'x', meaning: 'a parameter — bound to whatever value is passed in' },
      { token: '=', meaning: '“is defined as”, not assignment — there is no variable to reassign later' },
    ],
    task: 'Complete `double x` so it doubles its argument, and `circleArea r` so it returns the area of a circle of radius r (using the built-in constant `pi`).',
    hint: "Haskell's `=` doesn't reassign a variable — it defines what the function equals, once and for all. Write the calculation directly on the right of `=`, using the parameter name from the left.",
    starter: [
      '-- Activity 1 · Pure Functions',
      '-- A pure function ALWAYS gives the same output for the same input,',
      '-- and never changes anything outside itself (no side effects).',
      '',
      '-- TODO: make `double` multiply its argument by 2',
      'double x = 0',
      '',
      '-- TODO: make `circleArea` use the built-in constant `pi`',
      'circleArea r = 0',
    ].join('\n'),
    solution: 'double x = x * 2\n\ncircleArea r = pi * r ^ 2',
    sampleRun: ['double 3', 'double 10', 'circleArea 2'],
    tests: [
      { kind: 'expr', label: 'double 3 == 6', expr: 'double 3', expected: 6 },
      { kind: 'expr', label: 'double 0 == 0', expr: 'double 0', expected: 0 },
      { kind: 'expr', label: 'double (-4) == -8', expr: 'double (-4)', expected: -8 },
      { kind: 'expr', label: 'circleArea 1 ≈ 3.14159', expr: 'circleArea 1', expected: Math.PI },
      { kind: 'expr', label: 'circleArea 2 ≈ 12.5664', expr: 'circleArea 2', expected: 4 * Math.PI },
    ],
  },
  {
    label: 'Types', badge: 'addThree :: Int -> Int -> Int -> Int',
    title: 'Types & Type Signatures',
    concept: [
      'Haskell is statically and strongly typed: every expression has a type, and the compiler checks your types before your program ever runs.',
      'A type signature — written with `::` — is optional (Haskell can usually infer it), but writing one is best practice: it documents intent and turns whole classes of mistakes into an instant compile error. Read `Int -> Int -> Int` as “takes an Int and an Int, returns an Int” — the arrow before the LAST type always marks the boundary between arguments and result.',
    ],
    snippet: 'addThree :: Int -> Int -> Int -> Int',
    breakdown: [
      { token: '::', meaning: 'read as “has type”' },
      { token: 'Int -> Int -> Int -> Int', meaning: 'three Int arguments, then an Int result — the LAST type is always the return type' },
      { token: 'addThree x y z = …', meaning: 'the actual equation, which must match the signature’s arity' },
    ],
    task: 'Give `addThree` a type signature (three Ints in, one Int out), then implement `addThree x y z` so it returns the sum of all three.',
    hint: 'Count the arguments, then add one for the result. `addThree` takes three Ints and returns one Int, so the signature needs three `Int ->` segments before a final `Int`.',
    starter: [
      '-- Activity 2 · Types & Type Signatures',
      '-- name :: argType -> argType -> resultType',
      '',
      '-- TODO: give addThree a signature saying "three Ints in, one Int out"',
      '',
      '',
      'addThree x y z = 0',
    ].join('\n'),
    solution: 'addThree :: Int -> Int -> Int -> Int\naddThree x y z = x + y + z',
    sampleRun: ['addThree 1 2 3', 'addThree 10 20 30'],
    tests: [
      { kind: 'expr', label: 'addThree 1 2 3 == 6', expr: 'addThree 1 2 3', expected: 6 },
      { kind: 'expr', label: 'addThree 0 0 0 == 0', expr: 'addThree 0 0 0', expected: 0 },
      { kind: 'expr', label: 'addThree (-1) 5 2 == 6', expr: 'addThree (-1) 5 2', expected: 6 },
      { kind: 'sig', label: 'Type signature written for addThree', pattern: /addThree\s*::\s*Int\s*(->\s*Int\s*){3}$/m },
    ],
  },
  {
    label: 'Recursion', badge: 'factorial :: Integer -> Integer',
    title: 'Pattern Matching & Recursion',
    concept: [
      'Haskell has no `for` or `while` loop — repetition is expressed through recursion instead.',
      'Every well-formed recursive function needs (at least) two things: a BASE CASE that returns a value directly, without recursing, and a RECURSIVE CASE that calls the function again on a smaller version of the problem, moving it closer to the base case. Pattern matching lets you write the base case as its own equation, matched literally against the input.',
    ],
    snippet: 'factorial 0 = 1\nfactorial n = n * factorial (n - 1)',
    breakdown: [
      { token: 'factorial 0 = 1', meaning: 'BASE CASE — matches only when the argument is exactly 0' },
      { token: 'factorial n = …', meaning: 'RECURSIVE CASE — n binds to any other value' },
      { token: 'factorial (n - 1)', meaning: 'the recursive call, on a strictly smaller number' },
    ],
    task: 'Complete `factorial` using two equations: the base case is already written (`factorial 0 = 1`) — fix the recursive case so it multiplies n by factorial (n - 1).',
    hint: 'You already have the base case. For any other n, the answer is n multiplied by the factorial of (n - 1) — write that recursive call inside the second equation.',
    starter: [
      '-- Activity 3 · Pattern Matching & Recursion',
      '-- Two equations: a BASE CASE that stops the recursion, and a',
      '-- RECURSIVE CASE that calls the function again on a smaller input.',
      'factorial :: Integer -> Integer',
      'factorial 0 = 1',
      'factorial n = 1   -- TODO: multiply n by factorial (n - 1)',
    ].join('\n'),
    solution: 'factorial :: Integer -> Integer\nfactorial 0 = 1\nfactorial n = n * factorial (n - 1)',
    sampleRun: ['factorial 0', 'factorial 5'],
    tests: [
      { kind: 'expr', label: 'factorial 0 == 1', expr: 'factorial 0', expected: 1 },
      { kind: 'expr', label: 'factorial 1 == 1', expr: 'factorial 1', expected: 1 },
      { kind: 'expr', label: 'factorial 5 == 120', expr: 'factorial 5', expected: 120 },
      { kind: 'expr', label: 'factorial 7 == 5040', expr: 'factorial 7', expected: 5040 },
    ],
  },
  {
    label: 'Higher-Order', badge: 'squareEvens :: [Int] -> [Int]',
    title: 'First-Class & Higher-Order Functions',
    concept: [
      'Because functions are “first-class” values in Haskell, you can pass one function as an argument to another.',
      '`map` takes a function and a list, applying that function to every element. `filter` takes a function returning a Bool and a list, keeping only the elements it accepts. Chaining them — filter, then map — replaces a loop-with-an-if with two clean, composable pieces.',
    ],
    snippet: 'squareEvens xs = map (\\x -> x * x) (filter even xs)',
    breakdown: [
      { token: 'filter even xs', meaning: 'keeps elements of xs where `even x` is True' },
      { token: 'map (\\x -> x * x)', meaning: 'applies the anonymous function to every remaining element' },
      { token: '\\x -> x * x', meaning: 'a lambda — an unnamed function taking one argument' },
    ],
    task: 'Complete `squareEvens xs` so it returns a new list containing the squares of only the EVEN numbers in xs, using `map` and `filter`.',
    hint: 'Build it in two steps: first `filter even xs` to keep only even numbers, then `map` a squaring function over what is left. A lambda `(\\x -> x * x)` is an inline way to write that squaring function.',
    starter: [
      '-- Activity 4 · First-Class & Higher-Order Functions',
      '-- map applies a function to every element; filter keeps only the',
      '-- elements that pass a test. Combine them — no loops required.',
      '',
      '-- TODO: square only the EVEN numbers in xs',
      'squareEvens xs = xs',
    ].join('\n'),
    solution: 'squareEvens xs = map (\\x -> x * x) (filter even xs)',
    sampleRun: ['squareEvens [1,2,3,4,5,6]', 'filter even [1,2,3,4,5,6]'],
    tests: [
      { kind: 'expr', label: 'squareEvens [1..6] == [4,16,36]', expr: 'squareEvens [1,2,3,4,5,6]', expected: [4, 16, 36] },
      { kind: 'expr', label: 'squareEvens [1,3,5] == []', expr: 'squareEvens [1,3,5]', expected: [] },
      { kind: 'expr', label: 'squareEvens [2,4] == [4,16]', expr: 'squareEvens [2,4]', expected: [4, 16] },
    ],
  },
  {
    label: 'Lists', badge: 'myLength :: [a] -> Int',
    title: 'List Construction & Deconstruction',
    concept: [
      "Every Haskell list is built the same way: it's either empty (`[]`), or it's one element “consed” onto a smaller list, written `x : xs` (read: “x cons xs”). `[1,2,3]` is really just shorthand for `1 : 2 : 3 : []`.",
      'Pattern-matching a function on `[]` and `(x:xs)` mirrors exactly how the list itself is built — which is why list recursion so often looks like factorial’s numeric recursion wearing a different hat.',
    ],
    snippet: 'myLength [] = 0\nmyLength (x:xs) = 1 + myLength xs',
    breakdown: [
      { token: '[]', meaning: 'the empty-list pattern' },
      { token: '(x:xs)', meaning: 'x is the head (first element), xs is the tail — parentheses are required' },
      { token: '1 + myLength xs', meaning: 'the recursive case: 1 (for x) plus the length of the rest' },
    ],
    task: 'Complete `myLength`, which counts the elements of a list using recursion — fix the second equation so it adds 1 to the length of the tail.',
    hint: 'The tail `xs` is itself a (possibly empty) list, so `myLength xs` already tells you how long the REST of the list is. You just need to add 1 for the element you matched as `x`.',
    starter: [
      '-- Activity 5 · List Construction & Deconstruction',
      '-- Every non-empty list is a HEAD stuck onto a TAIL: x : xs.',
      '-- Pattern-match on [] (empty) and (x:xs) (at least one element).',
      'myLength :: [a] -> Int',
      'myLength [] = 0',
      'myLength (x:xs) = 0   -- TODO: 1 + the length of the rest of the list',
    ].join('\n'),
    solution: 'myLength :: [a] -> Int\nmyLength [] = 0\nmyLength (x:xs) = 1 + myLength xs',
    sampleRun: ['myLength []', 'myLength [1,2,3,4,5]'],
    tests: [
      { kind: 'expr', label: 'myLength [] == 0', expr: 'myLength []', expected: 0 },
      { kind: 'expr', label: 'myLength [1,2,3] == 3', expr: 'myLength [1,2,3]', expected: 3 },
      { kind: 'expr', label: 'myLength [5,5,5,5,5] == 5', expr: 'myLength [5,5,5,5,5]', expected: 5 },
      { kind: 'expr', label: 'myLength [1] == 1', expr: 'myLength [1]', expected: 1 },
    ],
  },
];

// --- Per-student progress: kept client-side (localStorage), same "shared
// widget shell, individual student work" split as OO Class Designer / Program
// Structure — the code a student writes is their own, not shared block data.
export interface HaskellWorkbenchProgress {
  current: number;
  code: Record<number, string>;
  completed: Record<number, boolean>;
}

export function storageKey(blockId: string) {
  return `haskell-workbench-${blockId}`;
}

export function loadProgress(blockId: string): HaskellWorkbenchProgress {
  try {
    const saved = safeLocalStorageGet(storageKey(blockId));
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return { current: parsed.current || 0, code: parsed.code || {}, completed: parsed.completed || {} };
      }
    }
  } catch { /* ignore malformed saved state */ }
  return { current: 0, code: {}, completed: {} };
}

export function saveProgress(blockId: string, progress: HaskellWorkbenchProgress): void {
  safeLocalStorageSet(storageKey(blockId), JSON.stringify(progress));
}

// Same best-effort, fire-and-forget summary sync OoClassDesignerBlock.tsx /
// ProgramStructureBlock.tsx use — the student's own code stays entirely in
// this browser's localStorage; this just lets a teacher see, from their
// Student Profile panel in Markbook, how far a given student has gotten.
export async function syncWorkbenchSummaryToServer(blockId: string, title: string, progress: HaskellWorkbenchProgress): Promise<void> {
  try {
    const uid = getAuthInstance().currentUser?.uid;
    if (!uid) return;
    const token = await getFreshIdToken();
    if (!token) return;
    const completedCount = Object.values(progress.completed).filter(Boolean).length;
    await fetch(`/api/students/${uid}/haskell-workbench/${blockId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, completedCount, totalActivities: HASKELL_ACTIVITIES.length }),
    });
  } catch (err) {
    console.error('[HaskellWorkbench] Failed to sync progress summary to server:', err);
  }
}
