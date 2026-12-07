/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * The full subject content of the Pearson Edexcel Level 1/Level 2 GCSE
 * (9-1) in Computer Science (1CP2) specification, Issue 1 (January 2020),
 * at its most granular level (every numbered content point, e.g. 1.2.6,
 * 4.1.8, 6.4.3) — transcribed directly from the official specification
 * document, not reconstructed from memory. Used by the Revision Planner's
 * "Load Edexcel GCSE CS Spec" button so a teacher never has to type out
 * (or, worse, lump together into a handful of whole-unit entries) the
 * genuinely revisable, individual content points themselves.
 *
 * Each title is prefixed with its official code so RevisionPlannerCalendarView's
 * sectionKeyOf grouping (which reads the leading "X.Y") collapses every
 * X.Y.Z point under its own sub-topic header automatically.
 */
export const EDEXCEL_GCSE_CS_TOPICS: string[] = [
  // Topic 1: Computational thinking
  '1.1.1 Benefits of decomposition and abstraction for modelling and solving problems',
  '1.1.2 Benefits of using subprograms',
  '1.2.1 Follow/write algorithms using sequence, selection, repetition and iteration',
  '1.2.2 Algorithms using variables, constants, and 1D/2D data structures (strings, records, arrays)',
  '1.2.3 Algorithms using arithmetic, relational and logical operators',
  '1.2.4 Determine algorithm output; complete a trace table',
  '1.2.5 Types of error (syntax, logic, runtime); correcting logic errors',
  '1.2.6 Standard algorithms: bubble sort, merge sort, linear search, binary search',
  "1.2.7 Evaluate an algorithm's fitness for purpose and efficiency",
  '1.3.1 Apply AND, OR, NOT in truth tables with up to three inputs',
  // Topic 2: Data
  '2.1.1 Binary representation of data; max states for a given bit length',
  "2.1.2 Unsigned integers and two's complement signed integers",
  '2.1.3 Convert between denary and 8-bit binary',
  '2.1.4 Add two positive binary patterns; logical and arithmetic shifts',
  '2.1.5 Overflow',
  '2.1.6 Hexadecimal notation; converting between hex and binary',
  '2.2.1 Character encoding using 7-bit ASCII',
  '2.2.2 Bitmap images in binary (pixels, resolution, colour depth)',
  '2.2.3 Analogue sound in binary (amplitude, sample rate, bit depth, sample interval)',
  '2.2.4 Limitations of binary representation with a fixed number of bits',
  '2.3.1 Binary storage multiples (bit to tebibyte); calculating file sizes',
  '2.3.2 Need for data compression; lossless vs lossy',
  // Topic 3: Computers
  '3.1.1 Von Neumann stored program concept; CPU/RAM/buses in the fetch-decode-execute cycle',
  '3.1.2 Secondary storage (magnetic, optical, solid state)',
  '3.1.3 Embedded systems',
  '3.2.1 Purpose of an operating system (file/process/peripheral/user management)',
  '3.2.2 Utility software (file repair, backup, compression, defragmentation, anti-malware)',
  '3.2.3 Developing robust software; audit trails and code reviews',
  '3.3.1 Low-level vs high-level programming languages',
  '3.3.2 Interpreters vs compilers',
  // Topic 4: Networks
  '4.1.1 Why computers are networked',
  '4.1.2 LAN vs WAN',
  '4.1.3 How the internet is structured (IP addressing, routers)',
  '4.1.4 Wired vs wireless: speed, range, latency, bandwidth',
  '4.1.5 Network speed units and calculations (file size, transmission rate, time)',
  '4.1.6 Network protocols (Ethernet, Wi-Fi, TCP/IP, HTTP, HTTPS, FTP) and email protocols (POP3, SMTP, IMAP)',
  '4.1.7 The 4-layer TCP/IP model',
  '4.1.8 Network topologies: bus, star, mesh',
  '4.2.1 Network vulnerabilities (penetration testing, ethical hacking) and protection (access control, physical security, firewalls)',
  // Topic 5: Issues and impact
  '5.1.1 Environmental issues of digital devices (energy, manufacture, replacement, disposal)',
  '5.2.1 Personal data issues: privacy, ownership, consent, misuse, data protection',
  '5.2.2 AI, machine learning and robotics: accountability, safety, bias, legal liability',
  '5.2.3 Intellectual property protection: copyright, patents, trademarks, licensing',
  '5.3.1 Malware types; how hackers exploit vulnerabilities and use social engineering',
  '5.3.2 Protecting systems: anti-malware, encryption, acceptable use policies, backup/recovery',
  // Topic 6: Problem solving with programming
  '6.1.1 Decomposition and abstraction to analyse and solve problems',
  '6.1.2 Read, write, analyse and refine high-level language programs',
  '6.1.3 Convert algorithms (flowcharts, pseudocode) into programs',
  '6.1.4 Readable code: layout, indentation, comments, meaningful identifiers, white space',
  '6.1.5 Identify, locate and correct program errors (logic, syntax, runtime)',
  "6.1.6 Evaluate a program's fitness for purpose and efficiency",
  '6.2.1 Structural components of programs (constants, variables, sequencing, selection, etc.)',
  '6.2.2 Write programs using sequencing, selection, repetition, iteration',
  '6.3.1 Primitive data types and 1D/2D structured data types',
  '6.3.2 Use variables and constants appropriately',
  '6.3.3 String manipulation (length, position, substrings, case conversion)',
  '6.4.1 Accept and respond to user input',
  '6.4.2 Read from and write to CSV text files',
  '6.4.3 Implement validation (length, presence, range, pattern checks)',
  '6.4.4 Implement authentication (ID and password, lookup)',
  '6.5.1 Arithmetic operators',
  '6.5.2 Relational operators',
  '6.5.3 Logical operators',
  '6.6.1 Pre-existing and user-devised subprograms (procedures, functions)',
  "6.6.2 Functions that return values; procedures that don't",
  '6.6.3 Global vs local variables',
];
