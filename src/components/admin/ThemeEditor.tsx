import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Image as ImageIcon, Loader2, Wand2, X } from 'lucide-react';
import type { PageTheme } from '../../content/pageTheme';
import { shortId, uploadFile } from '../../lib/uploads';
import { extensionOf } from '../../content/uploads';
import { HEADING_FONTS, TEXT_FONTS, ensureFontsLoaded } from '../../theme/themeFonts';
import { ThemedArea } from '../theme/ThemedArea';

/** One click = a whole look (CompshawV7's quick themes). */
const PRESETS: { label: string; theme: PageTheme }[] = [
  { label: '🪄 Magic', theme: { animation: 'twinkle', animationEmoji: '✨🪄🔮📜🦉🌙⭐🧪', animationAmount: 2, headingFont: 'magic', textFont: 'storybook', headingEffect: 'shimmer', panelStyle: 'magic' } },
  { label: '🏛️ History', theme: { animation: 'drift', animationEmoji: '🏛️⚔️📜👑🏺🛡️', headingFont: 'old-book', textFont: 'storybook', headingEffect: 'none', headingColor: '#7c2d12', panelStyle: 'parchment' } },
  { label: '🏺 Ancient Egypt', theme: { animation: 'float-up', animationEmoji: '🐫🏺☀️𓂀🐍', headingFont: 'classical', headingEffect: 'gold', panelStyle: 'parchment' } },
  { label: '🪐 Space', theme: { animation: 'twinkle', animationEmoji: '⭐✨🌟🪐', headingFont: 'space', headingEffect: 'glow', headingColor: '#60a5fa', panelStyle: 'night' } },
  { label: '🤖 Robots', theme: { animation: 'float-up', animationEmoji: '🤖⚙️🔋💡🔩', headingFont: 'space', headingColor: '#0e8a7b', panelStyle: 'glass' } },
  { label: '💾 Retro computer', theme: { animation: 'fall', animationEmoji: '0️⃣1️⃣💾🖥️', animationAmount: 1, headingFont: 'space', headingEffect: 'glow', headingColor: '#22c55e', textFont: 'typewriter', panelStyle: 'night' } },
  { label: '🎃 Spooky', theme: { animation: 'fall', animationEmoji: '🎃👻🦇🕸️', headingFont: 'spooky', headingEffect: 'glow', headingColor: '#f97316', panelStyle: 'night' } },
  { label: '🍂 Autumn', theme: { animation: 'fall', animationEmoji: '🍂🍁🍃', headingFont: 'handwritten', textFont: 'handwritten', headingColor: '#9a3412', panelStyle: 'glass' } },
  { label: '🎄 Christmas', theme: { animation: 'fall', animationEmoji: '❄️🎄⭐🎁🔔🦌', headingFont: 'magic', textFont: 'storybook', headingEffect: 'gold', headingColor: '#b91c1c', panelStyle: 'glass' } },
  { label: '🐣 Easter', theme: { animation: 'float-up', animationEmoji: '🐣🥚🌷🐰🌼🦋', headingFont: 'playful', textFont: 'rounded', headingColor: '#7c3aed', panelStyle: 'glass' } },
  { label: '❄️ Snow', theme: { animation: 'fall', animationEmoji: '❄️❅❆', headingFont: 'playful', headingEffect: 'glow', headingColor: '#3b82f6', panelStyle: 'glass' } },
  { label: '🐠 Ocean', theme: { animation: 'float-up', animationEmoji: '🫧🐠🐚🫧', headingFont: 'playful', textFont: 'rounded', headingColor: '#0e7490', panelStyle: 'glass' } },
  { label: '🧪 Science', theme: { animation: 'float-up', animationEmoji: '⚗️🔬🧪🧬⚛️', headingFont: 'space', headingColor: '#0f766e' } },
  { label: '🎉 Celebration', theme: { animation: 'fall', animationEmoji: '🎉🎊✨🎈', headingFont: 'comic', headingColor: '#db2777', textFont: 'rounded' } },
];

