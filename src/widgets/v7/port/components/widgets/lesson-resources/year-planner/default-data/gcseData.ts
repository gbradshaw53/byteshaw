import { YearPlannerConfig } from '../../../../../types';

export const gcsePlannerData: YearPlannerConfig = {
  yearId: 'gcse',
  yearTitle: 'GCSE Computer Science',
  terms: [
    {
      id: 'gcse-autumn',
      name: 'GCSE Autumn Term: Algorithms & Programming Fundamentals',
      weeks: [
        {
          weekNumber: 1,
          id: 'g-w1',
          title: 'Week 1: Computational Thinking Principles & Pseudocode Standards',
          topic: 'Algorithms',
          objectives: 'Write pseudocode according to exam board specification guidelines.',
          activities: 'Translate everyday algorithms into standard pseudocode.',
          assessment: 'Pseudocode Practice Sheet'
        },
        {
          weekNumber: 2,
          id: 'g-w2',
          title: 'Week 2: Sequence, Selection & Iteration in Python',
          topic: 'Programming Fundamentals',
          objectives: 'Master complex nested conditional statements and loop constructs.',
          activities: 'Solve algorithmic challenges in GCSE Python Milestone labs.',
          assessment: 'Python Milestone 1 Check'
        },
        {
          weekNumber: 3,
          id: 'g-w3',
          title: 'Week 3: One-Dimensional & Two-Dimensional Arrays',
          topic: 'Programming Fundamentals',
          objectives: 'Manipulate 1D and 2D arrays in Python with index iterations.',
          activities: 'Build matrix manipulation functions and seating plan manager.',
          assessment: '2D Array Coding Task'
        },
        {
          weekNumber: 4,
          id: 'g-w4',
          title: 'Week 4: String Manipulation Functions & Slicing',
          topic: 'Programming Fundamentals',
          objectives: 'Use `len`, `upper`, `lower`, concatenation, and slicing in Python.',
          activities: 'Build an automated text analyzer and password strength metric.',
          assessment: 'String Slicing Lab'
        },
        {
          weekNumber: 5,
          id: 'g-w5',
          title: 'Week 5: Subroutines, Functions, Procedures & Scope',
          topic: 'Programming Fundamentals',
          objectives: 'Understand local vs global scope and return values in subroutines.',
          activities: 'Modular program design and refactoring messy scripts.',
          assessment: 'Subroutine Exam Questions'
        },
        {
          weekNumber: 6,
          id: 'g-w6',
          title: 'Week 6: Robust Defensive Design & Input Validation',
          topic: 'Programming Fundamentals',
          objectives: 'Write robust code with authentication, range checks, and error handling.',
          activities: 'Build secure login system with robust validation checks.',
          assessment: 'Defensive Coding Lab'
        },
        {
          weekNumber: 7,
          id: 'g-w7',
          title: 'Week 7: Testing, Test Plans & Normal/Boundary Data',
          topic: 'Programming Fundamentals',
          objectives: 'Design test data (normal, boundary, erroneous) and test plans.',
          activities: 'Test table creation for complex calculation functions.',
          assessment: 'Test Plan Hand-in'
        },
        {
          weekNumber: 8,
          id: 'g-w8',
          title: 'Week 8: Autumn Mock Exam & Analysis',
          topic: 'Assessments',
          objectives: 'Sit timed GCSE paper 1 style assessment.',
          activities: 'Exam condition paper followed by detailed gap analysis.',
          assessment: 'GCSE Paper 1 Mock Exam'
        }
      ]
    },
    {
      id: 'gcse-spring',
      name: 'GCSE Spring Term: Data Representation, Computer Systems & Security',
      weeks: [
        {
          weekNumber: 1,
          id: 'g-sw1',
          title: 'Week 1: Numbers & Binary Arithmetic (Denary, Binary, Hex)',
          topic: 'Data Representation',
          objectives: 'Master binary shifts, two\'s complement negative numbers, and hex conversion.',
          activities: 'Advanced binary arithmetic and logical shift drills.',
          assessment: 'Binary Arithmetic Quiz'
        },
        {
          weekNumber: 2,
          id: 'g-sw2',
          title: 'Week 2: Character Sets, Images & Sound File Size Calculations',
          topic: 'Data Representation',
          objectives: 'Calculate exact file sizes for bitmaps and sampled audio.',
          activities: 'Formula calculations for resolution, color depth, and sample rate.',
          assessment: 'File Size Calculation Worksheet'
        },
        {
          weekNumber: 3,
          id: 'g-sw3',
          title: 'Week 3: Computer Architecture & Memory Performance',
          topic: 'Computer Systems',
          objectives: 'Analyze impact of clock speed, cache size, and number of cores.',
          activities: 'CPU specs benchmark analysis and performance comparison.',
          assessment: 'CPU Performance Exam Questions'
        },
        {
          weekNumber: 4,
          id: 'g-sw4',
          title: 'Week 4: Network Hardware, Topologies & Protocols',
          topic: 'Computer Systems',
          objectives: 'Detail MAC vs IP addresses, routers, switches, and MAC filtering.',
          activities: 'Network design case study for a multi-story office building.',
          assessment: 'Network Architecture Case Study'
        },
        {
          weekNumber: 5,
          id: 'g-sw5',
          title: 'Week 5: Cybersecurity Threats & Prevention Methods',
          topic: 'Cybersecurity',
          objectives: 'Explain SQL injection, brute force, DDoS, firewalls, and penetration testing.',
          activities: 'Simulated SQL injection vulnerability audit.',
          assessment: 'Cyber Security Exam Paper'
        },
        {
          weekNumber: 6,
          id: 'g-sw6',
          title: 'Week 6: Ethical, Legal, Cultural & Environmental Impacts of CS',
          topic: 'Impacts of Technology',
          objectives: 'Evaluate Data Protection Act 2018, Computer Misuse Act 1990, Copyright Act.',
          activities: 'Ethical debate panel on AI copyright and surveillance.',
          assessment: 'Ethical Essay Practice'
        },
        {
          weekNumber: 7,
          id: 'g-sw7',
          title: 'Week 7: Spring Mock Examination (Paper 2 Focus)',
          topic: 'Assessments',
          objectives: 'Sit timed GCSE paper 2 style assessment.',
          activities: 'Exam condition paper and targeted revision workshops.',
          assessment: 'GCSE Paper 2 Mock Exam'
        }
      ]
    },
    {
      id: 'gcse-summer',
      name: 'GCSE Summer Term: Final Revision & Exam Preparation',
      weeks: [
        {
          weekNumber: 1,
          id: 'g-uw1',
          title: 'Week 1: High-Frequency Exam Topics & Command Words',
          topic: 'Assessments',
          objectives: 'Master command words (Describe, Explain, Discuss, Evaluate) in exam answers.',
          activities: 'Mark scheme dissection and examiner report reviews.',
          assessment: 'Exam Technique Workshop'
        },
        {
          weekNumber: 2,
          id: 'g-uw2',
          title: 'Week 2: Programming Trace Dry-Runs & Bug Fixing',
          topic: 'Programming Fundamentals',
          objectives: 'Trace complex algorithms with nested loops and arrays accurately.',
          activities: 'Dry-run tracing drills and trace table completion.',
          assessment: 'Tracing Practical Test'
        },
        {
          weekNumber: 3,
          id: 'g-uw3',
          title: 'Week 3: Final Full Past Paper Simulations',
          topic: 'Assessments',
          objectives: 'Complete full timed GCSE computer science examinations.',
          activities: 'Timed past paper practice with instant automated marking.',
          assessment: 'Final GCSE Mock Suite'
        }
      ]
    }
  ]
};
