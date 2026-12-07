/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Fixed GCSE Computer Science content for the CPU walkthrough — Components,
// then Von Neumann architecture, then the Fetch-Execute cycle, matching how
// this topic is usually taught in sequence. Kept as plain data (same
// pattern as blockCodingContent.ts) so the page components stay pure render
// logic.

export interface MatchTerm {
  id: string;
  term: string;
  definition: string;
}

// Page 1 — the CPU's internal components, matching the standard GCSE
// "inside the CPU" diagram (CpuArchitectureDiagram.tsx): the system clock
// feeding the Control Unit, PC/MAR/MDR/CIR moving instructions in and out
// of memory, and the ALU/Decoder/Accumulator actually carrying an
// instruction out. Matched by tapping a labelled box in the diagram, then
// tapping its definition — see CpuComponentsMatchActivity.tsx.
export const CPU_COMPONENTS: MatchTerm[] = [
  { id: 'clock', term: 'System Clock Pulse', definition: 'Sends out a steady stream of electrical pulses that time and synchronise every step the CPU takes.' },
  { id: 'pc', term: 'Program Counter (PC)', definition: 'Holds the memory address of the NEXT instruction to be fetched.' },
  { id: 'mar', term: 'Memory Address Register (MAR)', definition: 'Holds the address of the memory location currently being read from or written to.' },
  { id: 'cu', term: 'Control Unit (CU)', definition: 'Directs and times every other component, using signals sent along the Control Bus.' },
  { id: 'mdr', term: 'Memory Data Register (MDR)', definition: 'Holds the actual instruction or data that has just been fetched from (or is about to be written to) memory.' },
  { id: 'acc', term: 'Accumulator and other Registers', definition: 'Small, extremely fast storage inside the CPU that holds values and results while they are being worked on.' },
  { id: 'cir', term: 'Current Instruction Register (CIR)', definition: 'Holds the instruction that is currently being decoded and executed.' },
  { id: 'alu', term: 'Arithmetic and Logic Unit (ALU)', definition: 'Carries out calculations (+, −, ×, ÷) and logical comparisons (AND, OR, NOT, is-equal-to).' },
  { id: 'decoder', term: 'Decoder', definition: 'Works out what a fetched instruction actually means, so the Control Unit knows what to do next.' },
];

export const COMPONENTS_INTRO = `The CPU is the "brain" of a computer. It's built from several small parts that all work together to fetch, decode and carry out instructions — take a look at the diagram below, then head to the Activity tab to match each part to what it does.`;

// Simplified Chinese labels for CpuArchitectureDiagram.tsx's own boxes —
// shown as a second, smaller line under the English label when a student
// turns on Chinese Support, so the diagram itself is one of the things
// language support covers, not just the written text around it. Same 9
// ids as CPU_COMPONENTS above.
export const CPU_COMPONENT_LABELS_ZH: Record<string, string> = {
  clock: '系统时钟脉冲',
  pc: '程序计数器 (PC)',
  mar: '存储器地址寄存器 (MAR)',
  cu: '控制单元 (CU)',
  mdr: '存储器数据寄存器 (MDR)',
  acc: '累加器及其他寄存器',
  cir: '现行指令寄存器 (CIR)',
  alu: '算术逻辑单元 (ALU)',
  decoder: '译码器',
};

export interface WrittenQuestionItem {
  id: string;
  question: string;
  sampleAnswer: string;
  hint: string;
}

export const COMPONENTS_QUESTIONS: WrittenQuestionItem[] = [
  {
    id: 'components-q1',
    question: 'Describe the purpose of the Program Counter (PC) and the Memory Address Register (MAR).',
    sampleAnswer: 'The Program Counter (PC) holds the memory address of the NEXT instruction that needs to be fetched, so the CPU always knows where to go next. The Memory Address Register (MAR) holds the address of whichever memory location is currently being read from or written to — the PC’s value is copied into the MAR at the start of the Fetch stage so that address can actually be sent out to memory.',
    hint: 'Hint: say what each register HOLDS, and when its value gets used.',
  },
  {
    id: 'components-q2',
    question: 'Explain the difference between the ALU and the Control Unit, and describe what would go wrong if a CPU had no Control Unit.',
    sampleAnswer: 'The ALU actually performs calculations and logical comparisons, while the Control Unit does not calculate anything itself — instead it manages and coordinates the fetch-decode-execute cycle, decoding instructions and sending control signals telling the ALU, registers and memory what to do and when. Without a Control Unit, the CPU would have no way of knowing which instruction to fetch next, how to decode it, or when to tell the ALU to act, so it could not carry out a program in the correct order at all.',
    hint: 'Hint: say what each one actually DOES, not just its name — the ALU calculates, the Control Unit coordinates.',
  },
  {
    id: 'components-q3',
    question: 'A CPU has no working registers. Explain why this would make the CPU much slower, even if the ALU and Control Unit still worked correctly.',
    sampleAnswer: 'Registers are built into the CPU and are far faster to access than main memory (RAM). Without them, the CPU would have nowhere fast to briefly hold values like the current instruction, the address it’s working with, or the result of a calculation, and would have to read and write everything to and from much slower RAM instead. Even if the ALU and Control Unit still worked, every single step of every instruction would take far longer, because each one would be waiting on a much slower round trip to memory instead of an almost-instant register access.',
    hint: 'Hint: compare register speed to RAM speed, and think about what the CPU would have to do instead.',
  },
];
export const COMPONENTS_MAX = CPU_COMPONENTS.length; // 9