const MOTIONS: { value: NonNullable<PageTheme['animation']>; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'float-up', label: 'Float up' },
  { value: 'fall', label: 'Fall' },
  { value: 'drift', label: 'Drift across' },
  { value: 'twinkle', label: 'Twinkle' },
];
const EFFECTS: { value: NonNullable<PageTheme['headingEffect']>; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'glow', label: '✨ Glow' },
  { value: 'gold', label: '🪙 Gold' },
  { value: 'shimmer', label: '🌟 Shimmering gold' },
];
const PANELS: { value: NonNullable<PageTheme['panelStyle']>; label: string; swatch: string }[] = [
  { value: 'default', label: 'Normal', swatch: '#ffffff' },
  { value: 'glass', label: 'Glass', swatch: 'rgba(255,255,255,0.5)' },
  { value: 'parchment', label: 'Parchment', swatch: '#f5ecd7' },
  { value: 'night', label: 'Night', swatch: '#0f172a' },
  { value: 'magic', label: 'Magic', swatch: '#2e1065' },
];

const chip = (on: boolean) => `rounded-lg border px-2.5 py-1 text-[13px] font-semibold transition ${on ? 'border-teal bg-teal text-white' : 'border-line bg-card hover:border-teal'}`;

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-extrabold tracking-wide text-muted uppercase">{label}</span>
      {children}
      {hint && <p className="mt-1 mb-0 text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** A page's theme: quick themes, background picture, moving emoji, fonts and panels, with a live preview. */
export default function ThemeEditor({ theme, onChange }: { theme?: PageTheme; onChange: (theme: PageTheme | undefined) => void }) {
  const t = theme ?? {};
  const set = (patch: Partial<PageTheme>) => onChange({ ...t, ...patch });
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  // Every font option, so each button shows in its own font.
  useEffect(() => ensureFontsLoaded([...HEADING_FONTS, ...TEXT_FONTS]), []);

  const upload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const saved = await uploadFile(`images/page-themes/${shortId()}.${extensionOf(file.name) || 'jpg'}`, file);
      set({ backgroundImageUrl: saved.url });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid gap-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <strong className="flex items-center gap-1.5"><Wand2 size={16} className="text-teal" /> Page theme</strong>
        {theme && <button type="button" onClick={() => onChange(undefined)} className="text-[13px] font-bold text-coral hover:underline">Remove theme</button>}
      </div>

      <Field label="Quick themes">
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" className={chip(t.animationEmoji === p.theme.animationEmoji)} onClick={() => onChange({ backgroundImageUrl: t.backgroundImageUrl, backgroundOpacity: t.backgroundOpacity, backgroundFit: t.backgroundFit, ...p.theme })}>
              {p.label}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Background picture" hint="Pictures are stored on ByteShaw, so visitors only ever contact ByteShaw.">
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => upload(e.target.files?.[0]).finally(() => { e.target.value = ''; })} />
          <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="btn btn-outline min-h-9 px-3 py-1.5 text-[13px]">
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />} {uploading ? 'Uploading…' : t.backgroundImageUrl ? 'Change picture' : 'Upload a picture'}
          </button>
          {t.backgroundImageUrl && (
            <>
              <img src={t.backgroundImageUrl} alt="" className="h-9 w-14 rounded border border-line object-cover" />
              <button type="button" onClick={() => set({ backgroundImageUrl: undefined })} className="flex items-center gap-1 text-[13px] text-muted hover:text-coral"><X size={14} /> Remove</button>
            </>
          )}
        </div>
        {error && <p className="mt-1 mb-0 font-semibold text-coral" role="alert">{error}</p>}
      </Field>

      {t.backgroundImageUrl && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={`Picture strength — ${t.backgroundOpacity ?? 35}%`} hint="Lower = fainter, so the page stays easy to read.">
            <input type="range" min={5} max={100} step={5} value={t.backgroundOpacity ?? 35} onChange={(e) => set({ backgroundOpacity: Number(e.target.value) })} className="w-full accent-teal" />
          </Field>
          <Field label="Fit">
            <div className="flex gap-1.5">
              {(['cover', 'contain', 'tile'] as const).map((f) => (
                <button key={f} type="button" className={chip((t.backgroundFit || 'cover') === f)} onClick={() => set({ backgroundFit: f })}>{f === 'cover' ? 'Fill' : f === 'contain' ? 'Fit whole' : 'Tile'}</button>
              ))}
            </div>
          </Field>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Moving emoji">
          <div className="flex flex-wrap gap-1.5">
            {MOTIONS.map((m) => <button key={m.value} type="button" className={chip((t.animation || 'none') === m.value)} onClick={() => set({ animation: m.value })}>{m.label}</button>)}
          </div>
        </Field>
        <Field label="Which emoji">
          <input value={t.animationEmoji || ''} onChange={(e) => set({ animationEmoji: e.target.value })} placeholder="e.g. 🏛️⚔️📜 (Windows key + . for emoji)" className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5" />
        </Field>
        <Field label="How many">
          <div className="flex gap-1.5">
            {[1, 2, 3].map((n) => <button key={n} type="button" className={chip((t.animationAmount || 2) === n)} onClick={() => set({ animationAmount: n })}>{n === 1 ? 'A few' : n === 2 ? 'Some' : 'Lots'}</button>)}
          </div>
        </Field>
        <Field label="Colour wash">
          <div className="flex items-center gap-2">
            <input type="color" value={t.tint || '#6366f1'} onChange={(e) => set({ tint: e.target.value })} className="h-8 w-10 cursor-pointer rounded bg-transparent" aria-label="Colour wash" />
            {t.tint ? <button type="button" onClick={() => set({ tint: undefined })} className="text-[13px] text-muted hover:text-coral">Remove wash</button> : <span className="text-xs text-muted">Off: pick a colour to add one</span>}
          </div>
        </Field>
      </div>

      <Field label="Boxes on the page">
        <div className="flex flex-wrap gap-1.5">
          {PANELS.map((p) => (
            <button key={p.value} type="button" className={`${chip((t.panelStyle || 'default') === p.value)} flex items-center gap-1.5`} onClick={() => set({ panelStyle: p.value })}>
              <span className="h-3.5 w-3.5 rounded border border-line" style={{ background: p.swatch }} /> {p.label}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Heading font">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={chip(!t.headingFont)} onClick={() => set({ headingFont: undefined })}>Normal</button>
          {HEADING_FONTS.map((f) => <button key={f.key} type="button" className={chip(t.headingFont === f.key)} style={{ fontFamily: f.family }} onClick={() => set({ headingFont: f.key })}>{f.label}</button>)}
        </div>
      </Field>

      <Field label="Text font" hint="“Easy read” is designed for readers with dyslexia.">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={chip(!t.textFont)} onClick={() => set({ textFont: undefined })}>Normal</button>
          {TEXT_FONTS.map((f) => <button key={f.key} type="button" className={chip(t.textFont === f.key)} style={{ fontFamily: f.family }} onClick={() => set({ textFont: f.key })}>{f.label}</button>)}
        </div>
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Heading effect">
          <div className="flex flex-wrap gap-1.5">
            {EFFECTS.map((e) => <button key={e.value} type="button" className={chip((t.headingEffect || 'none') === e.value)} onClick={() => set({ headingEffect: e.value })}>{e.label}</button>)}
          </div>
        </Field>
        <Field label="Heading colour">
          <div className="flex items-center gap-2">
            <input type="color" value={t.headingColor || '#7c3aed'} onChange={(e) => set({ headingColor: e.target.value })} className="h-8 w-10 cursor-pointer rounded bg-transparent" aria-label="Heading colour" />
            {t.headingColor ? <button type="button" onClick={() => set({ headingColor: undefined })} className="text-[13px] text-muted hover:text-coral">Use normal colour</button> : <span className="text-xs text-muted">Normal (gold effects use gold)</span>}
          </div>
        </Field>
      </div>

      <Field label="Preview">
        <ThemedArea theme={theme} backdrop="contained" className="rounded-2xl border border-line bg-page p-3">
          <div className="flex gap-2">
            {['The Wizard’s Library', 'Binary Spells'].map((title) => (
              <div key={title} className="flex-1 rounded-xl border border-line bg-card p-3">
                <h3 className="m-0 text-base">{title}</h3>
                <p className="mt-1 mb-0 text-[13px] text-muted">Pupils explore how computers store numbers.</p>
              </div>
            ))}
          </div>
        </ThemedArea>
      </Field>
    </div>
  );
}
