import { useRef, useState } from 'react';
import { CloudUpload, ImageIcon, Loader2 } from 'lucide-react';
import { Field, Select, TextInput } from '../shared/fields';
import { useAdmin } from '../../admin/AdminContext';
import { uploadFile, shortId } from '../../lib/uploads';
import { safeFileName } from '../interactive/html/zipFiles';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const SAFE_SRC = /^(https:\/\/|\/)/i;

/** The picture's width (10–100 % of the space it has). */
const widthOf = (width: number | undefined) => (typeof width === 'number' && width >= 10 && width <= 100 ? Math.round(width) : 100);
const MARGINS = { left: '0 auto 0 0', center: '0 auto', right: '0 0 0 auto' } as const;
const SIZES = [25, 50, 75, 100];

function View({ block }: WidgetViewProps) {
  const img = block.imageData;
  if (!img?.url || !SAFE_SRC.test(img.url)) {
    return <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">No image yet: upload one or add a link in Edit.</p>;
  }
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
