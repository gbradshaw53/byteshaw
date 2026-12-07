/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PastExamQuestion } from '../../typesAssessment';

export const EDEXCEL_SUMMER2019_QUESTIONS: PastExamQuestion[] = [
  {
    "id": "edx-2019-q1",
    "questionNumber": "Question 1",
    "topic": "Data Representation & Types",
    "year": "Summer 2019",
    "marks": 11,
    "questionType": "extended_response",
    "questionText": "A car park uses an automated number plate recognition (ANPR) system.\n\n**(a)** Identify the reason why unsigned integers are used to record the number of vehicles entering the car park. *(1 mark)*\n\n**(b)** The system uses a 4 Terabyte (TB) hard disc to store vehicle images. One kilobyte is 1024 bytes.\nConstruct an expression to calculate the capacity of the hard disc in bytes. *(3 marks)*\n\n**(c)** Customers pay online in advance to use the car park. Members of staff do not have to pay.\nThe barrier opens if: a customer has Paid (`P`) AND (they have a Valid Ticket `T` OR they are Staff `S`).\nConstruct a Boolean expression for when the barrier opens. *(2 marks)*\n\n**(d)** Complete the truth table for the barrier opening logic expression: `P AND (T OR S)`. *(5 marks)*",
    "diagramImageUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABYAAAAJeCAIAAABy7kYhAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAPN0lEQVR4nO3df2zV9Z3H8c87",
    "markScheme": [
      "Q1(a) [1 mark]:",
      "\u2022 C \u2014 Unsigned integers store only positive values / can store a larger maximum positive count than signed integers (1 mark)",
      "Q1(b) [3 marks]:",
      "\u2022 1 mark for 4 (1)",
      "\u2022 1 mark for sight of 1024^4 or (1024 * 1024 * 1024 * 1024) (1)",
      "\u2022 1 mark for complete correct expression: 4 * 1024 * 1024 * 1024 * 1024 (or 4 * 1024^4) (1)",
      "Q1(c) [2 marks]:",
      "\u2022 P AND (T OR S) [or (P AND T) OR (P AND S)] (2 marks)",
      "Q1(d) [5 marks]:",
      "\u2022 1 mark per correct row in truth table for (T OR S) and P AND (T OR S):",
      "\u2022 Rows: (0 0 0)->0; (0 0 1)->0; (0 1 0)->0; (0 1 1)->0; (1 0 0)->0; (1 0 1)->1; (1 1 0)->1; (1 1 1)->1"
    ],
    "sampleAnswer": "(a) Unsigned integers only store non-negative positive values, allowing double the positive range for counting cars compared to signed integers.\n\n(b) 4 * 1024 * 1024 * 1024 * 1024 bytes (or 4 * 1024^4 bytes)\n\n(c) P AND (T OR S)\n\n(d) Truth table outputs:\nRows 1-5 output 0; Rows 6-8 output 1."
  },
  {
    "id": "edx-2019-q2",
    "questionNumber": "Question 2",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Summer 2019",
    "marks": 11,
    "questionType": "extended_response",
    "questionText": "Digital satellite navigation and embedded devices process geographic data.\n\n**(a)** Explain what is meant by an embedded system. *(2 marks)*\n\n**(b)** State two benefits of using Unicode rather than 7-bit ASCII to store place names in a worldwide mapping application. *(2 marks)*\n\n**(c)** A Caesar cipher with a shift of +3 is used to encrypt road names: `\"ROAD\"` -> `\"URDG\"`.\nDecrypt the ciphertext `\"FDPS\"` to find the original plaintext road name. *(2 marks)*\n\n**(d)** A monochrome camera sensor captures a row of 16 pixels: `0000000011111100`.\nCompress this binary pattern using run-length encoding (RLE). *(3 marks)*\n\n**(e)** State two advantages of solid-state flash memory over magnetic storage in a car dashboard navigation unit. *(2 marks)*",
    "markScheme": [
      "Q2(a) [2 marks]:",
      "\u2022 A dedicated computer system built into a larger mechanical/electronic device (1 mark)",
      "\u2022 Designed to perform a single specific dedicated function with limited/no user programming (1 mark)",
      "Q2(b) [2 marks - any two from]:",
      "\u2022 Unicode uses 16/32 bits per character, supporting over 1 million unique symbols (1)",
      "\u2022 Can represent all international alphabets, accents, and Asian ideograms worldwide (1)",
      "\u2022 7-bit ASCII is limited to only 128 English characters (1)",
      "Q2(c) [2 marks]:",
      "\u2022 CAMP (1 mark for 'CA', 1 mark for 'MP' with -3 reverse shift)",
      "Q2(d) [3 marks]:",
      "\u2022 8 zeroes, 6 ones, 2 zeroes -> 8 0 6 1 2 0 (or 8w 6b 2w) (3 marks)",
      "Q2(e) [2 marks - any two from]:",
      "\u2022 No moving parts, highly shock-resistant to road vibrations (1)",
      "\u2022 Faster boot and read speeds for map loading (1)",
      "\u2022 Compact size and lower power consumption (1)"
    ],
    "sampleAnswer": "(a) An embedded system is a dedicated microcontroller integrated into a larger device (such as a car or washing machine) programmed to carry out a specific dedicated control task.\n\n(b) 1. Unicode supports thousands of international alphabets and special character sets worldwide.\n2. 7-bit ASCII is restricted to only 128 basic Latin characters.\n\n(c) CAMP (F-3=C, D-3=A, P-3=M, S-3=P)\n\n(d) 8 0 6 1 2 0 (8 runs of 0, 6 runs of 1, 2 runs of 0)\n\n(e) 1. Durability: No moving mechanical parts, so it won't suffer head crashes from car road bumps.\n2. Faster read speeds: Rapidly loads map tiles when navigating."
  },
  {
    "id": "edx-2019-q3",
    "questionNumber": "Question 3",
    "topic": "Computational Thinking, Algorithms & Programming",
    "year": "Summer 2019",
    "marks": 12,
    "questionType": "extended_response",
    "questionText": "Algorithms and programming languages are used to build software.\n\n**(a)** State the difference between a variable and a constant in a computer program. *(2 marks)*\n\n**(b)** Explain why an array is more efficient than declaring multiple separate variables for storing a list of test scores. *(2 marks)*\n\n**(c)** Describe the difference between a linear search and a binary search. *(2 marks)*\n\n**(d)** Programmers can write code using high-level languages (HLLs) or low-level languages (LLLs).\nDiscuss the advantages and disadvantages of using High-Level Languages compared to Low-Level Languages (Assembly/Machine code). *(6 marks)*",
    "markScheme": [
      "Q3(a) [2 marks]:",
      "\u2022 Variable: A named memory location whose value can change during program execution (1 mark)",
      "\u2022 Constant: A named memory location whose value is fixed and cannot be altered while the program runs (1 mark)",
      "Q3(b) [2 marks]:",
      "\u2022 Allows related data items of the same type to be stored under a single identifier (1 mark)",
      "\u2022 Elements can be iterated over using a loop and indexed dynamically (1 mark)",
      "Q3(c) [2 marks]:",
      "\u2022 Linear search checks each element sequentially from start to end on unsorted lists [O(N)] (1 mark)",
      "\u2022 Binary search repeatedly divides a sorted list in half [O(log N)] (1 mark)",
      "Q3(d) [6 marks - Level 3 (5-6 marks)]:",
      "\u2022 High-Level Languages: English-like keywords, easy to write, debug, and maintain; portable across CPU architectures; but require translation and may be less memory-efficient.",
      "\u2022 Low-Level Languages: Direct control over CPU registers and hardware; executes faster with minimal memory footprint; but difficult to write, machine-specific, and prone to errors."
    ],
    "sampleAnswer": "(a) A variable holds data that can change during runtime, whereas a constant holds a fixed value set at definition that cannot be altered while the program runs.\n\n(b) An array stores multiple related values under a single identifier, enabling easy traversal using iteration loops and index notation without creating separate variables.\n\n(c) Linear search sequentially examines every item one by one (works on unsorted data). Binary search requires sorted data and repeatedly halves the search space at each comparison.\n\n(d) High-level languages (like Python, Java) use English-like syntax and abstraction, making programs much faster to write, easier to understand, maintain, and debug. Furthermore, HLL code is machine-independent and portable across different CPU architectures. In contrast, low-level languages (Assembly, Machine Code) require deep knowledge of specific processor registers and opcodes, resulting in tedious and error-prone development. However, low-level languages allow direct hardware manipulation, producing extremely optimised code with minimal memory footprints and execution latency\u2014crucial for time-critical device drivers and embedded microcontrollers."
  },
  {
    "id": "edx-2019-q4",
    "questionNumber": "Question 4",
    "topic": "Networks & Network Security",
    "year": "Summer 2019",
    "marks": 12,
    "questionType": "extended_response",
    "questionText": "A baby monitor uses a microphone to record sound and transmits data wirelessly.\n\n**(a)(i)** An analogue-to-digital converter (ADC) samples sound waves.\nDescribe the axes and annotations required on a sound sampling graph (amplitude vs time and sampling frequency). *(3 marks)*\n\n**(a)(ii)** State the effect of increasing the sample resolution (bit depth) on the recorded audio. *(1 mark)*\n\n**(b)** Identify the primary memory component that holds the currently executing program in the baby monitor. *(1 mark)*\n\n**(c)** A 20 Mebibyte (MiB) recorded video file is transferred across a 2 Megabits per second (Mbps) network link.\nConstruct an expression to calculate the transfer time in seconds. *(4 marks)*\n\n**(d)** Describe how sensors and microcontrollers in the baby monitor detect when noise exceeds safe thresholds. *(2 marks)*\n\n**(e)** State two physical differences between copper twisted-pair cabling and fibre-optic cabling. *(2 marks)*",
    "markScheme": [
      "Q4(a)(i) [3 marks]:",
      "\u2022 Y-axis correctly labelled: Amplitude / Voltage (1 mark)",
      "\u2022 X-axis correctly labelled: Time (1 mark)",
      "\u2022 Sampling interval / sampling frequency indicated between sample points (1 mark)",
      "Q4(a)(ii) [1 mark]:",
      "\u2022 Amplitude can be measured more precisely / higher sound fidelity / clearer sound (1 mark)",
      "Q4(b) [1 mark]:",
      "\u2022 B \u2014 RAM (1 mark)",
      "Q4(c) [4 marks]:",
      "\u2022 Numerator: 20 * 1024 * 1024 * 8 (2 marks)",
      "\u2022 Denominator: 2 * 1,000,000 (1 mark)",
      "\u2022 Full Expression: (20 * 1024 * 1024 * 8) / (2 * 1000000) seconds (1 mark)",
      "Q4(d) [2 marks]:",
      "\u2022 Input from audio sensor is digitized (1 mark) and compared against pre-set threshold values to trigger alarm/LED (1 mark)",
      "Q4(e) [2 marks]:",
      "\u2022 Copper transmits electrical signals over metallic wires; Fibre-optic transmits pulses of light through glass cores (1 mark)",
      "\u2022 Fibre-optic has higher bandwidth, longer range, and is immune to electromagnetic interference (1 mark)"
    ],
    "sampleAnswer": "(a)(i) The Y-axis represents Amplitude/Voltage; the X-axis represents Time; the horizontal spacing between vertical sample lines marks the sampling interval (1/sampling frequency).\n\n(a)(ii) Higher sample resolution records the waveform amplitude with greater accuracy, improving dynamic range and sound quality.\n\n(b) RAM\n\n(c) (20 * 1024 * 1024 * 8) / (2 * 1,000,000) seconds\n\n(d) The microphone captures sound levels, which the ADC digitizes. The processor compares these readings against preset threshold values; if the sound exceeds the threshold, an alert is triggered.\n\n(e) 1. Medium: Copper cables use electrical pulses over copper conductors, while fibre cables use light pulses down glass fibres.\n2. Performance: Fibre-optic offers much greater bandwidth over longer distances without electromagnetic interference."
  },
  {
    "id": "edx-2019-q5",
    "questionNumber": "Question 5",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Summer 2019",
    "marks": 11,
    "questionType": "extended_response",
    "questionText": "Computers carry out mathematical operations and execute machine instructions.\n\n**(a)** Give the result of applying a logical shift left by 2 to the 8-bit binary pattern `0011 0110`. *(1 mark)*\n\n**(b)** Describe the function of the component labelled A (System Buses: Address, Data, Control) connecting the Central Processing Unit (CPU) and Main Memory. *(2 marks)*\n\n**(c)(i)** Convert the binary number `0011 1101` to hexadecimal. *(2 marks)*\n\n**(c)(ii)** Explain why hexadecimal notation is widely used by software developers instead of binary. *(2 marks)*\n\n**(d)** Describe how the Fetch-Decode-Execute cycle retrieves an instruction from memory into the CPU using registers (PC, MAR, MDR) and system buses. *(4 marks)*",
    "diagramImageUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABUAAAAIcAQMAAABgX4Q+AAAABlBMVEUAAAD",
    "markScheme": [
      "Q5(a) [1 mark]:",
      "\u2022 1101 1000 (1 mark)",
      "Q5(b) [2 marks - any two from]:",
      "\u2022 System buses (Address, Data, and Control buses) transfer signals between CPU and RAM (1 mark)",
      "\u2022 Data bus transfers operands/data, Address bus carries memory addresses, Control bus carries timing/read-write commands (1 mark)",
      "Q5(c)(i) [2 marks]:",
      "\u2022 3D (1 mark for '3', 1 mark for 'D')",
      "Q5(c)(ii) [2 marks]:",
      "\u2022 Hexadecimal is a compact shorthand for binary (1 hex digit = 4 bits) (1 mark)",
      "\u2022 Shorter and easier for humans to read, write, and remember, reducing transcription errors (1 mark)",
      "Q5(d) [4 marks - any four from]:",
      "\u2022 Program Counter (PC) holds address of next instruction (1)",
      "\u2022 Address copied from PC to Memory Address Register (MAR) (1)",
      "\u2022 Address sent along Address Bus to RAM; Control unit sends Read signal (1)",
      "\u2022 Instruction fetched from RAM along Data Bus into Memory Data Register (MDR) (1)",
      "\u2022 Instruction copied to CIR; PC incremented by 1 (1)"
    ],
    "sampleAnswer": "(a) 1101 1000\n\n(b) Component A represents the system buses (Address bus, Data bus, Control bus). They carry memory addresses, data values, and control signals (such as read/write instructions) between the CPU and Main Memory.\n\n(c)(i) 3D (0011 = 3, 1101 = 13 = D)\n\n(c)(ii) Hexadecimal is much shorter and more readable for programmers (1 hex character replaces 4 binary bits), making memory addresses and colour codes easier to interpret and reducing syntax mistakes.\n\n(d) 1. The Program Counter (PC) stores the address of the next instruction.\n2. The address is copied to the Memory Address Register (MAR).\n3. The address is sent along the Address Bus to RAM, and the Control Unit asserts a Memory Read signal.\n4. The instruction stored at that address is returned via the Data Bus and placed into the Memory Data Register (MDR), while the PC is incremented."
  },
  {
    "id": "edx-2019-q6",
    "questionNumber": "Question 6",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Summer 2019",
    "marks": 10,
    "questionType": "extended_response",
    "questionText": "Operating systems manage files, memory, and system security.\n\n**(a)** An operating system allocates a 1 Mebibyte (MiB) file into 64 Kibibyte (KiB) blocks.\nConstruct an expression to calculate the number of blocks required. *(2 marks)*\n\n**(b)** Describe how the operating system uses virtual memory and paging when physical RAM is full. *(4 marks)*\n\n**(c)** State one reason why software companies perform formal peer code reviews before deploying software. *(1 mark)*\n\n**(d)** Describe how ransomware attacks infect a computer and extortion occurs. *(3 marks)*",
    "markScheme": [
      "Q6(a) [2 marks]:",
      "\u2022 (1024 * 1024) / (64 * 1024) OR 1024 / 64 (2 marks)",
      "Q6(b) [4 marks]:",
      "\u2022 OS allocates secondary storage (hard drive/SSD) as temporary extension of RAM (1 mark)",
      "\u2022 Inactive programs/pages are moved from RAM to virtual memory (page file) (1 mark)",
      "\u2022 Frees up physical RAM for actively executing processes (1 mark)",
      "\u2022 When swapped-out pages are needed again, they are paged back into physical RAM (1 mark)",
      "Q6(c) [1 mark]:",
      "\u2022 Check for bad programming practices, logic bugs, security vulnerabilities, or inefficient code (1 mark)",
      "Q6(d) [3 marks]:",
      "\u2022 Malicious download or phishing email attachment installs ransomware (1 mark)",
      "\u2022 Ransomware silently encrypts user files using strong encryption algorithms (1 mark)",
      "\u2022 Displays a ransom note demanding cryptocurrency payment to provide the decryption key (1 mark)"
    ],
    "sampleAnswer": "(a) (1024 * 1024) / (64 * 1024) = 16 blocks (or 1024 / 64)\n\n(b) When physical RAM becomes full, the OS designates a section of secondary storage as virtual memory. Inactive pages of data are swapped out of RAM and stored in the virtual memory swap space. When an inactive process is resumed, the OS swaps it back into physical RAM, ensuring the computer can continue multitasking without crashing.\n\n(c) To identify logic errors, security vulnerabilities, and inefficient code that automated tests might miss.\n\n(d) A user unknowingly opens a malicious email attachment or installs infected software. The ransomware silently executes and encrypts important user files. It then locks access and displays an extortion demand requesting cryptocurrency in exchange for the decryption key."
  },
  {
    "id": "edx-2019-q7",
    "questionNumber": "Question 7",
    "topic": "Networks & Network Security",
    "year": "Summer 2019",
    "marks": 10,
    "questionType": "extended_response",
    "questionText": "Digital networks connect devices across global communication backbones.\n\n**(a)** Describe how a network router uses packet headers and routing tables to forward data packets. *(2 marks)*\n\n**(b)** Explain why organisations must periodically review and update their network security policies. *(2 marks)*\n\n**(c)** Packet switching breaks messages into multiple packets. Describe how packets arriving out of order are reconstructed at the destination. *(2 marks)*\n\n**(d)** Explain two ethical and accessibility issues schools face when introducing 'Bring Your Own Device' (BYOD) learning policies. *(4 marks)*",
    "markScheme": [
      "Q7(a) [2 marks - any two from]:",
      "\u2022 Reads the destination IP address in the packet header (1 mark)",
      "\u2022 Looks up destination address in its internal routing table (1 mark)",
      "\u2022 Forwards the packet along the fastest/most efficient route/next hop (1 mark)",
      "Q7(b) [2 marks]:",
      "\u2022 Emerging cyber threats, malware techniques, and software vulnerabilities require updated countermeasures (1 mark)",
      "\u2022 Changes in data protection laws (e.g. GDPR) and organizational infrastructure necessitate updated compliance policies (1 mark)",
      "Q7(c) [2 marks]:",
      "\u2022 Each packet has a sequence number added to its header at the sending end (1 mark)",
      "\u2022 The destination device uses these sequence numbers to reassemble the packets in correct order (1 mark)",
      "Q7(d) [4 marks - 2 marks per issue]:",
      "\u2022 Digital divide / Financial inequality: Students from low-income families cannot afford high-end laptops, leading to educational disparity unless the school provides loan devices (2 marks)",
      "\u2022 Accessibility / Special educational needs: Standard student devices may lack specialized screen readers or assistive software required by students with disabilities (2 marks)"
    ],
    "sampleAnswer": "(a) The router reads the destination IP address located in each packet header, consults its internal routing table to determine the optimal next hop, and directs the packet onto the fastest available path.\n\n(b) Cyber threats and malware techniques constantly evolve. Periodically reviewing security policies ensures defenses address new vulnerabilities, employee access privileges remain appropriate, and systems comply with data privacy regulations (like GDPR).\n\n(c) Each data packet contains a sequence number in its header. As packets arrive via different network paths, the receiving host buffers them and uses their sequence numbers to reorder and reassemble them into the original file.\n\n(d) 1. Digital divide & inequality: Students from disadvantaged socioeconomic backgrounds may not be able to afford laptops or tablets, creating unfair disparities in learning opportunities unless the school provides equipment.\n2. Accessibility needs: Personal devices might not be compatible with assistive technologies (such as screen magnifiers or specialized text-to-speech tools) needed by students with additional learning needs."
  }
];
