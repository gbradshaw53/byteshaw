/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PastExamQuestion } from '../../typesAssessment';

export const EDEXCEL_SUMMER2024_QUESTIONS: PastExamQuestion[] = [
  {
    "id": "edx-2024-q1",
    "questionNumber": "Question 1",
    "topic": "Computational Thinking, Algorithms & Programming",
    "year": "Summer 2024",
    "marks": 16,
    "questionType": "extended_response",
    "questionText": "Computational thinking, subprograms, and search algorithms.\n\n**(a)** Identify the term that means breaking a problem down into smaller parts. *(1 mark)*\n\n**(b)** State two benefits of subprograms. *(2 marks)*\n\n**(c)** State the definition of an algorithm. *(2 marks)*\n\n**(d)** Complete the table comparing Linear Search and Binary Search properties. *(4 marks)*\n\n**(e)** Describe the difference between a high-level programming language and machine code. *(4 marks)*\n\n**(f)** State what is meant by abstraction. *(3 marks)*",
    "markScheme": [
      "Q1(a) [1 mark]:",
      "\u2022 C \u2014 Decomposition (1 mark)",
      "Q1(b) [2 marks]:",
      "\u2022 Subprograms can be written once and called multiple times (reusability) (1 mark)",
      "\u2022 Makes code modular and easier to debug / collaborative programming (1 mark)",
      "Q1(c) [2 marks]:",
      "\u2022 A step-by-step set of unambiguous instructions to solve a problem or perform a task (2 marks)",
      "Q1(d) [4 marks]:",
      "\u2022 Linear: Works on unsorted data (1), checks sequentially one by one (1)",
      "\u2022 Binary: Requires sorted data (1), repeatedly halves search space (1)",
      "Q1(e) [4 marks]:",
      "\u2022 High-level uses English-like keywords, portable, needs translation (2 marks)",
      "\u2022 Machine code consists of raw binary 0s and 1s directly executed by the CPU hardware (2 marks)",
      "Q1(f) [3 marks]:",
      "\u2022 Removing unnecessary details and focusing only on the essential characteristics needed to solve the problem (3 marks)"
    ],
    "sampleAnswer": "(a) Decomposition\n\n(b) 1. Code reusability (written once, called multiple times).\n2. Modular debugging and collaborative development.\n\n(c) An algorithm is a clear, unambiguous step-by-step set of instructions designed to solve a specific problem in a finite number of steps.\n\n(d) Linear search works on unsorted lists by checking every item sequentially. Binary search requires pre-sorted lists and repeatedly halves the search space, making it much faster for large datasets.\n\n(e) High-level languages use English-like syntax that is intuitive for humans and portable across different computers, requiring a compiler or interpreter. Machine code consists of binary instructions (1s and 0s) that the CPU executes directly.\n\n(f) Abstraction is the computational thinking process of filtering out unnecessary details and keeping only the essential information needed to solve the problem."
  },
  {
    "id": "edx-2024-q2",
    "questionNumber": "Question 2",
    "topic": "Data Representation & Types",
    "year": "Summer 2024",
    "marks": 16,
    "questionType": "extended_response",
    "questionText": "Binary arithmetic, binary shifts, and character sets.\n\n**(a)** Convert the 8-bit binary number `0100 1101` to denary. *(2 marks)*\n\n**(b)** Convert the denary number `195` to 8-bit binary. *(2 marks)*\n\n**(c)** Convert the 8-bit binary number `1100 1010` to hexadecimal. *(2 marks)*\n\n**(d)** Perform a 2-place logical shift left on `0011 0101` and state the arithmetic effect. *(3 marks)*\n\n**(e)** Add the two 8-bit binary numbers: `0110 1100 + 0011 0101`. *(3 marks)*\n\n**(f)** Explain why Unicode is replacing ASCII in modern digital applications. *(4 marks)*",
    "markScheme": [
      "Q2(a) [2 marks]:",
      "\u2022 64 + 8 + 4 + 1 = 77 (2 marks)",
      "Q2(b) [2 marks]:",
      "\u2022 128 + 64 + 2 + 1 = 1100 0011 (2 marks)",
      "Q2(c) [2 marks]:",
      "\u2022 1100 = C, 1010 = A -> CA (2 marks)",
      "Q2(d) [3 marks]:",
      "\u2022 Result: 1101 0100 (2 marks)",
      "\u2022 Arithmetic effect: Multiplies denary value by 4 (2^2) (1 mark)",
      "Q2(e) [3 marks]:",
      "\u2022 0110 1100 + 0011 0101 = 1010 0001 (3 marks)",
      "Q2(f) [4 marks]:",
      "\u2022 ASCII only uses 7/8 bits (max 256 characters) limited to English/Latin (2 marks)",
      "\u2022 Unicode uses 16/32 bits to support all world languages, technical symbols, and emojis (2 marks)"
    ],
    "sampleAnswer": "(a) 0100 1101 = 64 + 8 + 4 + 1 = 77\n\n(b) 195 = 128 + 64 + 2 + 1 = 1100 0011\n\n(c) 1100 1010 = CA\n\n(d) 1101 0100 (multiplies by 4)\n\n(e) 0110 1100 + 0011 0101 = 1010 0001\n\n(f) 7-bit ASCII is restricted to only 128 characters, which is insufficient for non-English languages. Unicode allocates 16 or 32 bits per character, supporting over 1 million characters. This allows global software to display Chinese, Arabic, Cyrillic, mathematical symbols, and emojis seamlessly across all operating systems."
  },
  {
    "id": "edx-2024-q3",
    "questionNumber": "Question 3",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Summer 2024",
    "marks": 14,
    "questionType": "extended_response",
    "questionText": "CPU components, memory hierarchy, and storage.\n\n**(a)** State the roles of the Arithmetic Logic Unit (ALU) and Program Counter (PC). *(4 marks)*\n\n**(b)** Explain the difference between primary RAM and secondary storage. *(4 marks)*\n\n**(c)** State two advantages of solid-state storage compared to magnetic storage. *(2 marks)*\n\n**(d)** Describe how the operating system manages multitasking. *(4 marks)*",
    "markScheme": [
      "Q3(a) [4 marks]:",
      "\u2022 ALU: Performs mathematical arithmetic and logical operations/comparisons (2 marks)",
      "\u2022 PC: Holds memory address of next instruction to be fetched from RAM (2 marks)",
      "Q3(b) [4 marks]:",
      "\u2022 RAM is volatile primary memory directly accessed by CPU buses (2 marks)",
      "\u2022 Secondary storage is non-volatile long-term storage accessed through I/O channels (2 marks)",
      "Q3(c) [2 marks - any two from]:",
      "\u2022 Faster read/write access and boot times (1)",
      "\u2022 Highly durable and shock-resistant (no moving parts) (1)",
      "\u2022 Silent operation and lower power consumption (1)",
      "Q3(d) [4 marks]:",
      "\u2022 Allocates time slices to each process using scheduling algorithms (2 marks)",
      "\u2022 Manages memory partitions and prevents processes from overwriting each other (2 marks)"
    ],
    "sampleAnswer": "(a) The ALU carries out all mathematical arithmetic (addition, multiplication) and logical comparisons (AND, OR, NOT). The Program Counter holds the memory address of the next instruction to be fetched from RAM.\n\n(b) RAM is fast volatile memory directly accessed by the CPU to hold currently executing software. Secondary storage (SSD/HDD) is non-volatile, providing permanent high-capacity storage for files and applications when the power is turned off.\n\n(c) 1. Faster data read/write speeds.\n2. Greater physical durability due to having no moving mechanical parts.\n\n(d) The operating system uses a process scheduler to divide CPU time into small time slices (quanta), rapidly switching execution between active programs to give the appearance of simultaneous execution. It also manages RAM allocation to prevent processes from corrupting each other's memory."
  },
  {
    "id": "edx-2024-q4",
    "questionNumber": "Question 4",
    "topic": "Networks & Network Security",
    "year": "Summer 2024",
    "marks": 17,
    "questionType": "extended_response",
    "questionText": "Network protocols, topologies, and security threats.\n\n**(a)** Explain what is meant by an IP address and how IPv4 differs from IPv6. *(4 marks)*\n\n**(b)** Describe the difference between Star topology and Mesh topology. *(4 marks)*\n\n**(c)** State the purpose of a firewall and encryption. *(4 marks)*\n\n**(d)** Describe how phishing attacks operate and state two ways to identify phishing emails. *(5 marks)*",
    "markScheme": [
      "Q4(a) [4 marks]:",
      "\u2022 IP address: Unique logical identifier for devices on a network (1 mark)",
      "\u2022 IPv4 uses 32-bit addresses (4 billion addresses) written in denary (e.g. 192.168.1.1) (1 mark)",
      "\u2022 IPv6 uses 128-bit addresses written in hex, providing an astronomical number of unique addresses (2 marks)",
      "Q4(b) [4 marks]:",
      "\u2022 Star: All nodes connect to central switch; failure of one cable affects only that node (2 marks)",
      "\u2022 Mesh: Every node connects to multiple other nodes; multiple redundant paths prevent failure (2 marks)",
      "Q4(c) [4 marks]:",
      "\u2022 Firewall: Filters and blocks unauthorized incoming and outgoing network traffic (2 marks)",
      "\u2022 Encryption: Scrambles plaintext data using a cipher key so only authorized users can read it (2 marks)",
      "Q4(d) [5 marks]:",
      "\u2022 Attacker sends fraudulent emails pretending to be a legitimate organisation to trick users into clicking malicious links (2 marks)",
      "\u2022 Identification: Generic greetings, suspicious sender domain, urgent threats, spelling errors (3 marks)"
    ],
    "sampleAnswer": "(a) An IP address is a logical numerical address assigned to each device on a network. IPv4 uses 32 bits (e.g. 192.168.1.1) providing around 4.3 billion addresses. IPv6 uses 128 bits in hexadecimal format, providing an virtually limitless number of addresses to accommodate modern internet-connected devices.\n\n(b) In a Star topology, all devices connect to a central switch. If one cable fails, only that single device disconnects. In a Mesh topology, devices are interconnected with multiple redundant routes, allowing traffic to reroute automatically if any link breaks.\n\n(c) A firewall inspects network packets and blocks unauthorised traffic based on security rules. Encryption scrambles data into ciphertext so that unauthorized interceptors cannot understand it without the decryption key.\n\n(d) Phishing involves deceptive emails impersonating trusted brands (e.g. PayPal, banks) to trick users into entering login credentials on fake websites. Phishing emails can be identified by: 1. Mismatched or suspicious sender email domains; 2. Sense of artificial urgency demanding immediate action; 3. Poor spelling and generic greetings (e.g. 'Dear Customer')."
  },
  {
    "id": "edx-2024-q5",
    "questionNumber": "Question 5",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Summer 2024",
    "marks": 12,
    "questionType": "extended_response",
    "questionText": "Artificial Intelligence, autonomous systems, and digital ethics.\n\nDiscuss the ethical, legal, and environmental impacts of increased reliance on Cloud Computing and Artificial Intelligence. *(12 marks)*",
    "markScheme": [
      "Q5 [12 marks - Level 3 (9-12 marks)]:",
      "\u2022 Ethical: Algorithmic bias, workplace automation and job loss, digital privacy erosion, autonomous weapon systems.",
      "\u2022 Legal: Copyright ownership of generative AI training materials, data sovereignty under GDPR, liability for algorithmic harm.",
      "\u2022 Environmental: Enormous electricity and water consumption of hyperscale AI data centres vs AI optimizations in renewable power grids."
    ],
    "sampleAnswer": "The rapid expansion of cloud computing and artificial intelligence brings profound ethical, legal, and environmental consequences. Ethically, AI algorithms trained on historical data risk embedding systemic bias in critical sectors like recruitment and loan approvals. Furthermore, generative AI and automation threaten job security across creative and administrative professions. Legally, the ownership of data scraped to train foundation models poses severe copyright and GDPR privacy challenges, while determining legal liability when autonomous AI systems make catastrophic errors remains unresolved. Environmentally, running hyperscale cloud data centres and training large AI models requires immense electrical power and water cooling, accelerating carbon emissions. While cloud platforms can improve server efficiency and AI can help optimize renewable energy grids, robust government regulations, green data centre initiatives, and ethical AI auditing are urgently required to ensure sustainable and equitable technological progress."
  }
];
