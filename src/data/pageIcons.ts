import {
  Binary, Bot, Brain, CalendarDays, ClipboardCheck, Code2, Cpu, Database, FileCode, Gamepad2, Globe, GraduationCap, Keyboard, Layers, Lightbulb,
  Lock, MonitorSmartphone, Network, Puzzle, Rocket, Search, Sheet, Sigma, Swords, Terminal, Turtle, Workflow, type LucideIcon,
} from 'lucide-react';

/** An icon for a page card, picked by words in the page's title (first match wins). */
const RULES: [RegExp, LucideIcon][] = [
  [/assess|quiz|test\b|exam/i, ClipboardCheck],
  [/plann|planning|scheme of work|calendar/i, CalendarDays],
  [/welcome|overview|introduction to computer|getting started/i, Rocket],
  [/turtle/i, Turtle],
  [/scratch|block/i, Puzzle],
  [/micro ?:?bits?/i, Cpu],
  [/spreadsheet|excel/i, Sheet],
  [/cyber|security|password|e-?safety/i, Lock],
  [/data rep|binary|hex|number system/i, Binary],
  [/\bai\b|artificial intelligence|machine learning/i, Bot],
  [/flowchart|flowgorithm/i, Workflow],
  [/computational thinking|problem solving|decomposition/i, Lightbulb],
  [/algorithm|search|sort/i, Search],
  [/web|html|css|website/i, Globe],
  [/network|internet/i, Network],
  [/database|sql/i, Database],
  [/python|programming|coding|code/i, Code2],
  [/assembly|low level|terminal|command/i, Terminal],
  [/hardware|architecture|cpu|processor|computer system/i, Cpu],
  [/digital literacy|digital skills|software applications/i, MonitorSmartphone],
  [/typing|keyboard/i, Keyboard],
  [/game|quest/i, Gamepad2],
  [/boolean|logic|maths|math/i, Sigma],
  [/data structure|stack|queue|layer/i, Layers],
  [/challenge|battle/i, Swords],
  [/revision|review/i, GraduationCap],
  [/thinking|brain/i, Brain],
  [/file|text/i, FileCode],
];

/** The page's own icon, or the section's when no word matches. */
export function pageIcon(title: string, fallback: LucideIcon): LucideIcon {
  return RULES.find(([rule]) => rule.test(title))?.[1] ?? fallback;
}
