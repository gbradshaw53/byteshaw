import { YearPlannerConfig } from '../../../../../types';

export const year8PlannerData: YearPlannerConfig = {
  yearId: 'year8',
  yearTitle: 'Year 8: Coding Explorers',
  terms: [
    {
      id: 'y8-autumn',
      name: 'Autumn Term: Python Programming & Data Representation',
      weeks: [
        {
          weekNumber: 1,
          id: 'y8-w1',
          title: 'Week 1: Python Review & Conditional Logic (`if/elif/else`)',
          topic: 'Python Basics',
          objectives: 'Master conditional branching in Python.',
          activities: 'Write a theme park ride height checker program.',
          assessment: 'Ride Checker Code Check'
        },
        {
          weekNumber: 2,
          id: 'y8-w2',
          title: 'Week 2: While Loops & Input Validation',
          topic: 'Python Basics',
          objectives: 'Use `while` loops for continuous loops and input validation.',
          activities: 'Password guessing game with attempt counters.',
          assessment: 'Guessing Game Hand-in'
        },
        {
          weekNumber: 3,
          id: 'y8-w3',
          title: 'Week 3: For Loops & Range Functions',
          topic: 'Python Basics',
          objectives: 'Iterate fixed numbers of times with `for i in range()`.',
          activities: 'Multiplication table generator and countdown timer.',
          assessment: 'Table Generator Check'
        },
        {
          weekNumber: 4,
          id: 'y8-w4',
          title: 'Week 4: Python Lists & Arrays',
          topic: 'Python Basics',
          objectives: 'Store collections of data in lists and index items.',
          activities: 'Build a high-score tracker or shopping list manager.',
          assessment: 'List Manager Project'
        },
        {
          weekNumber: 5,
          id: 'y8-w5',
          title: 'Week 5: Advanced Data Representation: Hexadecimal',
          topic: 'Data Representation',
          objectives: 'Convert between Denary, Binary, and Hexadecimal numbers.',
          activities: 'Hex color code mapping (`#FF0000`) and hex math practice.',
          assessment: 'Hexadecimal Quiz'
        },
        {
          weekNumber: 6,
          id: 'y8-w6',
          title: 'Week 6: Character Encoding (ASCII & Unicode)',
          topic: 'Data Representation',
          objectives: 'Explain ASCII codes, 7-bit vs 8-bit, and Unicode expansion.',
          activities: 'Binary secret message decoder lab.',
          assessment: 'ASCII Decoder Challenge'
        },
        {
          weekNumber: 7,
          id: 'y8-w7',
          title: 'Week 7: Data Compression (Lossy vs Lossless)',
          topic: 'Data Representation',
          objectives: 'Compare RLE (Run-Length Encoding) and lossy compression.',
          activities: 'Compress bitmap strings using RLE algorithms.',
          assessment: 'RLE Compression Worksheet'
        },
        {
          weekNumber: 8,
          id: 'y8-w8',
          title: 'Week 8: Autumn Python Project & Mini-Assessment',
          topic: 'Assessments',
          objectives: 'Consolidate Python control structures in a mini text adventure game.',
          activities: 'Text adventure coding and peer evaluation.',
          assessment: 'Autumn Assessment Test'
        }
      ]
    },
    {
      id: 'y8-spring',
      name: 'Spring Term: Cybersecurity & Database Systems',
      weeks: [
        {
          weekNumber: 1,
          id: 'y8-sw1',
          title: 'Week 1: Social Engineering Attacks & Defense',
          topic: 'Cybersecurity',
          objectives: 'Identify phishing, shoulder surfing, pretexting, and baiting.',
          activities: 'Case study analysis of real-world social engineering breaches.',
          assessment: 'Cybersecurity Case Study'
        },
        {
          weekNumber: 2,
          id: 'y8-sw2',
          title: 'Week 2: Malware Types & Protection Strategies',
          topic: 'Cybersecurity',
          objectives: 'Differentiate viruses, worms, trojans, ransomware, and spyware.',
          activities: 'Malware taxonomy matching game and firewall setup tutorial.',
          assessment: 'Malware Identification Quiz'
        },
        {
          weekNumber: 3,
          id: 'y8-sw3',
          title: 'Week 3: Encryption & Cryptography (Caesar Cipher)',
          topic: 'Cybersecurity',
          objectives: 'Understand plaintext, ciphertext, keys, and symmetric encryption.',
          activities: 'Implement Caesar cipher shift wheel and Python encrypter script.',
          assessment: 'Cipher Code Lab'
        },
        {
          weekNumber: 4,
          id: 'y8-sw4',
          title: 'Week 4: Relational Databases & SQL Intro',
          topic: 'Database Systems',
          objectives: 'Learn tables, records, fields, primary keys, and data types.',
          activities: 'Database schema exploration in interactive SQL sandbox.',
          assessment: 'SQL Schema Worksheet'
        },
        {
          weekNumber: 5,
          id: 'y8-sw5',
          title: 'Week 5: SQL Queries (`SELECT`, `FROM`, `WHERE`)',
          topic: 'Database Systems',
          objectives: 'Write SQL statements to query databases.',
          activities: 'Query student record database for specific criteria.',
          assessment: 'SQL Query Challenge'
        },
        {
          weekNumber: 6,
          id: 'y8-sw6',
          title: 'Week 6: SQL Sorting & Filtering (`ORDER BY`, `LIKE`)',
          topic: 'Database Systems',
          objectives: 'Sort results alphabetically/numerically and filter string patterns.',
          activities: 'E-commerce product catalog search queries.',
          assessment: 'E-commerce SQL Task'
        },
        {
          weekNumber: 7,
          id: 'y8-sw7',
          title: 'Week 7: Spring Term Review & Database Assessment',
          topic: 'Assessments',
          objectives: 'Evaluate cybersecurity and SQL database concepts.',
          activities: 'SQL practical exam and cybersecurity scenario test.',
          assessment: 'Spring Assessment Test'
        }
      ]
    },
    {
      id: 'y8-summer',
      name: 'Summer Term: App Design & Physical Computing',
      weeks: [
        {
          weekNumber: 1,
          id: 'y8-sum1',
          title: 'Week 1: Mobile App User Interface & Wireframing',
          topic: 'App Design',
          objectives: 'Learn UX/UI principles, accessibility, and wireframe prototyping.',
          activities: 'Sketch wireframes for a sustainable school lunch ordering app.',
          assessment: 'UI Wireframe Hand-in'
        },
        {
          weekNumber: 2,
          id: 'y8-sum2',
          title: 'Week 2: Event-Driven App Development',
          topic: 'App Design',
          objectives: 'Connect UI buttons, inputs, and screens using event handlers.',
          activities: 'Build an interactive app prototype in App Lab / Figma.',
          assessment: 'App Prototype Demo'
        },
        {
          weekNumber: 3,
          id: 'y8-sum3',
          title: 'Week 3: Advanced Micro:bit / Raspberry Pi Robotics',
          topic: 'Physical Computing',
          objectives: 'Interface motors, ultrasonic distance sensors, and buzzers.',
          activities: 'Program an obstacle-avoiding rover in Python/Block code.',
          assessment: 'Rover Challenge Check'
        },
        {
          weekNumber: 4,
          id: 'y8-sum4',
          title: 'Week 4: Searching Algorithms (Linear vs Binary Search)',
          topic: 'Algorithms',
          objectives: 'Trace and compare linear search vs binary search steps.',
          activities: 'Unplugged card sorting activity and algorithm trace tables.',
          assessment: 'Search Algorithm Comparison'
        },
        {
          weekNumber: 5,
          id: 'y8-sum5',
          title: 'Week 5: Sorting Algorithms (Bubble Sort)',
          topic: 'Algorithms',
          objectives: 'Understand passes, swaps, and efficiency of bubble sort.',
          activities: 'Simulate bubble sort with numbered cups and step-by-step traces.',
          assessment: 'Bubble Sort Trace Task'
        },
        {
          weekNumber: 6,
          id: 'y8-sum6',
          title: 'Week 6: Summer Final Project & Review',
          topic: 'Assessments',
          objectives: 'Consolidate year 8 computing mastery.',
          activities: 'Final app showcase and comprehensive theory examination.',
          assessment: 'Year 8 Final Examination'
        }
      ]
    }
  ]
};
