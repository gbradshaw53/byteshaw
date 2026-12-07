/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TopicPool } from './types';

export const GENERAL_POOL: TopicPool = {
  name: "General Computer Science",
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
      question: "Which searching algorithm requires the input array to be sorted before searching?",
      correctOption: "Binary Search",
      distractors: ["Linear Search", "Random Search", "Bubble Search"],
      explanation: "Binary search repeatedly divides sorted data in half; unsorted data breaks this logic."
    },
    {
      question: "What is the time complexity of searching an item in an unsorted list using Linear Search?",
      correctOption: "O(n)",
      distractors: ["O(1)", "O(log n)", "O(n^2)"],
      explanation: "Linear search checks items one by one, taking up to n steps for n items."
    }
  ],
  texts: [
    {
      question: "Define the term 'Algorithm'. Describe two ways algorithms can be represented before writing actual code.",
      placeholder: "Define algorithm and list 2 representations...",
      sampleAnswer: "An algorithm is a clear, step-by-step set of instructions designed to solve a problem. They can be represented using Flowcharts (diagrams) or Pseudocode (structured text resembling programming logic)."
    },
    {
      question: "Explain why testing is a critical stage in the software development life cycle. Compare Alpha testing with Beta testing.",
      placeholder: "Discuss testing, alpha vs beta...",
      sampleAnswer: "Testing identifies bugs and ensures requirements are met before release. Alpha testing is conducted internally by in-house developers. Beta testing is conducted by real end-users in real-world environments before full launch."
    },
    {
      question: "Explain what is meant by an 'algorithm's efficiency', and why a computer scientist might care about it.",
      placeholder: "Explain algorithm efficiency...",
      sampleAnswer: "Efficiency refers to how quickly an algorithm runs and how much memory it uses, especially as the size of the input data grows. A computer scientist cares about efficiency because a slow or memory-heavy algorithm can make software unusable at scale, even if it produces the correct result."
    },
    {
      question: "Describe the main stages of the software development life cycle, from identifying a problem to releasing a finished program.",
      placeholder: "List the stages of the development life cycle...",
      sampleAnswer: "1. Analysis — understand the problem and requirements. 2. Design — plan the solution (e.g. flowcharts, pseudocode). 3. Development — write the actual code. 4. Testing — check the program works correctly and fix bugs. 5. Evaluation/Maintenance — review against requirements and make ongoing improvements."
    }
  ],
  dragDrops: [
    {
      instruction: "Classify these computational concepts into Algorithmic Thinking principles.",
      zones: ["Problem Structuring", "Algorithm Representation"],
      items: [
        { text: "Decomposition into Sub-Tasks", correctZone: "Problem Structuring" },
        { text: "Pattern Recognition", correctZone: "Problem Structuring" },
        { text: "Flowchart Diagrams", correctZone: "Algorithm Representation" },
        { text: "Structured Pseudocode", correctZone: "Algorithm Representation" }
      ]
    },
    {
      instruction: "Sort these into stages of the Software Development Life Cycle that happen Before Coding vs After Coding.",
      zones: ["Before Coding", "After Coding"],
      zoneExplanations: {
        "Before Coding": "Planning steps carried out before any program code is written.",
        "After Coding": "Steps carried out once a working program exists."
      },
      items: [
        { text: "Requirements Analysis", correctZone: "Before Coding" },
        { text: "Designing a Flowchart", correctZone: "Before Coding" },
        { text: "Testing for Bugs", correctZone: "After Coding" },
        { text: "User Evaluation", correctZone: "After Coding" }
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
      instruction: "Match each software development stage to what it involves.",
      pairs: [
        { keyword: "Analysis", definition: "Understanding the problem and gathering requirements." },
        { keyword: "Design", definition: "Planning the solution's structure before writing code." },
        { keyword: "Testing", definition: "Checking a program works correctly and finding bugs." },
        { keyword: "Maintenance", definition: "Making ongoing fixes and improvements after release." }
      ]
    }
  ]
};
