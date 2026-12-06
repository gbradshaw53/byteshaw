/** Wording for the home page sections. Edit text here, not in components. */

export const NAV_LINKS = [
  { href: '/learn/ks3', label: 'KS3' },
  { href: '/learn/gcse', label: 'GCSE' },
  { href: '/learn/alevel', label: 'A Level' },
  { href: '/#exams', label: 'Exams' },
  { href: '/#teachers', label: 'Teachers' },
];

export const HERO_STATS = [
  { value: '120+', label: 'Lesson pages' },
  { value: '200+', label: 'Interactive lessons & slide decks' },
  { value: '200+', label: 'Python exercises' },
  { value: 'Years 7–13', label: 'KS3, GCSE and A Level' },
];

export const EXAM_BOARDS = [
  'KS3 National Curriculum',
  'Edexcel GCSE (1CP2)',
  'AQA A Level (7517)',
];

export const FEATURES = [
  { icon: '🧪', title: 'Python in the browser', text: 'Write and run Python inside the lesson — no installs or logins. GCSE Milestone Labs and Year 8 Python Basics have hundreds of exercises.' },
  { icon: '🖥️', title: 'Interactive lessons', text: 'Slide decks and lesson activities for each topic, from Scratch and digital literacy to CPUs, networks and data structures.' },
  { icon: '🔍', title: 'Visualisers', text: 'See bubble sort, binary, logic gates and recursion step by step, at your own pace.' },
  { icon: '🎮', title: 'Learn by playing', text: 'Games and challenges alongside the topics, for practice that doesn’t feel like drilling.' },
];

export const GCSE_PAPERS = [
  { paper: 'Paper 1', name: 'Principles', covers: 'Topics 1–5: computational thinking, data, computers, networks, issues & impact', format: 'Written paper' },
  { paper: 'Paper 2', name: 'Application', covers: 'Topic 6: programming in Python — trace, write, debug and refine code', format: 'On-screen, in Python' },
];

export const ALEVEL_COMPONENTS = [
  { name: 'Paper 1', detail: 'Problem solving & programming', weight: '40%', format: 'On-screen · 2h 30m' },
  { name: 'Paper 2', detail: 'Theory', weight: '40%', format: 'Written · 2h 30m' },
  { name: 'NEA', detail: 'Programming project', weight: '20% · 75 marks', format: 'Analysis 9 · Design 12 · Solution 42 · Testing 8 · Evaluation 4' },
];

export const RESOURCES = [
  { tag: 'KS3 · Year 8', tone: 'text-coral', title: 'Python Basics', text: 'Four weeks of first Python, with stars and badges as you go.', href: '/learn/ks3/python-basics' },
  { tag: 'GCSE · Programming', tone: 'text-teal', title: 'Python Milestone Labs', text: 'Units of exercises, challenges and exam-style questions.', href: '/learn/gcse/python-milestone-labs' },
  { tag: 'GCSE · Algorithms', tone: 'text-teal', title: 'Trace Tables', text: 'Follow a program line by line, the way Paper 2 asks.', href: '/learn/gcse/trace-tables' },
  { tag: 'A Level · Data structures', tone: 'text-amber-ink', title: 'Data structures, algorithms & recursion', text: 'Stacks, queues, trees and recursion, explained plainly.', href: '/learn/alevel/data-structures-algorithms-recursion' },
];

export const TEACHER_POINTS = [
  'Free to use in class: open a page on the board or share the link',
  'No pupil accounts: pupils just open the page',
  'Pupils’ work and progress stay on their own device; nothing is collected',
  'Teacher pages in each key stage: schemes of work, unplugged activities and tools',
];

export const FAQS = [
  { q: 'Which exam boards does it follow?', a: 'GCSE content follows Edexcel GCSE Computer Science (1CP2), including the on-screen Python Paper 2. A Level content follows AQA (7517). KS3 follows the National Curriculum.' },
  { q: 'What languages do pupils code in?', a: 'Pupils start with block coding (Scratch) in Year 7 and move to Python, which is used from Year 8 to GCSE and in the A Level lessons. Year 9 also covers HTML and CSS for websites.' },
  { q: 'Do pupils need an account?', a: 'No. ByteShaw has no pupil logins. Progress in the coding labs is saved only in the pupil’s own browser, and nothing they type is sent to us.' },
  { q: 'Does it work on school Chromebooks and iPads?', a: 'Everything runs in the browser with no installs or plugins. Some coding activities are easier with a keyboard.' },
  { q: 'Is it finished?', a: 'Not yet. More activities are being added, and a few pages are still being filled in.' },
];

export const FOOTER_COLUMNS = [
  { heading: 'Learn', links: [['Key Stage 3', '/learn/ks3'], ['GCSE', '/learn/gcse'], ['A Level', '/learn/alevel']] },
  { heading: 'Explore', links: [['Topic explorer', '/#explorer'], ['Try a lesson', '/#lesson'], ['Exam papers', '/#exams']] },
  { heading: 'About', links: [['Teachers', '/#teachers'], ['Questions', '/#faq']] },
] as const;
