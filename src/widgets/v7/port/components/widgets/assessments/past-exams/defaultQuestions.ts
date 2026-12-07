/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PastExamQuestion } from '../../../../types';

export const EDEXCEL_ALGORITHMS_QUESTIONS: PastExamQuestion[] = [
  {
    id: 'edx-algo-q1',
    questionNumber: 'Question 1(a)',
    marks: 4,
    questionText: 'An algorithm in Python processes student examination scores stored in a list:\n\nscores = [48, 72, 91, 35, 64, 88]\npass_count = 0\nfor s in scores:\n    if s >= 50:\n        pass_count = pass_count + 1\nprint("Passes:", pass_count)\n\n(i) State the data type of pass_count.\n(ii) State the iteration structure used on line 3.\n(iii) State the output produced when this code executes.\n(iv) Explain why a list is suitable for storing multiple examination scores.',
    codeSnippet: 'scores = [48, 72, 91, 35, 64, 88]\npass_count = 0\nfor s in scores:\n    if s >= 50:\n        pass_count = pass_count + 1\nprint("Passes:", pass_count)',
    questionType: 'short_answer',
    markScheme: [
      '1 mark for Integer (int)',
      '1 mark for Count-controlled loop / FOR loop (iteration)',
      '1 mark for Passes: 4 (for 72, 91, 64, 88)',
      '1 mark for Allows multiple values of the same type to be stored under a single identifier and iterated through easily'
    ],
    sampleAnswer: '(i) Integer (int)\n(ii) Count-controlled loop (FOR loop / iteration)\n(iii) Passes: 4\n(iv) A list allows multiple related values to be grouped under one variable identifier and accessed via index or loop iteration.'
  },
  {
    id: 'edx-algo-q2',
    questionNumber: 'Question 1(b)',
    marks: 5,
    questionText: 'A programmer has an unsorted list of 8 student names: ["Zack", "Alice", "Charlie", "David", "Ben", "Fiona", "Emma", "George"].\n\n(i) Describe how a Binary Search algorithm operates to search for "David" in a dataset, and explain why the algorithm cannot be used immediately on the list above.\n(ii) State which searching algorithm could be used on the unsorted list without sorting first.',
    questionType: 'extended_response',
    markScheme: [
      '1 mark for stating Binary Search requires the dataset to be sorted into alphabetical/numerical order first.',
      '1 mark for examining the midpoint of the list.',
      '1 mark for comparing the target item to the midpoint value.',
      '1 mark for discarding the half of the list where the item cannot be located and repeating with the remaining half.',
      '1 mark for identifying Linear Search as the algorithm that works on unsorted lists.'
    ],
    sampleAnswer: '(i) Binary Search requires the dataset to be in sorted order first; because this list is unsorted, Binary Search cannot be used immediately.\nWhen executed on a sorted list, Binary Search repeatedly identifies the middle element, compares it to the search target, and if not matched, discards the half of the dataset where the target cannot exist, repeating the process on the remaining half.\n(ii) Linear Search can be used directly on unsorted data.'
  },
  {
    id: 'edx-algo-q3',
    questionNumber: 'Question 2',
    marks: 1,
    questionText: 'Which logical comparison operator in Python checks whether two values are equal to each other?',
    questionType: 'multiple_choice',
    options: ['=', '==', '!=', '<='],
    correctAnswerIndex: 1,
    markScheme: ['1 mark for == (double equals equality comparison).'],
    sampleAnswer: '=='
  },
  {
    id: 'edx-algo-q4',
    questionNumber: 'Question 3',
    marks: 4,
    questionText: 'A subprogram is required to calculate the perimeter and area of a rectangle given length and width.\n\nComplete the Python subprogram definition below by providing the missing statements on lines 1, 3, and 4.\n\nLine 1: def calculate_metrics(length, width):\nLine 2:     area = length * width\nLine 3:     perimeter = ...\nLine 4:     return ...',
    codeSnippet: 'def calculate_metrics(length, width):\n    area = length * width\n    perimeter = 2 * (length + width)\n    return area, perimeter',
    questionType: 'short_answer',
    markScheme: [
      '1 mark for defining parameters: length, width in def statement',
      '1 mark for correct perimeter formula: 2 * (length + width) or 2 * length + 2 * width',
      '1 mark for using return statement to pass values back to caller',
      '1 mark for returning both area and perimeter'
    ],
    sampleAnswer: 'Line 1: def calculate_metrics(length, width):\nLine 3: perimeter = 2 * (length + width)\nLine 4: return area, perimeter'
  }
];

