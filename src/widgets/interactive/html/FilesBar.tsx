import { useRef, useState, type ChangeEvent } from 'react';
import { CloudUpload, Download, FileUp, FolderArchive, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import type { HtmlAsset } from '../../../content/types';
import { MAX_UPLOAD_BYTES, UPLOAD_TYPES, uploadUrl } from '../../../content/uploads';
import { deleteUpload, uploadFile } from '../../../lib/uploads';
import { INDEX_FILE, filesBytes, formatBytes, isImageName } from './htmlDocument';
import { MAX_PICTURE_BYTES, downloadZip, importZip, readAsDataUrl, safeFileName } from './zipFiles';
import AssetList from './AssetList';
import { appConfirm } from '../../../components/ui/siteDialog';

/** Code (and in-page pictures) this big makes the page slow to open: warn. Uploaded files don't count. */
const WARN_BYTES = 3 * 1024 * 1024;
const ACCEPT_UPLOADS = Object.keys(UPLOAD_TYPES).map((e) => `.${e}`).join(',');

interface Props {
  files: Record<string, string>;
  title: string;
  /** Files in storage, and whether storage is available. */
  assets: HtmlAsset[];
  uploadsReady: boolean;
  /** This widget's storage folder, e.g. "widgets/<id>". */
  folder: string;
  onReplaceAll: (files: Record<string, string>, assets?: HtmlAsset[]) => void;
  onAddFiles: (files: Record<string, string>) => void;
  onRemoveFiles: (names: string[]) => void;
  onAssetsChange: (assets: HtmlAsset[]) => void;
  onInsertTag: (name: string) => void;
}

const btn = 'inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs font-bold hover:bg-surface2 cursor-pointer disabled:opacity-50';

/** Upload / download tools under the HTML editor (V7's assets panel). */
export default function FilesBar(p: Props) {
  const [busy, setBusy] = useState('');
  const [notes, setNotes] = useState<string[]>([]);
  const zipInput = useRef<HTMLInputElement>(null);
  const htmlInput = useRef<HTMLInputElement>(null);
  const pictureInput = useRef<HTMLInputElement>(null);
  const uploadInput = useRef<HTMLInputElement>(null);
  const bytes = filesBytes(p.files);
  const pictures = Object.keys(p.files).filter(isImageName);

  const confirmReplace = async () =>
    (Object.keys(p.files).length <= 1 && !p.files[INDEX_FILE]?.trim()) ||
    appConfirm('Replace this widget’s HTML and files with the upload? (Discard on the page bar still undoes it before saving.)', { title: 'Replace files', confirmLabel: 'Replace' });

  /** Uploads to this widget's folder; returns the new list with same-named files replaced. */
  const toStorage = async (items: { name: string; blob: Blob }[], base: HtmlAsset[]) => {
    const list = [...base];
    for (const [i, item] of items.entries()) {
      setBusy(`Uploading ${i + 1} of ${items.length}: ${item.name}`);
      const saved = await uploadFile(`${p.folder}/${item.name}`, item.blob);
      const asset: HtmlAsset = { filename: item.name, url: saved.url, size: saved.size, contentType: saved.contentType };
      const at = list.findIndex((a) => a.filename === item.name);
      if (at >= 0) list[at] = asset;
      else list.push(asset);
    }
    return list;
  };

  const run = async (e: ChangeEvent<HTMLInputElement>, task: (list: File[]) => Promise<string[]>) => {
    const list = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!list.length) return;
    setBusy('Working…');
    try {
      setNotes(await task(list));
    } catch (err) {
      setNotes([err instanceof Error ? err.message : String(err)]);
    } finally {
      setBusy('');
    }
  };

  const onZip = (e: ChangeEvent<HTMLInputElement>) =>
    run(e, async ([file]) => {
      if (!(await confirmReplace())) return [];
      const result = await importZip(file, p.uploadsReady);
      const assets = result.uploads.length ? await toStorage(result.uploads, []) : undefined;
      p.onReplaceAll(result.files, assets);
      const stored = assets ? ` and uploaded ${assets.length} to storage` : '';
      return [`Loaded ${Object.keys(result.files).length} code files from ${file.name}${stored}.`, ...result.notes];
    });

  const onHtml = (e: ChangeEvent<HTMLInputElement>) =>
    run(e, async ([file]) => {
      if (!(await confirmReplace())) return [];
      p.onReplaceAll({ [INDEX_FILE]: await file.text() });
      return [`Loaded ${file.name} as index.html.`];
    });

  const onPictures = (e: ChangeEvent<HTMLInputElement>) =>
    run(e, async (list) => {
      const added: Record<string, string> = {};
      const out: string[] = [];
      for (const file of list) {
        const name = safeFileName(file.name);
        if (!isImageName(name)) out.push(`Skipped ${file.name}: not a picture.`);
        else if (file.size > MAX_PICTURE_BYTES) out.push(`Skipped ${file.name}: ${Math.round(file.size / 1024)} KB is too big (limit ${MAX_PICTURE_BYTES / 1024} KB).`);
        else added[name] = await readAsDataUrl(file);
      }
      if (Object.keys(added).length) {
        p.onAddFiles(added);
        out.unshift(`Added ${Object.keys(added).join(', ')}. Open its tab to insert it.`);
      }
      return out;
    });

  const onUploads = (e: ChangeEvent<HTMLInputElement>) =>
    run(e, async (list) => {
      const out: string[] = [];
      const items = list.flatMap((file) => {
        const name = safeFileName(file.name);
        if (!name || !UPLOAD_TYPES[name.split('.').pop()!.toLowerCase()]) return out.push(`Skipped ${file.name}: that file type can’t be uploaded.`), [];
        if (file.size > MAX_UPLOAD_BYTES) return out.push(`Skipped ${file.name}: over ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`), [];
        return [{ name, blob: file as Blob }];
      });
      if (items.length) {
        p.onAssetsChange(await toStorage(items, p.assets));
        out.unshift(`Uploaded ${items.map((i) => i.name).join(', ')}. Use the ↵ button to insert one.`);
      }
      return out;
    });

  const deleteAsset = async (a: HtmlAsset) => {
    if (!(await appConfirm(`Delete ${a.filename} from storage? Copies of this widget that use it will lose it too.`, { title: 'Delete file', confirmLabel: 'Delete' }))) return;
    setBusy(`Deleting ${a.filename}…`);
    try {
      const path = decodeURIComponent(a.url.replace(/^\/uploads\//, ''));
      if (a.url === uploadUrl(path)) await deleteUpload(path);
      p.onAssetsChange(p.assets.filter((x) => x.filename !== a.filename));
      setNotes([`Deleted ${a.filename}.`]);
    } catch (err) {
      setNotes([err instanceof Error ? err.message : String(err)]);
    } finally {
      setBusy('');
    }
  };

  const download = async () => {
    setBusy('Making the zip…');
    try {
      await downloadZip(p.files, p.title, p.assets);
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="grid gap-2 rounded-xl border border-line bg-card p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-bold">Files</span>
        <button type="button" className={btn} disabled={!!busy} onClick={() => zipInput.current?.click()} title="A zip with an index.html plus its CSS, JavaScript, pictures and other files">
          <FolderArchive size={14} /> Upload .zip
        </button>
        <button type="button" className={btn} disabled={!!busy} onClick={() => htmlInput.current?.click()} title="One self-contained .html file">
          <FileUp size={14} /> Upload .html
        </button>
        {p.uploadsReady ? (
          <button type="button" className={btn} disabled={!!busy} onClick={() => uploadInput.current?.click()} title={`Pictures, sound, video, fonts, PDFs… (each up to ${MAX_UPLOAD_BYTES / 1024 / 1024} MB)`}>
            <CloudUpload size={14} /> Upload files
          </button>
        ) : (
          <button type="button" className={btn} disabled={!!busy} onClick={() => pictureInput.current?.click()} title="Pictures kept in the page (each up to 400 KB)">
            <ImagePlus size={14} /> Add pictures
          </button>
        )}
        <button type="button" className={btn} disabled={!!busy} onClick={download} title="Download index.html and every file as one .zip">
          <Download size={14} /> Download .zip
        </button>
        {pictures.length > 0 && (
          <button type="button" className={`${btn} text-coral`} disabled={!!busy} onClick={async () => (await appConfirm(`Remove the ${pictures.length} pictures kept in the page?`, { confirmLabel: 'Remove' })) && p.onRemoveFiles(pictures)}>
            <Trash2 size={14} /> Remove in-page pictures
          </button>
        )}
        <span className={`ml-auto text-xs font-semibold ${bytes > WARN_BYTES ? 'text-coral' : 'text-muted'}`} title="The code (and any in-page pictures) is saved with the page; uploaded files aren’t">
          Code size: {formatBytes(bytes)}
        </span>
      </div>
      {busy && (
        <p className="m-0 flex items-center gap-2 text-xs text-muted" aria-live="polite">
          <Loader2 size={14} className="animate-spin text-teal" /> {busy}
        </p>
      )}
      {notes.length > 0 && !busy && (
        <ul className="m-0 grid gap-0.5 pl-5 text-xs text-muted" aria-live="polite">
          {notes.map((n, i) => <li key={i}>{n}</li>)}
        </ul>
      )}
      <AssetList assets={p.assets} onInsertTag={p.onInsertTag} onDelete={deleteAsset} onUpload={p.uploadsReady ? () => uploadInput.current?.click() : undefined} busy={!!busy} />
      <input ref={zipInput} type="file" accept=".zip,application/zip" hidden onChange={onZip} />
      <input ref={htmlInput} type="file" accept=".html,.htm,text/html" hidden onChange={onHtml} />
      <input ref={pictureInput} type="file" accept="image/*" multiple hidden onChange={onPictures} />
      <input ref={uploadInput} type="file" accept={ACCEPT_UPLOADS} multiple hidden onChange={onUploads} />
    </div>
  );
}
