import type { ReactNode } from 'react';
import { APPEARANCE_PRESETS, DEFAULT_APPEARANCE, SITE_FONTS, type SiteAppearance } from '../../content/siteAppearance';
import { RotateCcw } from 'lucide-react';

/** Shared by the Site appearance page and a school's Branding tab. */
export const COLOURS: { key: 'main' | 'accent' | 'highlight' | 'dark'; label: string; hint: string }[] = [
  { key: 'main', label: 'Main colour', hint: 'Buttons, links and highlights' },
  { key: 'accent', label: 'Second colour', hint: 'Badges, admin bar, some buttons' },
  { key: 'highlight', label: 'Third colour', hint: 'Warnings and extra highlights' },
  { key: 'dark', label: 'Dark colour', hint: 'Top bar, dark panels, logo square' },
];

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-5">
      <h2 className="mt-0 mb-3 text-lg">{title}</h2>
      {children}
    </section>
  );
}

/** Colour presets, four colour pickers and "back to ByteShaw's colours". */
export function ColourFields({ draft, set, resetLabel = 'Back to ByteShaw’s colours', onReset }: { draft: SiteAppearance; set: (p: Partial<SiteAppearance>) => void; resetLabel?: string; onReset?: () => void }) {
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {APPEARANCE_PRESETS.map((p) => (
          <button key={p.label} type="button" onClick={() => set(p.colours)} className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-1.5 text-sm font-bold hover:border-teal">
            <span className="flex">
              {Object.values(p.colours).map((c) => <span key={c} className="-ml-1 h-4 w-4 rounded-full border-2 border-card first:ml-0" style={{ background: c }} />)}
            </span>
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {COLOURS.map((c) => (
          <label key={c.key} className="flex items-center gap-3 rounded-xl bg-surface p-3">
            <input type="color" value={draft[c.key] ?? DEFAULT_APPEARANCE[c.key]} onChange={(e) => set({ [c.key]: e.target.value })} className="h-10 w-12 cursor-pointer rounded bg-transparent" />
            <span>
              <b className="block">{c.label}</b>
              <span className="text-[13px] text-muted">{c.hint}</span>
            </span>
          </label>
        ))}
      </div>
      <button type="button" onClick={onReset ?? (() => set({ ...DEFAULT_APPEARANCE }))} className="mt-3 flex items-center gap-1.5 text-sm font-bold text-muted hover:text-teal">
        <RotateCcw size={14} /> {resetLabel}
      </button>
    </>
  );
}

/** The site fonts, each shown in its own font. */
export function FontFields({ draft, set }: { draft: SiteAppearance; set: (p: Partial<SiteAppearance>) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {SITE_FONTS.map((f) => {
        const on = (draft.font ?? 'nunito') === f.key;
        return (
          <button key={f.key} type="button" onClick={() => set({ font: f.key === 'nunito' ? undefined : f.key })} className={`rounded-xl border px-3 py-2.5 text-left ${on ? 'border-teal bg-teal text-white' : 'border-line bg-surface hover:border-teal'}`}>
            <b className="block" style={{ fontFamily: f.family }}>{f.label}</b>
            <span className="text-[13px] opacity-80" style={{ fontFamily: f.family }}>Binary, loops and logic</span>
          </button>
        );
      })}
    </div>
  );
}
