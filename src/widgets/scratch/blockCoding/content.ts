/**
 * Fixed Year 7 content for the Block Coding Basics widget, ported from
 * CompshawV7 (block-coding-intro). Plain data, not edited per widget.
 */
export interface BlockCategory {
  key: 'motion' | 'looks' | 'sound' | 'events' | 'control';
  label: string;
  swatchClass: string;
  short: string;
  body: string;
  example: string;
}

export const BLOCK_CATEGORIES: BlockCategory[] = [
  { key: 'motion', label: '🔵 Motion', swatchClass: 'bg-blue-500', short: 'Moves the character around the stage.', body: 'Controls where the character is and which way it faces on the stage.', example: 'move 10 steps · turn right 15 degrees' },
  { key: 'looks', label: '🟣 Looks', swatchClass: 'bg-purple-500', short: 'Changes appearance — costumes, size, speech.', body: 'Controls how the character appears — costume, size, speech and thought bubbles.', example: 'say "Hello!" for 2 seconds' },
  { key: 'sound', label: '🟪 Sound', swatchClass: 'bg-fuchsia-500', short: 'Plays and controls audio.', body: 'Plays sound effects or music, and controls volume.', example: 'play sound pop until done' },
  { key: 'events', label: '🟡 Events', swatchClass: 'bg-amber-400', short: 'Starts a script when something happens.', body: 'The block a script starts with — it waits for something to happen, like a click or key press.', example: 'when green flag clicked' },
  { key: 'control', label: '🟠 Control', swatchClass: 'bg-orange-500', short: 'Directs the flow — loops, waits, conditions.', body: 'Directs the flow of the program — repeating blocks, waiting, or making decisions.', example: 'repeat 10 [ move 10 steps ]' },
];

export interface SortItem {
  text: string;
  cat: BlockCategory['key'];
}

export const SORT_ITEMS: SortItem[] = [
  { text: 'move 10 steps', cat: 'motion' },
  { text: 'turn right 15 degrees', cat: 'motion' },
  { text: 'say "Hello!" for 2 seconds', cat: 'looks' },
  { text: 'switch costume', cat: 'looks' },
  { text: 'play sound Meow', cat: 'sound' },
  { text: 'change volume by 10', cat: 'sound' },
  { text: 'when green flag clicked', cat: 'events' },
  { text: 'when space key pressed', cat: 'events' },
  { text: 'repeat 10', cat: 'control' },
  { text: 'wait 1 second', cat: 'control' },
];

export interface MazeCell { r: number; c: number; }
export interface MazeLevel {
  size: number;
  start: MazeCell;
  target: MazeCell;
  walls: MazeCell[];
  goal: string;
}

export const MAZE_LEVELS: MazeLevel[] = [
  { size: 5, start: { r: 4, c: 0 }, target: { r: 1, c: 3 }, walls: [], goal: 'Get to the flag in as few blocks as you like.' },
  { size: 5, start: { r: 4, c: 0 }, target: { r: 0, c: 4 }, walls: [{ r: 2, c: 2 }, { r: 2, c: 3 }], goal: "A wall blocks the straight route — you'll need to steer around it." },
  { size: 6, start: { r: 5, c: 0 }, target: { r: 0, c: 5 }, walls: [{ r: 3, c: 1 }, { r: 3, c: 2 }, { r: 3, c: 3 }, { r: 1, c: 4 }], goal: 'Try to solve this one using 8 blocks or fewer — the repeat block will help.' },
  { size: 6, start: { r: 5, c: 0 }, target: { r: 0, c: 5 }, walls: [{ r: 4, c: 1 }, { r: 3, c: 1 }, { r: 3, c: 2 }, { r: 2, c: 2 }, { r: 2, c: 3 }, { r: 1, c: 3 }, { r: 1, c: 4 }], goal: 'A staircase of walls cuts across the grid — the clear route runs along the outside edge.' },
  { size: 6, start: { r: 5, c: 0 }, target: { r: 0, c: 0 }, walls: [{ r: 4, c: 1 }, { r: 4, c: 2 }, { r: 4, c: 3 }, { r: 4, c: 4 }, { r: 4, c: 5 }, { r: 2, c: 0 }, { r: 2, c: 1 }, { r: 2, c: 2 }, { r: 2, c: 3 }, { r: 2, c: 4 }], goal: 'A snaking corridor — find the single gap in each wall row to work your way back to the flag.' },
];

