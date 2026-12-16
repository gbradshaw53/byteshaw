import { useRef, useState } from 'react';
import { CloudUpload, ImageIcon, Loader2 } from 'lucide-react';
import { Field, Select, TextInput } from '../shared/fields';
import { useAdmin } from '../../admin/AdminContext';
import { uploadFile, shortId } from '../../lib/uploads';
import { safeFileName } from '../interactive/html/zipFiles';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';
import type { ImageData } from '../../content/types';

const SAFE_SRC = /^(https:\/\/|\/)/i;

/** The picture's width (10–100 % of the space it has). */
const widthOf = (width: number | undefined) => (typeof width === 'number' && width >= 10 && width <= 100 ? Math.round(width) : 100);
const MARGINS = { left: '0 auto 0 0', center: '0 auto', right: '0 0 0 auto' } as const;
const SIZES = [25, 50, 75, 100];
const clamp = (n: unknown, lo: number, hi: number, fallback: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : fallback);
const NEW_BANNER = { height: 220, zoom: 100, x: 50, y: 50 };
/** A banner's settings, kept in range. */
const bannerOf = (b: ImageData['banner']) =>
  b && { height: clamp(b.height, 80, 600, 220), zoom: clamp(b.zoom, 100, 400, 100), x: clamp(b.x, 0, 100, 50), y: clamp(b.y, 0, 100, 50) };

/** The picture filling the width at a set height, cropped; zoom and position choose the part shown. */
function Banner({ img }: { img: ImageData }) {
  const b = bannerOf(img.banner)!;
  // Full height on a wide page; on narrower screens it shrinks in step with the width.
  const height = `min(${b.height}px, ${((b.height / 900) * 100).toFixed(2)}vw)`;
  return (
    <figure className="m-0">
      <div className="relative w-full overflow-hidden rounded-2xl border border-line" style={{ height }}>
        <img
          src={img.url}
          alt={img.alt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `${b.x}% ${b.y}%`, transform: b.zoom > 100 ? `scale(${b.zoom / 100})` : undefined, transformOrigin: `${b.x}% ${b.y}%` }}
        />
      </div>
      {img.caption && <figcaption className="mt-2 text-center text-sm text-muted">{img.caption}</figcaption>}
    </figure>
  );
}

function View({ block }: WidgetViewProps) {
  const img = block.imageData;
  if (!img?.url || !SAFE_SRC.test(img.url)) {
    return <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">No image yet: upload one or add a link in Edit.</p>;
  }
  if (img.banner) return <Banner img={img} />;
  return (
    <figure className="m-0" style={{ width: `${widthOf(img.width)}%`, margin: MARGINS[img.align ?? 'center'] ?? MARGINS.center }}>
      <img src={img.url} alt={img.alt} loading="lazy" className="w-full rounded-2xl border border-line object-cover" />
      {img.caption && <figcaption className="mt-2 text-center text-sm text-muted">{img.caption}</figcaption>}
    </figure>
  );
}

