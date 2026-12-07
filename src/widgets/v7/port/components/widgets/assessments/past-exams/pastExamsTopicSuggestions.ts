/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Each exam board's GCSE Computer Science spec breaks its content down
// into differently-named topics/components — these quick-pick chips
// follow each board's own real topic names (Edexcel 1CP2, AQA 8525, OCR
// J277, CIE 0478/0984) rather than one generic list reused for every
// board, so switching board actually changes what's on offer to match
// the course being examined.
export const TOPIC_SUGGESTIONS_BY_BOARD: Record<'Edexcel' | 'AQA' | 'OCR' | 'CIE', { label: string; value: string }[]> = {
  Edexcel: [
    { label: 'Algorithms & Python', value: 'Algorithms & Python Programming' },
    { label: 'Binary & Data', value: 'Binary & Data Representation' },
    { label: 'CPU & Hardware', value: 'CPU Architecture & Memory' },
    { label: 'Networks & Protocols', value: 'Networks & Communication Protocols' },
    { label: 'Cybersecurity', value: 'Cyber Security & Network Threats' },
    { label: 'Logic Gates', value: 'Logic Gates & Boolean Algebra' },
    { label: 'Databases & SQL', value: 'Databases & Relational SQL' },
  ],
  AQA: [
    { label: 'Algorithms', value: 'Fundamentals of Algorithms' },
    { label: 'Programming', value: 'Programming Fundamentals & Python' },
    { label: 'Data Representation', value: 'Fundamentals of Data Representation (Binary, Hex, Images, Sound)' },
    { label: 'Computer Systems', value: 'Computer Systems & Architecture' },
    { label: 'Networks', value: 'Fundamentals of Computer Networks' },
    { label: 'Cyber Security', value: 'Fundamentals of Cyber Security' },
    { label: 'Databases & SQL', value: 'Relational Databases & SQL' },
    { label: 'Ethical/Legal Impacts', value: 'Ethical, Legal & Environmental Impacts of Computing' },
  ],
  OCR: [
    { label: 'Systems Architecture', value: 'Systems Architecture (CPU & Memory)' },
    { label: 'Memory & Storage', value: 'Memory & Storage' },
    { label: 'Networks & Protocols', value: 'Computer Networks & Protocols' },
    { label: 'Network Security', value: 'Network Security & Cyber Threats' },
    { label: 'System Software', value: 'System Software (Operating Systems & Utilities)' },
    { label: 'Algorithms', value: 'Algorithms (Flowcharts & Pseudocode)' },
    { label: 'Programming', value: 'Programming Fundamentals & Python' },
    { label: 'Boolean Logic', value: 'Boolean Logic & Logic Gates' },
  ],
  CIE: [
    { label: 'Data Representation', value: 'Data Representation (Binary, Hex, Number Systems)' },
    { label: 'Communication & Internet', value: 'Communication & Internet Technologies' },
    { label: 'Hardware & Software', value: 'Hardware & Software' },
    { label: 'Security', value: 'Security (Cyber Security & Data Protection)' },
    { label: 'Algorithm Design', value: 'Algorithm Design & Problem-Solving' },
    { label: 'Programming', value: 'Programming Techniques & Python' },
    { label: 'Databases', value: 'Databases & SQL' },
  ],
};
