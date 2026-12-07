import { Globe, Presentation, FileText, Rocket, HelpCircle, PlayCircle, Code, GitBranch, CalendarDays, Calculator as CalculatorIcon, File as FileIcon, LucideIcon } from 'lucide-react';

export type HtmlCardType = 'app' | 'presentation' | 'notes' | 'starter' | 'quiz' | 'media' | 'coding' | 'diagram' | 'planner' | 'calculator' | 'file';

export interface HtmlCardTypeMeta {
  id: HtmlCardType;
  label: string;
  emoji: string;
  icon: LucideIcon;
  desc: string;
  color: string;
  buttonActiveClass: string;
}

export const HTML_CARD_TYPES: HtmlCardTypeMeta[] = [
  {
    id: 'app', label: 'App', emoji: '🌐', icon: Globe,
    desc: 'Self-contained custom visual simulation or web application.',
    color: 'from-amber-500 to-yellow-500 bg-amber-50 text-amber-700 dark:text-amber-300 dark:bg-amber-950/40',
    buttonActiveClass: 'bg-amber-500 text-white border-amber-600 shadow-xs ring-2 ring-amber-300',
  },
  {
    id: 'presentation', label: 'Presentation', emoji: '📙', icon: Presentation,
    desc: 'Interactive HTML presentation slides or interactive lecture deck.',
    color: 'from-orange-500 to-amber-500 bg-orange-50 text-orange-700 dark:text-orange-300 dark:bg-orange-950/40',
    buttonActiveClass: 'bg-orange-500 text-white border-orange-600 shadow-xs ring-2 ring-orange-300',
  },
  {
    id: 'notes', label: 'Notes', emoji: '📝', icon: FileText,
    desc: 'Interactive lesson notes, theory reference, or study guide.',
    color: 'from-blue-500 to-indigo-500 bg-blue-50 text-blue-700 dark:text-blue-300 dark:bg-blue-950/40',
    buttonActiveClass: 'bg-blue-600 text-white border-blue-700 shadow-xs ring-2 ring-blue-300',
  },
  {
    id: 'starter', label: 'Starter', emoji: '🚀', icon: Rocket,
    desc: 'Engaging warm-up, hook activity, or quick starter exercise.',
    color: 'from-emerald-500 to-teal-500 bg-emerald-50 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40',
    buttonActiveClass: 'bg-emerald-600 text-white border-emerald-700 shadow-xs ring-2 ring-emerald-300',
  },
  {
    id: 'quiz', label: 'Quiz', emoji: '❓', icon: HelpCircle,
    desc: 'Interactive self-marking quiz or knowledge check.',
    color: 'from-violet-500 to-purple-500 bg-violet-50 text-violet-700 dark:text-violet-300 dark:bg-violet-950/40',
    buttonActiveClass: 'bg-violet-600 text-white border-violet-700 shadow-xs ring-2 ring-violet-300',
  },
  {
    id: 'media', label: 'Media', emoji: '🎬', icon: PlayCircle,
    desc: 'Embedded video, audio, or rich media viewer.',
    color: 'from-rose-500 to-pink-500 bg-rose-50 text-rose-700 dark:text-rose-300 dark:bg-rose-950/40',
    buttonActiveClass: 'bg-rose-600 text-white border-rose-700 shadow-xs ring-2 ring-rose-300',
  },
  {
    id: 'coding', label: 'Coding', emoji: '💻', icon: Code,
    desc: 'Interactive coding exercise, playground, or code-along.',
    color: 'from-cyan-500 to-blue-500 bg-cyan-50 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40',
    buttonActiveClass: 'bg-cyan-600 text-white border-cyan-700 shadow-xs ring-2 ring-cyan-300',
  },
  {
    id: 'diagram', label: 'Diagram', emoji: '📊', icon: GitBranch,
    desc: 'Interactive diagram, flowchart, or visual model.',
    color: 'from-teal-500 to-emerald-500 bg-teal-50 text-teal-700 dark:text-teal-300 dark:bg-teal-950/40',
    buttonActiveClass: 'bg-teal-600 text-white border-teal-700 shadow-xs ring-2 ring-teal-300',
  },
  {
    id: 'planner', label: 'Planner', emoji: '🗓️', icon: CalendarDays,
    desc: 'Scheduling, timetabling, or planning tool.',
    color: 'from-indigo-500 to-blue-500 bg-indigo-50 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/40',
    buttonActiveClass: 'bg-indigo-600 text-white border-indigo-700 shadow-xs ring-2 ring-indigo-300',
  },
  {
    id: 'calculator', label: 'Calculator', emoji: '🧮', icon: CalculatorIcon,
    desc: 'Numeric calculator, computation, or formula tool.',
    color: 'from-fuchsia-500 to-pink-500 bg-fuchsia-50 text-fuchsia-700 dark:text-fuchsia-300 dark:bg-fuchsia-950/40',
    buttonActiveClass: 'bg-fuchsia-600 text-white border-fuchsia-700 shadow-xs ring-2 ring-fuchsia-300',
  },
  {
    id: 'file', label: 'File', emoji: '📄', icon: FileIcon,
    desc: 'Downloadable document or attachment, not an interactive widget.',
    color: 'from-slate-500 to-gray-500 bg-slate-50 text-slate-700 dark:text-slate-300 dark:bg-slate-800/40',
    buttonActiveClass: 'bg-slate-600 text-white border-slate-700 shadow-xs ring-2 ring-slate-300',
  },
];

export function getHtmlCardTypeMeta(type?: HtmlCardType): HtmlCardTypeMeta {
  return HTML_CARD_TYPES.find((t) => t.id === type) || HTML_CARD_TYPES[0];
}
