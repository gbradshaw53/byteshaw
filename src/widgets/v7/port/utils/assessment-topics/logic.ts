/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TopicPool } from './types';

export const LOGIC_POOL: TopicPool = {
  name: "Logic Gates & Boolean Algebra",
  mcqs: [
    {
      question: "An AND logic gate outputs 1 (True) when...",
      correctOption: "Both of its inputs are 1 (True)",
      distractors: ["At least one input is 1 (True)", "Neither input is 1 (True)", "Exactly one input is 1 (True)"],
      explanation: "An AND gate only outputs True when every one of its inputs is also True."
    },
    {
      question: "An OR logic gate outputs 1 (True) when...",
      correctOption: "At least one of its inputs is 1 (True)",
      distractors: ["Both inputs must be 1 (True)", "Neither input is 1 (True)", "Both inputs must be 0 (False)"],
      explanation: "An OR gate outputs True as soon as any one of its inputs is True."
    },
    {
      question: "What does a NOT logic gate do to a single input?",
      correctOption: "Inverts it — a True input becomes False, and a False input becomes True",
      distractors: ["Combines it with another input using AND logic", "Always outputs True regardless of input", "Doubles the input value"],
      explanation: "NOT is a unary gate that simply flips (inverts) whatever value it receives."
    },
    {
      question: "How many rows are there in a truth table for a logic circuit with 3 inputs?",
      correctOption: "8",
      distractors: ["3", "6", "9"],
      explanation: "A truth table has 2^n rows for n inputs, so 3 inputs give 2^3 = 8 possible combinations."
    },
    {
      question: "Which Boolean expression correctly represents 'A AND B'?",
      correctOption: "A · B (or A AND B)",
      distractors: ["A + B", "A XOR B", "NOT A"],
      explanation: "A dot (·) or the word AND is the standard way to represent Boolean AND between two variables."
    },
    {
      question: "In a real-world system, which logic gate would you use to trigger an alarm only when BOTH a door sensor AND a motion sensor detect an intruder?",
      correctOption: "AND gate",
      distractors: ["OR gate", "NOT gate", "Single input, no gate needed"],
      explanation: "An AND gate only outputs True when both conditions (door sensor and motion sensor) are true at the same time."
    }
  ],
  texts: [
    {
      question: "Explain the difference between an AND gate and an OR gate, using a truth table or clear description for each.",
      placeholder: "Explain AND vs OR with examples...",
      sampleAnswer: "An AND gate only outputs True (1) when all of its inputs are True. An OR gate outputs True (1) when at least one of its inputs is True. For two inputs A and B: AND is True only for (1,1); OR is True for (1,0), (0,1), and (1,1)."
    },
    {
      question: "Describe a real-world scenario (e.g. a vending machine or a car safety system) and explain how AND/OR logic could control it.",
      placeholder: "Give a real-world logic gate scenario...",
      sampleAnswer: "A car's seatbelt warning light could use an AND gate: it only turns on when the engine is running AND the seatbelt is not fastened. If either condition is false, the alarm stays off, showing how AND requires all conditions to be true together."
    },
    {
      question: "Draw or describe a truth table for a NOT gate, and explain why it is called a 'unary' gate.",
      placeholder: "Describe the NOT gate truth table...",
      sampleAnswer: "A NOT gate has one input and one output: input 0 gives output 1, and input 1 gives output 0. It is called 'unary' because it only takes a single input, unlike AND/OR which take two or more."
    }
  ],
  dragDrops: [
    {
      instruction: "Classify these statements as describing an AND gate or an OR gate.",
      zones: ["AND Gate", "OR Gate"],
      zoneExplanations: {
        "AND Gate": "Requires every input to be True for the output to be True.",
        "OR Gate": "Only needs one input to be True for the output to be True."
      },
      items: [
        { text: "Output is True only if all inputs are True", correctZone: "AND Gate" },
        { text: "Used when every condition must be met", correctZone: "AND Gate" },
        { text: "Output is True if any single input is True", correctZone: "OR Gate" },
        { text: "Used when just one of several conditions is enough", correctZone: "OR Gate" }
      ]
    },
    {
      instruction: "Sort these logic gate names by how many inputs they typically take.",
      zones: ["One Input (Unary)", "Two or More Inputs"],
      zoneExplanations: {
        "One Input (Unary)": "Gates that invert or act on a single signal.",
        "Two or More Inputs": "Gates that combine multiple signals together."
      },
      items: [
        { text: "NOT Gate", correctZone: "One Input (Unary)" },
        { text: "AND Gate", correctZone: "Two or More Inputs" },
        { text: "OR Gate", correctZone: "Two or More Inputs" },
        { text: "XOR Gate", correctZone: "Two or More Inputs" }
      ]
    }
  ],
  matchers: [
    {
      instruction: "Match each logic gate to its behaviour.",
      pairs: [
        { keyword: "AND", definition: "Outputs True only when all inputs are True." },
        { keyword: "OR", definition: "Outputs True when at least one input is True." },
        { keyword: "NOT", definition: "Inverts a single input (True becomes False, and vice versa)." },
        { keyword: "XOR", definition: "Outputs True only when the inputs are different from each other." }
      ]
    },
    {
      instruction: "Match each Boolean/logic term to its correct definition.",
      pairs: [
        { keyword: "Truth Table", definition: "A table showing every possible input combination and the resulting output." },
        { keyword: "Boolean Value", definition: "A data value that can only be True (1) or False (0)." },
        { keyword: "Logic Circuit", definition: "A combination of logic gates connected together to perform a task." },
        { keyword: "Input", definition: "A signal fed into a logic gate before it is processed." }
      ]
    }
  ]
};
