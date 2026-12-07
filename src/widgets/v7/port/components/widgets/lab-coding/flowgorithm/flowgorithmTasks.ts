/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * A curated bank of classroom flowchart-building challenges shown in the
 * widget's "Need Help or Classroom Tasks?" reference guide (see
 * FlowgorithmInstructionsModal.tsx) — a fixed, hand-written set rather than
 * an AI call, so it's instant, free, and identical every time a school
 * loads it. Each task is buildable in Flowgorithm's own symbol set (Declare,
 * Assign, Input, Output, If, While/For, Sub Call) and its constructs list
 * doubles as a hint for which shapes a student will need.
 */
export type FlowgorithmTaskDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface FlowgorithmTask {
  title: string;
  difficulty: FlowgorithmTaskDifficulty;
  description: string;
  constructs: string[];
}

export const FLOWGORITHM_TASKS: FlowgorithmTask[] = [
  {
    title: 'Even or Odd Checker',
    difficulty: 'Beginner',
    description: 'Ask the user to input a whole number, then use MOD to work out and output whether it is even or odd.',
    constructs: ['Input', 'If', 'Output'],
  },
  {
    title: 'Simple Calculator',
    difficulty: 'Beginner',
    description: 'Ask for two numbers and an operator (+, -, * or /), then output the result of that calculation.',
    constructs: ['Input', 'If', 'Output'],
  },
  {
    title: 'Largest of Three Numbers',
    difficulty: 'Beginner',
    description: 'Ask the user for three numbers and use decision blocks to work out and display the largest.',
    constructs: ['Input', 'If', 'Output'],
  },
  {
    title: 'Temperature Converter',
    difficulty: 'Beginner',
    description: 'Ask for a temperature in Celsius and output it converted to Fahrenheit using F = C * 9/5 + 32.',
    constructs: ['Declare', 'Input', 'Assign', 'Output'],
  },
  {
    title: 'Countdown Timer',
    difficulty: 'Beginner',
    description: 'Ask the user for a starting number, then use a loop to count down to zero, outputting each number.',
    constructs: ['Input', 'While Loop', 'Output'],
  },
  {
    title: 'Pass or Fail',
    difficulty: 'Beginner',
    description: 'Ask for a test score out of 100 and output "Pass" if it is 40 or above, otherwise "Fail".',
    constructs: ['Input', 'If', 'Output'],
  },
  {
    title: 'Times Table Generator',
    difficulty: 'Intermediate',
    description: 'Ask for a number and use a loop to output its times table from 1 to 12.',
    constructs: ['Input', 'For Loop', 'Output'],
  },
  {
    title: 'Sum of a List',
    difficulty: 'Intermediate',
    description: 'Ask the user how many numbers they want to enter, then use a loop to collect and add them all up, outputting the total.',
    constructs: ['Input', 'For Loop', 'Assign', 'Output'],
  },
  {
    title: 'FizzBuzz',
    difficulty: 'Intermediate',
    description: 'Loop from 1 to 30. For multiples of 3 output "Fizz", multiples of 5 output "Buzz", multiples of both output "FizzBuzz", otherwise output the number itself.',
    constructs: ['For Loop', 'If', 'Output'],
  },
  {
    title: 'Grade Classifier',
    difficulty: 'Intermediate',
    description: 'Ask for a percentage score and use nested decisions to output a grade (A*/A/B/C/D/E/U) based on typical GCSE boundaries.',
    constructs: ['Input', 'If', 'Output'],
  },
  {
    title: 'Password Validator',
    difficulty: 'Intermediate',
    description: 'Ask the user to enter a password and check it is at least 8 characters long, outputting whether it is valid.',
    constructs: ['Input', 'If', 'Output'],
  },
  {
    title: 'Rock, Paper, Scissors',
    difficulty: 'Intermediate',
    description: "Ask the user to input their choice and generate a computer choice, then use decisions to work out and output who won.",
    constructs: ['Input', 'If', 'Output'],
  },
  {
    title: 'Prime Number Checker',
    difficulty: 'Advanced',
    description: 'Ask for a whole number and use a loop to determine whether it is prime, outputting the result.',
    constructs: ['Input', 'While Loop', 'If', 'Output'],
  },
  {
    title: 'Number Guessing Game',
    difficulty: 'Advanced',
    description: 'Pick a "secret" number, then loop asking the user to guess it, giving "too high" / "too low" hints until they get it right.',
    constructs: ['While Loop', 'If', 'Input', 'Output'],
  },
  {
    title: 'Calculate Factorial',
    difficulty: 'Advanced',
    description: 'Ask for a whole number and use a loop (or a recursive subroutine) to calculate and output its factorial.',
    constructs: ['Input', 'For Loop', 'Sub Call', 'Output'],
  },
  {
    title: 'Fibonacci Sequence',
    difficulty: 'Advanced',
    description: 'Ask how many terms to generate, then use a loop to output that many numbers of the Fibonacci sequence.',
    constructs: ['Input', 'For Loop', 'Output'],
  },
  {
    title: 'ATM Cash Withdrawal',
    difficulty: 'Advanced',
    description: 'Ask for an amount to withdraw and work out the minimum number of £50, £20, £10 and £5 notes needed to give it.',
    constructs: ['Input', 'If', 'Assign', 'Output'],
  },
  {
    title: 'Bubble Sort a List',
    difficulty: 'Advanced',
    description: 'Ask the user to input 5 numbers, then use nested loops to sort them into ascending order and output the sorted list.',
    constructs: ['Input', 'For Loop', 'If', 'Output'],
  },
];

/** Picks a random task from the bank, optionally filtered by difficulty and
 * avoiding whichever task is already showing (so "Suggest Another" always
 * visibly changes rather than sometimes re-picking the same one). */
export function pickRandomFlowgorithmTask(
  difficulty: FlowgorithmTaskDifficulty | 'All',
  excludeTitle?: string
): FlowgorithmTask {
  const pool = FLOWGORITHM_TASKS.filter((t) => difficulty === 'All' || t.difficulty === difficulty);
  const candidates = pool.length > 1 ? pool.filter((t) => t.title !== excludeTitle) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
