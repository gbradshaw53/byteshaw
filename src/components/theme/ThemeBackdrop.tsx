import { useMemo, type CSSProperties } from 'react';
import type { PageTheme } from '../../content/pageTheme';

/* The moving emoji (CompshawV7's page themes). They stop for visitors who ask for less motion. */
const KEYFRAMES = `
@keyframes pt-float-up { from { transform: translate(0, 0) rotate(0deg); } 50% { transform: translate(var(--pt-sway), -60cqh) rotate(12deg); } to { transform: translate(0, -125cqh) rotate(-8deg); } }
@keyframes pt-fall { from { transform: translate(0, 0) rotate(0deg); } 50% { transform: translate(var(--pt-sway), 60cqh) rotate(160deg); } to { transform: translate(0, 125cqh) rotate(320deg); } }
@keyframes pt-drift { from { transform: translate(0, 0); } 50% { transform: translate(60cqw, var(--pt-sway)); } to { transform: translate(125cqw, 0); } }
@keyframes pt-twinkle { 0%, 100% { opacity: 0; transform: scale(0.4); } 50% { opacity: 0.9; transform: scale(1.1); } }
@media (prefers-reduced-motion: reduce) { .pt-particle { animation: none !important; display: none; } }
`;

/** Repeatable pseudo-random numbers, so the emoji don't jump about on every render. */
const seeded = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Splits "🏛️⚔️📜" into whole emoji. */
export function splitEmoji(text: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
  if (Seg) return Array.from(new Seg(undefined, { granularity: 'grapheme' }).segment(text), (s) => s.segment).filter((s) => s.trim());
  return Array.from(text).filter((s) => s.trim());
}

export const isDarkPanel = (t?: PageTheme) => t?.panelStyle === 'night' || t?.panelStyle === 'magic';

export function themeHasBackground(t?: PageTheme): boolean {
  return !!(t && (t.backgroundImageUrl || t.tint || isDarkPanel(t) || (t.animation && t.animation !== 'none' && t.animationEmoji)));
}

/** A theme's picture, colour wash and moving emoji, behind the page (fixed) or inside a box (contained). */
export function ThemeBackdrop({ theme, contained = false }: { theme?: PageTheme; contained?: boolean }) {
  const emoji = useMemo(() => splitEmoji(theme?.animationEmoji || ''), [theme?.animationEmoji]);
  const animation = theme?.animation && theme.animation !== 'none' && emoji.length ? theme.animation : null;
  const count = animation ? [10, 18, 30][Math.max(0, Math.min(2, (theme?.animationAmount || 2) - 1))] : 0;

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (salt: number) => seeded(i, salt);
        const duration = animation === 'twinkle' ? 2.5 + r(1) * 3 : 12 + r(1) * 14;
        const style: CSSProperties & Record<string, string | number | undefined> = {
          fontSize: `${18 + r(2) * 26}px`,
          animation: `pt-${animation} ${duration}s ${animation === 'twinkle' ? 'ease-in-out' : 'linear'} ${-r(3) * duration}s infinite`,
          '--pt-sway': `${(r(4) - 0.5) * 18}cqw`,
          opacity: animation === 'twinkle' ? undefined : 0.55 + r(5) * 0.35,
        };
        if (animation === 'float-up') Object.assign(style, { left: `${r(6) * 100}%`, top: '105%' });
        if (animation === 'fall') Object.assign(style, { left: `${r(6) * 100}%`, top: '-10%' });
        if (animation === 'drift') Object.assign(style, { top: `${5 + r(6) * 85}%`, left: '-12%' });
        if (animation === 'twinkle') Object.assign(style, { top: `${r(6) * 95}%`, left: `${r(7) * 95}%` });
        return { char: emoji[i % emoji.length], style };
      }),
    [count, animation, emoji],
  );

  if (!themeHasBackground(theme)) return null;
  const t = theme!;
  const opacity = Math.max(0, Math.min(100, t.backgroundOpacity ?? 35)) / 100;
  const fit = t.backgroundFit || 'cover';

  return (
    <div className={`${contained ? 'absolute' : 'fixed'} pointer-events-none inset-0 z-0 overflow-hidden`} style={{ containerType: 'size' }} aria-hidden="true">
      <style>{KEYFRAMES}</style>
      {isDarkPanel(t) && (
        <div
          className="absolute inset-0"
          style={{ background: t.panelStyle === 'magic' ? 'radial-gradient(ellipse at top, #4c1d95, #1e1b4b 70%)' : 'radial-gradient(ellipse at top, #1e293b, #020617 75%)' }}
        />
      )}
      {t.backgroundImageUrl && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("${t.backgroundImageUrl}")`,
            backgroundSize: fit === 'tile' ? 'auto' : fit,
            backgroundRepeat: fit === 'tile' ? 'repeat' : 'no-repeat',
            backgroundPosition: 'center',
            opacity,
          }}
        />
      )}
      {t.tint && <div className="absolute inset-0" style={{ background: t.tint, opacity: 0.18 }} />}
      {particles.map((p, i) => (
        <span key={i} className="pt-particle absolute select-none will-change-transform" style={p.style}>
          {p.char}
        </span>
      ))}
    </div>
  );
}