export interface QuizQuestion {
  q: string;
  opts: string[];
  correct: number;
  fb: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'What makes block coding different from text-based coding like Python?',
    opts: [
      "Blocks snap together like puzzle pieces, so you can't create a spelling or syntax error",
      'Block coding cannot make games or animations',
      'Block coding only runs on phones',
      'There is no difference',
    ],
    correct: 0,
    fb: "Blocks are shaped so they only connect where they're allowed — that removes typos and syntax errors as a source of bugs.",
  },
  {
    q: 'Which category does the "repeat 10" block belong to?',
    opts: ['Motion', 'Control', 'Sound', 'Looks'],
    correct: 1,
    fb: 'Repeat blocks direct the flow of a program, so they belong to the Control category.',
  },
  {
    q: 'In a block program, why does the order of blocks matter?',
    opts: [
      "It doesn't — Scratch runs them in a random order",
      'The blocks run top to bottom, so order decides what happens and when',
      'Order only matters for sound blocks',
      "Order only matters if you're using loops",
    ],
    correct: 1,
    fb: 'A script runs top to bottom. Swap two blocks and you can completely change what the program does.',
  },
  {
    q: 'Which block would you use to start a script when the green flag is clicked?',
    opts: ['A Motion block', 'A Looks block', 'An Events block', 'A Sound block'],
    correct: 2,
    fb: '"When green flag clicked" is an Events block — Events blocks are always what a script starts with.',
  },
  {
    q: 'A "repeat" block lets you avoid...',
    opts: ['Using more than one sprite', 'Typing or dragging the same blocks over and over', 'Using sound blocks', 'Using more than one costume'],
    correct: 1,
    fb: 'Instead of dragging "move 10 steps" four separate times, you can wrap it in a repeat block.',
  },
  {
    q: "In Stage 3 of the rover activity, why is the repeat block useful even though it doesn't change where the rover ends up?",
    opts: [
      'It makes the rover move faster',
      'It lets you write a shorter sequence for a repeated pattern of moves',
      'It is required by the game to finish',
      'It changes the colour of the rover',
    ],
    correct: 1,
    fb: 'The rover ends up in the same place either way — repeat just lets you express a repeated pattern with fewer blocks, which is tidier and easier to read.',
  },
  {
    q: "A friend's Scratch project does nothing when they press the green flag. What's most likely missing?",
    opts: ['A Sound block', 'An Events block like "when green flag clicked"', 'A Looks block', 'A costume'],
    correct: 1,
    fb: "Without an Events block at the top, nothing tells the script when to start — that's almost always the first thing to check.",
  },
];

export const MINI_CHECK = {
  qtext: 'Quick check before you move on: a program plays a sound, then waits one second, then plays the sound again. If you swapped the order of those two blocks, would the program behave the same way?',
  opts: [
    { text: 'Yes — the order of blocks makes no difference', correct: false },
    { text: 'No — it would play the sound twice with no gap, instead of once, waiting, then again', correct: true },
  ],
  fb: 'Scripts run top to bottom, so swapping the order changes the timing and outcome — order always matters.',
};

export const SORT_TOTAL = SORT_ITEMS.length;
export const MAZE_TOTAL = MAZE_LEVELS.length;
export const QUIZ_TOTAL = QUIZ_QUESTIONS.length;

// The "Before next lesson" written reflection. Pupils compare their answer
// with this model answer themselves; it isn't marked.
export const REFLECTION_QUESTION = 'In two or three sentences, explain what a block coding "sequence" is and why the repeat block is useful.';
export const REFLECTION_SAMPLE_ANSWER = 'A sequence is the order the blocks run in, top to bottom — the program does exactly what the blocks say, in that exact order, so changing the order changes what happens. The repeat block is useful because it lets you run the same block(s) several times without dragging out (or typing) identical copies of them, which makes the sequence shorter, tidier, and easier to read and fix.';

/** Points the pupil should mention, for checking their own reflection. */
export const REFLECTION_CHECKLIST = [
  'A sequence is the order the blocks run in, top to bottom.',
  'Changing the order changes what the program does.',
  'Repeat runs the same blocks several times without copying them out.',
  'That makes the program shorter and easier to read and fix.',
];
