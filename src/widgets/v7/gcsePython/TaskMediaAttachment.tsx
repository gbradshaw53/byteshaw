import React, { useState } from 'react';
import { Video, Play, Upload, Trash2, ExternalLink, Loader2, Image as ImageIcon, X, Film } from 'lucide-react';
// Teachers' media upload isn't part of ByteShaw's version (pupils' view only).
const uploadFileToServer = async (_file: File, _opts: unknown): Promise<{ success: boolean; url?: string; error?: string }> => ({ success: false, error: 'Uploading isn’t available here.' });

export function getEmbeddableMediaInfo(rawUrl?: string): {
  type: 'youtube' | 'vimeo' | 'loom' | 'video' | 'image' | 'unknown';
  embedUrl?: string;
  directUrl?: string;
} {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { type: 'unknown' };
  }
  const url = rawUrl.trim();
  if (!url) return { type: 'unknown' };

  // 1. YouTube
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/i);
  if (ytMatch) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`,
      directUrl: url
    };
  }

  // 2. Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)(?:$|\/|\?)/i);
  if (vimeoMatch && vimeoMatch[3]) {
    return {
      type: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[3]}`,
      directUrl: url
    };
  }

  // 3. Loom
  const loomMatch = url.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/i);
  if (loomMatch) {
    return {
      type: 'loom',
      embedUrl: `https://www.loom.com/embed/${loomMatch[1]}`,
      directUrl: url
    };
  }

  // 4. Video formats (.mp4, .webm, .ogg, .mov, or data:video)
  const isDirectVideo = /\.(mp4|webm|ogg|mov)($|\?)/i.test(url) || url.startsWith('data:video/');
  if (isDirectVideo) {
    return { type: 'video', directUrl: url };
  }

  // 5. Image formats (.png, .jpg, .jpeg, .gif, .svg, .webp or data:image)
  const isDirectImage = /\.(png|jpe?g|gif|svg|webp)($|\?)/i.test(url) || url.startsWith('data:image/');
  if (isDirectImage) {
    return { type: 'image', directUrl: url };
  }

  return { type: 'video', directUrl: url };
}

interface TaskMediaViewerProps {
  mediaUrl?: string;
  theme?: 'dark' | 'light';
  title?: string;
}

export function TaskMediaViewer({ mediaUrl, theme = 'dark', title = 'Video Walkthrough' }: TaskMediaViewerProps) {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  if (!mediaUrl || !mediaUrl.trim()) return null;

  const info = getEmbeddableMediaInfo(mediaUrl);

  return (
    <div className={`rounded-2xl border overflow-hidden transition-all shadow-md mb-3.5 ${
      theme === 'light'
        ? 'bg-slate-900 border-slate-700 shadow-slate-200'
        : 'bg-[#0B101E] border-blue-500/30 shadow-black/40'
    }`}>
      {/* Video Bar Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/80 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1 bg-rose-500/20 text-rose-400 rounded-lg">
            <Film className="w-4 h-4" />
          </div>
          <span className="text-xs font-black text-white tracking-wide uppercase">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={info.directUrl || mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors px-2 py-1 rounded hover:bg-slate-800"
            title="Open in new window"
          >
            <ExternalLink className="w-3 h-3" />
            <span className="hidden sm:inline">Open</span>
          </a>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="text-[11px] font-bold text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {isOpen ? 'Collapse' : 'Watch Video'}
          </button>
        </div>
      </div>

      {/* Video Content */}
      {isOpen && (
        <div className="p-3 bg-black flex justify-center items-center">
          {info.type === 'youtube' || info.type === 'vimeo' || info.type === 'loom' ? (
            <div className="w-full aspect-video max-h-[380px] rounded-xl overflow-hidden shadow-inner">
              <iframe
                src={info.embedUrl}
                title={title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : info.type === 'image' ? (
            <div className="w-full flex justify-center max-h-[360px] overflow-hidden rounded-xl bg-slate-950 p-2">
              <img
                src={info.directUrl || mediaUrl}
                alt={title}
                className="max-h-[340px] w-auto object-contain rounded-lg shadow-lg"
              />
            </div>
          ) : (
            <div className="w-full max-h-[380px] rounded-xl overflow-hidden bg-black flex justify-center">
              <video
                src={info.directUrl || mediaUrl}
                controls
                playsInline
                className="w-full max-h-[360px] rounded-xl"
              >
                Your browser does not support HTML5 video playback.
              </video>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface TaskMediaEditorProps {
  mediaUrl?: string;
  onChange: (url: string) => void;
  theme?: 'dark' | 'light';
  showToast?: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export function TaskMediaEditor({ mediaUrl = '', onChange, theme = 'dark', showToast }: TaskMediaEditorProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await uploadFileToServer(file, { widgetName: 'gcse-python-task' });
      if (res && res.success && res.url) {
        onChange(res.url);
        if (showToast) showToast(`Media file "${file.name}" uploaded successfully!`, 'success');
      } else {
        if (showToast) showToast(res.error || 'Upload failed. Please try again.', 'error');
      }
    } catch (err) {
      console.error('Failed to upload task media:', err);
      if (showToast) showToast('Failed to upload media file.', 'error');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2 p-3.5 rounded-xl border border-dashed border-blue-500/40 bg-blue-950/10">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <label className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${
          theme === 'light' ? 'text-blue-700' : 'text-blue-400'
        }`}>
          <Video className="w-3.5 h-3.5 text-blue-500" />
          <span>Instructional Video / Media Walkthrough (Optional)</span>
        </label>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className={`px-3 py-1 text-xs font-bold rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-50 ${
              theme === 'light'
                ? 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200'
                : 'bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 border-blue-500/30'
            }`}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5 text-blue-400" />
                <span>Upload Video / File</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={mediaUrl}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste YouTube, Vimeo, Loom, or direct MP4/image URL..."
          className={`flex-1 rounded-xl p-2.5 text-xs font-mono transition-all border focus:outline-none focus:ring-2 focus:ring-blue-500/40 caret-blue-400 ${
            theme === 'light'
              ? 'bg-white text-slate-900 border-slate-300 placeholder-slate-400'
              : 'bg-[#1E293B] text-white border-slate-700 placeholder-slate-500'
          }`}
          style={{ color: theme === 'light' ? '#0f172a' : '#ffffff', backgroundColor: theme === 'light' ? '#ffffff' : '#1e293b', caretColor: theme === 'light' ? '#0f172a' : '#38bdf8' }}
        />
        {mediaUrl && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="p-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all cursor-pointer shrink-0"
            title="Remove media attachment"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {mediaUrl && (
        <div className="pt-2">
          <TaskMediaViewer mediaUrl={mediaUrl} theme={theme} title="Preview Attached Media" />
        </div>
      )}
    </div>
  );
}
