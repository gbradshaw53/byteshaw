import React, { useState } from 'react';
import { toPng } from 'html-to-image';
import { WhiteboardBackground } from '../../../types';

/** Handles exporting the whiteboard container as a PNG (download or clipboard). */
export function useWhiteboardExport(
  containerRef: React.RefObject<HTMLDivElement>,
  title: string,
  background: WhiteboardBackground,
) {
  const [copied, setCopied] = useState(false);

  const handleExportSnapshot = async () => {
    if (!containerRef.current) return;
    try {
      const dataUrl = await toPng(containerRef.current, {
        backgroundColor: background === 'blackboard' ? '#0f172a' : '#ffffff',
        quality: 0.95,
      });
      const link = document.createElement('a');
      link.download = `${title.replace(/\s+/g, '_')}_whiteboard.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export snapshot error', err);
    }
  };

  const handleCopyToClipboard = async () => {
    if (!containerRef.current) return;
    try {
      const dataUrl = await toPng(containerRef.current, {
        backgroundColor: background === 'blackboard' ? '#0f172a' : '#ffffff',
        quality: 0.95,
      });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy to clipboard failed', err);
    }
  };

  return { copied, handleExportSnapshot, handleCopyToClipboard };
}
