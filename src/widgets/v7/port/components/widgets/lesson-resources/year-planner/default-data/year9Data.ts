import { YearPlannerConfig } from '../../../../../types';

export const year9PlannerData: YearPlannerConfig = {
  yearId: 'year9',
  yearTitle: 'Year 9: Computer Scientists',
  terms: [
    {
      id: 'y9-autumn',
      name: 'Autumn Term: Web Development & Networking Foundations',
      weeks: [
        {
          weekNumber: 1,
          id: 'y9-w1',
          title: 'Week 1: Modern Web Standards (HTML5 & CSS Flexbox)',
          topic: 'Web Development',
          objectives: 'Build responsive layouts using CSS flexbox containers.',
          activities: 'Create a responsive school club portal landing page.',
          assessment: 'Flexbox Design Challenge'
        },
        {
          weekNumber: 2,
          id: 'y9-w2',
          title: 'Week 2: Client-Side Scripting with JavaScript Basics',
          topic: 'Web Development',
          objectives: 'Add dynamic interactivity using JS DOM manipulation.',
          activities: 'Code a live dark/light mode toggle and interactive counter.',
          assessment: 'JS Scripting Hand-in'
        },
        {
          weekNumber: 3,
          id: 'y9-w3',
          title: 'Week 3: Web Security & Form Validation',
          topic: 'Web Development',
          objectives: 'Implement client-side input validation and understand XSS risks.',
          activities: 'Build an interactive contact form with real-time field validation.',
          assessment: 'Form Validation Task'
        },
        {
          weekNumber: 4,
          id: 'y9-w4',
          title: 'Week 4: Network Topologies (Star, Mesh, Bus, Ring)',
          topic: 'Networks & Protocols',
          objectives: 'Compare network topologies, advantages, and disadvantages.',
          activities: 'Network Simulator lab: build and test star vs mesh topologies.',
          assessment: 'Topology Lab Report'
        },
        {
          weekNumber: 5,
          id: 'y9-w5',
          title: 'Week 5: Network Protocols & The TCP/IP Stack',
          topic: 'Networks & Protocols',
          objectives: 'Understand HTTP, HTTPS, FTP, SMTP, and TCP/IP layers.',
          activities: 'Packet tracer analysis and protocol matching exercise.',
          assessment: 'Protocols Quiz'
        },
        {
          weekNumber: 6,
          id: 'y9-w6',
          title: 'Week 6: Autumn Assessment & Web Portfolio Review',
          topic: 'Assessments',
          objectives: 'Evaluate web development and networking mastery.',
          activities: 'Complete web portfolio deployment and theory exam.',
          assessment: 'Year 9 Autumn Exam'
        }
      ]
    },
    {
      id: 'y9-spring',
      name: 'Spring Term: Advanced Python & Algorithms',
      weeks: [
        {
          weekNumber: 1,
          id: 'y9-sw1',
          title: 'Week 1: 2D Lists & Data Grids in Python',
          topic: 'Advanced Python',
          objectives: 'Process rows and columns using nested lists in Python.',
          activities: 'Build a tic-tac-toe game board representation.',
          assessment: '2D List Code Check'
        },
        {
          weekNumber: 2,
          id: 'y9-sw2',
          title: 'Week 2: Linear Search Algorithm & Implementation',
          topic: 'Computational Thinking',
          objectives: 'Implement linear search in Python and analyze efficiency.',
          activities: 'Code and benchmark linear search on unsorted datasets.',
          assessment: 'Linear Search Hand-in'
        },
        {
          weekNumber: 3,
          id: 'y9-sw3',
          title: 'Week 3: Binary Search Algorithm & Trace Tables',
          topic: 'Computational Thinking',
          objectives: 'Implement binary search in Python on sorted lists.',
          activities: 'Step through midpoints and trace table calculations.',
          assessment: 'Binary Search Trace'
        },
        {
          weekNumber: 4,
          id: 'y9-sw4',
          title: 'Week 4: Insertion Sort Algorithm',
          topic: 'Computational Thinking',
          objectives: 'Trace and implement insertion sort in Python.',
          activities: 'Unplugged playing card sorting and Python implementation.',
          assessment: 'Insertion Sort Check'
        },
        {
          weekNumber: 5,
          id: 'y9-sw5',
          title: 'Week 5: Merge Sort & Divide-and-Conquer Paradigm',
          topic: 'Computational Thinking',
          objectives: 'Understand divide, conquer, and combine steps in merge sort.',
          activities: 'Merge sort tree diagram and algorithm comparison.',
          assessment: 'Merge Sort Diagram'
        },
        {
          weekNumber: 6,
          id: 'y9-sw6',
          title: 'Week 6: File Handling in Python (`read`, `write`, `append`)',
          topic: 'Advanced Python',
          objectives: 'Read from and write text/CSV files in Python.',
          activities: 'Build a persistent student gradebook logger file script.',
          assessment: 'Gradebook File Project'
        },
        {
          weekNumber: 7,
          id: 'y9-sw7',
          title: 'Week 7: Spring Assessment & Coding Challenge',
          topic: 'Assessments',
          objectives: 'Evaluate Python algorithms and file handling mastery.',
          activities: 'Timed Python algorithm challenge and theory exam.',
          assessment: 'Spring Assessment Test'
        }
      ]
    },
    {
      id: 'y9-summer',
      name: 'Summer Term: GCSE Readiness & Logic Gates',
      weeks: [
        {
          weekNumber: 1,
          id: 'y9-sum1',
          title: 'Week 1: Boolean Logic & Truth Tables (AND, OR, NOT)',
          topic: 'Boolean Logic',
          objectives: 'Construct truth tables for single and combined logic gates.',
          activities: 'Logic gate simulator lab: wire AND/OR/NOT circuits.',
          assessment: 'Truth Table Challenge'
        },
        {
          weekNumber: 2,
          id: 'y9-sum2',
          title: 'Week 2: Advanced Logic Circuits (NAND, NOR, XOR)',
          topic: 'Boolean Logic',
          objectives: 'Build logic circuits for half-adders and security alarms.',
          activities: 'Design burglar alarm circuit logic diagram.',
          assessment: 'Circuit Design Task'
        },
        {
          weekNumber: 3,
          id: 'y9-sum3',
          title: 'Week 3: Systems Architecture (CPU Registers & Fetch-Decode-Execute)',
          topic: 'Computer Systems',
          objectives: 'Explain MAR, MDR, PC, ACC registers and the FDE cycle.',
          activities: 'Interactive CPU simulator stepping through machine instructions.',
          assessment: 'CPU Architecture Test'
        },
        {
          weekNumber: 4,
          id: 'y9-sum4',
          title: 'Week 4: Memory & Storage (RAM, ROM, Virtual Memory, Flash)',
          topic: 'Computer Systems',
          objectives: 'Differentiate primary and secondary storage technologies.',
          activities: 'Storage selection scenario matching task.',
          assessment: 'Storage Comparison'
        },
        {
          weekNumber: 5,
          id: 'y9-sum5',
          title: 'Week 5: Year 9 Final Capstone Project Showcase',
          topic: 'Projects',
          objectives: 'Present end-of-KS3 computing capstone projects.',
          activities: 'Student presentations and peer assessment exhibition.',
          assessment: 'Capstone Evaluation'
        },
        {
          weekNumber: 6,
          id: 'y9-sum6',
          title: 'Week 6: Year 9 End of Year Examination',
          topic: 'Assessments',
          objectives: 'Benchmark student readiness for GCSE Computer Science.',
          activities: 'End of KS3 comprehensive examination.',
          assessment: 'Year 9 Final Examination'
        }
      ]
    }
  ]
};
