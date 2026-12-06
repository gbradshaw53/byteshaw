/**
 * Fonts for page themes. CompshawV7 loaded these from Google Fonts; ByteShaw
 * serves its own copies (/vendor/fonts/<package>/, see server/routes/vendorRoutes.ts)
 * so visitors' browsers only ever contact ByteShaw.
 */
export interface ThemeFont {
  key: string;
  label: string;
  family: string;
  /** @fontsource package and the weights used. */
  pkg: string;
  weights: number[];
}

/** Fancy fonts for headings: fun, but only ever used for short titles. */
export const HEADING_FONTS: ThemeFont[] = [
  { key: 'magic', label: 'Magic', family: "'Cinzel Decorative', serif", pkg: 'cinzel-decorative', weights: [700] },
  { key: 'wizard', label: 'Wizard', family: "'Uncial Antiqua', serif", pkg: 'uncial-antiqua', weights: [400] },
  { key: 'medieval', label: 'Medieval', family: "'MedievalSharp', serif", pkg: 'medievalsharp', weights: [400] },
  { key: 'old-book', label: 'Old book', family: "'IM Fell English SC', serif", pkg: 'im-fell-english-sc', weights: [400] },
  { key: 'classical', label: 'Roman', family: "'Cinzel', serif", pkg: 'cinzel', weights: [700] },
  { key: 'spooky', label: 'Spooky', family: "'Creepster', cursive", pkg: 'creepster', weights: [400] },
  { key: 'space', label: 'Space', family: "'Orbitron', sans-serif", pkg: 'orbitron', weights: [700] },
  { key: 'playful', label: 'Playful', family: "'Fredoka', sans-serif", pkg: 'fredoka', weights: [600] },
  { key: 'comic', label: 'Comic', family: "'Bangers', cursive", pkg: 'bangers', weights: [400] },
  { key: 'handwritten', label: 'Handwritten', family: "'Caveat', cursive", pkg: 'caveat', weights: [700] },
];

/** Fonts for normal text: kept readable for longer reading. */
export const TEXT_FONTS: ThemeFont[] = [
  { key: 'storybook', label: 'Storybook', family: "'Lora', serif", pkg: 'lora', weights: [400, 600] },
  { key: 'old-book', label: 'Old book', family: "'IM Fell English', serif", pkg: 'im-fell-english', weights: [400] },
  { key: 'handwritten', label: 'Handwritten', family: "'Patrick Hand', cursive", pkg: 'patrick-hand', weights: [400] },
  { key: 'rounded', label: 'Rounded', family: "'Fredoka', sans-serif", pkg: 'fredoka', weights: [400, 600] },
  { key: 'easy-read', label: 'Easy read', family: "'Lexend', sans-serif", pkg: 'lexend', weights: [400, 600] },
  { key: 'typewriter', label: 'Typewriter', family: "'Special Elite', monospace", pkg: 'special-elite', weights: [400] },
];

/** Every package the theme fonts need (the server serves these). */
export const THEME_FONT_PACKAGES = [...new Set([...HEADING_FONTS, ...TEXT_FONTS].map((f) => f.pkg))];

export const findHeadingFont = (key?: string) => HEADING_FONTS.find((f) => f.key === key);
export const findTextFont = (key?: string) => TEXT_FONTS.find((f) => f.key === key);

const loaded = new Set<string>();
/** Adds ByteShaw's stylesheet for each font (once each). */
export function ensureFontsLoaded(fonts: (ThemeFont | undefined)[]) {
  if (typeof document === 'undefined') return;
  for (const f of fonts) {
    if (!f) continue;
    for (const w of f.weights) {
      const href = `/vendor/fonts/${f.pkg}/latin-${w}.css`;
      if (loaded.has(href)) continue;
      loaded.add(href);
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    }
  }
}
