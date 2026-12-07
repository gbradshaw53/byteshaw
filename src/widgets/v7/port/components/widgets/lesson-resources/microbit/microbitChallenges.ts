/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * The MakeCode (Block Code) challenges pupils complete for this workshop.
 * Each one opens the official step-by-step tutorial in MakeCode; when done,
 * the pupil adds a screenshot and their code here.
 */
export interface MicroBitChallenge {
  id: string;
  emoji: string;
  title: string;
  summary: string;
  /** Blocks / ideas the tutorial uses. */
  uses: string[];
  /** MakeCode project slug, e.g. "flashing-heart". */
  slug: string;
  /** A stretch idea once the tutorial is done. */
  extension: string;
  note?: string;
}

export const MICROBIT_CHALLENGES: MicroBitChallenge[] = [
  {
    id: 'flashing-heart',
    emoji: '❤️',
    title: 'Flashing Hearts',
    summary: 'Make a heart flash on and off forever on the LED display.',
    uses: ['forever', 'show icon', 'clear screen', 'pause'],
    slug: 'flashing-heart',
    extension: 'Make the heart beat faster, or alternate between a big and a small heart.',
  },
  {
    id: 'dice',
    emoji: '🎲',
    title: 'Dice',
    summary: 'Shake the micro:bit to roll a dice and show a random number from 1 to 6.',
    uses: ['on shake', 'pick random', 'show number', 'accelerometer'],
    slug: 'dice',
    extension: 'Show dots like a real dice face instead of a number, using if/else.',
  },
  {
    id: 'micro-chat',
    emoji: '📡',
    title: 'Micro Chat',
    summary: 'Send messages between two micro:bits using the radio.',
    uses: ['radio set group', 'radio send string', 'on radio received', 'buttons A & B'],
    slug: 'micro-chat',
    extension: 'Add a third message on A+B, or send a different icon for each button.',
    note: 'The simulator shows two micro:bits so you can test the radio without hardware.',
  },
  {
    id: 'rock-paper-scissors',
    emoji: '✂️',
    title: 'Rock Paper Scissors',
    summary: 'Shake to randomly pick rock, paper or scissors and show its picture.',
    uses: ['on shake', 'variables', 'pick random', 'if / else if / else', 'plot LEDs'],
    slug: 'rock-paper-scissors',
    extension: 'Keep score: press A when you win and show your total with button B.',
  },
  {
    id: '7-seconds',
    emoji: '⏱️',
    title: '7 Seconds',
    summary: 'Press A to start, count 7 seconds in your head, then press B. How close were you?',
    uses: ['running time (ms)', 'variables', 'subtraction', 'show number'],
    slug: '7-seconds',
    extension: 'Show a happy face if you were within half a second of 7, otherwise a sad face.',
  },
];

export const tutorialUrl = (slug: string) => `https://makecode.microbit.org/#tutorial:/projects/${slug}`;
export const projectUrl = (slug: string) => `https://makecode.microbit.org/projects/${slug}`;

/** Per-challenge widget-progress key, so each submission is its own small doc. */
export const challengeKey = (blockId: string, challengeId: string) => `${blockId}__mbc_${challengeId}`;

export interface ChallengeSubmission {
  code: string;
  /** Compressed JPEG data URL. */
  screenshot?: string;
  submittedAt?: number;
  updatedAt: number;
}
