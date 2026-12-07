/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Upload, Copy, Trash2 } from 'lucide-react';
import { uploadFileToServer } from '../../../../utils/widgetFileUpload';
import { appAlert } from '../../../../utils/appDialog';

interface SandboxMarkdownImageUploaderProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  /** id of the markdown textarea this gallery inserts into, and the field
   * that textarea's own value lives on — the caller owns actually
   * persisting the merged text back onto the exercise. */
  targetTextareaId: string;
  onInsertIntoTarget: (newText: string) => void;
  uploadOptions: { sectionId?: string; subSection?: string; widgetName: string };
  label?: string;
}

/**
 * Shared "upload an image, then click its thumbnail to insert a Markdown
 * image tag at the cursor" gallery — originally built inline for the
 * Theory Guide box only; extracted here so Challenge Instructions gets the
 * exact same upload/insert/delete behaviour instead of duplicating it.
 */
export function SandboxMarkdownImageUploader({
  images,
  onImagesChange,
  targetTextareaId,
  onInsertIntoTarget,
  uploadOptions,
  label = 'Upload Images',
}: SandboxMarkdownImageUploaderProps) {
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const result = await uploadFileToServer(file, uploadOptions);
      if (result.success && result.url) {
        onImagesChange([...images, result.url]);
      }
    } catch (err) {
      console.error('Image upload failed', err);
      void appAlert('Image upload failed. Please try again.');
    }
  };

  const handleInsert = (imgUrl: string) => {
    const mdTag = `![Image](${imgUrl})`;
    const txtArea = document.getElementById(targetTextareaId) as HTMLTextAreaElement | null;
    if (txtArea) {
      const startPos = txtArea.selectionStart;
      const endPos = txtArea.selectionEnd;
      const oldText = txtArea.value;
      const newText = oldText.substring(0, startPos) + mdTag + oldText.substring(endPos);
      onInsertIntoTarget(newText);
      setTimeout(() => {
        txtArea.value = newText;
        txtArea.focus();
        txtArea.selectionStart = startPos + mdTag.length;
        txtArea.selectionEnd = startPos + mdTag.length;
      }, 10);
    } else {
      navigator.clipboard.writeText(mdTag);
      void appAlert('Copied Markdown tag to clipboard!');
    }
  };

  const handleDelete = (idx: number) => {
    const next = [...images];
    next.splice(idx, 1);
    onImagesChange(next);
  };

  return (
    <div>
      <label className="block text-xs font-bold text-gray-600 mb-1">{label}</label>
      <div className="flex items-center gap-3">
        <label className="flex flex-col items-center justify-center border border-dashed border-indigo-200 hover:border-indigo-400 bg-white rounded-xl px-4 py-2 cursor-pointer transition-all hover:bg-indigo-50/10">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
            <Upload size={13} className="text-indigo-500" />
            <span>Upload local image...</span>
          </div>
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </label>

        <div className="text-[10px] text-gray-400 leading-normal">
          Supports PNG, JPG, SVG, WebP. Once uploaded, click an image thumbnail below to insert its Markdown tag directly into the text, or click Delete to remove it!
        </div>
      </div>

      {images.length > 0 && (
        <div className="flex items-center gap-2 mt-2 flex-wrap bg-gray-100/60 p-2 rounded-xl border border-gray-200/40">
          {images.map((imgUrl, imgIdx) => (
            <div key={imgIdx} className="relative group rounded-lg overflow-hidden border border-gray-300 bg-white w-12 h-12 flex items-center justify-center">
              <img src={imgUrl} alt={`Thumbnail ${imgIdx + 1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                <button
                  type="button"
                  onClick={() => handleInsert(imgUrl)}
                  title="Insert Markdown Image tag"
                  className="p-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  <Copy size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(imgIdx)}
                  title="Delete Image"
                  className="p-1 rounded bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