export const EDEXCEL_BINARY_QUESTIONS: PastExamQuestion[] = [
  {
    id: 'edx-bin-q1',
    questionNumber: 'Question 1',
    marks: 3,
    questionText: 'Convert the 8-bit unsigned binary integer 10110100 into:\n(a) Denary (decimal)\n(b) Hexadecimal',
    questionType: 'short_answer',
    markScheme: [
      '1 mark for binary place values: 128 + 32 + 16 + 4 = 180',
      '1 mark for Denary = 180',
      '1 mark for Hexadecimal = B4 (1011 = 11 = B, 0100 = 4)'
    ],
    sampleAnswer: '(a) Denary: 128 + 32 + 16 + 4 = 180\n(b) Hexadecimal: Split into 4-bit nibbles: 1011 = 11 = B, 0100 = 4. Result = B4'
  },
  {
    id: 'edx-bin-q2',
    questionNumber: 'Question 2',
    marks: 3,
    questionText: 'Perform binary addition on the two 8-bit binary integers below. Show your working and state whether an overflow error has occurred.\n\n  1 1 0 0 1 0 1 0  (202)\n+ 0 1 1 0 0 1 0 1  (101)\n-----------------',
    questionType: 'short_answer',
    markScheme: [
      '1 mark for correct binary column addition with carry bits',
      '1 mark for resulting binary sum: (1) 00101111',
      '1 mark for stating that an overflow error occurred because the sum exceeds 255 (requires 9 bits, cannot fit in an 8-bit register)'
    ],
    sampleAnswer: 'Addition working:\n  11001010\n+ 01100101\n= (1)00101111\n\nAn overflow error has occurred because the result (303) exceeds 255 and requires 9 bits, so the most significant carry bit cannot be stored in the 8-bit register.'
  },
  {
    id: 'edx-bin-q3',
    questionNumber: 'Question 3',
    marks: 1,
    questionText: 'How many distinct character codes can be represented using standard 7-bit ASCII encoding?',
    questionType: 'multiple_choice',
    options: ['64', '128', '256', '512'],
    correctAnswerIndex: 1,
    markScheme: ['1 mark for 128 (2^7 = 128).'],
    sampleAnswer: '128'
  }
];

export const EDEXCEL_HARDWARE_QUESTIONS: PastExamQuestion[] = [
  {
    id: 'edx-hw-q1',
    questionNumber: 'Question 1',
    marks: 4,
    questionText: 'The Von Neumann architecture features the Central Processing Unit (CPU) and Memory.\n\n(a) State the role of the Arithmetic Logic Unit (ALU).\n(b) Describe the function of the Program Counter (PC) during the Fetch stage of the Fetch-Decode-Execute cycle.',
    questionType: 'short_answer',
    markScheme: [
      '1 mark for ALU performs arithmetic calculations (addition, subtraction) and logical comparisons (AND, OR, NOT).',
      '1 mark for PC holds the memory address of the NEXT instruction to be fetched.',
      '1 mark for PC value is copied to the Memory Address Register (MAR).',
      '1 mark for PC is incremented by 1 to point to the subsequent instruction.'
    ],
    sampleAnswer: '(a) The ALU carries out mathematical calculations (+, -, *, /) and logical decisions (AND, OR, NOT, comparisons).\n(b) The Program Counter holds the memory address of the next instruction to be fetched. At the start of the fetch cycle, its value is copied to the MAR, and the PC is incremented by 1 to point to the following instruction.'
  },
  {
    id: 'edx-hw-q2',
    questionNumber: 'Question 2',
    marks: 4,
    questionText: 'Compare the characteristics of Random Access Memory (RAM) and Read Only Memory (ROM) in terms of volatility and content purpose.',
    questionType: 'short_answer',
    markScheme: [
      '1 mark for RAM is volatile (loses data when power is turned off).',
      '1 mark for ROM is non-volatile (retains data permanently without power).',
      '1 mark for RAM stores currently running programs, OS files, and active data in use.',
      '1 mark for ROM stores the bootstrap loader / BIOS startup instructions needed to boot the computer.'
    ],
    sampleAnswer: '1. Volatility: RAM is volatile memory that loses all contents when powered down, whereas ROM is non-volatile and permanently retains its instructions.\n2. Purpose: RAM holds active applications, files, and operating system data currently being processed by the CPU. ROM stores the BIOS/bootstrap loader required to initialize hardware and load the OS when the computer is powered on.'
  }
];

