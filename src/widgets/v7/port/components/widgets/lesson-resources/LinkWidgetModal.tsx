import React, { useState, useLayoutEffect, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Folder, ChevronRight, GraduationCap, FolderOpen, Layers, Globe, Search, Link2, ListOrdered } from 'lucide-react';
import { CurriculumBlock, SectionConfig } from '../../../types';
import { buildEffectiveTypeOrder, sortBlocksByTypeOrder, saveWidgetTypeOrder, getWidgetTypeGroupKey } from './widgetLinkTypeOrder';
import { WidgetTypeOrderPanel } from './WidgetTypeOrderPanel';
import { HTML_CARD_TYPES } from '../../interactive-block/htmlCardTypes';
import { getAllCandidateBlocks, buildFolderTree, getAllWidgetsInNode, getFolderWidgetCount } from './linkWidgetFolderTree';
import { LinkWidgetModalWidgetRow } from './LinkWidgetModalWidgetRow';

// Remembers the last folder a teacher navigated into here, across
// opening/closing this picker (and across page reloads) — every call site
// used to start back at the Year Groups root every time, so linking
// several widgets from the same folder meant re-clicking through the same
// path each time. Shared across every place this modal is opened from
// (Weekly Planner, Lesson Plan, Scheme of Work, ...) rather than per
// context, on the assumption a teacher tends to work through one area of
// the curriculum at a time regardless of which widget they're linking
// from. A stale path (pointing at a folder that's since been renamed or
// deleted) degrades gracefully — the existing folder-tree walk below
// already just stops descending at the first part it can't find, landing
// on the deepest still-valid folder instead of erroring.
const LAST_FOLDER_STORAGE_KEY = 'cs_link_widget_last_folder';

function loadLastFolderPath(): string[] {
  try {
    const saved = localStorage.getItem(LAST_FOLDER_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed.filter((p): p is string => typeof p === 'string') : [];
  } catch {
    return [];
  }
}

interface LinkWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  allBlocks: CurriculumBlock[];
  currentBlockId: string;
  onLinkWidget: (blockId: string, customTitle?: string) => void;
  onAddUrl?: (url: string) => void;
  getBlockPathInfo: (id: string) => string;
  alreadyLinkedBlockIds?: string[];
  sections?: SectionConfig[];
  allPages?: Record<string, CurriculumBlock[]>;
  position?: { x: number; y: number } | null;
}

