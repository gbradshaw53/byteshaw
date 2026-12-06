import { Check, Crosshair, Eye, EyeOff, Loader2, Maximize2, Minimize2, RefreshCw, Save, Zap, ZapOff } from 'lucide-react';
import type { PageSave } from '../../../admin/PageSaveContext';

interface Props {
  showPreview: boolean;
  onTogglePreview: () => void;
  pending: boolean;
  onUpdatePreview: () => void;
  autoLive: boolean;
  onToggleAutoLive: () => void;
  inspector: boolean;
  onToggleInspector: () => void;
  expanded: boolean;
  onToggleExpanded: () => void;
  pageSave: PageSave | null;
  onSave: () => void;
}

const base = 'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';
const off = 'border-line bg-card text-ink hover:bg-surface2';

/** Buttons along the top of the HTML editor (CompshawV7's HtmlAppEditorToolbarActions). */
export default function EditorToolbar(p: Props) {
  const s = p.pageSave;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button type="button" onClick={p.onTogglePreview} aria-pressed={p.showPreview} className={`${base} ${p.showPreview ? 'border-navy bg-navy text-white' : off}`} title="Show or hide the live preview">
        {p.showPreview ? <Eye size={14} /> : <EyeOff size={14} />} Preview: {p.showPreview ? 'on' : 'off'}
      </button>
      {p.showPreview && (
        <>
          <button
            type="button"
            onClick={p.onUpdatePreview}
            className={`${base} ${p.pending ? 'border-amber bg-amber text-navy' : off}`}
            title="Show your latest edits in the preview"
          >
            <RefreshCw size={14} /> {p.pending ? 'Update preview (edits ready)' : 'Update preview'}
          </button>
          <button
            type="button"
            onClick={p.onToggleAutoLive}
            aria-pressed={p.autoLive}
            className={`${base} ${p.autoLive ? 'border-teal bg-teal text-white' : off}`}
            title={p.autoLive ? 'The preview updates 1.2 seconds after you stop typing' : 'Off: press Update preview to see edits (fastest for big pages)'}
          >
            {p.autoLive ? <Zap size={14} /> : <ZapOff size={14} />} Auto-live: {p.autoLive ? 'on' : 'off'}
          </button>
          <button
            type="button"
            onClick={p.onToggleInspector}
            aria-pressed={p.inspector}
            className={`${base} ${p.inspector ? 'border-teal bg-teal text-white' : off}`}
            title="Click anything in the preview to jump to its line in index.html"
          >
            <Crosshair size={14} /> Click to find code: {p.inspector ? 'on' : 'off'}
          </button>
        </>
      )}
      <button type="button" onClick={p.onToggleExpanded} className={`${base} ${off}`} title={p.expanded ? 'Back to the page' : 'Edit in the whole window'}>
        {p.expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />} {p.expanded ? 'Exit full window' : 'Full window'}
      </button>
      {s && (
        <button
          type="button"
          onClick={p.onSave}
          disabled={s.saving}
          className={`${base} ${!s.dirty && !s.saving ? 'border-teal bg-correct text-correct-ink' : 'border-teal bg-teal text-white hover:bg-teal-dark'}`}
          title="Save the whole page now (same as Save on the page bar)"
        >
          {s.saving ? <Loader2 size={14} className="animate-spin" /> : s.dirty ? <Save size={14} /> : <Check size={14} />}
          {s.saving ? 'Saving…' : s.dirty ? 'Save page' : 'Saved'}
        </button>
      )}
    </div>
  );
}
