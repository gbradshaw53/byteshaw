/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PastExamQuestion } from '../../typesAssessment';

export const EDEXCEL_SUMMER2018_QUESTIONS: PastExamQuestion[] = [
  {
    "id": "edx-2018-q1",
    "questionNumber": "Question 1",
    "topic": "Data Representation & Types",
    "year": "Summer 2018",
    "marks": 13,
    "questionType": "extended_response",
    "questionText": "An online quiz asks students questions about computer science topics.\n\n**(a)** Images are used in some of the questions.\n**(i)** An image is 300 pixels high and 200 pixels wide.\nConstruct an expression to calculate how many pixels are needed to represent this image. *(1 mark)*\n\n**(ii)** An image file uses 24-bit colour depth.\nDescribe how 24 bits are used to represent the colour in the file. *(3 marks)*\n\n**(b)** One of the colours used in an image is 'cadet blue'.\n'Cadet blue' in binary is: `0101 1111 1001 1110 1010 0000`\nConvert `0101 1111 1001 1110 1010 0000` to hexadecimal. *(3 marks)*\n\n**(c)** A player earns a badge for every 100 questions they answer correctly, providing this includes at least 10 hard questions or 30 medium questions.\nThis can be expressed as: `(NQ >= 100) AND (HQ >= 10 OR MQ >= 30)`.\nComplete the truth table for inputs (NQ, HQ, MQ). *(6 marks)*",
    "diagramImageUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABYsAAAMqCAIAAAA02fW8AAAACXBIWXMAAA7EAAAOxAGVKw4bAAAZ+0lEQVR4nO3d8W/UVf7H8c9735rO",
    "markScheme": [
      "Q1(a)(i) [1 mark]:",
      "\u2022 300 * 200 OR 200 * 300 OR 60000 pixels (1 mark)",
      "Q1(a)(ii) [3 marks - any three from]:",
      "\u2022 All colours are combinations of RGB (Red, Green, Blue) (1 mark)",
      "\u2022 Each of R, G, B is allocated 8 bits / 1 byte (1 mark)",
      "\u2022 3 colours * 8 bits each = 24 bits total per pixel (1 mark)",
      "\u2022 2^24 (16,777,216) unique colours can be represented (1 mark)",
      "Q1(b) [3 marks - 1 mark per byte]:",
      "\u2022 0101 1111 = 5F (1 mark)",
      "\u2022 1001 1110 = 9E (1 mark)",
      "\u2022 1010 0000 = A0 (1 mark) -> Answer: 5F9EA0",
      "Q1(c) [6 marks - 1 mark per correct row]:",
      "\u2022 Rows: (0 0 0)->0,0; (0 0 1)->1,0; (0 1 0)->1,0; (0 1 1)->1,0; (1 0 0)->0,0; (1 0 1)->1,1; (1 1 0)->1,1; (1 1 1)->1,1"
    ],
    "sampleAnswer": "(a)(i) 300 * 200 = 60,000 pixels\n\n(a)(ii) Each pixel colour is formed by mixing Red, Green, and Blue light. 8 bits (1 byte) are allocated to each of the three primary colour channels (3 * 8 = 24 bits total), allowing 2^24 (over 16.7 million) distinct colours.\n\n(b) 5F 9E A0\n(0101=5, 1111=F, 1001=9, 1110=E, 1010=A, 0000=0)\n\n(c) Truth table output:\nRows 1-5 output 0; Rows 6-8 output 1."
  },
  {
    "id": "edx-2018-q2",
    "questionNumber": "Question 2",
    "topic": "Data Representation & Types",
    "year": "Summer 2018",
    "marks": 11,
    "questionType": "extended_response",
    "questionText": "A car has many embedded systems.\n\n**(a)** An embedded system processes binary numbers.\n**(i)** The speed limit for some roads is 60 miles per hour.\nConvert the denary number 60 to 8-bit binary. *(2 marks)*\n\n**(ii)** The car displays speed limits in denary.\nConvert the 8-bit binary number `0010 0011` to denary. *(2 marks)*\n\n**(iii)** The embedded system adds numbers in binary.\nComplete the table to show the result of: `0010 0011 + 0100 1010`. *(2 marks)*\n\n**(b)** A logical binary shift left of 2 places is performed on the binary number `0010 0011`.\n**(i)** State the resulting 8-bit binary number. *(1 mark)*\n**(ii)** Describe the arithmetic effect of shifting a binary number 2 places to the left. *(1 mark)*\n\n**(c)** A Caesar cipher is used to encrypt text messages.\n\u2022 Plain Text: \"brakes\", Shift: +4 -> Cipher Text: \"fvengi\"\n**(i)** Identify why encryption is used on data transmitted across networks. *(1 mark)*\n**(ii)** Use the Caesar cipher with a shift of +4 to encrypt the word \"clutch\". *(2 marks)*",
    "diagramImageUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA3gAAADuCAIAAABVvX0MAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAOMUlEQVR4nO3df2zV5R3H8c97711ba",
    "markScheme": [
      "Q2(a)(i) [2 marks]:",
      "\u2022 0011 1100 (1 mark for working, 1 mark for full 8-bit representation with leading zeros)",
      "Q2(a)(ii) [2 marks]:",
      "\u2022 35 (1 mark for working 32 + 2 + 1, 1 mark for 35)",
      "Q2(a)(iii) [2 marks]:",
      "\u2022 0110 1101 (1 mark for each correct nibble)",
      "Q2(b) [2 marks]:",
      "\u2022 (i) 1000 1100 (1 mark)",
      "\u2022 (ii) Multiplies the denary value by 4 (2^2 = 4) (1 mark)",
      "Q2(c) [3 marks]:",
      "\u2022 (i) To keep data secure and prevent unauthorized interception (1 mark)",
      "\u2022 (ii) gpyxgl (1 mark for 'gpy', 1 mark for 'xgl')"
    ],
    "sampleAnswer": "(a)(i) 0011 1100 (32 + 16 + 8 + 4 = 60)\n(a)(ii) 35 (32 + 2 + 1 = 35)\n(a)(iii) 0110 1101\n\n(b)(i) 1000 1100\n(b)(ii) Multiplies the number by 4.\n\n(c)(i) To keep data secure during transmission.\n(c)(ii) gpyxgl (c->g, l->p, u->y, t->x, c->g, h->l)"
  },
  {
    "id": "edx-2018-q3",
    "questionNumber": "Question 3",
    "topic": "Networks & Network Security",
    "year": "Summer 2018",
    "marks": 9,
    "questionType": "extended_response",
    "questionText": "Digital devices connect across local and wide area networks.\n\n**(a)(i)** Give two reasons for connecting computers and digital devices together in a local network. *(2 marks)*\n\n**(a)(ii)** Explain three benefits of using a wireless network (Wi-Fi) instead of a wired Ethernet network in an office building. *(3 marks)*\n\n**(b)(i)** Explain why lossy compression can be used on audio recordings without significantly affecting the perceived quality for human listeners. *(2 marks)*\n\n**(b)(ii)** A run-length encoding (RLE) algorithm reduces file size based on runs of repeated items (e.g. `wwwbbb` -> `3w3b`). Explain why RLE may NOT be a good choice for compressing a plain text file. *(2 marks)*",
    "markScheme": [
      "Q3(a)(i) [2 marks - any two from]:",
      "\u2022 Share hardware peripherals (e.g. printers, central storage) (1)",
      "\u2022 Communication between users (e.g. email, instant messaging, file sharing) (1)",
      "\u2022 Centralised data backup and server access (1)",
      "\u2022 Centralised software deployment and security administration (1)",
      "Q3(a)(ii) [3 marks - any three from]:",
      "\u2022 User mobility: move freely around building without losing connection (1)",
      "\u2022 Aesthetics & physical constraints: no need to route cables through walls/ceilings (1)",
      "\u2022 Easy expansion: new devices join with SSID/password without adding network ports (1)",
      "Q3(b)(i) [2 marks]:",
      "\u2022 Most humans do not notice removed data (1 mark) because human hearing frequency range is limited (20Hz-20kHz) or quieter sounds are psychoacoustically masked by louder sounds (1 mark)",
      "Q3(b)(ii) [2 marks]:",
      "\u2022 Natural text rarely contains consecutive repeating characters (1 mark); RLE would store a count next to each individual letter (e.g. 'word' -> '1w1o1r1d'), doubling the file size (1 mark)"
    ],
    "sampleAnswer": "(a)(i) 1. Sharing resources (e.g. printers, centralised databases).\n2. Centralised administration (managing security, backups, and user permissions from a single server).\n\n(a)(ii) 1. Mobility: employees can move laptops and devices around freely.\n2. Scalability: new users connect with credentials without installing physical Ethernet ports.\n3. Lower setup complexity: avoids expensive physical cable runs through walls.\n\n(b)(i) Lossy compression removes frequencies outside normal human hearing range or sounds masked by louder tones. The human brain does not perceive these missing elements, maintaining high perceived quality with a smaller file size.\n\n(b)(ii) Text files contain diverse words without long runs of repeated letters. Adding a run length number to single characters (e.g. 'cat' -> '1c1a1t') increases the total byte count rather than compressing it."
  },
  {
    "id": "edx-2018-q4",
    "questionNumber": "Question 4",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Summer 2018",
    "marks": 6,
    "questionType": "extended_response",
    "questionText": "A company is developing a computer for use in schools.\n\n**(a)(i)** Identify the type of physical storage that uses electronic circuits with no moving parts. *(1 mark)*\n\n**(a)(ii)** State the different roles of ROM and RAM in a computer system. *(2 marks)*\n\n**(a)(iii)** The CPU uses cache memory. State two items stored in cache memory. *(2 marks)*\n\n**(b)(i)** The operating system controls the scheduling of processes.\nDescribe how the operating system uses scheduling to allocate processor time fairly. *(2 marks)*",
    "markScheme": [
      "Q4(a)(i) [1 mark]:",
      "\u2022 Solid state storage (1 mark)",
      "Q4(a)(ii) [2 marks]:",
      "\u2022 ROM: Non-volatile, stores BIOS/bootstrap startup instructions (1 mark)",
      "\u2022 RAM: Volatile, stores currently running programs, OS modules, and active data (1 mark)",
      "Q4(a)(iii) [2 marks]:",
      "\u2022 Frequently used data (1 mark)",
      "\u2022 Frequently used instructions (1 mark)",
      "Q4(b)(i) [2 marks - any two from]:",
      "\u2022 Processes are held in a ready queue (1 mark)",
      "\u2022 Processes are prioritised (1 mark)",
      "\u2022 CPU time is allocated in small slices (time quantum) and switched between processes (1 mark)",
      "\u2022 Ensures processor is shared fairly and prevents starvation (1 mark)"
    ],
    "sampleAnswer": "(a)(i) Solid state storage\n\n(a)(ii) ROM is non-volatile and permanently stores startup BIOS/bootstrap instructions. RAM is volatile temporary memory that holds the operating system, open applications, and active data in use.\n\n(a)(iii) 1. Frequently accessed data\n2. Frequently executed instructions\n\n(b)(i) The OS maintains a queue of ready processes. It allocates small time slices (quanta) to each process and switches between them rapidly based on priority or round-robin scheduling, ensuring all tasks make progress."
  },
  {
    "id": "edx-2018-q5",
    "questionNumber": "Question 5",
    "topic": "Cybersecurity & Data Privacy",
    "year": "Summer 2018",
    "marks": 9,
    "questionType": "extended_response",
    "questionText": "A company recycles digital devices. It uses computers and networks in its business.\n\n**(a)** The company stores details of its business such as recycling statistics on a server. Users do not all have the same access to files.\nExplain the type of access to the statistics file a student on work experience at the company should be given. *(2 marks)*\n\n**(b)** Identify why software that is unpatched is vulnerable to malware. *(1 mark)*\n\n**(c)** Explain two ways in which the improper disposal of digital devices (e-waste) could be harmful to human health. *(4 marks)*\n\n**(d)(i)** State the purpose of penetration testing. *(2 marks)*",
    "markScheme": [
      "Q5(a) [2 marks]:",
      "\u2022 Read-only access (or No access) (1 mark)",
      "\u2022 Reason: Prevents the student from accidentally or intentionally modifying, overwriting, corrupting, or deleting confidential company records while still allowing them to view data (1 mark)",
      "Q5(b) [1 mark]:",
      "\u2022 Known security vulnerabilities/flaws have not been fixed, allowing exploits (1 mark)",
      "Q5(c) [4 marks - 2 marks per explanation]:",
      "\u2022 Landfill leaching: Toxic heavy metals (lead, mercury, cadmium) leach into groundwater, contaminating drinking water and causing organ damage/poisoning in humans (2 marks)",
      "\u2022 Incineration: Burning circuit boards and plastics releases toxic dioxins and carcinogens into the air, causing chronic respiratory illnesses when inhaled (2 marks)",
      "Q5(d)(i) [2 marks]:",
      "\u2022 Deliberately attacking/probing a system under controlled conditions (1 mark) to discover security vulnerabilities so they can be patched before malicious hackers exploit them (1 mark)"
    ],
    "sampleAnswer": "(a) Read-Only access: The student can view the information necessary for their placement without the risk of accidentally editing, overwriting, corrupting, or deleting critical company statistics.\n\n(b) Unpatched software contains known security bugs and exploits that attackers can easily target.\n\n(c) 1. Toxic water contamination: Heavy metals like lead and cadmium in discarded circuit boards leach into groundwater, contaminating drinking water and causing heavy metal poisoning in local populations.\n2. Air pollution from burning: Burning e-waste to recover metals releases toxic dioxins and acidic smoke, causing severe chronic lung damage and respiratory illnesses in nearby communities.\n\n(d)(i) Penetration testing involves authorized simulated cyberattacks to discover security vulnerabilities and flaws so they can be resolved before real attackers find them."
  },
  {
    "id": "edx-2018-q6",
    "questionNumber": "Question 6",
    "topic": "Computational Thinking, Algorithms & Programming",
    "year": "Summer 2018",
    "marks": 17,
    "questionType": "extended_response",
    "questionText": "Programmers write software that controls hardware and interacts with users.\n\n**(a)** Compilers and interpreters translate source code written in programming languages.\nState four features of a compiler. *(4 marks)*\n\n**(b)** Routers direct traffic across the internet. Describe how a router forwards data packets to their destination. *(5 marks)*\n\n**(c)** Best case and worst case for search algorithms can be determined based on the number of comparisons necessary to find the target item.\nGive the best case and worst case for a binary search algorithm. *(2 marks)*\n\n**(d)** Virtualisation uses layers of abstraction to hide the details of hardware devices and processes from the end user.\n*'Cloud storage can be viewed as a virtualisation.'*\nDiscuss this statement. *(6 marks)*",
    "markScheme": [
      "Q6(a) [4 marks - any four from]:",
      "\u2022 Translates the entire source code file all at once before execution (1)",
      "\u2022 Produces an independent standalone executable file (.exe / machine code) (1)",
      "\u2022 Source code is hidden from end users, protecting intellectual property (1)",
      "\u2022 Performs optimisation passes to improve execution efficiency (1)",
      "\u2022 Provides a consolidated error list at the end of compilation (1)",
      "Q6(b) [5 marks - any five from]:",
      "\u2022 Inspects the destination IP address in the packet header (1)",
      "\u2022 Consults its internal routing table (1)",
      "\u2022 Has physical connections to two or more different networks (1)",
      "\u2022 Determines the most optimal/efficient path/next hop (1)",
      "\u2022 Forwards the packet to the next router/node towards destination (1)",
      "Q6(c) [2 marks]:",
      "\u2022 Best case: Target item is found at the middle/median position on the very first comparison [O(1)] (1 mark)",
      "\u2022 Worst case: Target item is not in the list or is found at the final subdivision [O(log n)] (1 mark)",
      "Q6(d) [6 marks - Level 3 (5-6 marks)]:",
      "\u2022 Abstraction: Users see a unified local-like file system, while data is distributed across physical data centers.",
      "\u2022 Transparency: Underlying hardware, RAID redundancy, replication, and maintenance are completely handled by software.",
      "\u2022 Decoupling: Virtualization separates the logical storage representation from the physical hardware."
    ],
    "sampleAnswer": "(a) 1. Translates the entire source code at once.\n2. Produces a standalone executable machine code file.\n3. The original source code remains private and protected.\n4. Compiles a full list of syntax errors.\n\n(b) A router connects multiple networks. When a packet arrives, the router inspects the destination IP address in the packet header, checks its routing table for the most efficient route/next hop, and forwards the packet onto the appropriate network segment.\n\n(c) \u2022 Best case: Target item is located at the exact midpoint of the array, requiring only 1 comparison [O(1)].\n\u2022 Worst case: The item is absent or reached at the final binary split, requiring log2(N) comparisons [O(log N)].\n\n(d) Cloud storage represents virtualization because it abstracts physical storage hardware away from the end user. To the user, cloud storage appears as a single local directory. In reality, files are fragmented, duplicated across RAID arrays, and distributed across multiple remote data centres worldwide. Virtualization software transparently handles data replication, backup routines, and server failures without the user ever managing physical disks."
  }
];
