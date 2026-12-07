/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SCRATCH_DIAGRAM_SVG } from '../diagramAssets';
import { TopicPool } from './types';

export const SCRATCH_POOL: TopicPool = {
  name: "Scratch Visual Programming",
  mcqs: [
    {
      question: "Examine the Scratch block script diagram below. What action will the sprite perform when the Green Flag is clicked?",
      imageUrl: SCRATCH_DIAGRAM_SVG,
      codeSnippet: "when green flag clicked\n  go to x: (0) y: (0)\n  repeat (10)\n    move (10) steps\n    turn right (36) degrees",
      correctOption: "The sprite moves and turns in a complete circle returning to the start position",
      distractors: ["The sprite moves straight forward off the screen", "The sprite plays a pop sound 10 times", "The sprite changes backdrops"],
      explanation: "Moving 10 steps and turning 36 degrees repeated 10 times rotates the sprite 360 degrees, forming a complete circular loop."
    },
    {
      question: "Which color category in Scratch contains blocks used for storing numerical values such as 'score' or 'lives'?",
      imageUrl: SCRATCH_DIAGRAM_SVG,
      codeSnippet: "set [score v] to (0)\nchange [score v] by (1)",
      correctOption: "Variables (Orange)",
      distractors: ["Events (Yellow)", "Sensing (Light Blue)", "Motion (Blue)"],
      explanation: "Variables blocks in Scratch are dark orange and store values that change throughout game execution."
    },
    {
      question: "What logic structure is created by combining these two Scratch blocks?",
      codeSnippet: "forever\n  if <touching [Edge v]?> then\n    bounce\n  end\nend",
      correctOption: "An infinite loop containing conditional selection",
      distractors: ["A count-controlled loop with a counter", "A function broadcast that runs once", "A sequence of linear statements"],
      explanation: "'forever' creates an infinite loop and 'if ... then' evaluates conditional selection."
    }
  ],
  texts: [
    {
      question: "Examine the Scratch code script below. Describe the sequence of events that occurs when the space key is pressed.",
      imageUrl: SCRATCH_DIAGRAM_SVG,
      codeSnippet: "when [space v] key pressed\n  switch costume to [costume2 v]\n  say [Blast Off!] for (2) secs\n  broadcast [start_rocket v]",
      placeholder: "Detail the steps that happen when space is pressed...",
      sampleAnswer: "1. The space key event triggers the script.\n2. The sprite updates its visual appearance to costume2.\n3. A speech bubble displaying 'Blast Off!' appears for 2 seconds.\n4. A broadcast message 'start_rocket' is sent to synchronize other sprites."
    },
    {
      question: "Explain the difference between a 'repeat' loop and a 'forever' loop in Scratch, giving an example of when you would use each.",
      placeholder: "Compare repeat vs forever loops...",
      sampleAnswer: "A 'repeat' loop runs its contained blocks a fixed number of times before stopping — useful when you know exactly how many repetitions are needed, e.g. drawing a shape with a set number of sides. A 'forever' loop runs continuously with no end — useful for things that should keep happening throughout the whole program, like a sprite constantly checking if it's touching an edge."
    }
  ],
  dragDrops: [
    {
      instruction: "Classify these Scratch blocks into Events vs Control categories.",
      zones: ["Events Blocks", "Control Blocks"],
      items: [
        { text: "when green flag clicked", codeSnippet: "when green flag clicked", correctZone: "Events Blocks" },
        { text: "when space key pressed", codeSnippet: "when [space v] key pressed", correctZone: "Events Blocks" },
        { text: "repeat 10 times", codeSnippet: "repeat (10)\n  move (10) steps", correctZone: "Control Blocks" },
        { text: "if... then... else", codeSnippet: "if <touching [mouse-pointer v]?> then\n  say [Found!]\nelse\n  say [Searching...]", correctZone: "Control Blocks" }
      ]
    },
    {
      instruction: "Sort these Scratch blocks into Motion vs Looks categories.",
      zones: ["Motion Blocks", "Looks Blocks"],
      zoneExplanations: {
        "Motion Blocks": "Blocks (blue) that move or turn a sprite around the stage.",
        "Looks Blocks": "Blocks (purple) that change how a sprite appears or what it says."
      },
      items: [
        { text: "move 10 steps", codeSnippet: "move (10) steps", correctZone: "Motion Blocks" },
        { text: "turn right 15 degrees", codeSnippet: "turn right (15) degrees", correctZone: "Motion Blocks" },
        { text: "say 'Hello!' for 2 seconds", codeSnippet: "say [Hello!] for (2) secs", correctZone: "Looks Blocks" },
        { text: "switch costume", codeSnippet: "switch costume to [costume2 v]", correctZone: "Looks Blocks" }
      ]
    }
  ],
  matchers: [
    {
      instruction: "Match each Scratch visual programming term to its definition.",
      pairs: [
        { keyword: "Sprite", definition: "An interactive object or character on the Scratch stage." },
        { keyword: "Costume", definition: "An alternate visual appearance or pose for a sprite." },
        { keyword: "Broadcast", definition: "A signal sent between sprites to trigger synchronized scripts." },
        { keyword: "Backdrop", definition: "The background image displayed on the stage." }
      ]
    },
    {
      instruction: "Match each Scratch block category colour to what it controls.",
      pairs: [
        { keyword: "Motion (Blue)", definition: "Moves and turns a sprite around the stage." },
        { keyword: "Events (Yellow)", definition: "Triggers a script to start running, e.g. when a key is pressed." },
        { keyword: "Control (Orange/Brown)", definition: "Controls loops, conditions, and timing of a script." },
        { keyword: "Sensing (Light Blue)", definition: "Detects things like touching, mouse position, or key presses." }
      ]
    }
  ]
};