export const LinkWidgetModal: React.FC<LinkWidgetModalProps> = ({
  isOpen, onClose, title, allBlocks, currentBlockId, onLinkWidget, onAddUrl, getBlockPathInfo, alreadyLinkedBlockIds = [], sections = [], allPages
}) => {
  const [selectedFolderPath, setSelectedFolderPath] = useState<string[]>(loadLastFolderPath);
  const [activeTab, setActiveTab] = useState<'widgets' | 'url'>('widgets');
  const [urlInput, setUrlInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showTypeOrder, setShowTypeOrder] = useState(false);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // ByteShaw: search the whole site (allPages), not only the widgets on this page.
  const candidateBlocks = getAllCandidateBlocks([...allBlocks, ...Object.values(allPages ?? {}).flat()]);
  const availableBlocks = candidateBlocks.filter(b => b.id !== currentBlockId);

  const [typeOrder, setTypeOrder] = useState<string[]>(() =>
    buildEffectiveTypeOrder(Array.from(new Set<string>(availableBlocks.map(getWidgetTypeGroupKey))))
  );

  useEffect(() => {
    try {
      localStorage.setItem(LAST_FOLDER_STORAGE_KEY, JSON.stringify(selectedFolderPath));
    } catch {
      // Ignore
    }
  }, [selectedFolderPath]);

  if (!isOpen) return null;

  const handleTypeOrderChange = (next: string[]) => {
    setTypeOrder(next);
    saveWidgetTypeOrder(next);
  };

  const folderTree = buildFolderTree({ sections, allPages, availableBlocks, currentBlockId, getBlockPathInfo });

  // Navigate to current folder
  let currentFolderNode = folderTree;
  selectedFolderPath.forEach(part => {
    if (currentFolderNode.folders[part]) {
      currentFolderNode = currentFolderNode.folders[part];
    }
  });

  // ByteShaw: with the whole site (allPages) keep its order (stage, then section, then page) and hide empty folders.
  const siteWide = !!allPages && Object.keys(allPages).length > 0;
  const folderKeys = Object.keys(currentFolderNode.folders || {});
  const foldersToRender = siteWide
    ? folderKeys.filter(k => getFolderWidgetCount(currentFolderNode.folders[k], null) > 0)
    : folderKeys.sort();

  // ONLY render widgets when inside a leaf folder (no subfolder categories),
  // OR when direct files exist in this exact node without subfolders.
  const candidateFiles = selectedFolderPath.length === 0
    ? []
    : (foldersToRender.length === 0 ? getAllWidgetsInNode(currentFolderNode) : currentFolderNode.files);

  // Apply selectedTypeFilter specifically to the selected folder's candidate widgets
  const filteredCandidateFiles = selectedTypeFilter
    ? candidateFiles.filter(b => getWidgetTypeGroupKey(b) === selectedTypeFilter)
    : candidateFiles;

  const filesToRender = sortBlocksByTypeOrder(filteredCandidateFiles, typeOrder);

  // Search filtered results
  const searchResults = searchQuery.trim()
    ? sortBlocksByTypeOrder(availableBlocks.filter(b => {
        const matchesType = !selectedTypeFilter || getWidgetTypeGroupKey(b) === selectedTypeFilter;
        if (!matchesType) return false;

        const q = searchQuery.toLowerCase().trim();
        // Same non-string-content guard as widgetLinkTypeOrder.ts — `|| ''`
        // alone doesn't catch a truthy non-string value, which crashed this
        // whole search ("TypeError: ... .toLowerCase is not a function")
        // the moment it ran over a block with non-string content.
        const asString = (v: unknown) => (typeof v === 'string' ? v : '');
        const path = asString(getBlockPathInfo(b.id)).toLowerCase();
        const bTitle = asString(b.title).toLowerCase();
        const bType = asString(b.type).toLowerCase();
        const bSubSection = asString(b.subSection).toLowerCase();
        const bContent = asString(b.content).toLowerCase();
        const bSandboxTitle = asString(b.sandboxData?.title).toLowerCase();
        const bSandboxLang = asString(b.sandboxData?.language).toLowerCase();
        return (
          bTitle.includes(q) ||
          bType.includes(q) ||
          path.includes(q) ||
          bSubSection.includes(q) ||
          bContent.includes(q) ||
          bSandboxTitle.includes(q) ||
          bSandboxLang.includes(q)
        );
      }), typeOrder)
    : [];

  return createPortal(
    <div className="fixed inset-0 z-[100005] bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4" onClick={onClose}>
      <div
        ref={modalRef}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-[95%] max-w-[540px] p-4 shadow-2xl text-slate-800 dark:text-slate-200 flex flex-col max-h-[85vh] sm:max-h-[640px] animate-scale-up relative -translate-y-4 sm:-translate-y-6 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-xl transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1 text-left border-b border-slate-100 dark:border-slate-800 pb-3 pr-8">
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-black uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded-md">
              Organised by Section & Category
            </span>
          </div>
          <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight leading-snug truncate">
            Link Widget to: "{title}"
          </h3>
        </div>

        {onAddUrl && (
          <div className="flex gap-1.5 mt-3 mb-1">
            <button
              type="button"
              onClick={() => setActiveTab('widgets')}
              className={`px-3 py-1.5 text-[11px] font-extrabold rounded-lg transition-all cursor-pointer ${activeTab === 'widgets' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
            >
              Lesson Widgets
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`px-3 py-1.5 text-[11px] font-extrabold rounded-lg transition-all cursor-pointer ${activeTab === 'url' ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
            >
              External URL
            </button>
          </div>
        )}

        {activeTab === 'url' && onAddUrl && (
          <div className="flex-1 py-4 space-y-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Add External URL Link</label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Globe className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={e => setUrlInput(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full pl-8 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  autoFocus
                />
              </div>
              <button
                type="button"
                disabled={!urlInput.trim()}
                onClick={() => { onAddUrl(urlInput.trim()); setUrlInput(''); onClose(); }}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-black disabled:opacity-50 transition-colors cursor-pointer"
              >
                Add Link
              </button>
            </div>
          </div>
        )}

        {activeTab === 'widgets' && (
          <>
            {/* Search Bar */}
            <div className="flex items-center gap-1.5 mt-2.5">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search widgets by name, category or section..."
                  className="w-full pl-8 pr-8 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <select
                value={selectedTypeFilter || ''}
                onChange={(e) => setSelectedTypeFilter(e.target.value || null)}
                className="shrink-0 py-1.5 pl-2 pr-6 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
              >
                <option value="">All Types</option>
                {HTML_CARD_TYPES.map((t) => (
                  <option key={t.id} value={`html:${t.id}`}>{t.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowTypeOrder((v) => !v)}
                className={`shrink-0 p-1.5 rounded-xl border transition-colors cursor-pointer ${showTypeOrder ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 text-slate-500 hover:text-indigo-600 hover:border-indigo-300'}`}
                title="Change the order widgets are listed in, by type"
              >
                <ListOrdered className="w-4 h-4" />
              </button>
            </div>

            {showTypeOrder && (
              <div className="mt-2">
                <WidgetTypeOrderPanel order={typeOrder} onChange={handleTypeOrderChange} allBlocks={availableBlocks} />
              </div>
            )}

            {/* Folder Breadcrumb */}
            {!searchQuery && (
              <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-xl px-3 py-1.5 mt-2 text-[11px] font-black text-slate-600 dark:text-slate-300 shrink-0 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedFolderPath([])}
                  className={`hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 cursor-pointer transition-colors ${selectedFolderPath.length === 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}
                >
                  <GraduationCap className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                  <span>Curriculum Sections</span>
                </button>
                {selectedFolderPath.map((part, idx) => (
                  <React.Fragment key={idx}>
                    <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600 shrink-0" />
                    <button
                      type="button"
                      onClick={() => setSelectedFolderPath(selectedFolderPath.slice(0, idx + 1))}
                      className={`hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 cursor-pointer transition-colors ${idx === selectedFolderPath.length - 1 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}
                    >
                      {idx === 0 ? <Folder className="w-3.5 h-3.5 text-fuchsia-500 shrink-0" /> : <Layers className="w-3.5 h-3.5 text-teal-500 shrink-0" />}
                      <span className="whitespace-nowrap">{part}</span>
                    </button>
                  </React.Fragment>
                ))}
              </div>
            )}

            <div className="flex-1 overflow-y-auto py-2.5 space-y-2.5 pr-1 min-h-[180px]">
              {/* Search Results Mode */}
              {searchQuery.trim() ? (
                <div className="space-y-2">
                  <div className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 px-1">
                    Search Results ({searchResults.length})
                  </div>
                  {searchResults.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No matching widgets found.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {searchResults.map((w) => (
                        <LinkWidgetModalWidgetRow
                          key={w.id}
                          widget={w}
                          isAlreadyLinked={alreadyLinkedBlockIds.includes(w.id)}
                          pathTag={getBlockPathInfo(w.id) || '[Curriculum]'}
                          onLinkWidget={onLinkWidget}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* Folder Navigation Mode */
                <>
                  {foldersToRender.length > 0 && (
                    <div className={siteWide ? 'grid grid-cols-1 gap-1.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-2'}>
                      {foldersToRender.map(folderName => {
                        const widgetsCount = getFolderWidgetCount(currentFolderNode.folders[folderName], selectedTypeFilter);
                        const isYearGroupLevel = selectedFolderPath.length === 0;
                        const Icon = isYearGroupLevel ? GraduationCap : Layers;

                        return (
                          <button
                            key={folderName}
                            type="button"
                            onClick={() => setSelectedFolderPath([...selectedFolderPath, folderName])}
                            className="flex items-center gap-2.5 p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/40 rounded-xl transition-all cursor-pointer group shadow-2xs text-left"
                          >
                            <div className="p-2 bg-indigo-50 dark:bg-indigo-950 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900 rounded-lg text-indigo-600 dark:text-indigo-400 transition-colors shrink-0">
                              <Icon className="w-4 h-4 stroke-[2.5px]" />
                            </div>
                            <div className={siteWide ? 'min-w-0 flex-1' : 'truncate flex-1'}>
                              <span className={`font-extrabold text-slate-900 dark:text-slate-100 block group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors ${siteWide ? 'text-sm' : 'text-xs truncate'}`}>
                                {folderName}
                              </span>
                              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 block">
                                {widgetsCount} {widgetsCount === 1 ? 'widget' : 'widgets'} inside
                              </span>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-colors shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {filesToRender.length > 0 && (
                    <div className="space-y-2 mt-2">
                      <div className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 px-1 pt-1">
                        Widgets in {selectedFolderPath[selectedFolderPath.length - 1] || 'this section'} ({filesToRender.length})
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {filesToRender.map((w) => (
                          <LinkWidgetModalWidgetRow
                            key={w.id}
                            widget={w}
                            compact
                            isAlreadyLinked={alreadyLinkedBlockIds.includes(w.id)}
                            pathTag={getBlockPathInfo(w.id) || (w.subSection ? `[${w.subSection}]` : '[Curriculum]')}
                            onLinkWidget={onLinkWidget}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {foldersToRender.length === 0 && filesToRender.length === 0 && (
                    <div className="py-8 text-center">
                      <p className="text-xs font-bold text-slate-400">This folder is empty.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
};
