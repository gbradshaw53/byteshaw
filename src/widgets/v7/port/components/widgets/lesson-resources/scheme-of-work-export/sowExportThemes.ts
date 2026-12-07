export type SowExportStyleTheme =
  | 'modern-slate'
  | 'clean-minimal'
  | 'classic-monograph'
  | 'emerald-clean'
  | 'compact-grid';

export interface ThemeConfig {
  id: SowExportStyleTheme;
  name: string;
  desc: string;
  fontFamily: string;
  hasHeaderBanner: boolean;
  headerBg: string;
  headerText: string;
  headerBorder: string;
  cardBgSummary: string;
  cardBorderSummary: string;
  cardHeaderSummary: string;
  cardBgPrior: string;
  cardBorderPrior: string;
  cardHeaderPrior: string;
  cardBgVocab: string;
  cardBorderVocab: string;
  cardHeaderVocab: string;
  tableHeaderBg: string;
  tableHeaderText: string;
  tableBorder: string;
}

export const THEMES: Record<SowExportStyleTheme, ThemeConfig> = {
  'modern-slate': {
    id: 'modern-slate',
    name: 'Modern Executive (Top Banner)',
    desc: 'Indigo & dark slate header, styled overview cards with rounded borders',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    hasHeaderBanner: true,
    headerBg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    headerText: '#ffffff',
    headerBorder: 'none',
    cardBgSummary: '#f8fafc',
    cardBorderSummary: '#c7d2fe',
    cardHeaderSummary: '#3730a3',
    cardBgPrior: '#fffbeb',
    cardBorderPrior: '#fde68a',
    cardHeaderPrior: '#92400e',
    cardBgVocab: '#f0fdf4',
    cardBorderVocab: '#a7f3d0',
    cardHeaderVocab: '#065f46',
    tableHeaderBg: '#0f172a',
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
    cardBgSummary: '#f8fafc',
    cardBorderSummary: '#e2e8f0',
    cardHeaderSummary: '#1e293b',
    cardBgPrior: '#f8fafc',
    cardBorderPrior: '#e2e8f0',
    cardHeaderPrior: '#1e293b',
    cardBgVocab: '#f8fafc',
    cardBorderVocab: '#e2e8f0',
    cardHeaderVocab: '#1e293b',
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
    cardBgSummary: '#ffffff',
    cardBorderSummary: '#9ca3af',
    cardHeaderSummary: '#111827',
    cardBgPrior: '#ffffff',
    cardBorderPrior: '#9ca3af',
    cardHeaderPrior: '#111827',
    cardBgVocab: '#ffffff',
    cardBorderVocab: '#9ca3af',
    cardHeaderVocab: '#111827',
    tableHeaderBg: '#111827',
    tableHeaderText: '#ffffff',
    tableBorder: '#6b7280',
  },
  'emerald-clean': {
    id: 'emerald-clean',
    name: 'Emerald Fresh',
    desc: 'Emerald green accents with clear card boundaries',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    hasHeaderBanner: true,
    headerBg: 'linear-gradient(135deg, #064e3b 0%, #065f46 100%)',
    headerText: '#ffffff',
    headerBorder: 'none',
    cardBgSummary: '#ecfdf5',
    cardBorderSummary: '#a7f3d0',
    cardHeaderSummary: '#065f46',
    cardBgPrior: '#fffbeb',
    cardBorderPrior: '#fde68a',
    cardHeaderPrior: '#92400e',
    cardBgVocab: '#f0fdf4',
    cardBorderVocab: '#86efac',
    cardHeaderVocab: '#166534',
    tableHeaderBg: '#064e3b',
    tableHeaderText: '#ffffff',
    tableBorder: '#6ee7b7',
  },
  'compact-grid': {
    id: 'compact-grid',
    name: 'Compact Grid (High Density)',
    desc: 'Tight padding and high-density view to fit more lessons on a single page',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    hasHeaderBanner: false,
    headerBg: 'transparent',
    headerText: '#0f172a',
    headerBorder: '1px solid #cbd5e1',
    cardBgSummary: '#f8fafc',
    cardBorderSummary: '#cbd5e1',
    cardHeaderSummary: '#334155',
    cardBgPrior: '#f8fafc',
    cardBorderPrior: '#cbd5e1',
    cardHeaderPrior: '#334155',
    cardBgVocab: '#f8fafc',
    cardBorderVocab: '#cbd5e1',
    cardHeaderVocab: '#334155',
    tableHeaderBg: '#334155',
    tableHeaderText: '#ffffff',
    tableBorder: '#94a3b8',
  },
};
