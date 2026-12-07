import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RefreshCcw } from 'lucide-react';
import { MICROBIT_COMPONENTS, ComponentInfo } from './microbitComponents';
import { FlippableBoard } from './FlippableBoard';
import { useMicroBitData } from './useMicroBitData';
import { useMicroBitFullscreen } from './microbitFullscreen';

interface Props {
  data: ReturnType<typeof useMicroBitData>;
}

/**
 * Drag uses pointer events rather than HTML5 drag-and-drop: native DnD
 * doesn't work on touch screens (iPads, touch Chromebooks), and the 3D
 * flipping board confused its drop targeting. A drag finds the drop zone
 * under the finger/cursor with elementFromPoint. A plain tap on the label
 * "picks it up" instead, then a tap on a drop zone places it.
 */
export function QuizGameTab({ data }: Props) {
  const {
    currentSide, setCurrentSide, gameScore, activeTargetComponent, gameFeedback,
    gameCompleted, handleGameDrop, startChallenge, firstTry, markStatus, bestMark,
  } = data;

  const isFullscreen = useMicroBitFullscreen();
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [picked, setPicked] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const start = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const zoneAt = (x: number, y: number): ComponentInfo | null => {
    const el = document.elementFromPoint(x, y)?.closest('[data-mb-drop]') as HTMLElement | null;
    const id = el?.dataset.mbDrop;
    return id ? MICROBIT_COMPONENTS.find((c) => c.id === id) || null : null;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 6) { s.moved = true; setPicked(false); }
    if (s.moved) {
      setDrag({ x: e.clientX, y: e.clientY });
      setHoverId(zoneAt(e.clientX, e.clientY)?.id || null);
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    setDrag(null);
    setHoverId(null);
    if (!s) return;
    if (!s.moved) { setPicked((p) => !p); return; }
    const comp = zoneAt(e.clientX, e.clientY);
    if (comp) handleGameDrop(comp);
  };
  const onPointerCancel = () => { start.current = null; setDrag(null); setHoverId(null); };

  const renderDropZones = (side: 'front' | 'back') =>
    MICROBIT_COMPONENTS.filter((c) => c.side === side).map((comp) => {
      const hot = hoverId === comp.id;
      return (
        <button
          type="button"
          key={comp.id}
          data-mb-drop={comp.id}
          onClick={() => { if (picked) { setPicked(false); handleGameDrop(comp); } }}
          style={{ left: `${comp.x}%`, top: `${comp.y}%` }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-2 border-dashed transition-all z-20 flex items-center justify-center ${
            hot ? 'border-yellow-300 bg-yellow-300/40 scale-125' : picked || drag ? 'border-white bg-white/20 animate-pulse cursor-pointer' : 'border-white/50 hover:border-white hover:bg-white/20'
          }`}
          aria-label="Drop zone"
        >
          <span className={`w-2.5 h-2.5 rounded-full ${hot ? 'bg-yellow-300' : 'bg-white opacity-50'}`} />
        </button>
      );
    });

  return (
    <div className={`bg-gradient-to-br from-indigo-50 via-purple-50 to-fuchsia-50 border-2 border-indigo-200 rounded-3xl p-6 shadow-xl mx-auto space-y-6 ${isFullscreen ? '' : 'max-w-5xl'}`}>
      <div className="text-center space-y-2">
        <span className="text-xs font-black uppercase text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full">
          Interactive Quiz Challenge 🎮
        </span>
        <h3 className="text-2xl font-black text-slate-900 tracking-tight">
          Drag the label to the correct micro:bit component!
        </h3>
        <p className="text-xs font-semibold text-slate-600">
          Score: <span className="text-indigo-600 font-black text-base">{gameScore}</span> / 5 correct · <span className="text-indigo-600 font-black">{firstTry}</span> right first time{bestMark !== null ? ` · best ${bestMark} / 5` : ''}
        </p>
      </div>

      {!gameCompleted ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <FlippableBoard
            currentSide={currentSide}
            onFlip={() => setCurrentSide(currentSide === 'front' ? 'back' : 'front')}
            labelClassName="text-indigo-400 bg-indigo-950/60 border border-indigo-800/60"
            buttonClassName="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
            frontLabel="🌟 Front View"
            backLabel="🔧 Back View"
            renderFrontOverlay={() => renderDropZones('front')}
            renderBackOverlay={() => renderDropZones('back')}
          />

          <div className={`${isFullscreen ? 'lg:col-span-4' : 'lg:col-span-5'} bg-white border-2 border-indigo-200 rounded-3xl p-6 shadow-lg space-y-6 flex flex-col justify-center`}>
            <div className="bg-indigo-950 text-white p-6 rounded-2xl shadow-inner space-y-2">
              <span className="text-[10px] font-black uppercase text-indigo-400 tracking-wider">Target Clue:</span>
              <p className={`${isFullscreen ? 'text-lg' : 'text-sm'} font-bold text-indigo-100 leading-relaxed`}>
                "{activeTargetComponent.description}"
              </p>
              <span className="inline-block text-[10px] bg-indigo-900 text-indigo-300 px-2 py-0.5 rounded font-mono">
                Located on the: {activeTargetComponent.side.toUpperCase()}
              </span>
            </div>

            {gameFeedback && (
              <div className={`p-3 rounded-xl text-xs font-black text-center ${
                gameFeedback.includes('Correct') ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 animate-pulse' : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}>
                {gameFeedback}
              </div>
            )}

            <div
              role="button"
              tabIndex={0}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPicked((p) => !p); } }}
              style={{ touchAction: 'none', opacity: drag ? 0.4 : 1 }}
              className={`select-none text-white ${isFullscreen ? 'p-6 text-xl' : 'p-4'} rounded-2xl shadow-lg font-bold text-center border-2 transition-colors ${
                picked ? 'bg-yellow-500 border-yellow-300 ring-4 ring-yellow-300/50 cursor-pointer' : 'bg-indigo-600 border-indigo-400 hover:bg-indigo-500 cursor-grab active:cursor-grabbing'
              }`}
            >
              <div className="text-xs uppercase tracking-wider text-white/80 mb-1">
                {picked ? '👆 Now tap the right spot on the board' : '🖐️ Drag me (or tap, then tap the board)'}
              </div>
              {activeTargetComponent.name}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border-2 border-emerald-300 rounded-3xl p-8 shadow-xl space-y-6 max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl shadow-inner">
            🏆
          </div>
          <div className="space-y-2">
            <h4 className="text-xl font-black text-slate-900">Outstanding Work!</h4>
            <p className="text-xs text-slate-600 font-medium">
              You successfully mastered all micro:bit components and earned 10 reward points for your class profile!
            </p>
          </div>
          <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4 space-y-1">
            <span className="block text-[10px] font-black uppercase tracking-wider text-indigo-500">Right first time</span>
            <span className="block text-3xl font-black text-indigo-700">{firstTry} / 5</span>
            <span className="block text-[11px] font-bold text-slate-500">
              {markStatus === 'saving' ? 'Saving to your teacher’s Markbook…'
                : markStatus === 'saved' ? '✓ Saved to your teacher’s Markbook'
                  : markStatus === 'kept' ? `Your best score of ${bestMark} / 5 is kept in the Markbook`
                    : markStatus === 'error' ? '⚠️ Couldn’t save your score - check you’re signed in and play again'
                      : ''}
            </span>
          </div>
          <button
            onClick={startChallenge}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-black shadow-lg transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          >
            <RefreshCcw className="w-4 h-4" /> Play Again
          </button>
        </div>
      )}

      {/* Floating label that follows the pointer while dragging */}
      {drag && createPortal(
        <div className="fixed z-[100010] pointer-events-none -translate-x-1/2 -translate-y-1/2 bg-indigo-600 text-white text-xs font-black px-3 py-2 rounded-xl shadow-2xl border-2 border-indigo-300"
          style={{ left: drag.x, top: drag.y }}>
          {activeTargetComponent.name}
        </div>
      , document.body)}
    </div>
  );
}