export interface McqQuestion {
  id: string;
  q: string;
  opts: string[];
  correct: number;
  fb: string;
}

// A short, easier warm-up before the matching activity — simple recall
// rather than the matching activity's "read every definition" challenge.
export const COMPONENTS_QUIZ: McqQuestion[] = [
  {
    id: 'cq-1',
    q: 'What does the ALU do?',
    opts: ['Stores files long-term', 'Performs calculations and logical comparisons', 'Displays graphics on the screen', 'Connects the computer to the internet'],
    correct: 1,
    fb: 'Correct — ALU stands for Arithmetic Logic Unit.',
  },
  {
    id: 'cq-2',
    q: 'Which register holds the address of the NEXT instruction to be fetched?',
    opts: ['MDR', 'CIR', 'Program Counter (PC)', 'Accumulator'],
    correct: 2,
    fb: 'Correct — the PC always points to whatever should be fetched next.',
  },
  {
    id: 'cq-3',
    q: 'What is the role of the Control Unit?',
    opts: ['To store frequently-used data', 'To perform calculations', 'To direct and time the other components', 'To connect to a network'],
    correct: 2,
    fb: 'Correct — the Control Unit manages and times the whole cycle.',
  },
];
export const COMPONENTS_QUIZ_MAX = COMPONENTS_QUIZ.length; // 3

// Page 2 — the Von Neumann stored program concept, then the ROLE each
// named part plays in the fetch-decode-execute cycle: main memory (RAM),
// the CPU's control unit/ALU/registers, the clock, and the address/data/
// control buses. This matches the actual spec point word for word (3.1.1:
// "understand the von Neumann stored program concept and the role of main
// memory (RAM), CPU (control unit, arithmetic logic unit, registers),
// clock, address bus, data bus, control bus in the fetch-decode-execute
// cycle") rather than performance factors like clock speed/cache/cores,
// which are a different topic this walkthrough doesn't cover.
export const VON_NEUMANN_INTRO = `Most computers use Von Neumann architecture. Its big idea — the "stored program concept" — is that a program's instructions live in the SAME memory as its data, not wired into the hardware separately. Look at the diagram again: Main Memory holds instructions and data together, and everything travels to and from the CPU along the same three buses.`;

export const VON_NEUMANN_BOTTLENECK = `Every part in the diagram has its own role in the fetch-decode-execute cycle:

Main Memory (RAM) stores the instructions and data a program needs, ready to be fetched when the CPU asks for them.

The Control Unit (CU) manages and times the whole cycle, telling the other parts what to do and when, using signals sent along the Control Bus.

The Arithmetic Logic Unit (ALU) carries out the actual calculations and logical comparisons an instruction asks for.

Registers (like the PC, MAR, MDR, CIR and Accumulator) hold the small pieces of data the CPU is using right now — they're built into the CPU, so they're far faster to access than RAM.

The clock sends out a steady pulse that times every step, keeping all these parts in sync with each other.

The Address Bus carries the memory address the CPU wants to read from or write to. The Data Bus carries the actual instruction or data itself, in either direction. The Control Bus carries the signals that coordinate everything.`;

