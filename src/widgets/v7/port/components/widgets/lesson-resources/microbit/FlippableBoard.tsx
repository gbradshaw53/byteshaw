import React from 'react';
import { motion } from 'motion/react';
import { RotateCw } from 'lucide-react';
import { useMicroBitFullscreen, useBoardScale } from './microbitFullscreen';

interface Props {
  currentSide: 'front' | 'back';
  onFlip: () => void;
  labelClassName: string;
  buttonClassName: string;
  frontLabel: string;
  backLabel: string;
  renderFrontOverlay: () => React.ReactNode;
  renderBackOverlay: () => React.ReactNode;
  footerHint?: React.ReactNode;
}

export function FlippableBoard({
  currentSide,
  onFlip,
  labelClassName,
  buttonClassName,
  frontLabel,
  backLabel,
  renderFrontOverlay,
  renderBackOverlay,
  footerHint,
}: Props) {
  const isFullscreen = useMicroBitFullscreen();
  // CSS zoom (not transform) so the hotspots stay exactly on their parts and
  // drag-and-drop hit-testing still lines up.
  const zoom = useBoardScale(isFullscreen);
  return (
    <div className={`${isFullscreen ? 'lg:col-span-8' : 'lg:col-span-7'} bg-slate-900 border-4 border-slate-800 rounded-3xl p-6 flex flex-col items-center justify-between relative shadow-2xl overflow-hidden min-h-[460px]`}>
      {/* Background subtle grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>

      {/* Top Bar: Flip & Side Indicator */}
      <div className="w-full flex items-center justify-between z-10 mb-4">
        <span className={`text-xs font-black uppercase tracking-wider flex items-center gap-1.5 px-3 py-1 rounded-full ${labelClassName}`}>
          {currentSide === 'front' ? frontLabel : backLabel}
        </span>
        <button
          onClick={onFlip}
          className={`inline-flex items-center gap-2 text-white text-xs font-extrabold px-4 py-2 rounded-xl shadow-lg transition-transform active:scale-95 cursor-pointer ${buttonClassName}`}
        >
          <RotateCw className="w-4 h-4 animate-spin-slow" />
          Flip to {currentSide === 'front' ? 'Back' : 'Front'}
        </button>
      </div>

      {/* Micro:bit Image Stage with Interactive Overlay */}
      <div className="relative w-full max-w-[420px] aspect-[4/3] flex items-center justify-center my-auto z-10" style={{ perspective: 1200, zoom }}>
        <motion.div
          initial={false}
          animate={{ rotateY: currentSide === 'front' ? 0 : 180 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-full h-full flex items-center justify-center"
        >
          {/* Front Side */}
          <div className="absolute inset-0 flex items-center justify-center" style={{ backfaceVisibility: 'hidden', pointerEvents: currentSide === 'front' ? 'auto' : 'none' }}>
            <img
              src="/v7/microbit-front.jpg"
              alt="micro:bit Front"
              className="max-h-[340px] w-auto object-contain rounded-2xl shadow-2xl border-2 border-slate-700 bg-black/40 p-2"
            />
            {renderFrontOverlay()}
          </div>

          {/* Back Side */}
          <div className="absolute inset-0 flex items-center justify-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', pointerEvents: currentSide === 'back' ? 'auto' : 'none' }}>
            <img
              src="/v7/microbit-back.jpg"
              alt="micro:bit Back"
              className="max-h-[340px] w-auto object-contain rounded-2xl shadow-2xl border-2 border-slate-700 bg-black/40 p-2"
            />
            {renderBackOverlay()}
          </div>
        </motion.div>
      </div>

      {footerHint && (
        <div className="w-full text-center z-10 mt-3">
          {footerHint}
        </div>
      )}
    </div>
  );
}
