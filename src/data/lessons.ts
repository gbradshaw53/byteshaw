import type { CodeLang, CodeSample, Lesson } from '../types';

/** The four sample lessons in "Inside a lesson"; each has its own quick check. */
export const LESSONS: Lesson[] = [
  {
    id: 'bubble',
    title: '1 · Bubble sort, step by step',
    summary: 'Watch each pass swap neighbours into place',
    badge: 'VISUALISER',
    quiz: {
      question: 'What is the denary value of the binary number',
      highlight: '00101001',
      options: ['37', '41', '43'],
      correctIndex: 1,
      correctFeedback: '✓ Correct — 00101001 = 32 + 8 + 1 = 41. Place values 32, 8 and 1 are switched on.',
      wrongFeedback: 'Not quite — add up the 1 bits: 32 + 8 + 1. Try again!',
    },
  },
  {
    id: 'binary',
    title: '2 · Binary search vs linear search',
    summary: 'Why halving beats hunting, every time',
    badge: 'ANIMATION',
    quiz: {
      question: 'At most how many comparisons does a binary search need to find an item in a sorted list of 16 items?',
      options: ['4', '5', '16'],
      correctIndex: 1,
      correctFeedback: '✓ Correct — 16 → 8 → 4 → 2 → 1 is five checks at most. Linear search could need 16.',
      wrongFeedback: 'Not quite — halve the list each time and count every check, including the last one.',
    },
  },
  {
    id: 'gates',
    title: '3 · Logic gates & truth tables',
    summary: 'AND, OR, NOT — build the circuit, see the output',
    badge: 'INTERACTIVE',
    quiz: {
      question: 'A = 1 and B = 0. What is the output of',
      highlight: 'NOT (A AND B)',
      options: ['0', '1'],
      correctIndex: 1,
      correctFeedback: '✓ Correct — A AND B is 0, and NOT 0 is 1.',
      wrongFeedback: 'Not quite — work out the bracket first: 1 AND 0 = 0. Then apply NOT.',
    },
  },
  {
    id: 'fde',
    title: '4 · Fetch–decode–execute',
    summary: 'Follow one instruction around the CPU',
    badge: 'DIAGRAM',
    quiz: {
      question: 'Which register holds the address of the next instruction to be fetched?',
      options: ['Accumulator (ACC)', 'Program Counter (PC)', 'Memory Data Register (MDR)'],
      correctIndex: 1,
      correctFeedback: '✓ Correct — the PC holds the next address and is incremented during the fetch.',
      wrongFeedback: 'Not quite — think about which register “counts” through the program.',
    },
  },
];

export const CODE_SAMPLES: Record<CodeLang, CodeSample> = {
  python: {
    label: 'Python',
    fileName: 'bubble_sort.py',
    code: `# Bubble sort — GCSE Topic 1 / Topic 6
def bubble_sort(data):
    n = len(data)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if data[j] > data[j + 1]:
                data[j], data[j+1] = data[j+1], data[j]
    return data

scores = [34, 12, 56, 9, 23]
print(bubble_sort(scores))`,
    output: `Running bubble_sort.py…
Pass 1: [12, 34, 9, 23, 56]
Pass 2: [12, 9, 23, 34, 56]
Pass 3: [9, 12, 23, 34, 56]

Output: [9, 12, 23, 34, 56]  ✓ Sorted in 3 passes`,
  },
  csharp: {
    label: 'C#',
    fileName: 'BubbleSort.cs',
    code: `// Bubble sort — A Level (C#, Option A)
static int[] BubbleSort(int[] data)
{
    for (int i = 0; i < data.Length - 1; i++)
        for (int j = 0; j < data.Length - 1 - i; j++)
            if (data[j] > data[j + 1])
                (data[j], data[j+1]) = (data[j+1], data[j]);
    return data;
}`,
    output: `Running BubbleSort.cs…
Output: [9, 12, 23, 34, 56]  ✓ Same algorithm, new language`,
  },
  pseudo: {
    label: 'Pseudocode',
    fileName: 'pseudocode.txt',
    code: `// Pseudocode — exam style
procedure bubbleSort(data)
  n ← LEN(data)
  for i ← 0 to n - 2
    for j ← 0 to n - 2 - i
      if data[j] > data[j + 1] then
        temp ← data[j]
        data[j] ← data[j + 1]
        data[j + 1] ← temp
      endif
    next j
  next i
endprocedure`,
    output: `Trace table check:
After pass 1, 56 has ‘bubbled’ to the end. ✓
Exam tip: always state the number of passes.`,
  },
};
