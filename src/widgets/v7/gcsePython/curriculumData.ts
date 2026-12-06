import { Exercise, ExamQuestion, Milestone, Submission, TimePlanRow } from './curriculumTypes';
export type { Exercise, ExamQuestion, Milestone, Submission, TimePlanRow };
import { MILESTONES_Y10AB } from './curriculumMilestones/y10ab';
import { MILESTONES_Y10CD } from './curriculumMilestones/y10cd';
import { MILESTONES_Y10EF } from './curriculumMilestones/y10ef';
import { MILESTONES_Y10GH } from './curriculumMilestones/y10gh';

// Split by lesson-group into src/components/gcse-python/curriculumMilestones/ to
// keep each file under the 500-line limit; this file re-assembles them in order.
export const DEFAULT_MILESTONES: Milestone[] = [
  ...MILESTONES_Y10AB,
  ...MILESTONES_Y10CD,
  ...MILESTONES_Y10EF,
  ...MILESTONES_Y10GH,
];

export const DEFAULT_TIME_PLAN: TimePlanRow[] = [
  {
    "wk": "1\u20133",
    "unit": "Python Introduction, Variables, Input/Output & Arithmetic",
    "target": "Master IDEs, variables, constants, type casting (int, float), arithmetic operators (// and %), and I/O formatting.",
    "checkpoint": "Bill Calculator (y10a_eq1)"
  },
  {
    "wk": "4\u20137",
    "unit": "Selection \u2014 Making Decisions in Code & Flowcharts",
    "target": "Implement if/elif/else, comparison operators, compound logic (AND/OR/NOT), nested decisions, and flowchart mapping.",
    "checkpoint": "Item Purchase Calculator (y10b_eq1)"
  },
  {
    "wk": "8\u201310",
    "unit": "Iteration \u2014 Repeating Code with Count & Condition Loops",
    "target": "Use for loops with range(), while loops, accumulators, running totals, binary conversions, and nested grid patterns.",
    "checkpoint": "Rocket Launch Countdown Loop (y10c_eq1)"
  },
  {
    "wk": "11\u201312",
    "unit": "Validation & Defensive Programming",
    "target": "Build defensive loops enforcing range, length, presence, format (.isdigit), try-except parsing, and IP checks.",
    "checkpoint": "Prism Volume and Input Validation (y10d_eq1)"
  },
  {
    "wk": "13\u201320",
    "unit": "Strings \u2014 Slicing, Methods & Cryptography (7 Weeks Extended)",
    "target": "Master string slicing, string methods (.upper, .strip, .replace, .split), ASCII codes (ord/chr), Caesar ciphers, and mock exams.",
    "checkpoint": "Student ID Formatter & String Slicer (y10e_eq1)"
  },
  {
    "wk": "21\u201322",
    "unit": "Functions & Structured Programming",
    "target": "Decompose programs using def, pass parameters, return values, manage local/global scope, and design modular architectures.",
    "checkpoint": "Bus Fare Calculator Subroutines (y10f_eq1)"
  },
  {
    "wk": "23\u201330",
    "unit": "Lists, Data Structures & Searching/Sorting Algorithms (8 Weeks Extended)",
    "target": "Manipulate 1D/2D lists (.append, .pop, .insert), implement Linear & Binary Search, program Bubble Sort, and sit summer exams.",
    "checkpoint": "Pasta Shapes List & Menu Subprograms (y10g_eq1)"
  },
  {
    "wk": "31\u201333",
    "unit": "Saving Data (File Handling) & Year 10 Capstone Project",
    "target": "Persist data with text files ('w', 'r', 'a'), parse CSV records, and build the Year 10 Tournament Manager Capstone.",
    "checkpoint": "Student Scores File Manager & Subroutines (y10h_eq1)"
  }
];