export const VON_NEUMANN_QUIZ: McqQuestion[] = [
  {
    id: 'vn-1',
    q: 'In a Von Neumann architecture, what is held in the same memory?',
    opts: ['Only program instructions', 'Only data', 'Both instructions and data together', 'Neither — everything is in registers'],
    correct: 2,
    fb: 'Correct — the "stored program concept" means instructions and data share the same memory.',
  },
  {
    id: 'vn-2',
    q: 'What does the "stored program concept" actually allow?',
    opts: [
      'A computer to be reprogrammed just by loading different instructions into memory, without rewiring it',
      'A computer to run faster than any other architecture',
      'A computer to store data permanently even when powered off',
      'A computer to run two programs at exactly the same time',
    ],
    correct: 0,
    fb: 'Correct — before this, computers had to be physically rewired to run a different program.',
  },
  {
    id: 'vn-3',
    q: 'What is the role of the Control Bus?',
    opts: [
      'It carries the memory address the CPU wants to access',
      'It carries the actual instruction or data being transferred',
      'It carries the signals that coordinate and time the other components',
      'It stores frequently-used instructions close to the CPU',
    ],
    correct: 2,
    fb: 'Correct — the Control Unit uses the Control Bus to send timing/coordination signals to the other parts.',
  },
  {
    id: 'vn-4',
    q: 'What is the difference between the Address Bus and the Data Bus?',
    opts: [
      'They are two names for exactly the same thing',
      'The Address Bus carries WHERE to look in memory; the Data Bus carries the actual value found there',
      'The Address Bus carries data; the Data Bus carries memory addresses',
      'The Address Bus is only used during Decode, the Data Bus only during Execute',
    ],
    correct: 1,
    fb: 'Correct — the Address Bus says where to look, and the Data Bus carries what’s actually there.',
  },
];
export const VON_NEUMANN_QUIZ_MAX = VON_NEUMANN_QUIZ.length; // 4

export const VON_NEUMANN_QUESTIONS: WrittenQuestionItem[] = [
  {
    id: 'vn-q1',
    question: 'Explain what is meant by the "stored program concept".',
    sampleAnswer: 'The stored program concept is the idea that a program’s instructions are held in the same memory as its data, rather than being wired directly into the computer’s hardware. This means a computer can run a completely different program just by loading different instructions into memory, without needing to be physically rewired or rebuilt — the same hardware can be reused for any program simply by changing what’s stored in memory.',
    hint: 'Hint: contrast this with a computer that had to be physically rewired to change what it does.',
  },
  {
    id: 'vn-q2',
    question: 'State what is carried by the Data Bus, and explain why this bus needs to work in both directions.',
    sampleAnswer: 'The Data Bus carries the actual instruction or piece of data being transferred between the CPU and memory. It needs to work in both directions because the CPU sometimes needs to READ data or instructions FROM memory (e.g. fetching an instruction into the MDR), and sometimes needs to WRITE a result back TO memory (e.g. storing a calculated value) — a bus that only worked one way could support fetching but never storing, or the other way round.',
    hint: 'Hint: think of one example of memory-to-CPU travel, and one example of CPU-to-memory travel.',
  },
  {
    id: 'vn-q3',
    question: 'Describe the role of the Control Bus and the Address Bus in the fetch-decode-execute cycle.',
    sampleAnswer: 'The Address Bus carries the memory address the CPU wants to read from or write to, so memory knows exactly which location to respond with. The Control Bus carries the signals the Control Unit sends to coordinate and time the other components, such as telling memory whether the current operation is a read or a write, and when each step of the cycle should happen. Together they let the CPU say both WHERE it wants to access in memory and WHAT should happen there, while the Data Bus (a separate bus) carries the actual instruction or data itself.',
    hint: 'Hint: say what each bus actually carries — the Address Bus carries a location, the Control Bus carries signals.',
  },
];

// Page 3 — the Fetch-Execute cycle itself, in the order it actually happens.
export const FETCH_EXECUTE_INTRO = `Every instruction goes through the same three stages, billions of times a second: Fetch, Decode, Execute.`;
export const FETCH_EXECUTE_INTRO_ZH = `每一条指令都会经历相同的三个阶段，每秒钟重复十亿次：取指 (Fetch)、译码 (Decode)、执行 (Execute)。`;

export interface CycleStep {
  id: string;
  text: string;
  stage: 'Fetch' | 'Decode' | 'Execute';
}