export const GCSE_NETWORKS_DEFAULT_QUESTIONS: PastExamQuestion[] = [
  {
    id: 'gcse-net-q1',
    questionNumber: 'Question 1(a)',
    marks: 2,
    questionText: 'State two core differences between a Local Area Network (LAN) and a Wide Area Network (WAN).',
    questionType: 'short_answer',
    markScheme: [
      '1 mark for: A LAN spans a small geographical area (e.g. single building/school campus), whereas a WAN spans a wide geographical area (e.g. cities/nations).',
      '1 mark for: LAN hardware is typically owned by the school/business, whereas WAN relies on leased third-party infrastructure (telecom cables/satellites).'
    ],
    sampleAnswer: '1. Geographical coverage: A LAN operates over a single local site, whereas a WAN spans wide geographical distances across towns or countries.\n2. Infrastructure ownership: A LAN uses private hardware owned by the institution, while a WAN relies on leased telecommunication infrastructure.'
  },
  {
    id: 'gcse-net-q2',
    questionNumber: 'Question 1(b)',
    marks: 4,
    questionText: 'Figure 1 shows a computer connected to a network switch, which connects via a firewall and gateway router to a remote web server.\n\nExplain the distinct roles of the Switch and the Router when forwarding data packets from the computer to the remote web server across LAN and WAN.',
    questionType: 'short_answer',
    markScheme: [
      '1 mark for stating the Switch operates at Layer 2 using MAC addresses to direct frames to specific local devices.',
      '1 mark for noting the Switch prevents packet collisions across the local network.',
      '1 mark for stating the Router operates at Layer 3 using IP addresses to route packets between different networks (LAN to WAN).',
      '1 mark for mentioning the Router inspects destination IP headers to select the optimal WAN route.'
    ],
    sampleAnswer: 'The Switch inspects the destination MAC address of incoming ethernet frames and forwards them strictly to the specific port connected to the destination device, reducing collision domains on the LAN. The Router inspects the destination IP address of packets to direct traffic across network boundaries (from the local LAN to the external WAN/Internet) using routing tables.'
  },
  {
    id: 'gcse-net-q3',
    questionNumber: 'Question 2',
    marks: 1,
    questionText: 'Which protocol is responsible for securely encrypting HTTP data traffic transferred between a web browser and a remote web server?',
    questionType: 'multiple_choice',
    options: ['HTTP', 'HTTPS', 'FTP', 'SMTP'],
    correctAnswerIndex: 1,
    markScheme: ['1 mark for identifying HTTPS (HyperText Transfer Protocol Secure).'],
    sampleAnswer: 'HTTPS'
  },
  {
    id: 'gcse-net-q4',
    questionNumber: 'Question 3',
    marks: 3,
    questionText: 'Describe how a Domain Name System (DNS) server resolves a web address such as "edexcel.com" into an IP address before a request packet can be sent.',
    questionType: 'short_answer',
    markScheme: [
      '1 mark for noting the user inputs a domain name (URL) into the browser.',
      '1 mark for stating the computer queries a DNS server to look up the matching numerical IP address.',
      '1 mark for stating the DNS server returns the IP address to the client so HTTP packets can be addressed.'
    ],
    sampleAnswer: 'When a user enters a domain name into a browser, the computer sends a query packet to a DNS server. The DNS server searches its records to match the domain name to its numerical IP address and returns this IP to the client, enabling the web browser to direct its HTTP request packets to the correct server.'
  }
];

export function getDefaultQuestionsForTopic(topic: string = '', examBoard: string = 'Edexcel'): PastExamQuestion[] {
  const clean = topic.toLowerCase();
  if (clean.includes('binary') || clean.includes('hex') || clean.includes('data') || clean.includes('number') || clean.includes('ascii')) {
    return EDEXCEL_BINARY_QUESTIONS;
  }
  if (clean.includes('cpu') || clean.includes('hardware') || clean.includes('ram') || clean.includes('rom') || clean.includes('von neumann') || clean.includes('memory')) {
    return EDEXCEL_HARDWARE_QUESTIONS;
  }
  if (clean.includes('network') || clean.includes('protocol') || clean.includes('internet') || clean.includes('topology')) {
    return GCSE_NETWORKS_DEFAULT_QUESTIONS;
  }
  // Default to Algorithms & Python (core of Edexcel Paper 1 & Paper 2)
  return EDEXCEL_ALGORITHMS_QUESTIONS;
}
