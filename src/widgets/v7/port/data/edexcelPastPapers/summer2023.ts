/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PastExamQuestion } from '../../typesAssessment';

export const EDEXCEL_SUMMER2023_QUESTIONS: PastExamQuestion[] = [
  {
    "id": "edx-2023-q1",
    "questionNumber": "Question 1",
    "topic": "Data Representation & Types",
    "year": "Summer 2023",
    "marks": 15,
    "questionType": "extended_response",
    "questionText": "Binary systems, hexadecimal conversion, and character encoding.\n\n**(a)** Convert the 8-bit binary number `0110 1001` to denary. *(2 marks)*\n\n**(b)** Convert the denary number `105` to 8-bit binary. *(2 marks)*\n\n**(c)** Convert the 8-bit binary number `1111 0101` to hexadecimal. *(2 marks)*\n\n**(d)** Add the two 8-bit binary numbers: `0011 0110 + 0101 1001`. *(2 marks)*\n\n**(e)** Describe how ASCII and Unicode represent characters in binary. *(4 marks)*\n\n**(f)** State what is meant by an overflow error in binary addition. *(3 marks)*",
    "markScheme": [
      "Q1(a) [2 marks]:",
      "\u2022 64 + 32 + 8 + 1 = 105 (2 marks)",
      "Q1(b) [2 marks]:",
      "\u2022 64 + 32 + 8 + 1 = 0110 1001 (2 marks)",
      "Q1(c) [2 marks]:",
      "\u2022 1111 = F, 0101 = 5 -> F5 (2 marks)",
      "Q1(d) [2 marks]:",
      "\u2022 0011 0110 + 0101 1001 = 1000 1111 (2 marks)",
      "Q1(e) [4 marks]:",
      "\u2022 ASCII uses 7/8 bits per character, supporting 128-256 Latin characters and control codes (2 marks)",
      "\u2022 Unicode uses 16/32 bits, allowing over 1 million characters across all world languages, symbols, and emojis (2 marks)",
      "Q1(f) [3 marks]:",
      "\u2022 Occurs when the sum of two binary integers produces a carry bit that exceeds the allocated bit width (e.g. 9th bit in 8-bit register) (2 marks)",
      "\u2022 Leads to truncation and incorrect arithmetic results (1 mark)"
    ],
    "sampleAnswer": "(a) 0110 1001 = 64 + 32 + 8 + 1 = 105\n\n(b) 105 = 64 + 32 + 8 + 1 = 0110 1001\n\n(c) 1111 0101 = F5\n\n(d) 0011 0110 + 0101 1001 = 1000 1111\n\n(e) ASCII uses 7 or 8 bits per character to represent basic English letters, digits, and punctuation (up to 256 symbols). Unicode uses 16 or 32 bits per character, accommodating over 1 million code points to represent all international scripts, mathematical symbols, and emojis worldwide.\n\n(f) An overflow error occurs when the mathematical result of adding binary numbers is too large to fit in the allocated register size (for example, generating a 9-bit result in an 8-bit byte), causing the extra most significant bit to be lost and resulting in incorrect calculation data."
  },
  {
    "id": "edx-2023-q2",
    "questionNumber": "Question 2",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Summer 2023",
    "marks": 12,
    "questionType": "extended_response",
    "questionText": "Operating systems, memory management, and system architecture.\n\n**(a)** State two functions of an Operating System. *(2 marks)*\n\n**(b)** Describe the difference between RAM and ROM in a personal computer. *(4 marks)*\n\n**(c)** State the role of utility software and give two examples. *(3 marks)*\n\n**(d)** Explain how defragmentation software improves hard drive performance. *(3 marks)*",
    "markScheme": [
      "Q2(a) [2 marks - any two from]:",
      "\u2022 Process and CPU scheduling (1)",
      "\u2022 Memory management (RAM allocation and virtual memory) (1)",
      "\u2022 File and storage management (1)",
      "\u2022 User interface management (GUI / CLI) (1)",
      "\u2022 Peripheral and device driver management (1)",
      "Q2(b) [4 marks]:",
      "\u2022 RAM: Volatile, read-write, stores currently executing applications and data (2 marks)",
      "\u2022 ROM: Non-volatile, read-only, permanently stores BIOS / bootstrap startup code (2 marks)",
      "Q2(c) [3 marks]:",
      "\u2022 Utility software performs routine maintenance, optimization, and security tasks for the OS (1 mark)",
      "\u2022 Examples: Disk defragmenter, antivirus scanner, backup utility, file compression tool (2 marks)",
      "Q2(d) [3 marks]:",
      "\u2022 Over time, file fragments become scattered across non-contiguous sectors of the magnetic disk (1 mark)",
      "\u2022 Defragmentation reorganizes file blocks into contiguous disk sectors (1 mark)",
      "\u2022 Reduces read/write head movement, speeding up file access times (1 mark)"
    ],
    "sampleAnswer": "(a) 1. Managing memory allocation for running programs.\n2. Providing a user interface (GUI/CLI) and scheduling processor time.\n\n(b) RAM is volatile memory that temporarily stores open applications and active data; it can be read from and written to, but loses its contents when power is lost. ROM is non-volatile read-only memory that permanently holds the BIOS bootstrap firmware needed to start up the computer.\n\n(c) Utility software maintains, optimizes, and protects the computer system. Examples: 1. Disk defragmentation tools; 2. Antivirus security scanners.\n\n(d) Files saved and edited repeatedly become fragmented across non-contiguous disk sectors. Defragmentation software rearranges file clusters so each file is stored sequentially in contiguous sectors, minimizing physical read-head movement and speeding up file load times."
  },
  {
    "id": "edx-2023-q3",
    "questionNumber": "Question 3",
    "topic": "Networks & Network Security",
    "year": "Summer 2023",
    "marks": 9,
    "questionType": "extended_response",
    "questionText": "Network transmission media and communication protocols.\n\n**(a)** State two factors that affect network transmission speeds (bandwidth). *(2 marks)*\n\n**(b)** Describe the difference between client-server and peer-to-peer network architectures. *(4 marks)*\n\n**(c)** State the purpose of the TCP/IP protocol stack. *(3 marks)*",
    "markScheme": [
      "Q3(a) [2 marks - any two from]:",
      "\u2022 Transmission medium (copper vs fibre-optic vs wireless) (1)",
      "\u2022 Network traffic / number of active users (1)",
      "\u2022 Physical distance / interference / number of network hops (1)",
      "Q3(b) [4 marks]:",
      "\u2022 Client-Server: Central server manages files, security, and access rights; client devices request resources from server (2 marks)",
      "\u2022 Peer-to-Peer: All computers have equal status and share files/peripherals directly without a central server (2 marks)",
      "Q3(c) [3 marks]:",
      "\u2022 Standard suite of networking protocols governing internet communication (1 mark)",
      "\u2022 TCP breaks messages into packets and guarantees reliable in-order delivery (1 mark)",
      "\u2022 IP handles packet addressing and routing across wide area networks (1 mark)"
    ],
    "sampleAnswer": "(a) 1. Choice of transmission media (fibre-optic cables offer much higher bandwidth than Wi-Fi or copper).\n2. Network congestion (number of connected users downloading data simultaneously).\n\n(b) In a client-server network, a centralized server controls resources, user authentication, and data storage, while client workstations request services. In a peer-to-peer network, all devices have equal status and share files directly between each other without relying on a central server.\n\n(c) The TCP/IP stack is the fundamental communication protocol suite of the internet. TCP manages packet breakdown, error checking, and reassembly at the destination. IP assigns numerical addresses to packets and routes them across interconnected networks."
  },
  {
    "id": "edx-2023-q4",
    "questionNumber": "Question 4",
    "topic": "Logic Gates & Boolean Logic",
    "year": "Summer 2023",
    "marks": 20,
    "questionType": "extended_response",
    "questionText": "Digital logic, flowchart modeling, and team collaboration.\n\n**(a)** A security system turns on a floodlight when sunlight falls below a threshold AND motion is detected.\nComplete the truth table for inputs (Darkness `D`, Motion `M`). *(4 marks)*\n\n**(b)** Draw a flowchart showing an algorithm that inputs numbers repeatedly until a negative number is entered, then outputs the total sum. *(6 marks)*\n\n**(c)** A team of student programmers are developing a maze game.\nExplain how decomposition and subprograms allow them to collaborate effectively. *(5 marks)*\n\n**(d)** State the difference between relational and arithmetic operators. *(5 marks)*",
    "diagramImageUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA2gAAAK2CAIAAABrM7e5AAAACXBIWXMAAA7EAAAOxAGVKw4bAAAZ+0lEQVR4nO3d4WsUZxjA8c9733",
    "markScheme": [
      "Q4(a) [4 marks]:",
      "\u2022 Rows (0,0)=0; (0,1)=0; (1,0)=0; (1,1)=1 (4 marks)",
      "Q4(b) [6 marks]:",
      "\u2022 Start and Stop terminators (1 mark)",
      "\u2022 Initialise total = 0 (1 mark)",
      "\u2022 Input number N (1 mark)",
      "\u2022 Decision diamond: N < 0? (1 mark)",
      "\u2022 Loop back on No: total = total + N (1 mark)",
      "\u2022 Output total on Yes and end (1 mark)",
      "Q4(c) [5 marks]:",
      "\u2022 Decomposition divides game into modules (player movement, enemy AI, graphics, scoring) (2 marks)",
      "\u2022 Programmers work on separate functions simultaneously without code conflicts (2 marks)",
      "\u2022 Modules are integrated and tested independently (1 mark)",
      "Q4(d) [5 marks]:",
      "\u2022 Arithmetic operators (+, -, *, /, MOD, DIV) perform mathematical calculations and return numerical values (2 marks)",
      "\u2022 Relational operators (==, !=, <, >, <=, >=) compare two values and return a Boolean result (TRUE/FALSE) (3 marks)"
    ],
    "sampleAnswer": "(a) Output: 0, 0, 0, 1 for inputs (0,0), (0,1), (1,0), (1,1).\n\n(b) 1. Start terminator -> 2. Process: total = 0 -> 3. Input: number -> 4. Decision: is number < 0? -> If NO, total = total + number, loop back to Input -> If YES, Output total -> Stop terminator.\n\n(c) Decomposition breaks the large maze game project into smaller sub-problems (player movement, wall collisions, monster AI, HUD rendering). Each student can be assigned an individual subprogram to code and test in isolation, speeding up development and simplifying debugging.\n\n(d) Arithmetic operators perform mathematical calculations on numbers (e.g. `+`, `-`, `*`, `/`) and evaluate to a number. Relational operators compare two values (e.g. `<`, `>`, `==`, `!=`) and evaluate to a Boolean truth value (TRUE or FALSE)."
  },
  {
    "id": "edx-2023-q5",
    "questionNumber": "Question 5",
    "topic": "Data Representation & Types",
    "year": "Summer 2023",
    "marks": 19,
    "questionType": "extended_response",
    "questionText": "Sound digitization, image encoding, and algorithmic search.\n\n**(a)** An analogue sound is sampled for 1 second at a sampling frequency of 10 Hz with 3-bit sample resolution.\nDescribe the sampling graph and state the total bits required to store the sound. *(5 marks)*\n\n**(b)** An image uses 1 bit per pixel. Explain why this image can only represent 2 colours. *(2 marks)*\n\n**(c)** State the difference between binary search and linear search in best-case and worst-case scenarios. *(4 marks)*\n\n**(d)** Autonomous algorithms make decisions in self-driving cars, judicial sentencing, and hiring.\nDiscuss the ethical and legal issues of automated decision-making and algorithmic bias. *(8 marks)*",
    "markScheme": [
      "Q5(a) [5 marks]:",
      "\u2022 Graph has Time (0.0 to 1.0s) on X-axis and Amplitude on Y-axis (2 marks)",
      "\u2022 10 samples taken per second (1 mark)",
      "\u2022 Total bits = 10 samples * 3 bits = 30 bits (2 marks)",
      "Q5(b) [2 marks]:",
      "\u2022 1 bit has only 2 possible binary states (0 or 1) (1 mark), which can only represent 2 unique colours (e.g. black and white) (1 mark)",
      "Q5(c) [4 marks]:",
      "\u2022 Linear: Best case = 1 comparison [O(1)], Worst case = N comparisons [O(N)] (2 marks)",
      "\u2022 Binary: Best case = 1 comparison (middle item) [O(1)], Worst case = log2(N) comparisons [O(log N)] (2 marks)",
      "Q5(d) [8 marks - Level 3 (7-8 marks)]:",
      "\u2022 Ethical issues: Algorithmic bias reflecting historical prejudice in training data, lack of human empathy, transparency and 'black box' opacity.",
      "\u2022 Legal issues: Accountability when autonomous decisions cause harm, GDPR right to explanation, compliance with equality laws."
    ],
    "sampleAnswer": "(a) The graph plots Time (0.0s to 1.0s) on the X-axis and Amplitude on the Y-axis. 10 discrete vertical measurements are taken at 0.1s intervals. Total file size = 10 samples * 3 bits = 30 bits.\n\n(b) A single bit can only hold two binary states (0 or 1), which can represent a maximum of 2^1 = 2 distinct colours (such as black and white).\n\n(c) \u2022 Linear search: Best case = 1 comparison (item is at the beginning); Worst case = N comparisons (item is at the end or absent).\n\u2022 Binary search: Best case = 1 comparison (item is at exact midpoint); Worst case = log2(N) comparisons.\n\n(d) Automated decision-making algorithms raise severe ethical and legal challenges. If training datasets reflect historical human biases, machine learning models will perpetuate and amplify discrimination in hiring, loan approvals, and judicial sentencing. Furthermore, deep neural networks often operate as 'black boxes', where neither developers nor victims can understand why a decision was reached, violating the GDPR principle of transparency and the 'right to an explanation'. Legally, assigning liability is difficult: if an autonomous self-driving vehicle crashes, is the software developer, automotive manufacturer, or passenger responsible? To mitigate these risks, regulatory bodies must mandate independent algorithmic auditing, diverse training data, and human oversight in life-altering decisions."
  }
];
