import React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, ShieldAlert, CheckCircle2, Terminal } from 'lucide-react';

interface ThemedDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'alert' | 'confirm';
  severity?: 'info' | 'error' | 'success';
  onClose: (confirmed: boolean) => void;
}

export function ThemedDialog({
  isOpen,
  title,
  message,
  type,
  severity = 'info',
  onClose,
}: ThemedDialogProps) {
  if (!isOpen) return null;

  const getHeaderStyle = () => {
    switch (severity) {
      case 'error':
        return {
          border: 'border-red-500/30',
          text: 'text-red-400',
          bg: 'bg-red-500/10',
          glow: 'shadow-[0_0_20px_rgba(239,68,68,0.15)]',
          icon: <ShieldAlert className="text-red-500 animate-pulse" size={20} />,
        };
      case 'success':
        return {
          border: 'border-[#39ff14]/30',
          text: 'text-[#39ff14]',
          bg: 'bg-[#39ff14]/10',
          glow: 'shadow-[0_0_20px_rgba(57,255,20,0.15)]',
          icon: <CheckCircle2 className="text-[#39ff14] animate-bounce" size={20} />,
        };
      default:
        return {
          border: 'border-amber-500/30',
          text: 'text-amber-400',
          bg: 'bg-amber-500/10',
          glow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]',
          icon: <AlertTriangle className="text-amber-500" size={20} />,
        };
    }
  };

  const style = getHeaderStyle();

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div 
        className={`w-full max-w-md bg-[#09090b] border-2 ${style.border} rounded-sm overflow-hidden p-6 relative ${style.glow} border-t-4`}
        style={{ borderTopColor: severity === 'error' ? '#ef4444' : severity === 'success' ? '#39ff14' : '#f59e0b' }}
      >
        <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-5" />
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-stripes opacity-15" />

        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4 font-mono text-[9px] text-white/40 tracking-widest">
          <span className="flex items-center gap-1">
            <Terminal size={10} className="text-white/30" />
            CORE INTERRUPT MODULE
          </span>
          <span>SECURE_LINK // V2.2</span>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-sm ${style.bg} border border-white/5`}>
              {style.icon}
            </div>
            <div>
              <h3 className={`text-sm font-black uppercase tracking-wider font-mono ${style.text}`}>
                {title}
              </h3>
              <p className="text-[10px] font-mono text-white/30 uppercase tracking-tight">
                System Acknowledgment Required
              </p>
            </div>
          </div>

          <div className="bg-[#111114] border border-white/5 rounded-sm p-4 text-xs font-mono text-white/80 leading-relaxed whitespace-pre-wrap uppercase select-none">
            {message}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-5 pt-3 border-t border-white/5">
          {type === 'confirm' ? (
            <>
              <button
                id="themed-dialog-cancel"
                onClick={() => onClose(false)}
                className="px-4 py-2 bg-transparent hover:bg-white/5 text-white/50 hover:text-white border border-white/10 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider transition duration-150 cursor-pointer"
              >
                ABORT / NO
              </button>
              <button
                id="themed-dialog-confirm"
                onClick={() => onClose(true)}
                className="px-5 py-2 bg-[#39ff14] hover:bg-white text-black font-extrabold rounded-sm text-[10px] font-mono uppercase tracking-widest transition duration-150 cursor-pointer shadow-[0_0_15px_rgba(57,255,20,0.2)]"
              >
                CONFIRM OVERRIDE / YES
              </button>
            </>
          ) : (
            <button
              id="themed-dialog-ok"
              onClick={() => onClose(true)}
              className="w-full px-4 py-2.5 bg-[#39ff14]/10 hover:bg-[#39ff14] text-[#39ff14] hover:text-black border border-[#39ff14]/30 hover:border-transparent font-black rounded-sm text-[10px] font-mono uppercase tracking-widest transition duration-150 cursor-pointer"
            >
              ACKNOWLEDGE / CONTINUE
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
