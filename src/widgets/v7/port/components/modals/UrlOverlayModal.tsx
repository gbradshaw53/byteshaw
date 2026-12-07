import React from 'react';
import { X, ExternalLink } from 'lucide-react';

interface UrlOverlayModalProps {
  isOpen: boolean;
  url: string;
  title: string;
  onClose: () => void;
  position?: { x: number; y: number };
}

export default function UrlOverlayModal({
  isOpen,
  url,
  title,
  onClose,
  position,
}: UrlOverlayModalProps) {
  if (!isOpen) return null;

  // Calculate position with some offset, ensuring it stays on screen
  const style: React.CSSProperties = position ? {
    position: 'fixed',
    top: Math.min(position.y + 10, window.innerHeight - 310),
    left: Math.min(position.x + 10, window.innerWidth - 410),
    zIndex: 100
  } : {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: 100
  };

  return (
    <div
      className="bg-white border border-gray-200 rounded-lg shadow-xl w-96 h-64 overflow-hidden flex flex-col"
      style={style}
      id="url-overlay-modal"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-2 border-b border-gray-100 bg-gray-50">
        <div className="flex items-center gap-1.5 overflow-hidden">
          <h3 className="text-xs font-bold text-slate-900 truncate">{title}</h3>
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800">
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-slate-700 p-0.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden bg-white">
        <iframe
          src={url}
          title={title}
          className="w-full h-full border-none"
          // allow-popups-to-escape-sandbox: without it, a link the embedded
          // page opens via target="_blank" (e.g. a "Watch on YouTube"
          // button) stays sandboxed even though it's now its own tab —
          // Chrome then applies the same framing restriction sites like
          // YouTube use to refuse iframes, showing "youtube.com is
          // blocked" / ERR_BLOCKED_BY_RESPONSE for what should've just
          // been a normal new-tab link.
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
        />
      </div>
    </div>
  );
}
