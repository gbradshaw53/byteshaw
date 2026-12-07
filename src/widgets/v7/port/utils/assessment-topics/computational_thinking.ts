/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TopicPool } from './types';

export const COMPUTATIONAL_THINKING_POOL: TopicPool = {
  name: "Computational Thinking",
  mcqs: [
    {
      question: "What is Abstraction in computational thinking?",
      correctOption: "Removing unnecessary details to focus on essential elements",
      distractors: ["Breaking a large problem down into smaller manageable sub-problems", "Writing code without testing for errors", "Converting source code directly into binary assembly"],
      explanation: "Abstraction filters out unnecessary complexity so you can focus on core logic."
    },
    {
      question: "What is Decomposition in problem solving?",
      correctOption: "Breaking a complex problem down into smaller, manageable sub-problems",
      distractors: ["Removing unnecessary details from a diagram", "Looking for similarities across different problems", "Writing instructions in pseudocode format"],
      explanation: "Decomposition breaks big tasks into step-by-step smaller modules."
    },
    {
      question: "In a standard flowchart, what does a diamond shape represent?",
      correctOption: "A Decision point (If / Else branch)",
      distractors: ["A Process calculation", "Start or End Terminator", "Input / Output operation"],
      explanation: "Diamonds represent decision points where flow splits based on true/false conditions."
    },
    {
      question: "What is Pattern Recognition in computational thinking?",
      correctOption: "Identifying similarities or trends between problems to reuse known solutions",
      distractors: ["Testing a program for bugs", "Converting a problem into a flowchart", "Deleting duplicate lines of code"],
      explanation: "Spotting patterns lets you apply a solution that worked before to a new, similar problem."
    },
    {
      question: "Which of these is an example of Algorithmic Thinking?",
      correctOption: "Writing a precise, ordered set of steps to solve a problem",
      distractors: ["Choosing a font for a presentation", "Deciding which programming language is most popular", "Buying a faster computer"],
      explanation: "Algorithmic thinking is about designing a clear, logical sequence of steps that reliably solves a problem."
    },
    {
      question: "What is the main purpose of using pseudocode before writing real program code?",
      correctOption: "To plan the logic of a solution in plain, structured language before implementation",
      distractors: ["To make the program run faster", "To automatically generate test data", "To compress the final program"],
      explanation: "Pseudocode lets a programmer design and check the logic of an algorithm without worrying about a specific language's syntax."
    }
  ],
  texts: [
    {
      question: "Define the term 'Algorithm'. Describe two ways algorithms can be represented before writing actual code.",
      placeholder: "Define algorithm and list 2 representations...",
      sampleAnswer: "An algorithm is a clear, step-by-step set of instructions designed to solve a problem. They can be represented using Flowcharts (diagrams) or Pseudocode (structured text resembling programming logic)."
    },
    {
      question: "Explain how Decomposition and Abstraction work together when tackling a large, complex problem.",
      placeholder: "Explain decomposition and abstraction together...",
      sampleAnswer: "Decomposition breaks the large problem into smaller, more manageable sub-problems. Abstraction then lets you focus on the essential details of each sub-problem while ignoring irrelevant complexity, making each part easier to solve and understand."
    },
    {
      question: "Describe a real-world example of Pattern Recognition being used to solve a computing problem.",
      placeholder: "Give a real-world pattern recognition example...",
      sampleAnswer: "A example is a spam filter recognising common patterns in phrasing, sender addresses, or links across many emails to identify new spam messages, reusing the pattern rather than checking every email from scratch."
    },
    {
      question: "Compare a flowchart and pseudocode as two ways of representing an algorithm. Give one advantage of each.",
      placeholder: "Compare flowcharts and pseudocode...",
      sampleAnswer: "A flowchart uses shapes and arrows to visually show the flow of a program, making it easy to see the overall structure at a glance. Pseudocode uses structured, code-like text, which is quicker to write for complex logic and translates more directly into real program code."
    }
  ],
  dragDrops: [
    {
      instruction: "Classify these computational concepts into Algorithmic Thinking principles.",
      zones: ["Problem Structuring", "Algorithm Representation"],
      zoneExplanations: {
        "Problem Structuring": "Techniques used to break down and simplify a problem before solving it.",
        "Algorithm Representation": "Ways of writing out or displaying a solution's step-by-step logic."
      },
      items: [
        { text: "Decomposition into Sub-Tasks", correctZone: "Problem Structuring" },
        { text: "Pattern Recognition", correctZone: "Problem Structuring" },
        { text: "Flowchart Diagrams", correctZone: "Algorithm Representation" },
        { text: "Structured Pseudocode", correctZone: "Algorithm Representation" }
      ]
    },
    {
      instruction: "Sort these flowchart symbols by what they represent.",
      zones: ["Process / Action", "Decision / Input-Output"],
      zoneExplanations: {
        "Process / Action": "A rectangle showing a single step or calculation being carried out.",
        "Decision / Input-Output": "A diamond (decision) or parallelogram (input/output) controlling or exchanging data."
      },
      items: [
        { text: "Rectangle: 'Calculate total'", correctZone: "Process / Action" },
        { text: "Rectangle: 'Set counter to 0'", correctZone: "Process / Action" },
        { text: "Diamond: 'Is number > 10?'", correctZone: "Decision / Input-Output" },
        { text: "Parallelogram: 'Input student name'", correctZone: "Decision / Input-Output" }
      ]
    }
  ],
  matchers: [
    {
      instruction: "Match each computational thinking term to its definition.",
      pairs: [
        { keyword: "Algorithm", definition: "A step-by-step sequence of instructions to solve a problem." },
        { keyword: "Decomposition", definition: "Breaking a complex problem into smaller, simpler parts." },
        { keyword: "Pattern Recognition", definition: "Identifying trends or similarities among different problems." },
        { keyword: "Abstraction", definition: "Focusing on key information while ignoring irrelevancies." }
      ]
    },
    {
      instruction: "Match each flowchart symbol to what it represents.",
      pairs: [
        { keyword: "Oval / Rounded Rectangle", definition: "Marks the Start or End (Terminator) of a flowchart." },
        { keyword: "Rectangle", definition: "Represents a Process step or calculation." },
        { keyword: "Diamond", definition: "Represents a Decision point with Yes/No branches." },
        { keyword: "Parallelogram", definition: "Represents Input or Output of data." }
      ]
    }
  ]
};
