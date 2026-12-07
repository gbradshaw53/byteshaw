/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PastExamQuestion } from '../../typesAssessment';

export const EDEXCEL_AUTUMN2021_QUESTIONS: PastExamQuestion[] = [
  {
    "id": "edx-2021-q1",
    "questionNumber": "Question 1",
    "topic": "Computational Thinking, Algorithms & Programming",
    "year": "Autumn 2021",
    "marks": 7,
    "questionType": "extended_response",
    "questionText": "High-level programming languages and translation.\n\n**(a)** Identify the generic term for software (such as compilers and interpreters) that converts source code into machine code. *(1 mark)*\n\n**(b)** State two benefits of writing code in a high-level language rather than a low-level language. *(2 marks)*\n\n**(c)** Describe the difference between how a compiler and an interpreter translate code. *(4 marks)*",
    "markScheme": [
      "Q1(a) [1 mark]:",
      "\u2022 D \u2014 Translator (1 mark)",
      "Q1(b) [2 marks - any two from]:",
      "\u2022 Easier to read, write, and understand (English-like keywords) (1)",
      "\u2022 Faster development and easier debugging (1)",
      "\u2022 Portable across different processor architectures (1)",
      "\u2022 Built-in high-level data structures (lists, objects) (1)",
      "Q1(c) [4 marks]:",
      "\u2022 Compiler translates entire source code at once into an executable file before execution (2 marks)",
      "\u2022 Interpreter translates and executes code line-by-line in real time, stopping immediately when an error is encountered (2 marks)"
    ],
    "sampleAnswer": "(a) Translator\n\n(b) 1. Easier syntax: English-like keywords make code easier to write, understand, and maintain.\n2. Portability: High-level code can run on multiple CPU architectures without rewriting.\n\n(c) A compiler converts the entire program into standalone machine code (.exe) all at once before execution. An interpreter translates and executes source code line-by-line interactively at runtime, halting execution immediately when an error is detected."
  },
  {
    "id": "edx-2021-q2",
    "questionNumber": "Question 2",
    "topic": "Logic Gates & Boolean Logic",
    "year": "Autumn 2021",
    "marks": 9,
    "questionType": "extended_response",
    "questionText": "Digital logic circuits and truth tables evaluate conditions.\n\n**(a)** Complete the truth table for the logic expression: `X OR (Y AND Z)`. *(6 marks)*\n\n**(b)** State the function of an AND gate and an OR gate. *(2 marks)*\n\n**(c)** Identify the logic gate that inverts its single input. *(1 mark)*",
    "diagramImageUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABYAAAAQ/CAIAAAC06b4SAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAfBklEQVR4nO3df2zV5b3H8c9737re",
    "markScheme": [
      "Q2(a) [6 marks - 1 mark per correct row]:",
      "\u2022 Row 1 (0, 1, 0): Y AND Z = 0, Output = 0 (1)",
      "\u2022 Row 2 (0, 1, 1): Y AND Z = 1, Output = 1 (1)",
      "\u2022 Row 3 (1, 1, 0): Y AND Z = 0, Output = 1 (1)",
      "\u2022 Row 4 (1, 1, 1): Y AND Z = 1, Output = 1 (1)",
      "\u2022 Row 5 (0, 0, 0): Y AND Z = 0, Output = 0 (1)",
      "\u2022 Row 6 (1, 0, 0): Y AND Z = 0, Output = 1 (1)",
      "Q2(b) [2 marks]:",
      "\u2022 AND gate outputs 1 only if all inputs are 1 (1 mark)",
      "\u2022 OR gate outputs 1 if at least one input is 1 (1 mark)",
      "Q2(c) [1 mark]:",
      "\u2022 NOT gate / Inverter (1 mark)"
    ],
    "sampleAnswer": "(a) Row 1: Y AND Z = 0, Output = 0\nRow 2: Y AND Z = 1, Output = 1\nRow 3: Y AND Z = 0, Output = 1\nRow 4: Y AND Z = 1, Output = 1\nRow 5: Y AND Z = 0, Output = 0\nRow 6: Y AND Z = 0, Output = 1\n\n(b) An AND gate outputs TRUE only when all its inputs are TRUE. An OR gate outputs TRUE if any of its inputs are TRUE.\n\n(c) NOT gate"
  },
  {
    "id": "edx-2021-q3",
    "questionNumber": "Question 3",
    "topic": "Computational Thinking, Algorithms & Programming",
    "year": "Autumn 2021",
    "marks": 13,
    "questionType": "extended_response",
    "questionText": "Computational thinking involves abstraction, decomposition, and pattern recognition.\n\n**(a)** Match each use to the correct computational thinking term (Selection, Abstraction, Decomposition, Iteration, Sequence). *(4 marks)*\n\n**(b)** A card game program is designed using abstraction. Here are four playing cards (Ace of Hearts, Queen of Spades, 4 of Clubs, 7 of Diamonds).\nExplain how abstraction is applied to represent these cards in software. *(2 marks)*\n\n**(c)** State the purpose of decomposition in software development. *(2 marks)*\n\n**(d)** Explain how subprograms reduce redundancy in code. *(5 marks)*",
    "diagramImageUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABYAAAAXmCAIAAAC8kRcfAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAgAElEQVR4nO3df2zV5b3H8c9735v2",
    "markScheme": [
      "Q3(a) [4 marks]:",
      "\u2022 Making decisions -> Selection (1)",
      "\u2022 Removing unnecessary detail -> Abstraction (1)",
      "\u2022 Repeating code -> Iteration (1)",
      "\u2022 Step by step order -> Sequence (1)",
      "Q3(b) [2 marks]:",
      "\u2022 Focus on essential attributes: Suit and Value/Rank (1 mark)",
      "\u2022 Unnecessary details (card dimensions, artwork, physical material) are stripped out (1 mark)",
      "Q3(c) [2 marks]:",
      "\u2022 Breaks complex problems into smaller, manageable subproblems (1 mark) allowing them to be solved, debugged, and developed independently (1 mark)",
      "Q3(d) [5 marks]:",
      "\u2022 Allows common procedures to be written once and called from multiple places (2)",
      "\u2022 Avoids repeating identical blocks of code, reducing program length (1)",
      "\u2022 Makes debugging easier because updates are made in a single subprogram (2)"
    ],
    "sampleAnswer": "(a) 1. Making decisions -> Selection\n2. Removing unnecessary detail -> Abstraction\n3. Repeating code -> Iteration\n4. Step-by-step execution -> Sequence\n\n(b) Abstraction is applied by storing only the gameplay-critical attributes (the rank/value and the suit) as variables, while discarding non-essential physical details like card artwork, corner radius, and paper thickness.\n\n(c) Decomposition breaks a complex problem into smaller, modular sub-tasks that are easier to understand, code, test, and maintain.\n\n(d) Subprograms encapsulate repetitive code into reusable modules. Instead of copying and pasting the same logic, the program calls the function by name with parameters. This eliminates duplicate code, reduces memory footprint, and means any bug fixes only need to be applied in one place."
  },
  {
    "id": "edx-2021-q4",
    "questionNumber": "Question 4",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Autumn 2021",
    "marks": 12,
    "questionType": "extended_response",
    "questionText": "CPU architecture and memory hierarchy.\n\n**(a)** State the function of the Control Unit (CU) within the processor. *(2 marks)*\n\n**(b)** Describe the purpose of CPU cache memory and why it is placed close to the processor core. *(3 marks)*\n\n**(c)** State the difference between volatile and non-volatile memory. *(2 marks)*\n\n**(d)** Describe the role of secondary storage in a computer system. *(2 marks)*\n\n**(e)** Explain why solid-state drives (SSDs) are faster and more durable than magnetic hard disk drives (HDDs). *(3 marks)*",
    "markScheme": [
      "Q4(a) [2 marks]:",
      "\u2022 Directs and coordinates all CPU operations and flow of data (1 mark)",
      "\u2022 Manages the Fetch-Decode-Execute cycle and sends control signals to ALU and registers (1 mark)",
      "Q4(b) [3 marks]:",
      "\u2022 Stores frequently used instructions and data (1 mark)",
      "\u2022 Provides extremely fast access times compared to RAM, preventing CPU starvation (1 mark)",
      "\u2022 Located on/near CPU chip to reduce latency (1 mark)",
      "Q4(c) [2 marks]:",
      "\u2022 Volatile memory (RAM) loses contents when power is turned off (1 mark)",
      "\u2022 Non-volatile memory (ROM/storage) retains data permanently when power is removed (1 mark)",
      "Q4(d) [2 marks]:",
      "\u2022 Provides non-volatile long-term storage for applications, OS files, and user data (2 marks)",
      "Q4(e) [3 marks]:",
      "\u2022 SSDs use flash memory chips with no moving mechanical parts (1 mark)",
      "\u2022 Provides near-instantaneous seek times and high read/write throughput (1 mark)",
      "\u2022 Immune to head crashes and physical shock from dropping (1 mark)"
    ],
    "sampleAnswer": "(a) The Control Unit directs the flow of data through the processor, coordinates internal CPU components, and manages the execution of the Fetch-Decode-Execute cycle.\n\n(b) Cache memory is high-speed temporary memory located directly on the CPU die. It stores frequently used instructions and data so the CPU can retrieve them without waiting for slower main RAM access.\n\n(c) Volatile memory (e.g. RAM) loses its stored data when power is lost. Non-volatile memory (e.g. ROM, SSDs) retains stored data permanently without power.\n\n(d) Secondary storage provides non-volatile, high-capacity long-term storage to keep programs, operating system files, and user data safely when the computer is turned off.\n\n(e) SSDs store data electronically using flash memory cells without moving parts. In contrast, HDDs rely on spinning magnetic platters and mechanical read/write heads, making SSDs much faster in read/write access and highly resistant to shock and physical damage."
  },
  {
    "id": "edx-2021-q5",
    "questionNumber": "Question 5",
    "topic": "Data Representation & Types",
    "year": "Autumn 2021",
    "marks": 12,
    "questionType": "extended_response",
    "questionText": "Binary data compression and representation.\n\n**(a)** An image is compressed using run-length encoding (RLE). Row 1 consists of 3 Black, 5 Grey, and 2 Black pixels.\nState the RLE compressed binary representation if colours are represented by 3-bit codes (Black: `000`, Grey: `010`) and run counts by 4-bit numbers. *(4 marks)*\n\n**(b)** Convert the 8-bit binary number `0101 1010` to denary. *(2 marks)*\n\n**(c)** Convert the denary number `142` to 8-bit binary. *(2 marks)*\n\n**(d)** Explain how sound is converted from analogue to digital using sampling. *(4 marks)*",
    "markScheme": [
      "Q5(a) [4 marks]:",
      "\u2022 3 Black: 000 0011 (1 mark)",
      "\u2022 5 Grey: 010 0101 (1 mark)",
      "\u2022 2 Black: 000 0010 (1 mark)",
      "\u2022 Full Sequence: 000 0011 0100 0101 000 0010 (1 mark)",
      "Q5(b) [2 marks]:",
      "\u2022 64 + 16 + 8 + 2 = 90 (2 marks)",
      "Q5(c) [2 marks]:",
      "\u2022 128 + 8 + 4 + 2 = 1000 1110 (2 marks)",
      "Q5(d) [4 marks]:",
      "\u2022 Microphone records continuous analogue sound waves (1 mark)",
      "\u2022 Analogue-to-Digital Converter (ADC) measures wave amplitude at regular time intervals (sampling frequency) (2 marks)",
      "\u2022 Each measured amplitude is converted into a binary value based on sample resolution (1 mark)"
    ],
    "sampleAnswer": "(a) 3 Black = 000 0011\n5 Grey = 010 0101\n2 Black = 000 0010\n\n(b) 0101 1010 = 64 + 16 + 8 + 2 = 90\n\n(c) 142 = 128 + 8 + 4 + 2 = 1000 1110\n\n(d) Analogue sound waves are captured by a microphone as continuous electrical signals. An ADC samples the amplitude of the sound wave at regular time intervals (sampling rate). Each amplitude value is quantised and stored as a binary integer based on the bit depth (sample resolution)."
  },
  {
    "id": "edx-2021-q6",
    "questionNumber": "Question 6",
    "topic": "Cybersecurity & Data Privacy",
    "year": "Autumn 2021",
    "marks": 10,
    "questionType": "extended_response",
    "questionText": "Cybersecurity threats and risk management.\n\n**(a)** Explain what is meant by social engineering and give two examples. *(3 marks)*\n\n**(b)** Describe how SQL injection attacks compromise database security. *(3 marks)*\n\n**(c)** State two measures to prevent SQL injection vulnerabilities. *(2 marks)*\n\n**(d)** Explain the purpose of an Acceptable Use Policy (AUP) in an organisation. *(2 marks)*",
    "markScheme": [
      "Q6(a) [3 marks]:",
      "\u2022 Manipulating people into disclosing confidential information or giving unauthorised access (1 mark)",
      "\u2022 Examples: Phishing emails, shoulder surfing, blagging, pretexting (2 marks)",
      "Q6(b) [3 marks]:",
      "\u2022 Malicious SQL commands entered into web form inputs (1 mark)",
      "\u2022 Exploits insecure backend queries to bypass authentication, view private records, or delete tables (2 marks)",
      "Q6(c) [2 marks - any two from]:",
      "\u2022 Parameterised queries / prepared statements (1)",
      "\u2022 Input validation and sanitisation (1)",
      "\u2022 Database user privilege restriction (least privilege) (1)",
      "Q6(d) [2 marks]:",
      "\u2022 Sets clear rules for how employees/students may use company hardware, network, and data (1 mark) establishing accountability and acceptable behaviour (1 mark)"
    ],
    "sampleAnswer": "(a) Social engineering is the psychological manipulation of people into revealing confidential credentials or granting unauthorized system access. Examples: 1. Phishing emails mimicking legitimate banks; 2. Shoulder surfing to spy on PIN codes.\n\n(b) In an SQL injection attack, an attacker enters malicious SQL code into an unprotected website input form. The server executes this SQL code directly on the database, allowing the attacker to bypass authentication, dump sensitive user tables, or modify data.\n\n(c) 1. Using parameterized queries (prepared statements).\n2. Input validation and sanitizing all user-submitted form data.\n\n(d) An Acceptable Use Policy specifies rules and guidelines regarding permitted and prohibited uses of network devices and internet resources, establishing legal accountability and protecting company assets."
  },
  {
    "id": "edx-2021-q7",
    "questionNumber": "Question 7",
    "topic": "Networks & Network Security",
    "year": "Autumn 2021",
    "marks": 11,
    "questionType": "extended_response",
    "questionText": "Network topologies and communication protocols.\n\n**(a)** Draw or describe a Bus network topology connecting Laptop A, Network Printer, Laptop B, and File Server along a central backbone cable with terminators. *(3 marks)*\n\n**(b)** State two disadvantages of a Bus network topology. *(2 marks)*\n\n**(c)** State the function of the HTTP and HTTPS protocols. *(2 marks)*\n\n**(d)** Describe how packet switching transfers large files across the internet. *(4 marks)*",
    "diagramImageUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABYAAAANjCAIAAABlY4dSAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAfJklEQVR4nO3df2zV5b3H8c9735rO",
    "markScheme": [
      "Q7(a) [3 marks]:",
      "\u2022 Single main backbone cable with terminators at both ends (1 mark)",
      "\u2022 All devices connect directly to central bus using drop cables/T-connectors (1 mark)",
      "\u2022 Labels for devices and terminators (1 mark)",
      "Q7(b) [2 marks - any two from]:",
      "\u2022 Break in backbone cable brings down whole network (1)",
      "\u2022 Heavy traffic causes high packet collisions and slow performance (1)",
      "\u2022 Difficult to isolate and troubleshoot faults (1)",
      "Q7(c) [2 marks]:",
      "\u2022 HTTP transmits web pages between web servers and client browsers (1 mark)",
      "\u2022 HTTPS encrypts web traffic using SSL/TLS for secure transactions (1 mark)",
      "Q7(d) [4 marks]:",
      "\u2022 File broken down into small packets with header information (IP address, packet number) (1 mark)",
      "\u2022 Packets travel independently across multiple network routes via routers (1 mark)",
      "\u2022 Destination host receives packets, checks for errors, and reorders them using sequence numbers (2 marks)"
    ],
    "sampleAnswer": "(a) A single continuous central backbone cable runs through the network with terminators at both ends to absorb signals and prevent reflections. Each device (Laptop A, Laptop B, Printer, Server) branches off the central cable via drop lines.\n\n(b) 1. Single point of failure: If the main backbone cable breaks, the entire network fails.\n2. Data collisions: As more devices transmit, collisions increase, drastically reducing network speed.\n\n(c) HTTP is the standard protocol for transferring unencrypted web pages from web servers to client browsers. HTTPS encrypts this communication using TLS/SSL to protect sensitive data like credit cards and passwords.\n\n(d) The sending device splits the file into small, numbered packets, each containing sender/recipient IP addresses. Routers direct each packet across the quickest available path over the internet. The destination computer receives the packets, reassembles them in order using their sequence numbers, and requests retransmission of any lost packets."
  },
  {
    "id": "edx-2021-q8",
    "questionNumber": "Question 8",
    "topic": "Computers, Hardware & Systems Architecture",
    "year": "Autumn 2021",
    "marks": 6,
    "questionType": "extended_response",
    "questionText": "Artificial Intelligence (AI) and autonomous robotics are increasingly used in healthcare and transportation.\n\nDiscuss the ethical, legal, and environmental impacts of replacing human workers with autonomous AI systems. *(6 marks)*",
    "markScheme": [
      "Q8 [6 marks - Level 3 (5-6 marks)]:",
      "\u2022 Ethical: Job displacement/unemployment, lack of human empathy in healthcare, moral accountability in algorithmic decision-making (e.g. self-driving car crash dilemmas).",
      "\u2022 Legal: Liability issues when autonomous systems cause harm, copyright/data ownership of training sets, regulatory compliance.",
      "\u2022 Environmental: High energy consumption of data centres running AI models versus efficiency gains in resource routing and reduced manufacturing waste."
    ],
    "sampleAnswer": "The rapid deployment of autonomous AI systems introduces significant ethical, legal, and environmental implications. Ethically, widespread automation threatens mass job displacement for human workers, exacerbating social inequality. In critical fields like healthcare, autonomous diagnostics lack human empathy, and algorithmic biases can lead to discriminatory patient outcomes. Legally, assigning liability for AI failures\u2014such as autonomous vehicle collisions or misdiagnoses\u2014is fraught with complexity: is the manufacturer, programmer, or healthcare provider responsible? Environmentally, training complex AI models and operating massive cloud data centres demands immense electrical power and cooling resources, escalating carbon footprints. However, AI can also optimize energy grids and supply chains, reducing industrial waste. Ultimately, governments must introduce comprehensive regulatory frameworks to ensure AI adoption remains fair, transparent, and legally accountable."
  }
];
