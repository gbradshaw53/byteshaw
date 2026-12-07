/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MindMapNodeItem, MindMapShapeItem, MindMapDrawingStroke, MindMapShapeType } from '../../../types';

export interface MindMapThemeConfig {
  id: string;
  name: string;
  bgClass: string;
  canvasBg: string;
  gridColor: string;
  textColor: string;
  centralNodeColor: string;
  branchColors: string[];
  panelBg: string;
  borderColor: string;
}

export const MIND_MAP_THEMES: Record<string, MindMapThemeConfig> = {
  midnight: {
    id: 'midnight',
    name: 'Midnight Dark',
    bgClass: 'bg-slate-950 text-slate-100',
    canvasBg: '#020617',
    gridColor: 'rgba(148, 163, 184, 0.08)',
    textColor: '#f8fafc',
    centralNodeColor: '#6366f1',
    branchColors: ['#38bdf8', '#34d399', '#f472b6', '#fbbf24', '#a78bfa', '#fb7185', '#2dd4bf'],
    panelBg: 'bg-slate-900/90 border-slate-800',
    borderColor: 'border-slate-800',
  },
  chalkboard: {
    id: 'chalkboard',
    name: 'Class Chalkboard',
    bgClass: 'bg-emerald-950 text-emerald-50',
    canvasBg: '#064e3b',
    gridColor: 'rgba(255, 255, 255, 0.06)',
    textColor: '#ecfdf5',
    centralNodeColor: '#10b981',
    branchColors: ['#fef08a', '#93c5fd', '#fca5a5', '#86efac', '#f0abfc', '#fde047'],
    panelBg: 'bg-emerald-900/90 border-emerald-800',
    borderColor: 'border-emerald-800',
  },
  light: {
    id: 'light',
    name: 'Clean Classroom White',
    bgClass: 'bg-slate-50 text-slate-900',
    canvasBg: '#f8fafc',
    gridColor: 'rgba(100, 116, 139, 0.12)',
    textColor: '#0f172a',
    centralNodeColor: '#4f46e5',
    branchColors: ['#0284c7', '#059669', '#d97706', '#db2777', '#7c3aed', '#e11d48'],
    panelBg: 'bg-white/95 border-slate-200',
    borderColor: 'border-slate-200',
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Neon Cyber',
    bgClass: 'bg-neutral-950 text-cyan-300',
    canvasBg: '#0a0a0a',
    gridColor: 'rgba(6, 182, 212, 0.12)',
    textColor: '#e0f2fe',
    centralNodeColor: '#06b6d4',
    branchColors: ['#f43f5e', '#a855f7', '#22c55e', '#eab308', '#ec4899', '#06b6d4'],
    panelBg: 'bg-neutral-900/90 border-cyan-900/50',
    borderColor: 'border-cyan-800/40',
  },
  warm: {
    id: 'warm',
    name: 'Warm Amber',
    bgClass: 'bg-amber-950/40 text-amber-50',
    canvasBg: '#1c1917',
    gridColor: 'rgba(251, 191, 36, 0.08)',
    textColor: '#fffbeb',
    centralNodeColor: '#d97706',
    branchColors: ['#fbbf24', '#f97316', '#ef4444', '#84cc16', '#06b6d4', '#ec4899'],
    panelBg: 'bg-stone-900/90 border-stone-800',
    borderColor: 'border-stone-800',
  }
};

export const COLOR_PALETTE = [
  '#6366f1',
  '#3b82f6',
  '#06b6d4',
  '#10b981',
  '#84cc16',
  '#eab308',
  '#f97316',
  '#ef4444',
  '#ec4899',
  '#a855f7',
  '#64748b',
  '#ffffff',
];

export const PEN_COLORS = [
  '#ef4444',
  '#3b82f6',
  '#10b981',
  '#eab308',
  '#ec4899',
  '#a855f7',
  '#06b6d4',
  '#ffffff',
  '#000000',
];

export const HIGHLIGHTER_COLORS = [
  'rgba(250, 204, 21, 0.45)',
  'rgba(74, 222, 128, 0.45)',
  'rgba(56, 189, 248, 0.45)',
  'rgba(244, 114, 182, 0.45)',
  'rgba(251, 146, 60, 0.45)',
];

export const NODE_SHAPES: { type: MindMapShapeType; label: string }[] = [
  { type: 'rounded', label: 'Rounded Box' },
  { type: 'pill', label: 'Pill' },
  { type: 'oval', label: 'Oval' },
  { type: 'rectangle', label: 'Rectangle' },
  { type: 'diamond', label: 'Diamond' },
  { type: 'cloud', label: 'Cloud' },
  { type: 'hexagon', label: 'Hexagon' },
  { type: 'sticky', label: 'Sticky Note' },
];

export const QUICK_EMOJIS = ['💡', '🎯', '⚡', '🌟', '❓', '✅', '🔥', '📚', '💻', '⚙️', '🔍', '🏆', '⭐', '🧠', '🚀', '🎨'];

export interface MindMapTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  nodes: Omit<MindMapNodeItem, 'id'>[];
  shapes?: Omit<MindMapShapeItem, 'id'>[];
}