// The correct order — CpuFetchExecuteOrderActivity.tsx shuffles these for
// display and checks taps against this exact sequence.
export const FETCH_EXECUTE_STEPS: CycleStep[] = [
  { id: 'step-1', text: 'The address in the Program Counter (PC) is copied into the MAR.', stage: 'Fetch' },
  { id: 'step-2', text: 'The instruction at that address is copied into the MDR, along the Data Bus.', stage: 'Fetch' },
  { id: 'step-3', text: 'The Program Counter (PC) increases by 1, ready for the next instruction.', stage: 'Fetch' },
  { id: 'step-4', text: 'The instruction in the MDR is copied into the CIR.', stage: 'Decode' },
  { id: 'step-5', text: 'The Decoder works out what the instruction in the CIR actually means.', stage: 'Decode' },
  { id: 'step-6', text: 'The instruction is carried out — e.g. the ALU calculates something and the Accumulator stores the result.', stage: 'Execute' },
];
export const FETCH_EXECUTE_STEPS_MAX = FETCH_EXECUTE_STEPS.length; // 6

export const FETCH_EXECUTE_STEPS_ZH: Record<string, string> = {
  'step-1': '程序计数器 (PC) 中的地址被复制到存储器地址寄存器 (MAR) 中。',
  'step-2': '该地址中的指令沿着数据总线被复制到存储器数据寄存器 (MDR) 中。',
  'step-3': '程序计数器 (PC) 的值加 1，为下一条指令做好准备。',
  'step-4': 'MDR 中的指令被复制到现行指令寄存器 (CIR) 中。',
  'step-5': '译码器 (Decoder) 负责解析 CIR 中的指令究竟是什么意思。',
  'step-6': '该指令被执行——例如，算术逻辑单元 (ALU) 进行运算，并将结果存入累加器。',
};

// A simpler, analogy-based re-explanation of each step — shown by the AI
// Guide mode (CpuFetchExecuteAiGuide.tsx) when a student's own-words
// explanation suggests they're not getting it yet, INSTEAD of the AI
// inventing its own explanation on the fly. Keeping this fixed, written
// content (not AI-generated) means the actual GCSE facts shown to a
// student are always accurate and consistent — the AI's only job is
// judging understanding and picking when to show this, never generating
// the CPU facts themselves.
export const FETCH_EXECUTE_STEP_HELP: Record<string, string> = {
  'step-1': 'Think of the PC like a sticky note with an address written on it. The MAR is like your hand, about to use that address to go and find something in a filing cabinet (memory).',
  'step-2': 'The filing cabinet (memory) hands over whatever is stored at that address. The MDR is like an in-tray that temporarily holds it, before anything else happens to it.',
  'step-3': "It's like reading a book: once you've read this sentence, your eyes move on to the next one. The PC moving on by 1 just means 'I'm ready for the next instruction now'.",
  'step-4': "Whatever just landed in your in-tray (MDR) gets moved onto your actual desk (CIR) — that's the instruction now sitting 'in front of you', about to be worked out.",
  'step-5': "You read the instruction on your desk and work out what it's actually asking for — like reading a recipe step and realising 'oh, this means crack an egg'.",
  'step-6': 'Now you actually DO the thing the instruction asked for — e.g. the ALU does the maths, and the Accumulator holds onto the answer, like actually cracking the egg into the bowl.',
};

export const FETCH_EXECUTE_STEP_HELP_ZH: Record<string, string> = {
  'step-1': '可以把 PC 想象成一张写着地址的便条，而 MAR 就像你的手，准备用这个地址去文件柜（内存）里查找东西。',
  'step-2': '文件柜（内存）把该地址存放的内容交出来。MDR 就像一个临时的收件箱，先把它接住，然后才会做其他处理。',
  'step-3': '这就像读书：读完这一句，你的目光就会移到下一句。PC 加 1 只是意味着"我准备好读取下一条指令了"。',
  'step-4': '刚才收件箱 (MDR) 里收到的内容，被搬到你真正的办公桌上 (CIR)——也就是现在摆在你面前、即将被理解的指令。',
  'step-5': '你看着桌上的指令，弄清楚它到底要求做什么——就像读菜谱时意识到"哦，这一步是要打一个鸡蛋"。',
  'step-6': '现在你真正去做指令要求的事情——例如 ALU 进行运算，累加器保存结果，就像真的把鸡蛋打进碗里一样。',
};

