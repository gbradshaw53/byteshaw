import { useEffect, useId, type ReactNode } from 'react';
import type { PageTheme } from '../../content/pageTheme';
import { ensureFontsLoaded, findHeadingFont, findTextFont } from '../../theme/themeFonts';
import { ThemeBackdrop, isDarkPanel, themeHasBackground } from './ThemeBackdrop';

const GOLD = 'linear-gradient(90deg, #b8860b, #ffd700, #fff4b0, #ffd700, #b8860b)';

/** The dark colours (as on a dark-mode device), for Night and Magic panels. */
const DARK_EXTRAS = '--color-amber-soft:#2e2410; --color-amber-ink:#f3c264; --color-coral-soft:#331a14; --color-gcse-soft:#12332e; --color-gcse-ink:#5ee0cf; --color-correct:#12332e; --color-correct-ink:#9ff0e2; --color-sky-soft:#15305a; --color-dot:transparent;';

/** Each panel look re-colours ByteShaw's colour tokens inside the themed area only. */
const PANELS: Record<string, string> = {
  glass: '--color-card:rgba(255,255,255,.78); --color-surface:rgba(255,255,255,.62); --color-surface2:rgba(255,255,255,.5); --color-page:transparent; --color-dot:transparent;',
  parchment: '--color-card:rgba(245,236,215,.96); --color-surface:#efe2c4; --color-surface2:#e8d8b4; --color-line:#d6c49a; --color-ink:#3b2a1a; --color-muted:#6b5536; --color-page:#f5ecd7; --color-dot:transparent;',
  night: `--color-card:rgba(15,23,42,.82); --color-surface:rgba(30,41,59,.82); --color-surface2:rgba(51,65,85,.82); --color-line:rgba(148,163,184,.3); --color-ink:#f1f5f9; --color-muted:#cbd5e1; --color-page:transparent; ${DARK_EXTRAS}`,
  magic: `--color-card:rgba(46,16,101,.78); --color-surface:rgba(76,29,149,.6); --color-surface2:rgba(91,33,182,.55); --color-line:rgba(196,181,253,.4); --color-ink:#f5f3ff; --color-muted:#ddd6fe; --color-page:transparent; ${DARK_EXTRAS}`,
};
/** Glass on a dark-mode device: dark glass. */
const GLASS_DARK = '--color-card:rgba(18,35,63,.78); --color-surface:rgba(18,35,63,.62); --color-surface2:rgba(24,44,77,.55);';

/** Scoped CSS for a theme's panels, fonts and heading effect (only inside `.cls`). */
function themeCss(cls: string, theme: PageTheme): string {
  const rules: string[] = [];
  const panel = theme.panelStyle && PANELS[theme.panelStyle];
  if (panel) rules.push(`.${cls} { ${panel} }`);
  if (theme.panelStyle === 'glass') rules.push(`@media (prefers-color-scheme: dark) { .${cls} { ${GLASS_DARK} } }`);
  rules.push(`.${cls} { color: var(--color-ink); }`);

  const heading = findHeadingFont(theme.headingFont);
  const text = findTextFont(theme.textFont);
  const effect = theme.headingEffect || 'none';
  const color = theme.headingColor;
  const h = ['h1', 'h2', 'h3', 'h4'].map((t) => `.${cls} ${t}`).join(', ');
  if (text) rules.push(`.${cls} { font-family: ${text.family}; }`);
  const hr: string[] = [];
  if (heading) hr.push(`font-family: ${heading.family} !important;`, 'letter-spacing: 0.02em;');
  if (color && effect !== 'gold' && effect !== 'shimmer') hr.push(`color: ${color} !important;`);
  if (effect === 'glow') hr.push(`text-shadow: 0 1px 1px rgba(0,0,0,0.55), 0 0 10px color-mix(in srgb, ${color || '#a78bfa'} 45%, transparent);`);
  if (effect === 'gold' || effect === 'shimmer') {
    hr.push(`background-image: ${GOLD};`, 'background-size: 200% auto;', '-webkit-background-clip: text;', 'background-clip: text;', 'color: transparent !important;', '-webkit-text-fill-color: transparent;');
    if (effect === 'shimmer') hr.push('animation: pt-shimmer 3.5s linear infinite;');
    rules.push(`${['h1', 'h2', 'h3', 'h4'].map((t) => `.${cls} ${t} svg`).join(', ')} { color: #d4a017; -webkit-text-fill-color: initial; }`);
  }
  if (hr.length) rules.push(`${h} { ${hr.join(' ')} }`);
  if (effect === 'shimmer') rules.push(`@keyframes pt-shimmer { to { background-position: 200% center; } } @media (prefers-reduced-motion: reduce) { ${h} { animation: none !important; } }`);
  return rules.join('\n');
}

/**
 * Applies a page theme to its contents: the panel look, fonts and heading
 * style. `backdrop` draws the picture/emoji behind the whole window (a page)
 * or inside this box (`contained`, e.g. the editor's preview).
 */
export function ThemedArea({ theme, backdrop = 'page', className = '', children }: { theme?: PageTheme; backdrop?: 'page' | 'contained' | 'none'; className?: string; children: ReactNode }) {
  const cls = `pt-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  useEffect(() => {
    if (theme) ensureFontsLoaded([findHeadingFont(theme.headingFont), findTextFont(theme.textFont)]);
  }, [theme]);

  if (!theme) return <div className={className}>{children}</div>;
  const drawn = backdrop !== 'none' && themeHasBackground(theme);
  // Night and Magic switch on the dark styling of widgets that have their own (the V7 apps).
  return (
    <div className={`${cls} ${isDarkPanel(theme) ? 'dark' : ''} relative isolate ${backdrop === 'contained' ? 'overflow-hidden' : ''} ${className}`}>
      <style>{themeCss(cls, theme)}</style>
      {drawn && backdrop === 'contained' && <ThemeBackdrop theme={theme} contained />}
      {drawn && backdrop === 'page' && (
        // Fills the window while scrolling, but only within this area (not over the header or footer).
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="sticky top-0 h-screen max-h-full">
            <ThemeBackdrop theme={theme} contained />
          </div>
        </div>
      )}
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
