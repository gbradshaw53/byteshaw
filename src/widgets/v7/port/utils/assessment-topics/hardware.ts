/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CPU_DIAGRAM_SVG } from '../diagramAssets';
import { TopicPool } from './types';

export const HARDWARE_POOL: TopicPool = {
  name: "Hardware & CPU Architecture",
  mcqs: [
    {
      question: "Examine the Von Neumann CPU Architecture diagram below. Which CPU register holds the memory address of the next instruction to be fetched?",
      imageUrl: CPU_DIAGRAM_SVG,
      correctOption: "Program Counter (PC)",
      distractors: ["Memory Data Register (MDR)", "Accumulator (ACC)", "Current Instruction Register (CIR)"],
      explanation: "The PC increments each cycle to point to the next instruction in RAM."
    },
    {
      question: "What is the key difference between RAM and ROM?",
      correctOption: "RAM is volatile (loses data on power off), while ROM is non-volatile",
      distractors: ["ROM is faster than RAM", "RAM stores BIOS startup code permanently", "ROM can be edited continuously during execution"],
      explanation: "RAM requires power to maintain state; ROM retains firmware even when turned off."
    },
    {
      question: "Which component inside the CPU performs mathematical calculations and logic operations?",
      imageUrl: CPU_DIAGRAM_SVG,
      correctOption: "Arithmetic Logic Unit (ALU)",
      distractors: ["Control Unit (CU)", "Cache Memory", "System Bus"],
      explanation: "The ALU executes arithmetic (ADD, SUB) and logical (AND, OR) operations."
    },
    {
      question: "Why is Cache memory integrated close to or inside the CPU processor?",
      correctOption: "To provide ultra-fast access to frequently used instructions and data",
      distractors: ["To replace secondary hard drive storage", "To lower the electrical power usage of the computer", "To store graphics textures for 3D games"],
      explanation: "Cache is extremely fast memory that reduces the time CPU spends waiting for main RAM."
    }
  ],
  texts: [
    {
      question: "Explain the three main steps of the Fetch-Decode-Execute (FDE) CPU cycle.",
      imageUrl: CPU_DIAGRAM_SVG,
      placeholder: "Detail the FDE cycle...",
      sampleAnswer: "1. Fetch: CPU retrieves instruction from RAM address stored in PC into CIR. 2. Decode: Control Unit decodes what action the instruction requires. 3. Execute: CPU executes the instruction (e.g., ALU performs calculation or writes data to RAM)."
    },
    {
      question: "Explain how increasing a CPU's clock speed and number of cores can affect a computer's performance.",
      placeholder: "Discuss clock speed and cores...",
      sampleAnswer: "A higher clock speed lets the CPU complete more fetch-decode-execute cycles per second, processing instructions faster. More cores allow multiple instructions or tasks to be processed truly in parallel, improving performance for multitasking and multi-threaded software — though not every program can make use of extra cores."
    }
  ],
  dragDrops: [
    {
      instruction: "Sort these computer components into Primary Storage vs Secondary Storage.",
      zones: ["Primary Storage", "Secondary Storage"],
      items: [
        { text: "RAM (Random Access Memory)", correctZone: "Primary Storage" },
        { text: "Cache Memory", correctZone: "Primary Storage" },
        { text: "Solid State Drive (SSD)", correctZone: "Secondary Storage" },
        { text: "USB Flash Memory Stick", correctZone: "Secondary Storage" }
      ]
    },
    {
      instruction: "Classify these stages into the Fetch-Decode-Execute cycle steps.",
      zones: ["Fetch / Decode", "Execute"],
      zoneExplanations: {
        "Fetch / Decode": "Retrieving the instruction from memory and working out what it means.",
        "Execute": "Actually carrying out the instruction's action."
      },
      items: [
        { text: "PC loads next instruction address", correctZone: "Fetch / Decode" },
        { text: "Instruction copied into CIR", correctZone: "Fetch / Decode" },
        { text: "ALU performs a calculation", correctZone: "Execute" },
        { text: "Result is written back to a register", correctZone: "Execute" }
      ]
    }
  ],
  matchers: [
    {
      instruction: "Match each CPU component to its correct responsibility.",
      pairs: [
        { keyword: "Control Unit (CU)", definition: "Manages the execution of instructions and controls flow of data." },
        { keyword: "ALU", definition: "Executes arithmetic calculations and logical decisions." },
        { keyword: "Registers", definition: "Small, high-speed temporary storage locations inside the CPU." },
        { keyword: "Clock", definition: "Generates electronic pulses to synchronize CPU operations." }
      ]
    },
    {
      instruction: "Match each hardware performance factor to what it affects.",
      pairs: [
        { keyword: "Clock Speed", definition: "How many instruction cycles the CPU can complete per second." },
        { keyword: "Number of Cores", definition: "How many instructions the CPU can process truly in parallel." },
        { keyword: "Cache Size", definition: "How much frequently-used data the CPU can access almost instantly." },
        { keyword: "Word Length", definition: "How much data the CPU can process in a single operation." }
      ]
    }
  ]
};
