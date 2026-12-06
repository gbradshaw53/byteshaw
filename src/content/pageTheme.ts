/**
 * A page's theme (CompshawV7's page themes): a background picture, moving
 * emoji, fonts and a panel look. Shared with the server, which cleans what
 * admins send with cleanTheme.
 */
export interface PageTheme {
  /** A picture uploaded to ByteShaw (/uploads/...): never another site's, so visitors only contact ByteShaw. */
  backgroundImageUrl?: string;
  /** 5–100: how strongly the picture shows through. */
  backgroundOpacity?: number;
  backgroundFit?: 'cover' | 'contain' | 'tile';
  /** A colour wash over the page, e.g. '#3b2a1a' for an old-parchment feel. */
  tint?: string;
  animation?: 'none' | 'float-up' | 'fall' | 'drift' | 'twinkle';
  /** The emoji that move, e.g. "🏛️⚔️📜👑". */
  animationEmoji?: string;
  /** 1–3: how many. */
  animationAmount?: number;
  /** Heading font key (themeFonts.ts HEADING_FONTS). */
  headingFont?: string;
  /** Text font key (themeFonts.ts TEXT_FONTS). */
  textFont?: string;
  headingEffect?: 'none' | 'glow' | 'gold' | 'shimmer';
  headingColor?: string;
  /** Look of the page's boxes (cards, widgets, panels). */
  panelStyle?: 'default' | 'glass' | 'parchment' | 'night' | 'magic';
}

const COLOUR = /^#[0-9a-f]{6}$/i;
const KEY = /^[a-z-]{1,30}$/;
const pick = <T extends string>(v: unknown, allowed: readonly T[]): T | undefined => (allowed.includes(v as T) ? (v as T) : undefined);

/** Keeps only valid theme settings (undefined when nothing is left). */
export function cleanTheme(input: unknown): PageTheme | undefined {
  if (!input || typeof input !== 'object') return undefined;
  const t = input as Record<string, unknown>;
  const out: PageTheme = {};
  if (typeof t.backgroundImageUrl === 'string' && /^\/uploads\/[^"'()<>\s]+$/.test(t.backgroundImageUrl)) out.backgroundImageUrl = t.backgroundImageUrl;
  if (typeof t.backgroundOpacity === 'number') out.backgroundOpacity = Math.round(Math.max(5, Math.min(100, t.backgroundOpacity)));
  out.backgroundFit = pick(t.backgroundFit, ['cover', 'contain', 'tile'] as const);
  if (typeof t.tint === 'string' && COLOUR.test(t.tint)) out.tint = t.tint;
  out.animation = pick(t.animation, ['none', 'float-up', 'fall', 'drift', 'twinkle'] as const);
  if (typeof t.animationEmoji === 'string') out.animationEmoji = t.animationEmoji.slice(0, 80);
  if (typeof t.animationAmount === 'number') out.animationAmount = Math.round(Math.max(1, Math.min(3, t.animationAmount)));
  if (typeof t.headingFont === 'string' && KEY.test(t.headingFont)) out.headingFont = t.headingFont;
  if (typeof t.textFont === 'string' && KEY.test(t.textFont)) out.textFont = t.textFont;
  out.headingEffect = pick(t.headingEffect, ['none', 'glow', 'gold', 'shimmer'] as const);
  if (typeof t.headingColor === 'string' && COLOUR.test(t.headingColor)) out.headingColor = t.headingColor;
  out.panelStyle = pick(t.panelStyle, ['default', 'glass', 'parchment', 'night', 'magic'] as const);
  for (const k of Object.keys(out) as (keyof PageTheme)[]) if (out[k] === undefined) delete out[k];
  return Object.keys(out).length ? out : undefined;
}
