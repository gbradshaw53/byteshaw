/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DownloadCloud, Trash2, Plus, Check, File, UploadCloud, ArrowUp, ArrowDown } from 'lucide-react';
import { CurriculumBlock, DownloadItem } from '../../../types';
import { uploadFileToServer } from '../../../utils/widgetFileUpload';
import { appAlert, appConfirm } from '../../../utils/appDialog';

interface DownloadsBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isAdmin: boolean;
  isEditingSettings: boolean;
  layoutMode: 'list' | 'grid' | 'deck';
  downloadedIds: string[];
  setDownloadedIds: React.Dispatch<React.SetStateAction<string[]>>;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
  handleTextChange: (field: keyof CurriculumBlock, value: string) => void;
  handleAddDownloadItem: () => void;
  handleUpdateDownloadItem: (idx: number, item: Partial<DownloadItem>) => void;
  handleDeleteDownloadItem: (idx: number) => void;
  availableSubSections?: string[];
  sectionId?: string;
}

export function DownloadsBlock({
  block,
  isTeacherMode,
  isAdmin,
  isEditingSettings,
  layoutMode,
  downloadedIds,
  setDownloadedIds,
  onUpdateBlock,
  onStudentScoreChange,
  handleTextChange,
  handleAddDownloadItem,
  handleUpdateDownloadItem,
  handleDeleteDownloadItem,
  availableSubSections = [],
  sectionId,
}: DownloadsBlockProps) {
  const blockSection = block.subSection || '';
  const filteredFiles = (block.downloadItems || []).filter(
    (file) => (file.subSection || '') === blockSection
  );

  const [uploadingIndex, setUploadingIndex] = React.useState<string | null>(null);
  const [isUploadingNew, setIsUploadingNew] = React.useState(false);

  const handleUpdateDownloadItemById = (id: string, updatedFields: Partial<DownloadItem>) => {
    const currentItems = block.downloadItems || [];
    const updatedItems = currentItems.map((item) =>
      item.id === id ? { ...item, ...updatedFields } : item
    );
    onUpdateBlock({ ...block, downloadItems: updatedItems });
  };

  const handleDeleteDownloadItemById = (id: string) => {
    const currentItems = block.downloadItems || [];
    const updatedItems = currentItems.filter((item) => item.id !== id);
    onUpdateBlock({ ...block, downloadItems: updatedItems });
  };

  // Files are stored in one flat array shared across every section, so
  // "moving up/down" has to swap the item with its nearest neighbour that
  // belongs to the SAME section — not just the adjacent array slot, which
  // may belong to a different section's files.
  const handleMoveDownloadItem = (fileId: string, direction: 'up' | 'down') => {
    const items = block.downloadItems || [];
    const sectionIndices = items.reduce<number[]>((acc, item, i) => {
      if ((item.subSection || '') === blockSection) acc.push(i);
      return acc;
    }, []);
    const pos = sectionIndices.findIndex((i) => items[i].id === fileId);
    const swapPos = direction === 'up' ? pos - 1 : pos + 1;
    if (pos === -1 || swapPos < 0 || swapPos >= sectionIndices.length) return;

    const idxA = sectionIndices[pos];
    const idxB = sectionIndices[swapPos];
    const updatedItems = [...items];
    [updatedItems[idxA], updatedItems[idxB]] = [updatedItems[idxB], updatedItems[idxA]];
    onUpdateBlock({ ...block, downloadItems: updatedItems });
  };

  // Same-named files in this widget's assets folder silently overwrite each
  // other in storage, so warn (rather than silently proceed) whenever a new
  // or edited filename collides with another item already in this block.
  const findDuplicateFileName = (fileName: string, excludeId?: string): boolean => {
    const items = block.downloadItems || [];
    return items.some(
      (item) => item.id !== excludeId && (item.fileName || item.title).toLowerCase() === fileName.toLowerCase()
    );
  };

  const handleLocalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, itemId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (findDuplicateFileName(file.name, itemId)) {
      const proceed = (await appConfirm(`A file named "${file.name}" already exists in this list. Uploading will overwrite its stored file. Continue?`));
      if (!proceed) {
        e.target.value = '';
        return;
      }
    }

    setUploadingIndex(itemId);
    try {
      const result = await uploadFileToServer(file, {
        sectionId,
        subSection: block.subSection,
        widgetName: block.htmlSourceFileName || block.title || block.id
      });
      if (!result.success) throw new Error(result.error || 'The upload failed.');
      if (result && result.success) {
        handleUpdateDownloadItemById(itemId, {
          title: file.name,
          fileName: file.name,
          url: result.url,
          fileSize: result.fileSize
        });
      }
    } catch (err) {
      console.error('File upload failed', err);
      void appAlert(err instanceof Error ? err.message : 'The upload failed.');
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleAddNewUploadedFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (findDuplicateFileName(file.name)) {
      const proceed = (await appConfirm(`A file named "${file.name}" already exists in this list. Uploading will overwrite its stored file. Continue?`));
      if (!proceed) {
        e.target.value = '';
        return;
      }
    }

    setIsUploadingNew(true);
    try {
      const result = await uploadFileToServer(file, {
        sectionId,
        subSection: block.subSection,
        widgetName: block.htmlSourceFileName || block.title || block.id
      });
      if (!result.success) throw new Error(result.error || 'The upload failed.');
      if (result && result.success) {
        const newItem: DownloadItem = {
          id: `d-${Date.now()}`,
          title: file.name,
          fileName: file.name,
          description: `Uploaded classroom reference document.`,
          fileSize: result.fileSize,
          url: result.url,
          subSection: block.subSection || undefined
        };
        const currentItems = block.downloadItems || [];
        onUpdateBlock({
          ...block,
          downloadItems: [...currentItems, newItem]
        });
      }
    } catch (err) {
      console.error('New file upload failed', err);
      void appAlert(err instanceof Error ? err.message : 'The upload failed.');
    } finally {
      setIsUploadingNew(false);
    }
  };



  return (
    <div className="space-y-4" id={`block-downloads-${block.id}`}>
      {isTeacherMode && isEditingSettings ? (
        <div className="space-y-4 border-2 border-dashed border-indigo-200 rounded-xl p-4 bg-indigo-50/20">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Edit Downloads Board Settings</span>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Widget Title</label>
            <input
              type="text"
              value={block.title}
              onChange={(e) => handleTextChange('title', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Description</label>
            <textarea
              value={block.content}
              onChange={(e) => handleTextChange('content', e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white text-gray-800"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-gray-500">
                Resource Files List ({blockSection ? `Section: ${blockSection}` : 'General Overview'})
              </label>
              
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  id={`new-file-upload-${block.id}`}
                  className="hidden"
                  onChange={handleAddNewUploadedFile}
                />
                {(isAdmin || isTeacherMode) && (
                  <label
                    htmlFor={`new-file-upload-${block.id}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{isUploadingNew ? 'Uploading File...' : 'Upload & Add Document'}</span>
                  </label>
                )}
              </div>
            </div>

            {filteredFiles.map((file, idx) => (
              <div key={file.id || idx} className="space-y-3 p-3 bg-white border border-gray-300 rounded-xl shadow-xs">
                <div className="flex gap-2">
                  <div className="flex flex-col shrink-0">
                    <button
                      onClick={() => handleMoveDownloadItem(file.id, 'up')}
                      disabled={idx === 0}
                      className={`p-0.5 rounded-md transition-colors ${idx === 0 ? 'opacity-20 cursor-not-allowed text-gray-300' : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer'}`}
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMoveDownloadItem(file.id, 'down')}
                      disabled={idx === filteredFiles.length - 1}
                      className={`p-0.5 rounded-md transition-colors ${idx === filteredFiles.length - 1 ? 'opacity-20 cursor-not-allowed text-gray-300' : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer'}`}
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={file.title}
                    onChange={(e) => handleUpdateDownloadItemById(file.id, { title: e.target.value })}
                    className="flex-1 text-xs border border-gray-300 rounded-lg p-1.5 font-bold"
                    placeholder="File Title (e.g. Binary Math Sheet)"
                  />
                  <input
                    type="text"
                    value={file.fileSize}
                    onChange={(e) => handleUpdateDownloadItemById(file.id, { fileSize: e.target.value })}
                    className="text-xs border border-gray-300 rounded-lg p-1.5 w-24"
                    placeholder="Size (e.g. 1.2 MB PDF)"
                  />
                  <button
                    onClick={() => handleDeleteDownloadItemById(file.id)}
                    className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                    title="Delete File Attachment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex gap-2 items-center">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider shrink-0">Download filename:</label>
                  <input
                    type="text"
                    value={file.fileName || file.title}
                    onChange={async (e) => {
                      const newFileName = e.target.value;
                      if (newFileName && findDuplicateFileName(newFileName, file.id)) {
                        const proceed = (await appConfirm(`A file named "${newFileName}" already exists in this list. Continue anyway?`));
                        if (!proceed) return;
                      }
                      handleUpdateDownloadItemById(file.id, { fileName: newFileName });
                    }}
                    className="flex-1 text-xs border border-gray-300 rounded-lg p-1.5 font-mono"
                    placeholder="Filename students receive when downloading (e.g. worksheet.docx)"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={file.description}
                    onChange={(e) => handleUpdateDownloadItemById(file.id, { description: e.target.value })}
                    className="flex-1 text-xs border border-gray-300 rounded-lg p-1.5"
                    placeholder="Short File Description"
                  />
                  <input
                    type="text"
                    value={file.url}
                    onChange={(e) => handleUpdateDownloadItemById(file.id, { url: e.target.value })}
                    className="flex-1 text-xs border border-gray-300 rounded-lg p-1.5 font-mono"
                    placeholder="File Download URL"
                  />
                </div>

                {/* Upload Local Document for existing entry */}
                {(isAdmin || isTeacherMode) && (
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-3">
                    <input
                      type="file"
                      id={`file-upload-idx-${file.id}`}
                      className="hidden"
                      onChange={(e) => handleLocalFileUpload(e, file.id)}
                    />
                    <label
                      htmlFor={`file-upload-idx-${file.id}`}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:border-slate-400 text-slate-700 rounded-lg text-[10px] font-black uppercase transition-colors cursor-pointer shadow-2xs shrink-0"
                    >
                      <UploadCloud className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{uploadingIndex === file.id ? 'Uploading...' : 'Upload document file'}</span>
                    </label>
                    {uploadingIndex === file.id && (
                      <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                    )}
                    <span className="text-[10px] text-slate-400 font-semibold leading-snug">
                      Replaces the current file URL and updates size automatically when uploaded!
                    </span>
                  </div>
                )}
                
                {/* Linked Section Dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-slate-100 mt-1">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider shrink-0">Linked Section:</span>
                  <select
                    value={file.subSection || ''}
                    onChange={(e) => handleUpdateDownloadItemById(file.id, { subSection: e.target.value || undefined })}
                    className="text-xs border border-slate-200 rounded-lg p-1.5 bg-slate-50 font-bold focus:border-indigo-500 outline-none w-full sm:w-auto min-w-[200px] cursor-pointer"
                  >
                    <option value="">📂 General Overview / Unassigned</option>
                    {availableSubSections.map((sec) => (
                      <option key={sec} value={sec}>📂 {sec}</option>
                    ))}
                  </select>
                  <span className="text-[10px] text-slate-400 font-semibold italic">
                    Only shown when viewing files for this section.
                  </span>
                </div>
              </div>
            ))}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleAddDownloadItem}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-300"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Empty File Entry</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
                <DownloadCloud className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{block.title}</h2>
                <p className="text-xs text-gray-500 mt-0.5">{block.content}</p>
              </div>
            </div>
            
            <div className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-md uppercase tracking-wider">
              📍 {blockSection || 'General Overview'} Section
            </div>
          </div>

          {/* Files Board Layout */}
          {filteredFiles.length === 0 ? (
            <div className="text-center py-10 px-4 bg-slate-50/30 border border-dashed border-slate-200 rounded-2xl text-xs text-slate-400 font-semibold" id="empty-downloads-fallback">
              No downloaded files are currently linked to the "{blockSection || 'General Overview'}" section.
              {isTeacherMode && (
                <p className="text-[10px] text-indigo-500 mt-1">
                  💡 Hint: Turn on "Edit Content" above to add files and link them to sections!
                </p>
              )}
            </div>
          ) : (
            <div className={`grid grid-cols-1 ${layoutMode === 'grid' ? 'xl:grid-cols-2' : 'sm:grid-cols-2'} gap-4 mt-4`}>
              {filteredFiles.map((file) => {
                const hasDownloaded = downloadedIds.includes(file.id);
                const isPdf = file.title.toLowerCase().endsWith('.pdf') || file.fileSize.toLowerCase().includes('pdf');
                const isCode = file.title.toLowerCase().endsWith('.py') || file.title.toLowerCase().endsWith('.js') || file.fileSize.toLowerCase().includes('code');
                return (
                  <div
                    key={file.id}
                    className={`group/dlcard border rounded-2xl p-4 md:p-5 flex flex-col justify-between gap-4 transition-all duration-300 relative overflow-hidden ${
                      hasDownloaded
                        ? 'bg-gradient-to-br from-emerald-50/40 via-white to-emerald-50/20 border-emerald-300/80 shadow-xs'
                        : 'bg-white border-slate-200/80 hover:border-indigo-300 hover:shadow-md hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="space-y-3 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isPdf ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                            isCode ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                            'bg-indigo-50 text-indigo-600 border border-indigo-100'
                          }`}>
                            <File className="w-4 h-4" />
                          </div>
                          <span className="text-[10px] font-black tracking-wider text-slate-600 bg-slate-100/80 border border-slate-200/60 px-2 py-0.5 rounded-md uppercase">
                            {file.fileSize || 'FILE'}
                          </span>
                        </div>
                        {hasDownloaded && (
                          <span className="text-[10px] font-black text-emerald-700 bg-emerald-100/80 border border-emerald-200/80 px-2.5 py-0.5 rounded-lg flex items-center gap-1 shrink-0 shadow-2xs">
                            <Check className="w-3 h-3 stroke-[3px]" />
                            <span>Acquired</span>
                          </span>
                        )}
                      </div>
                      <div>
                        <h4 className="text-sm md:text-base font-black text-slate-900 group-hover/dlcard:text-indigo-600 transition-colors line-clamp-2 break-words">{file.title}</h4>
                        <p className="text-xs text-slate-500 leading-relaxed font-semibold line-clamp-3 break-words mt-1">{file.description}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (!hasDownloaded) {
                          setDownloadedIds(prev => [...prev, file.id]);
                          onStudentScoreChange(10); // Reward 10 XP
                        }
                        const link = document.createElement('a');
                        link.href = file.url;
                        link.download = file.fileName || file.title;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-black transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-xs ${
                        hasDownloaded
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-500/10 hover:shadow-md'
                          : 'bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 hover:from-indigo-600 hover:to-violet-600 text-white hover:shadow-md hover:shadow-indigo-500/15'
                      }`}
                    >
                      <DownloadCloud className="w-4 h-4" />
                      <span>{hasDownloaded ? 'Download Again (+10 XP Earned)' : 'Download Starter File'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}


        </>
      )}
    </div>
  );
}