// A short, easier warm-up before the "put the steps in order" activity.
export const FETCH_EXECUTE_QUIZ: McqQuestion[] = [
  {
    id: 'feq-1',
    q: 'What are the three stages of the cycle, in order?',
    opts: ['Decode, Fetch, Execute', 'Fetch, Decode, Execute', 'Execute, Decode, Fetch', 'Fetch, Execute, Decode'],
    correct: 1,
    fb: 'Correct — an instruction must be fetched and decoded before it can be executed.',
  },
  {
    id: 'feq-2',
    q: 'During which stage does the CPU work out what an instruction actually means?',
    opts: ['Fetch', 'Decode', 'Execute', 'Store'],
    correct: 1,
    fb: 'Correct — the Decoder’s whole job is figuring out what a fetched instruction means.',
  },
  {
    id: 'feq-3',
    q: 'What happens to the Program Counter (PC) during the Fetch stage?',
    opts: ['It resets to 0', 'It stays exactly the same', 'It increases by 1', 'It is deleted'],
    correct: 2,
    fb: 'Correct — incrementing the PC is what makes it point at the NEXT instruction.',
  },
];
export const FETCH_EXECUTE_QUIZ_MAX = FETCH_EXECUTE_QUIZ.length; // 3

export interface McqTranslationZh { q: string; opts: string[]; fb: string; }
export const FETCH_EXECUTE_QUIZ_ZH: Record<string, McqTranslationZh> = {
  'feq-1': {
    q: '这个循环的三个阶段按顺序是什么？',
    opts: ['译码、取指、执行', '取指、译码、执行', '执行、译码、取指', '取指、执行、译码'],
    fb: '正确——一条指令必须先被取出并译码，然后才能被执行。',
  },
  'feq-2': {
    q: '在哪个阶段，CPU 会弄清楚一条指令到底是什么意思？',
    opts: ['取指', '译码', '执行', '存储'],
    fb: '正确——译码器的全部工作就是弄清楚被取出的指令是什么意思。',
  },
  'feq-3': {
    q: '在取指阶段，程序计数器 (PC) 会发生什么变化？',
    opts: ['重置为 0', '保持完全不变', '加 1', '被删除'],
    fb: '正确——PC 加 1 正是为了让它指向下一条指令。',
  },
};

export const FETCH_EXECUTE_QUESTIONS: WrittenQuestionItem[] = [
  {
    id: 'fe-q1',
    question: 'Describe what happens during the Fetch stage of the fetch-decode-execute cycle.',
    sampleAnswer: 'During the Fetch stage, the address held in the Program Counter (PC) is copied into the Memory Address Register (MAR). The instruction stored at that address in memory is then copied into the Memory Data Register (MDR), travelling along the Data Bus. Finally, the Program Counter is increased by 1, so it now points to the address of the next instruction to be fetched.',
    hint: 'Hint: there are three things that happen in Fetch — PC to MAR, memory to MDR, then PC increments.',
  },
  {
    id: 'fe-q2',
    question: 'Explain why the Program Counter (PC) needs to be incremented during the Fetch stage.',
    sampleAnswer: 'The Program Counter needs to be incremented so that it points to the address of the NEXT instruction in the program, ready for the following fetch-decode-execute cycle. If the PC was never incremented, the CPU would keep fetching and executing the exact same instruction forever, since it would always be told to look at the same memory address.',
    hint: 'Hint: think about what would happen if the PC stayed the same forever.',
  },
  {
    id: 'fe-q3',
    question: 'Using the MAR and MDR as an example, explain why a CPU needs registers during the fetch-execute cycle.',
    sampleAnswer: 'Registers are needed because the CPU needs somewhere extremely fast to briefly hold the exact values it is currently working with, rather than reading them from much slower main memory every single time they are needed. The MAR holds the address of the memory location currently being accessed, and the MDR holds the actual instruction or data fetched from that address — without these registers, the CPU would have no fast, temporary place to keep track of which address it just asked for or what came back from it, making every step of the cycle far slower.',
    hint: 'Hint: say what MAR and MDR each actually hold, and why that needs to be fast.',
  },
];

export interface WrittenQuestionTranslationZh { question: string; hint: string; }
export const FETCH_EXECUTE_QUESTIONS_ZH: Record<string, WrittenQuestionTranslationZh> = {
  'fe-q1': {
    question: '描述在取指 (Fetch) 阶段发生了什么。',
    hint: '提示：取指阶段发生三件事——PC 到 MAR，内存到 MDR，然后 PC 加 1。',
  },
  'fe-q2': {
    question: '解释为什么在取指阶段程序计数器 (PC) 需要加 1。',
    hint: '提示：想一想，如果 PC 一直不变会发生什么。',
  },
  'fe-q3': {
    question: '以 MAR 和 MDR 为例，解释为什么 CPU 需要寄存器来完成取指-执行循环。',
    hint: '提示：说明 MAR 和 MDR 各自保存什么内容，以及为什么需要它运行得很快。',
  },
};

export const WRITTEN_QUESTION_MAX = 5;
