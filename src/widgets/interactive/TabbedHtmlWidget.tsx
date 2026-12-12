import { useState } from 'react';
import { ArrowLeft, ArrowRight, Layers, Plus, Trash2 } from 'lucide-react';
import type { CurriculumBlock, TabbedHtmlTab } from '../../content/types';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';
import { TextInput } from '../shared/fields';
import HtmlViewer from './html/HtmlViewer';
import HtmlEditor from './html/HtmlEditor';
import { appConfirm } from '../../components/ui/siteDialog';

/**
 * Tabbed HTML lesson (CompshawV7's tabbed_html): several HTML activities in
 * tabs. Each tab is an HTML activity of its own, shown and edited with the
 * HTML widget's viewer and editor; its files live in its own upload folder.
 */

const EMPTY_TAB_HTML = '<!doctype html>\n<html>\n<body>\n  <h2>New tab</h2>\n</body>\n</html>\n';

const tabsOf = (block: CurriculumBlock): TabbedHtmlTab[] => (Array.isArray(block.tabbedHtmlTabs) ? block.tabbedHtmlTabs : []);

/** A tab as an HTML widget block, so the HTML viewer and editor can show it. */
function tabBlock(block: CurriculumBlock, tab: TabbedHtmlTab, title = ''): CurriculumBlock {
  const folder = tab.htmlAppData?.assetFolder || `widgets/${`${block.id}-${tab.id}`.replace(/[^A-Za-z0-9_-]/g, '_')}`;
  return {
    id: `${block.id}-${tab.id}`,
    type: 'html',
    title,
    content: '',
    htmlAppData: { height: 640, ...tab.htmlAppData, assetFolder: folder },
    codeFiles: tab.codeFiles,
    htmlImages: tab.htmlImages,
  };
}

function TabBar({ tabs, current, onPick }: { tabs: TabbedHtmlTab[]; current: number; onPick: (i: number) => void }) {
  return (
    <div role="tablist" className="mb-3 flex flex-wrap gap-2">
      {tabs.map((t, i) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={i === current}
          onClick={() => onPick(i)}
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${i === current ? 'border-teal bg-teal text-white' : 'border-line bg-card hover:border-teal'}`}
        >
          {t.label || `Tab ${i + 1}`}
        </button>
      ))}
    </div>
  );
}

function TabbedHtmlView({ block, adminMode }: WidgetViewProps) {
  const tabs = tabsOf(block);
  const [current, setCurrent] = useState(0);
  if (!tabs.length) return <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">No tabs yet. In admin mode, press Edit to add one.</p>;
  const i = Math.min(current, tabs.length - 1);
  return (
    <div>
      {block.title && <h3 className="mt-0 mb-3 text-xl">{block.title}</h3>}
      <TabBar tabs={tabs} current={i} onPick={setCurrent} />
      <HtmlViewer key={tabs[i].id} block={tabBlock(block, tabs[i])} adminMode={adminMode} onChange={() => {}} />
    </div>
  );
}

function TabbedHtmlEditor({ block, onChange }: WidgetEditorProps) {
  const tabs = tabsOf(block);
  const [current, setCurrent] = useState(0);
  const i = Math.min(current, Math.max(0, tabs.length - 1));
  const setTabs = (next: TabbedHtmlTab[]) => onChange({ ...block, tabbedHtmlTabs: next });
  const updateTab = (patch: Partial<TabbedHtmlTab>) => setTabs(tabs.map((t, n) => (n === i ? { ...t, ...patch } : t)));
  const addTab = () => {
    setTabs([...tabs, { id: `tab-${Date.now().toString(36)}`, label: `Tab ${tabs.length + 1}`, htmlAppData: { html: EMPTY_TAB_HTML, height: 640 } }]);
    setCurrent(tabs.length);
  };
  const move = (by: number) => {
    const j = i + by;
    if (j < 0 || j >= tabs.length) return;
    const next = [...tabs];
    [next[i], next[j]] = [next[j], next[i]];
    setTabs(next);
    setCurrent(j);
  };
  const remove = async () => {
    if (!(await appConfirm(`Delete the tab “${tabs[i].label}”?`, { title: 'Delete tab', confirmLabel: 'Delete' }))) return;
    setTabs(tabs.filter((_, n) => n !== i));
    setCurrent(Math.max(0, i - 1));
  };
  const btn = 'btn btn-outline min-h-9 px-3 py-1 text-sm';

  return (
    <div className="grid gap-4">
      <TextInput label="Title (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <TabBar tabs={tabs} current={i} onPick={setCurrent} />
        <button type="button" className={btn} onClick={addTab}>
          <Plus size={16} /> Add tab
        </button>
      </div>
      {tabs[i] && (
        <>
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[220px] flex-1">
              <TextInput label="Tab name" value={tabs[i].label} onChange={(label) => updateTab({ label })} />
            </div>
            <button type="button" className={btn} onClick={() => move(-1)} disabled={i === 0} title="Move left">
              <ArrowLeft size={16} />
            </button>
            <button type="button" className={btn} onClick={() => move(1)} disabled={i === tabs.length - 1} title="Move right">
              <ArrowRight size={16} />
            </button>
            <button type="button" className={btn} onClick={remove}>
              <Trash2 size={16} /> Delete tab
            </button>
          </div>
          <HtmlEditor
            key={tabs[i].id}
            block={tabBlock(block, tabs[i], tabs[i].label)}
            onChange={(b) => updateTab({ label: b.title, htmlAppData: b.htmlAppData, codeFiles: b.codeFiles, htmlImages: b.htmlImages })}
          />
        </>
      )}
    </div>
  );
}

export const tabbedHtmlWidget: WidgetDefinition = {
  type: 'tabbed_html',
  label: 'Tabbed HTML lesson',
  description: 'Several HTML activities in tabs (slides, activities, worksheets).',
  category: 'Interactive',
  icon: Layers,
  create: () => ({ title: '', content: '', tabbedHtmlTabs: [{ id: 'tab-1', label: 'Tab 1', htmlAppData: { html: EMPTY_TAB_HTML, height: 640 } }] }),
  View: TabbedHtmlView,
  Editor: TabbedHtmlEditor,
  editorReplacesView: true,
};
