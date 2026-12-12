/**
 * The whole site's look, set by admins (like CompshawV7's school branding):
 * four colours, a font and a logo picture. Shared with the server, which
 * keeps it in Firestore (settings/appearance) and cleans it with cleanAppearance.
 */
export interface SiteAppearance {
  /** Buttons, links and highlights (normally teal). */
  main?: string;
  /** Second colour: badges and some buttons (normally amber). */
  accent?: string;
  /** Warnings and a third highlight (normally coral). */
  highlight?: string;
  /** Dark panels, the top bar and the logo square (normally navy). */
  dark?: string;
  /** Font key (SITE_FONTS). */
  font?: string;
  /** A logo picture uploaded to ByteShaw (/uploads/...), shown instead of the </> square. */
  logoUrl?: string;
  /** Downe House's logo (/uploads/...), shown top-left on dhs-cs.<domain> only. */
  schoolLogoUrl?: string;
}

export const DEFAULT_APPEARANCE: Required<Pick<SiteAppearance, 'main' | 'accent' | 'highlight' | 'dark'>> = {
  main: '#0e8a7b',
  accent: '#e9a426',
  highlight: '#e85d3f',
  dark: '#0f2342',
};

export interface SiteFont {
  key: string;
  label: string;
  family: string;
  /** @fontsource package (served at /vendor/fonts/<pkg>/) and its weights; none for the built-in Nunito. */
  pkg?: string;
  weights: number[];
}

export const SITE_FONTS: SiteFont[] = [
  { key: 'nunito', label: 'Nunito (ByteShaw)', family: "'Nunito'", weights: [] },
  { key: 'lexend', label: 'Lexend (easy reading)', family: "'Lexend'", pkg: 'lexend', weights: [400, 600, 700, 800] },
  { key: 'atkinson', label: 'Atkinson Hyperlegible', family: "'Atkinson Hyperlegible'", pkg: 'atkinson-hyperlegible', weights: [400, 700] },
  { key: 'poppins', label: 'Poppins', family: "'Poppins'", pkg: 'poppins', weights: [400, 600, 700, 800] },
  { key: 'dm-sans', label: 'DM Sans', family: "'DM Sans'", pkg: 'dm-sans', weights: [400, 600, 700, 800] },
  { key: 'outfit', label: 'Outfit', family: "'Outfit'", pkg: 'outfit', weights: [400, 600, 700, 800] },
  { key: 'manrope', label: 'Manrope', family: "'Manrope'", pkg: 'manrope', weights: [400, 600, 700, 800] },
  { key: 'space-grotesk', label: 'Space Grotesk', family: "'Space Grotesk'", pkg: 'space-grotesk', weights: [400, 600, 700] },
  { key: 'fredoka', label: 'Fredoka (rounded)', family: "'Fredoka'", pkg: 'fredoka', weights: [400, 600, 700] },
];

/** One-click colour sets. */
export const APPEARANCE_PRESETS: { label: string; colours: typeof DEFAULT_APPEARANCE }[] = [
  { label: 'ByteShaw', colours: DEFAULT_APPEARANCE },
  { label: 'Ocean', colours: { main: '#0b74b8', accent: '#f2b33d', highlight: '#e4572e', dark: '#0b2545' } },
  { label: 'Forest', colours: { main: '#2f7d32', accent: '#d9a404', highlight: '#c2410c', dark: '#1b3022' } },
  { label: 'Berry', colours: { main: '#9d2c7a', accent: '#f59e0b', highlight: '#dc2626', dark: '#2d1436' } },
  { label: 'Royal', colours: { main: '#4f46e5', accent: '#eab308', highlight: '#e11d48', dark: '#1e1b4b' } },
  { label: 'Sunset', colours: { main: '#d9480f', accent: '#f59f00', highlight: '#c2255c', dark: '#3b1f2b' } },
  { label: 'Slate', colours: { main: '#334155', accent: '#0ea5e9', highlight: '#ef4444', dark: '#0f172a' } },
];

const COLOUR = /^#[0-9a-f]{6}$/i;
const UPLOAD_URL = /^\/uploads\/[^"'()<>\s]+$/;

/** Keeps only valid settings. */
export function cleanAppearance(input: unknown): SiteAppearance {
  const a = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const out: SiteAppearance = {};
  for (const k of ['main', 'accent', 'highlight', 'dark'] as const) if (typeof a[k] === 'string' && COLOUR.test(a[k] as string)) out[k] = a[k] as string;
  if (typeof a.font === 'string' && SITE_FONTS.some((f) => f.key === a.font)) out.font = a.font;
  for (const k of ['logoUrl', 'schoolLogoUrl'] as const) if (typeof a[k] === 'string' && UPLOAD_URL.test(a[k] as string)) out[k] = a[k] as string;
  return out;
}

/** The CSS that applies the settings: ByteShaw's colour and font tokens on :root. */
export function appearanceCss(a: SiteAppearance): string {
  const vars: string[] = [];
  const darker = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, black)`;
  if (a.main) vars.push(`--color-teal: ${a.main};`, `--color-teal-dark: ${darker(a.main, 78)};`);
  if (a.accent) vars.push(`--color-amber: ${a.accent};`, `--color-amber-dark: ${darker(a.accent, 80)};`);
  if (a.highlight) vars.push(`--color-coral: ${a.highlight};`);
  if (a.dark) vars.push(`--color-navy: ${a.dark};`, `--color-navy2: color-mix(in srgb, ${a.dark} 88%, white);`);
  const font = SITE_FONTS.find((f) => f.key === a.font);
  if (font?.pkg) vars.push(`--font-sans: ${font.family}, ui-rounded, ui-sans-serif, system-ui, sans-serif;`);
  return vars.length ? `:root { ${vars.join(' ')} }` : '';
}
