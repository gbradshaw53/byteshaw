/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ExportStyleTheme =
  | 'clean-minimal'
  | 'slate-editorial'
  | 'serif-monograph'
  | 'emerald-clean'
  | 'nordic-slate'
  | 'warm-paper'
  | 'modern'
  | 'classic'
  | 'vibrant';

export interface ThemeConfig {
  id: ExportStyleTheme;
  name: string;
  desc: string;
  fontFamily: string;
  hasHeaderBanner: boolean;
  headerBg: string;
  headerText: string;
  headerBorder: string;
  accentBg: string;
  accentText: string;
  cardBorder: string;
  tableHeaderBg: string;
  tableHeaderText: string;
  tableBorder: string;
  objectivesBg: string;
  objectivesBorder: string;
  objectivesText: string;
  titleColor: string;
  subtitleColor: string;
}

// The interactive Weekly Planner widget has its own on-screen visual theme
// (WeeklyPlannerData.theme — 'dark-pop', 'futuristic', 'playful', etc., see
// ../theme.ts) which is a completely separate palette system from these
// export document styles. Left unmapped, the export modal always opened on
// 'clean-minimal' regardless of what the student was actually looking at,
// so the printed/exported document's colours never matched the screen. This
// maps each on-screen theme to whichever export style is the closest colour
// match, so the export defaults to something that actually resembles it
// (the theme picker in the export modal still lets them pick something else).
export const WEEKLY_PLANNER_THEME_TO_EXPORT_STYLE: Record<string, ExportStyleTheme> = {
  fun: 'vibrant',
  playful: 'vibrant',
  clean: 'nordic-slate',
  teen: 'vibrant',
  modern: 'modern',
  'dark-pop': 'vibrant',
  artistic: 'warm-paper',
  technology: 'nordic-slate',
  cubism: 'modern',
  monet: 'slate-editorial',
  futuristic: 'nordic-slate',
};

export function getDefaultExportStyleForPlannerTheme(plannerTheme?: string): ExportStyleTheme {
  if (!plannerTheme) return 'clean-minimal';
  return WEEKLY_PLANNER_THEME_TO_EXPORT_STYLE[plannerTheme] || 'clean-minimal';
}