/** Uploads a picture to ByteShaw's storage (images/<id>-<name>) and returns its /uploads/ link. */
function UploadPicture({ onUploaded }: { onUploaded: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const name = safeFileName(file.name) || 'picture.png';
      const saved = await uploadFile(`images/${shortId()}-${name}`, file);
      onUploaded(saved.url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid gap-1">
      <div>
        <button type="button" className="btn btn-outline min-h-11 px-4 text-sm" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <CloudUpload size={16} />} {busy ? 'Uploading…' : 'Upload picture'}
        </button>
      </div>
      {error && <span className="text-xs text-coral" role="alert">{error}</span>}
      <input
        ref={input}
        type="file"
        accept=".png,.jpg,.jpeg,.gif,.webp,.avif,.svg"
        hidden
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const { uploadsReady } = useAdmin();
  const img = block.imageData ?? { url: '', alt: '' };
  const set = (patch: Partial<typeof img>) => onChange({ ...block, imageData: { ...img, ...patch } });
  return (
    <>
      {uploadsReady && <UploadPicture onUploaded={(url) => set({ url })} />}
      <TextInput label="Image link" value={img.url} onChange={(url) => set({ url: url.trim() })} placeholder="https://… or /images/…" hint={uploadsReady ? 'Filled in when you upload, or paste a link starting with https:// (or / for the site’s own images).' : "Must start with https:// (or / for images in the site's public folder)."} />
      <TextInput label="Description for screen readers" value={img.alt} onChange={(alt) => set({ alt })} hint="Say what the picture shows, e.g. “A CPU with the ALU and control unit labelled”." />
      <TextInput label="Caption (optional)" value={img.caption ?? ''} onChange={(caption) => set({ caption })} />
      <Select
        label="Show as"
        value={img.banner ? 'banner' : 'picture'}
        options={[{ value: 'picture', label: 'Picture (whole picture, choose its size)' }, { value: 'banner', label: 'Banner (fills the width, zoom to crop)' }]}
        onChange={(v) => set({ banner: v === 'banner' ? NEW_BANNER : undefined })}
      />
      {img.banner ? <BannerSettings banner={bannerOf(img.banner)!} onChange={(banner) => set({ banner })} /> : <SizeSettings img={img} set={set} />}
    </>
  );
}

/** A labelled slider for one banner setting. */
function Slider({ label, hint, value, min, max, step = 1, unit, onChange }: { label: string; hint?: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (n: number) => void }) {
  return (
    <Field label={`${label}: ${value}${unit}`} hint={hint}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-teal" aria-label={label} />
    </Field>
  );
}

function BannerSettings({ banner: b, onChange }: { banner: NonNullable<ImageData['banner']>; onChange: (b: NonNullable<ImageData['banner']>) => void }) {
  const set = (patch: Partial<typeof b>) => onChange({ ...b, ...patch });
  return (
    <>
      <Slider label="Height" unit="px" value={b.height} min={80} max={600} step={10} onChange={(height) => set({ height })} hint="On narrower screens the banner gets shorter in step with the width." />
      <Slider label="Zoom" unit="%" value={b.zoom} min={100} max={400} step={5} onChange={(zoom) => set({ zoom })} />
      <Slider label="Left ↔ right" unit="%" value={b.x} min={0} max={100} onChange={(x) => set({ x })} hint="Which part of the picture shows when it's cropped or zoomed." />
      <Slider label="Top ↕ bottom" unit="%" value={b.y} min={0} max={100} onChange={(y) => set({ y })} />
    </>
  );
}

function SizeSettings({ img, set }: { img: ImageData; set: (patch: Partial<ImageData>) => void }) {
  return (
    <>
      <Field label={`Size: ${widthOf(img.width)}% of the width`} hint="Smaller pictures keep their shape; on phones they shrink with the page.">
        <div className="flex flex-wrap items-center gap-2">
          <input type="range" min={10} max={100} step={5} value={widthOf(img.width)} onChange={(e) => set({ width: Number(e.target.value) })} className="min-w-40 flex-1 accent-teal" aria-label="Picture size" />
          {SIZES.map((w) => (
            <button key={w} type="button" className={`btn min-h-9 px-3 text-sm ${widthOf(img.width) === w ? 'btn-teal' : 'btn-outline'}`} onClick={() => set({ width: w })}>
              {w === 100 ? 'Full' : `${w}%`}
            </button>
          ))}
        </div>
      </Field>
      {widthOf(img.width) < 100 && (
        <Select label="Position" value={img.align ?? 'center'} options={[{ value: 'left', label: 'Left' }, { value: 'center', label: 'Centre' }, { value: 'right', label: 'Right' }]} onChange={(align) => set({ align })} />
      )}
    </>
  );
}

export const imageWidget: WidgetDefinition = {
  type: 'image',
  label: 'Image',
  description: 'A picture with a caption.',
  category: 'Basics',
  icon: ImageIcon,
  create: () => ({ title: '', content: '', imageData: { url: '/images/hero-coding-pupils.webp', alt: 'Illustration of pupils coding together on laptops', caption: '' } }),
  View,
  Editor,
};