export const MIND_MAP_TEMPLATES: MindMapTemplate[] = [
  {
    id: 'brainstorm',
    name: 'Class Brainstorming',
    description: 'Central problem with open branches for student ideas and practical applications.',
    icon: '💡',
    nodes: [
      { parentId: null, text: 'Lesson Topic', shape: 'rounded', color: '#6366f1', textColor: '#ffffff', fontSize: 20, icon: '💡', x: 0, y: 0 },
      { parentId: '0', text: 'Core Concepts', shape: 'rounded', color: '#38bdf8', textColor: '#ffffff', fontSize: 15, icon: '🎯', side: 'right', x: 240, y: -120 },
      { parentId: '0', text: 'Real-world Examples', shape: 'rounded', color: '#34d399', textColor: '#ffffff', fontSize: 15, icon: '🌍', side: 'right', x: 240, y: 120 },
      { parentId: '0', text: 'Questions & Mysteries', shape: 'rounded', color: '#fbbf24', textColor: '#ffffff', fontSize: 15, icon: '❓', side: 'left', x: -240, y: -120 },
      { parentId: '0', text: 'Next Steps / Challenges', shape: 'rounded', color: '#f472b6', textColor: '#ffffff', fontSize: 15, icon: '🚀', side: 'left', x: -240, y: 120 },
    ],
  },
  {
    id: 'pros_cons',
    name: 'Debate / Pros & Cons',
    description: 'Compare positive arguments, negative arguments, and classroom verdict.',
    icon: '⚖️',
    nodes: [
      { parentId: null, text: 'Debate Motion', shape: 'rounded', color: '#8b5cf6', textColor: '#ffffff', fontSize: 20, icon: '⚖️', x: 0, y: 0 },
      { parentId: '0', text: 'Arguments FOR (Pros)', shape: 'rounded', color: '#10b981', textColor: '#ffffff', fontSize: 16, icon: '👍', side: 'right', x: 240, y: -60 },
      { parentId: '1', text: 'Strong Evidence A', shape: 'pill', color: '#34d399', textColor: '#ffffff', fontSize: 13, side: 'right', x: 440, y: -100 },
      { parentId: '1', text: 'Societal Benefit B', shape: 'pill', color: '#34d399', textColor: '#ffffff', fontSize: 13, side: 'right', x: 440, y: -20 },
      { parentId: '0', text: 'Arguments AGAINST (Cons)', shape: 'rounded', color: '#ef4444', textColor: '#ffffff', fontSize: 16, icon: '👎', side: 'left', x: -240, y: -60 },
      { parentId: '4', text: 'Cost / Limitation A', shape: 'pill', color: '#f87171', textColor: '#ffffff', fontSize: 13, side: 'left', x: -440, y: -100 },
      { parentId: '4', text: 'Ethical Concern B', shape: 'pill', color: '#f87171', textColor: '#ffffff', fontSize: 13, side: 'left', x: -440, y: -20 },
      { parentId: '0', text: 'Classroom Verdict', shape: 'hexagon', color: '#f59e0b', textColor: '#ffffff', fontSize: 15, icon: '🏆', side: 'right', x: 240, y: 140 },
    ],
  },
  {
    id: 'lesson_recap',
    name: 'Lesson Recap & Summary',
    description: 'What we learned today, key terminology, common misconceptions, and practice task.',
    icon: '📚',
    nodes: [
      { parentId: null, text: 'Lesson Recap', shape: 'rounded', color: '#4f46e5', textColor: '#ffffff', fontSize: 20, icon: '🎓', x: 0, y: 0 },
      { parentId: '0', text: 'Key Keywords', shape: 'rounded', color: '#06b6d4', textColor: '#ffffff', fontSize: 15, icon: '📖', side: 'right', x: 230, y: -100 },
      { parentId: '0', text: 'Step-by-Step Method', shape: 'rounded', color: '#10b981', textColor: '#ffffff', fontSize: 15, icon: '⚡', side: 'right', x: 230, y: 100 },
      { parentId: '0', text: 'Common Mistakes to Avoid', shape: 'rounded', color: '#f43f5e', textColor: '#ffffff', fontSize: 15, icon: '⚠️', side: 'left', x: -230, y: -100 },
      { parentId: '0', text: 'Independent Challenge', shape: 'sticky', color: '#f59e0b', textColor: '#0f172a', fontSize: 14, icon: '📝', side: 'left', x: -230, y: 100 },
    ],
  },
  {
    id: 'problem_solving',
    name: 'Problem Solving Breakdown',
    description: 'Computational thinking breakdown: decomposition, pattern recognition, abstraction, algorithms.',
    icon: '🧩',
    nodes: [
      { parentId: null, text: 'Complex Problem', shape: 'hexagon', color: '#3b82f6', textColor: '#ffffff', fontSize: 20, icon: '🧩', x: 0, y: 0 },
      { parentId: '0', text: '1. Decomposition', shape: 'rounded', color: '#ec4899', textColor: '#ffffff', fontSize: 15, icon: '✂️', side: 'right', x: 240, y: -110 },
      { parentId: '0', text: '2. Pattern Recognition', shape: 'rounded', color: '#8b5cf6', textColor: '#ffffff', fontSize: 15, icon: '🔍', side: 'right', x: 240, y: 110 },
      { parentId: '0', text: '3. Abstraction', shape: 'rounded', color: '#f59e0b', textColor: '#ffffff', fontSize: 15, icon: '🎯', side: 'left', x: -240, y: -110 },
      { parentId: '0', text: '4. Algorithm & Code', shape: 'rounded', color: '#10b981', textColor: '#ffffff', fontSize: 15, icon: '💻', side: 'left', x: -240, y: 110 },
    ],
  },
];
