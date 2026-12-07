/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PastExamQuestion } from '../../typesAssessment';

export const EDEXCEL_SUMMER2022_QUESTIONS: PastExamQuestion[] = [
  {
    "id": "edx-2022-q1",
    "questionNumber": "Question 1",
    "topic": "Networks & Network Security",
    "year": "Summer 2022",
    "marks": 13,
    "questionType": "extended_response",
    "questionText": "Computer networks and connectivity.\n\n**(a)(i)** State what is meant by a Local Area Network (LAN). *(1 mark)*\n\n**(a)(ii)** State two differences between a LAN and a Wide Area Network (WAN). *(2 marks)*\n\n**(a)(iii)** A network has a speed of 17.08 megabits per second (Mbps). Identify the equivalent speed in bits per second. *(1 mark)*\n\n**(b)** Describe the function of a network switch in a local area network. *(3 marks)*\n\n**(c)** State two benefits of using network protocols. *(2 marks)*\n\n**(d)** Explain how packet switching forwards data across a mesh network. *(4 marks)*",
    "markScheme": [
      "Q1(a)(i) [1 mark]:",
      "\u2022 Network geographically confined to a single site/building/room (1 mark)",
      "Q1(a)(ii) [2 marks]:",
      "\u2022 WAN covers a broad geographical area / connects multiple remote sites using third-party telecommunication infrastructure (1 mark)",
      "\u2022 LAN is privately owned and maintained by the organisation (1 mark)",
      "Q1(a)(iii) [1 mark]:",
      "\u2022 B \u2014 17 080 000 bps (17.08 * 1,000,000) (1 mark)",
      "Q1(b) [3 marks]:",
      "\u2022 Connects multiple devices together on a LAN (1 mark)",
      "\u2022 Reads destination MAC address from each frame (1 mark)",
      "\u2022 Forwards frame only to the specific port of the recipient device (reducing collisions) (1 mark)",
      "Q1(c) [2 marks]:",
      "\u2022 Standardises rules and data formats so devices from different vendors can communicate (1 mark)",
      "\u2022 Ensures reliable transmission with error detection and packet ordering (1 mark)",
      "Q1(d) [4 marks]:",
      "\u2022 Large files broken down into small data packets with headers (1 mark)",
      "\u2022 Routers dynamically choose the fastest path for each packet (1 mark)",
      "\u2022 Packets may take different routes and arrive out of order (1 mark)",
      "\u2022 Destination node reassembles packets in correct order using sequence numbers (1 mark)"
    ],
    "sampleAnswer": "(a)(i) A Local Area Network is a computer network covering a small geographical area, such as a single home, school, or office building.\n\n(a)(ii) 1. Geographic scope: LANs cover small single sites, while WANs span wide geographical regions (countries/continents).\n2. Infrastructure: LAN infrastructure is privately owned, whereas WANs rely on external telecommunications providers.\n\n(a)(iii) 17,080,000 bits per second (17.08 * 1,000,000)\n\n(b) A switch connects devices on a local network. It inspects the destination MAC address of incoming data frames and forwards the data exclusively to the specific physical port connected to the destination device, avoiding network traffic collisions.\n\n(c) 1. Interoperability: Ensures hardware from different manufacturers follows the same communication rules.\n2. Error management: Defines protocols for error checking, packet acknowledgement, and resending.\n\n(d) The file is split into numbered packets. Routers inspect each packet's destination IP address and route it along the most optimal path across the network mesh. Because packets may take different routes and arrive out of order, the destination host uses the packet sequence numbers to reassemble them into the original file."
  },
  {
    "id": "edx-2022-q2",
    "questionNumber": "Question 2",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Summer 2022",
    "marks": 18,
    "questionType": "extended_response",
    "questionText": "Processor architecture and memory management.\n\n**(a)** Describe the function of the ALU, Control Unit, and Registers in the Von Neumann architecture. *(6 marks)*\n\n**(b)** Explain what happens during each stage of the Fetch-Decode-Execute (FDE) cycle. *(4 marks)*\n\n**(c)** State the difference between primary memory (RAM/ROM) and secondary storage. *(2 marks)*\n\n**(d)** Explain how virtual memory prevents system crashes when physical RAM is exhausted. *(3 marks)*\n\n**(e)** Describe how optical, magnetic, and solid-state storage devices store binary data. *(3 marks)*",
    "markScheme": [
      "Q2(a) [6 marks - 2 marks each]:",
      "\u2022 ALU: Performs mathematical arithmetic calculations and logical decisions/comparisons (2)",
      "\u2022 Control Unit: Directs data flow, manages FDE cycle, and generates timing/control signals (2)",
      "\u2022 Registers: High-speed internal memory cells that temporarily hold active data, instructions, and addresses (2)",
      "Q2(b) [4 marks]:",
      "\u2022 Fetch: Instruction retrieved from RAM address into CPU registers (PC, MAR, MDR) (2 marks)",
      "\u2022 Decode: Control Unit decodes the opcode to determine the required operation (1 mark)",
      "\u2022 Execute: ALU/registers perform the operation (e.g. arithmetic, store, jump) (1 mark)",
      "Q2(c) [2 marks]:",
      "\u2022 Primary memory is directly accessible by the CPU via internal buses with ultra-fast access times (1 mark)",
      "\u2022 Secondary storage is non-volatile long-term storage accessed via controllers/IO buses (1 mark)",
      "Q2(d) [3 marks]:",
      "\u2022 OS designates part of secondary storage (SSD/HDD) as an extension of RAM (pagefile/swap) (1 mark)",
      "\u2022 Inactive pages are moved from RAM to disk, freeing physical memory for active processes (2 marks)",
      "Q2(e) [3 marks - 1 mark each]:",
      "\u2022 Optical: Pits and lands on a reflective disc surface read by laser beam (1)",
      "\u2022 Magnetic: Magnetised iron oxide particles on spinning platters (North/South polarity) (1)",
      "\u2022 Solid state: Trapped electrical charges within flash memory floating gate transistors (1)"
    ],
    "sampleAnswer": "(a) \u2022 ALU: Executes arithmetic calculations (addition, subtraction) and Boolean comparisons (AND, OR, NOT).\n\u2022 Control Unit: Manages the clock and FDE cycle, sending control signals to direct data movement across internal CPU buses.\n\u2022 Registers: Ultra-fast temporary storage locations inside the processor holding current instructions, addresses, and calculations (e.g. PC, MAR, MDR, Accumulator).\n\n(b) 1. Fetch: The memory address in the PC is sent to the MAR; the instruction is fetched from RAM via the Data Bus into the MDR, and the PC increments.\n2. Decode: The Control Unit decodes the instruction opcode.\n3. Execute: The instruction is carried out by the ALU or registers.\n\n(c) Primary memory (RAM/ROM) is directly connected to CPU system buses for high-speed volatile data access. Secondary storage provides non-volatile long-term capacity for programs and files when power is off.\n\n(d) Virtual memory uses space on the hard drive or SSD as an overflow for RAM. When physical memory fills up, the operating system swaps inactive pages to disk, preventing application crashes.\n\n(e) Optical discs encode data as microscopic pits and lands read by a laser beam. Magnetic storage records data using magnetic polarities on spinning platters. Solid-state drives trap electric charges inside floating gate transistors."
  },
  {
    "id": "edx-2022-q3",
    "questionNumber": "Question 3",
    "topic": "Data Representation & Types",
    "year": "Summer 2022",
    "marks": 16,
    "questionType": "extended_response",
    "questionText": "Digital data representation and file calculations.\n\n**(a)** Convert the 8-bit binary number `1011 0101` to denary. *(2 marks)*\n\n**(b)** Convert the denary number `87` to 8-bit binary. *(2 marks)*\n\n**(c)** Convert the 8-bit binary number `1101 1011` to hexadecimal. *(2 marks)*\n\n**(d)(i)** A 10-colour bitmap image uses 15-bit colour depth. The image is 1028 pixels wide by 640 pixels high.\nConstruct an expression to calculate the file size of the image in Mebibytes (MiB). *(4 marks)*\n\n**(e)** Describe how sound sample rate and bit depth affect the recording quality and file size of digital audio. *(6 marks)*",
    "markScheme": [
      "Q3(a) [2 marks]:",
      "\u2022 128 + 32 + 16 + 4 + 1 = 181 (2 marks)",
      "Q3(b) [2 marks]:",
      "\u2022 64 + 16 + 4 + 2 + 1 = 0101 0111 (2 marks)",
      "Q3(c) [2 marks]:",
      "\u2022 1101 = D, 1011 = B -> DB (2 marks)",
      "Q3(d)(i) [4 marks]:",
      "\u2022 Numerator: 1028 * 640 * 15 (2 marks)",
      "\u2022 Denominator: 8 * 1024 * 1024 (2 marks)",
      "\u2022 Expression: (1028 * 640 * 15) / (8 * 1024 * 1024) MiB (4 marks)",
      "Q3(e) [6 marks]:",
      "\u2022 Sample rate: Number of audio samples recorded per second (Hz). Higher sample rate captures higher frequency sounds with greater accuracy (3 marks).",
      "\u2022 Bit depth: Number of bits allocated to store the amplitude of each sample. Higher bit depth allows more precise volume resolution and greater dynamic range (3 marks).",
      "\u2022 Both increase file size proportionally."
    ],
    "sampleAnswer": "(a) 1011 0101 = 128 + 32 + 16 + 4 + 1 = 181\n\n(b) 87 = 64 + 16 + 4 + 2 + 1 = 0101 0111\n\n(c) 1101 1011 = DB (1101=D, 1011=B)\n\n(d) (1028 * 640 * 15) / (8 * 1024 * 1024) MiB\n\n(e) The sample rate is the number of samples taken per second (e.g. 44.1 kHz). A higher sampling rate captures higher audio frequencies and reconstructs the waveform more accurately. Bit depth (e.g. 16-bit or 24-bit) specifies the number of bits used to measure the amplitude at each sample. Higher bit depth provides finer resolution between quiet and loud volumes (dynamic range), reducing quantization distortion. Both increasing sample rate and bit depth produce clearer, higher fidelity sound, but increase the resulting audio file size proportionally."
  },
  {
    "id": "edx-2022-q4",
    "questionNumber": "Question 4",
    "topic": "Cybersecurity & Data Privacy",
    "year": "Summer 2022",
    "marks": 10,
    "questionType": "extended_response",
    "questionText": "Cybersecurity protection and authentication.\n\n**(a)** Explain what is meant by Two-Factor Authentication (2FA) and give an example. *(2 marks)*\n\n**(b)** State two ways an organisation can defend against brute-force password cracking. *(2 marks)*\n\n**(c)** Describe how anti-malware software detects and neutralises computer viruses. *(3 marks)*\n\n**(d)** Explain the difference between white-hat ethical hacking and black-hat malicious hacking. *(3 marks)*",
    "markScheme": [
      "Q4(a) [2 marks]:",
      "\u2022 Requires two independent forms of identification from different categories (something you know, something you have, something you are) (1 mark)",
      "\u2022 Example: Password + SMS OTP code / fingerprint (1 mark)",
      "Q4(b) [2 marks - any two from]:",
      "\u2022 Limit failed login attempts / account lockout (1)",
      "\u2022 Require strong passwords with complexity rules (1)",
      "\u2022 Enforce CAPTCHA challenges (1)",
      "Q4(c) [3 marks]:",
      "\u2022 Scans files against a database of known malware signatures (1 mark)",
      "\u2022 Uses heuristic analysis to identify suspicious behaviour (1 mark)",
      "\u2022 Quarantines or deletes infected files to prevent execution (1 mark)",
      "Q4(d) [3 marks]:",
      "\u2022 White-hat: Authorized security testing conducted with permission to identify and report vulnerabilities to strengthen defenses (2 marks)",
      "\u2022 Black-hat: Unauthorized cyberattacks conducted with malicious intent to steal data, disrupt systems, or cause harm (1 mark)"
    ],
    "sampleAnswer": "(a) Two-Factor Authentication requires users to provide two separate verification factors to prove their identity before gaining access (e.g. entering a password and receiving a one-time SMS verification code on their phone).\n\n(b) 1. Locking user accounts after 3-5 consecutive failed login attempts.\n2. Requiring complex passwords and adding CAPTCHA verification.\n\n(c) Anti-malware software scans files for known malware virus signatures and uses heuristic behavioural analysis to detect suspicious activities. When an infected file is discovered, the software isolates it in quarantine or deletes it to prevent spread.\n\n(d) White-hat hackers are security professionals authorized to test systems and identify vulnerabilities so they can be patched. Black-hat hackers carry out illegal, unauthorized attacks to exploit security flaws for personal gain, financial theft, or disruption."
  },
  {
    "id": "edx-2022-q5",
    "questionNumber": "Question 5",
    "topic": "Computational Thinking, Algorithms & Programming",
    "year": "Summer 2022",
    "marks": 18,
    "questionType": "extended_response",
    "questionText": "Algorithms, trace tables, and programming paradigms.\n\n**(a)** Laura owns a fruit shop. A program checks the weight of boxes of strawberries:\n```python\ncount = 0; accept = 0; reject = 0\nweights = [250, 240, 260, 245]\nfor w in weights:\n    count = count + 1\n    if w >= 245:\n        accept = accept + 1\n    else:\n        reject = reject + 1\nprint(accept, reject)\n```\nTrace this program and state the final values printed. *(4 marks)*\n\n**(b)** State two benefits of using algorithms to solve computational problems. *(2 marks)*\n\n**(c)** Describe the difference between bubble sort and binary search. *(2 marks)*\n\n**(d)** Environmental impacts of electronic waste (e-waste) and energy consumption are growing concerns.\nDiscuss the environmental impacts of the rapid turnover of consumer digital technology and strategies manufacturers and consumers can adopt to promote sustainability. *(6 marks)*",
    "markScheme": [
      "Q5(a) [4 marks]:",
      "\u2022 Correct iteration through weights list (1 mark)",
      "\u2022 count = 4 (1 mark)",
      "\u2022 accept = 3 (weights 250, 260, 245) (1 mark)",
      "\u2022 reject = 1 (weight 240) -> Output: '3 1' (1 mark)",
      "Q5(b) [2 marks]:",
      "\u2022 Provides a clear, unambiguous step-by-step procedure to solve a problem (1 mark)",
      "\u2022 Can be reused, optimized, and implemented in any programming language (1 mark)",
      "Q5(c) [2 marks]:",
      "\u2022 Bubble sort is a sorting algorithm that reorders unsorted data (1 mark)",
      "\u2022 Binary search is a searching algorithm that locates a specific key in a sorted list (1 mark)",
      "Q5(d) [6 marks - Level 3 (5-6 marks)]:",
      "\u2022 Environmental impacts: E-waste toxicity (lead, mercury in landfills), greenhouse gas emissions from manufacturing and high server energy usage.",
      "\u2022 Sustainability strategies: Modular repairable device design ('Right to Repair'), trade-in and certified recycling programs, using renewable energy in cloud data centres, longer software update support lifecycles."
    ],
    "sampleAnswer": "(a) Final variable states:\ncount = 4, accept = 3, reject = 1.\nOutput printed: `3 1`\n\n(b) 1. Step-by-step clarity: Provides an unambiguous set of instructions to solve a problem systematically.\n2. Reusability: An algorithm can be implemented across various programming languages and reused in different applications.\n\n(c) Bubble sort arranges unsorted elements into ascending or descending sequence. Binary search locates a target value within a pre-sorted dataset.\n\n(d) The rapid obsolescence of digital devices creates severe environmental hazards. Millions of discarded smartphones, laptops, and tablets become e-waste, leaching toxic heavy metals (lead, mercury, cadmium) into soil and water systems. Furthermore, manufacturing digital electronics consumes rare earth minerals and generates substantial carbon emissions, amplified by the vast electricity requirements of cloud data centres. To achieve sustainability, manufacturers must embrace modular, easily repairable designs supporting the 'Right to Repair', commit to long-term software updates to extend hardware lifespans, and implement closed-loop recycling programmes. Consumers can contribute by buying refurbished equipment and avoiding frequent unnecessary upgrades."
  }
];
