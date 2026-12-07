export type LessonPlannerExportStyleTheme =
  | 'modern-slate'
  | 'vibrant-indigo'
  | 'clean-minimal'
  | 'classic-monograph'
  | 'emerald-clean';

export interface ThemeConfig {
  id: LessonPlannerExportStyleTheme;
  name: string;
  desc: string;
  fontFamily: string;
  hasHeaderBanner: boolean;
  headerBg: string;
  headerText: string;
  headerBorder: string;
  cardBgContext: string;
  cardBorderContext: string;
  cardHeaderContext: string;
  cardBgIntent: string;
  cardBorderIntent: string;
  cardHeaderIntent: string;
  cardBgAdaptive: string;
  cardBorderAdaptive: string;
  cardHeaderAdaptive: string;
  cardBgImpact: string;
  cardBorderImpact: string;
  cardHeaderImpact: string;
  tableHeaderBg: string;
  tableHeaderText: string;
  tableBorder: string;
}

export const THEMES: Record<LessonPlannerExportStyleTheme, ThemeConfig> = {
  'modern-slate': {
    id: 'modern-slate',
    name: 'Modern Executive (Top Banner)',
    desc: 'Indigo & slate header, styled cards with rounded accents',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    hasHeaderBanner: true,
    headerBg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    headerText: '#ffffff',
    headerBorder: 'none',
    cardBgContext: '#f8fafc',
    cardBorderContext: '#c7d2fe',
    cardHeaderContext: '#3730a3',
    cardBgIntent: '#faf5ff',
    cardBorderIntent: '#e9d5ff',
    cardHeaderIntent: '#6b21a8',
    cardBgAdaptive: '#fffbeb',
    cardBorderAdaptive: '#fde68a',
    cardHeaderAdaptive: '#92400e',
    cardBgImpact: '#f0fdf4',
    cardBorderImpact: '#a7f3d0',
    cardHeaderImpact: '#065f46',
    tableHeaderBg: '#0f172a',
    tableHeaderText: '#ffffff',
    tableBorder: '#cbd5e1',
  },
  'vibrant-indigo': {
    id: 'vibrant-indigo',
    name: 'Vibrant Indigo',
    desc: 'Rich indigo header banner with purple & violet card highlights',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    hasHeaderBanner: true,
    headerBg: 'linear-gradient(135deg, #3730a3 0%, #4338ca 100%)',
    headerText: '#ffffff',
    headerBorder: 'none',
    cardBgContext: '#f5f3ff',
    cardBorderContext: '#ddd6fe',
    cardHeaderContext: '#5b21b6',
    cardBgIntent: '#eef2ff',
    cardBorderIntent: '#c7d2fe',
    cardHeaderIntent: '#3730a3',
    cardBgAdaptive: '#fff7ed',
    cardBorderAdaptive: '#ffedd5',
    cardHeaderAdaptive: '#9a3412',
    cardBgImpact: '#ecfdf5',
    cardBorderImpact: '#a7f3d0',
    cardHeaderImpact: '#047857',
    tableHeaderBg: '#3730a3',
    tableHeaderText: '#ffffff',
    tableBorder: '#cbd5e1',
  },
  'clean-minimal': {
    id: 'clean-minimal',
    name: 'Clean Minimalist (No Top Banner)',
    desc: 'Crisp white layout with subtle slate dividers and spacious borders',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    hasHeaderBanner: false,
    headerBg: 'transparent',
    headerText: '#0f172a',
    headerBorder: '2px solid #e2e8f0',
    cardBgContext: '#f8fafc',
    cardBorderContext: '#e2e8f0',
    cardHeaderContext: '#1e293b',
    cardBgIntent: '#f8fafc',
    cardBorderIntent: '#e2e8f0',
    cardHeaderIntent: '#1e293b',
    cardBgAdaptive: '#f8fafc',
    cardBorderAdaptive: '#e2e8f0',
    cardHeaderAdaptive: '#1e293b',
    cardBgImpact: '#f8fafc',
    cardBorderImpact: '#e2e8f0',
    cardHeaderImpact: '#1e293b',
    tableHeaderBg: '#f1f5f9',
    tableHeaderText: '#0f172a',
    tableBorder: '#cbd5e1',
  },
  'classic-monograph': {
    id: 'classic-monograph',
    name: 'Classic Academic (Monograph)',
    desc: 'Traditional Georgia serif typography with double rule borders',
    fontFamily: "Georgia, 'Times New Roman', Times, serif",
    hasHeaderBanner: false,
    headerBg: 'transparent',
    headerText: '#111827',
    headerBorder: '3px double #111827',
    cardBgContext: '#ffffff',
    cardBorderContext: '#9ca3af',
    cardHeaderContext: '#111827',
    cardBgIntent: '#ffffff',
    cardBorderIntent: '#9ca3af',
    cardHeaderIntent: '#111827',
    cardBgAdaptive: '#ffffff',
    cardBorderAdaptive: '#9ca3af',
    cardHeaderAdaptive: '#111827',
    cardBgImpact: '#ffffff',
    cardBorderImpact: '#9ca3af',
    cardHeaderImpact: '#111827',
    tableHeaderBg: '#111827',
    tableHeaderText: '#ffffff',
    tableBorder: '#6b7280',
  },
  'emerald-clean': {
    id: 'emerald-clean',
    name: 'Emerald Fresh',
    desc: 'Forest emerald header banner with mint and teal accent boxes',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    hasHeaderBanner: true,
    headerBg: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
    headerText: '#ffffff',
    headerBorder: 'none',
    cardBgContext: '#ecfdf5',
    cardBorderContext: '#a7f3d0',
    cardHeaderContext: '#065f46',
    cardBgIntent: '#f0fdf4',
    cardBorderIntent: '#bbf7d0',
    cardHeaderIntent: '#166534',
    cardBgAdaptive: '#fffbeb',
    cardBorderAdaptive: '#fde68a',
    cardHeaderAdaptive: '#92400e',
    cardBgImpact: '#f0f9ff',
    cardBorderImpact: '#bae6fd',
    cardHeaderImpact: '#075985',
    tableHeaderBg: '#064e3b',
    tableHeaderText: '#ffffff',
    tableBorder: '#cbd5e1',
  },
};
