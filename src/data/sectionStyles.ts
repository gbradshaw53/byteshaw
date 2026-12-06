import { BookOpen, Binary, Boxes, Brain, Code2, Compass, Cpu, Database, Gamepad2, Globe, GraduationCap, Infinity as InfinityIcon, Network, Presentation, Rocket, Scale, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';

/** An icon and colour for each section heading on a stage page, picked by the heading's words. */
const RULES: [RegExp, LucideIcon][] = [
  [/getting started|welcome|overview/i, Rocket],
  [/year 7|digital citizen/i, ShieldCheck],
  [/year 8|coding explorer/i, Compass],
  [/year 9|web creator/i, Globe],
  [/computational|algorithm/i, Brain],
  [/data structure/i, Boxes],
  [/programming|python|nea/i, Code2],
  [/data representation/i, Binary],
  [/computer systems|architecture/i, Cpu],
  [/network/i, Network],
  [/database/i, Database],
  [/theory of computation/i, InfinityIcon],
  [/issues|impact|social/i, Scale],
  [/revision|exam/i, GraduationCap],
  [/game/i, Gamepad2],
  [/teacher/i, Presentation],
  [/latest tech|future/i, Sparkles],
];

/** Section colours, in turn down the page: solid for the heading icon, soft for the page cards. */
const TONES: [string, string][] = [
  ['bg-teal text-white', 'bg-teal/12 text-teal'],
  ['bg-coral text-white', 'bg-coral/12 text-coral'],
  ['bg-amber text-[#1a1400]', 'bg-amber/18 text-amber-ink'],
  ['bg-navy text-white', 'bg-sky/12 text-sky'],
  ['bg-sky-600 text-white', 'bg-sky-600/12 text-sky-600'],
  ['bg-violet-600 text-white', 'bg-violet-600/12 text-violet-600'],
];

export function sectionStyle(section: string, index: number): { Icon: LucideIcon; tone: string; soft: string } {
  const [tone, soft] = TONES[index % TONES.length];
  return { Icon: RULES.find(([rule]) => rule.test(section))?.[1] ?? BookOpen, tone, soft };
}