export const THEMES: Record<ExportStyleTheme, ThemeConfig> = {
  'clean-minimal': {
    id: 'clean-minimal',
    name: 'Clean Minimalist (No Top Bar)',
    desc: 'Crisp white layout with subtle slate accents and no colored top bar',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif",
    hasHeaderBanner: false,
    headerBg: 'transparent',
    headerText: '#0f172a',
    headerBorder: '2px solid #e2e8f0',
    accentBg: '#f1f5f9',
    accentText: '#334155',
    cardBorder: '#e2e8f0',
    tableHeaderBg: '#f8fafc',
    tableHeaderText: '#1e293b',
    tableBorder: '#cbd5e1',
    objectivesBg: '#f8fafc',
    objectivesBorder: '#475569',
    objectivesText: '#1e293b',
    titleColor: '#0f172a',
    subtitleColor: '#64748b',
  },
  'slate-editorial': {
    id: 'slate-editorial',
    name: 'Slate Editorial (No Top Bar)',
    desc: 'Sleek dark slate typography with subtle indigo accents and no top bar',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif",
    hasHeaderBanner: false,
    headerBg: 'transparent',
    headerText: '#1e1b4b',
    headerBorder: '2px solid #cbd5e1',
    accentBg: '#e0e7ff',
    accentText: '#3730a3',
    cardBorder: '#cbd5e1',
    tableHeaderBg: '#e2e8f0',
    tableHeaderText: '#0f172a',
    tableBorder: '#94a3b8',
    objectivesBg: '#e0e7ff',
    objectivesBorder: '#4338ca',
    objectivesText: '#1e1b4b',
    titleColor: '#0f172a',
    subtitleColor: '#475569',
  },
  'serif-monograph': {
    id: 'serif-monograph',
    name: 'Classic Monograph (No Top Bar)',
    desc: 'Traditional Georgia serif typography with clean double rules and no header bar',
    fontFamily: "Georgia, 'Times New Roman', Times, serif",
    hasHeaderBanner: false,
    headerBg: 'transparent',
    headerText: '#111827',
    headerBorder: '3px double #111827',
    accentBg: '#f3f4f6',
    accentText: '#111827',
    cardBorder: '#d1d5db',
    tableHeaderBg: '#f9fafb',
    tableHeaderText: '#111827',
    tableBorder: '#9ca3af',
    objectivesBg: '#f9fafb',
    objectivesBorder: '#111827',
    objectivesText: '#111827',
    titleColor: '#111827',
    subtitleColor: '#374151',
  },
  'emerald-clean': {
    id: 'emerald-clean',
    name: 'Emerald Clean (No Top Bar)',
    desc: 'Fresh white canvas with emerald green subheadings and no top bar',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif",
    hasHeaderBanner: false,
    headerBg: 'transparent',
    headerText: '#065f46',
    headerBorder: '2px solid #a7f3d0',
    accentBg: '#d1fae5',
    accentText: '#065f46',
    cardBorder: '#a7f3d0',
    tableHeaderBg: '#ecfdf5',
    tableHeaderText: '#064e3b',
    tableBorder: '#6ee7b7',
    objectivesBg: '#f0fdf4',
    objectivesBorder: '#10b981',
    objectivesText: '#065f46',
    titleColor: '#064e3b',
    subtitleColor: '#047857',
  },
  'nordic-slate': {
    id: 'nordic-slate',
    name: 'Nordic Slate (No Top Bar)',
    desc: 'Cool slate gray typography with sky blue rule line and minimalist tables',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    hasHeaderBanner: false,
    headerBg: 'transparent',
    headerText: '#0f172a',
    headerBorder: '2px solid #38bdf8',
    accentBg: '#e0f2fe',
    accentText: '#0369a1',
    cardBorder: '#e2e8f0',
    tableHeaderBg: '#f0f9ff',
    tableHeaderText: '#0c4a6e',
    tableBorder: '#bae6fd',
    objectivesBg: '#f0f9ff',
    objectivesBorder: '#0284c7',
    objectivesText: '#0369a1',
    titleColor: '#0f172a',
    subtitleColor: '#64748b',
  },
  'warm-paper': {
    id: 'warm-paper',
    name: 'Warm Neutral (No Top Bar)',
    desc: 'Soft warm paper tones with amber accents and refined typography',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif",
    hasHeaderBanner: false,
    headerBg: 'transparent',
    headerText: '#78350f',
    headerBorder: '2px solid #fde68a',
    accentBg: '#fef3c7',
    accentText: '#92400e',
    cardBorder: '#fde68a',
    tableHeaderBg: '#fffbeb',
    tableHeaderText: '#78350f',
    tableBorder: '#fcd34d',
    objectivesBg: '#fffbeb',
    objectivesBorder: '#d97706',
    objectivesText: '#92400e',
    titleColor: '#451a03',
    subtitleColor: '#78350f',
  },
  modern: {
    id: 'modern',
    name: 'Modern Executive (Top Banner)',
    desc: 'Indigo & blue top banner with rounded badges and modern typography',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif",
    hasHeaderBanner: true,
    headerBg: 'linear-gradient(135deg, #3730a3 0%, #1e40af 100%)',
    headerText: '#ffffff',
    headerBorder: 'none',
    accentBg: '#e0e7ff',
    accentText: '#3730a3',
    cardBorder: '#e2e8f0',
    tableHeaderBg: '#f1f5f9',
    tableHeaderText: '#334155',
    tableBorder: '#cbd5e1',
    objectivesBg: '#f0fdf4',
    objectivesBorder: '#16a34a',
    objectivesText: '#15803d',
    titleColor: '#1e1b4b',
    subtitleColor: '#64748b',
  },
  classic: {
    id: 'classic',
    name: 'Classic Academic (Top Banner)',
    desc: 'Formal navy top banner with serif typography and grid borders',
    fontFamily: "Georgia, 'Times New Roman', Times, serif",
    hasHeaderBanner: true,
    headerBg: '#1e293b',
    headerText: '#ffffff',
    headerBorder: 'none',
    accentBg: '#f1f5f9',
    accentText: '#0f172a',
    cardBorder: '#cbd5e1',
    tableHeaderBg: '#e2e8f0',
    tableHeaderText: '#0f172a',
    tableBorder: '#94a3b8',
    objectivesBg: '#f8fafc',
    objectivesBorder: '#334155',
    objectivesText: '#0f172a',
    titleColor: '#0f172a',
    subtitleColor: '#475569',
  },
  vibrant: {
    id: 'vibrant',
    name: 'Vibrant Classroom (Top Banner)',
    desc: 'Purple & blue gradient header with energetic callout boxes',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    hasHeaderBanner: true,
    headerBg: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
    headerText: '#ffffff',
    headerBorder: 'none',
    accentBg: '#f3e8ff',
    accentText: '#6b21a8',
    cardBorder: '#d8b4fe',
    tableHeaderBg: '#f3e8ff',
    tableHeaderText: '#581c87',
    tableBorder: '#c084fc',
    objectivesBg: '#ecfdf5',
    objectivesBorder: '#059669',
    objectivesText: '#047857',
    titleColor: '#4c1d95',
    subtitleColor: '#6b21a8',
  },
};
