import { useSyncExternalStore } from 'react';
import { SITE_FONTS, appearanceCss, type SiteAppearance } from '../content/siteAppearance';

/**
 * The site's appearance in the browser. It's applied at once from this
 * browser's copy (so the colours don't flash), then refreshed from the server.
 * The admin editor previews by calling applyAppearance with a draft.
 */
const CACHE_KEY = 'byteshawAppearance';
let current: SiteAppearance = {};
let saved: SiteAppearance = {};
const listeners = new Set<() => void>();
/** A school's colours and font on its sub-domain, on top of the site's (see schoolStore.ts). */
let schoolLook: SiteAppearance = {};

function loadFont(a: SiteAppearance) {
  const font = SITE_FONTS.find((f) => f.key === a.font);
  if (font) loadSiteFont(font);
}

/** Adds ByteShaw's stylesheets for a site font (once). */
export function loadSiteFont(font: (typeof SITE_FONTS)[number]) {
  if (!font.pkg) return;
  for (const w of font.weights) {
    const href = `/vendor/fonts/${font.pkg}/latin-${w}.css`;
    if (document.querySelector(`link[href="${href}"]`)) continue;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
}

/** Shows this appearance on the page now (without saving it). */
export function applyAppearance(a: SiteAppearance) {
  current = a;
  let style = document.getElementById('site-appearance');
  if (!style) {
    style = document.createElement('style');
    style.id = 'site-appearance';
    document.head.appendChild(style);
  }
  const shown = { ...a, ...schoolLook };
  style.textContent = appearanceCss(shown);
  loadFont(shown);
  listeners.forEach((l) => l());
}

/** Shows a school's colours and font over the site's (its logo is shown separately). Pass {} for none. */
export function setSchoolLook(look: SiteAppearance) {
  const { logoUrl: _logo, ...rest } = look;
  schoolLook = rest;
  applyAppearance(current);
}

/** Records the saved appearance (after loading or saving) and shows it. */
export function setSavedAppearance(a: SiteAppearance) {
  saved = a;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(a));
  } catch {
    /* private browsing */
  }
  applyAppearance(a);
}

export const getSavedAppearance = () => saved;

/** The appearance being shown (the saved one, or an admin's preview). */
export function useAppearance(): SiteAppearance {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
}

/** Called once at start-up. */
export function initAppearance() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      saved = JSON.parse(cached) as SiteAppearance;
      applyAppearance(saved);
    }
  } catch {
    /* ignore a bad copy */
  }
  fetch('/api/site-appearance')
    .then((r) => (r.ok ? r.json() : null))
    .then((a: SiteAppearance | null) => a && setSavedAppearance(a))
    .catch(() => {});
}
