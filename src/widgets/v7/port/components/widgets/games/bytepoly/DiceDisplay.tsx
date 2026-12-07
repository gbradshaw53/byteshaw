/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { motion } from 'motion/react';

interface DiceDisplayProps {
  dice: [number, number];
  isRolling: boolean;
}

const PIP_LAYOUTS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

const FACE_ROTATIONS: Record<number, { rotateX: number; rotateY: number; rotateZ: number }> = {
  1: { rotateX: 0, rotateY: 0, rotateZ: 0 },
  2: { rotateX: -90, rotateY: 0, rotateZ: 0 },
  3: { rotateX: 0, rotateY: -90, rotateZ: 0 },
  4: { rotateX: 0, rotateY: 90, rotateZ: 0 },
  5: { rotateX: 90, rotateY: 0, rotateZ: 0 },
  6: { rotateX: 0, rotateY: 180, rotateZ: 0 },
};

const CUBE_SIZE = 38;
const HALF_SIZE = CUBE_SIZE / 2;

function DieFace({ value, transform }: { value: number; transform: string }) {
  const pips = PIP_LAYOUTS[value] || PIP_LAYOUTS[1];
  return (
    <div
      className="absolute inset-0 rounded-lg p-1 select-none flex items-center justify-center border border-slate-300/80"
      style={{
        width: `${CUBE_SIZE}px`,
        height: `${CUBE_SIZE}px`,
        transform,
        background: 'linear-gradient(145deg, #ffffff 0%, #f1f5f9 60%, #e2e8f0 100%)',
        boxShadow: 'inset 0 1px 2px rgba(255, 255, 255, 0.9), inset 0 -2px 3px rgba(15, 23, 42, 0.18)',
      }}
    >
      <div className="w-full h-full grid grid-cols-3 grid-rows-3 items-center justify-items-center">
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const hasPip = pips.some(([pr, pc]) => pr === r && pc === c);
            if (!hasPip) return <div key={`${r}-${c}`} className="w-1.5 h-1.5" />;
            const isAceCenter = value === 1 && r === 1 && c === 1;
            return (
              <div
                key={`${r}-${c}`}
                className={`w-1.5 h-1.5 rounded-full ${isAceCenter ? 'bg-rose-600 ring-1 ring-rose-400/40' : 'bg-slate-900 ring-1 ring-slate-800/60'}`}
                style={{ boxShadow: 'inset 0 1.5px 2px rgba(0,0,0,0.85), 0 0.5px 1px rgba(255,255,255,0.7)' }}
              />
            );
          }),
        )}
      </div>
      <div className="absolute top-0.5 left-1 right-1 h-2 rounded-t bg-gradient-to-b from-white/70 to-transparent pointer-events-none" />
    </div>
  );
}

function ThreeDCubeDie({ value, isRolling, index }: { value: number; isRolling: boolean; index: number }) {
  const targetRotation = useMemo(() => FACE_ROTATIONS[value] || FACE_ROTATIONS[1], [value]);

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none"
      style={{ width: `${CUBE_SIZE + 12}px`, height: `${CUBE_SIZE + 16}px`, perspective: '600px' }}
    >
      <motion.div
        animate={
          isRolling
            ? { rotateX: [0, 360, 720, 1080], rotateY: [0, -360, -720, -1080], rotateZ: [0, 90, 180, 270, 360], y: [0, -24, 4, -14, 0], scale: [1, 1.15, 0.95, 1.08, 1] }
            : { rotateX: targetRotation.rotateX, rotateY: targetRotation.rotateY, rotateZ: targetRotation.rotateZ, y: 0, scale: 1 }
        }
        transition={
          isRolling
            ? { duration: 0.65, repeat: Infinity, ease: 'linear', delay: index * 0.08 }
            : { duration: 0.55, ease: [0.18, 0.89, 0.32, 1.25] }
        }
        className="relative"
        style={{ width: `${CUBE_SIZE}px`, height: `${CUBE_SIZE}px`, transformStyle: 'preserve-3d' }}
      >
        <DieFace value={1} transform={`rotateY(0deg) translateZ(${HALF_SIZE}px)`} />
        <DieFace value={6} transform={`rotateY(180deg) translateZ(${HALF_SIZE}px)`} />
        <DieFace value={2} transform={`rotateX(90deg) translateZ(${HALF_SIZE}px)`} />
        <DieFace value={5} transform={`rotateX(-90deg) translateZ(${HALF_SIZE}px)`} />
        <DieFace value={3} transform={`rotateY(90deg) translateZ(${HALF_SIZE}px)`} />
        <DieFace value={4} transform={`rotateY(-90deg) translateZ(${HALF_SIZE}px)`} />
      </motion.div>
      <motion.div
        animate={
          isRolling
            ? { scaleX: [1, 0.5, 1.3, 0.7, 1], scaleY: [1, 0.45, 1.2, 0.65, 1], opacity: [0.6, 0.15, 0.85, 0.3, 0.6] }
            : { scaleX: 1, scaleY: 1, opacity: 0.65 }
        }
        transition={isRolling ? { duration: 0.65, repeat: Infinity, ease: 'linear', delay: index * 0.08 } : { duration: 0.45, ease: 'easeOut' }}
        className="w-7 h-1.5 rounded-full bg-black/80 blur-[2px] mt-1 pointer-events-none"
      />
    </div>
  );
}

/** A real 3D pip-dice pair, tumbling while rolling and settling on the face
 * matching `dice` once the roll lands. */
export function DiceDisplay({ dice, isRolling }: DiceDisplayProps) {
  const isDoubles = dice[0] === dice[1];
  const total = dice[0] + dice[1];

  return (
    <div className="flex items-center justify-center gap-2.5 select-none">
      <ThreeDCubeDie value={dice[0]} isRolling={isRolling} index={0} />
      <span className="text-slate-400 font-black text-base font-mono">+</span>
      <ThreeDCubeDie value={dice[1]} isRolling={isRolling} index={1} />
      <div className="text-left ml-1.5 flex flex-col justify-center">
        <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 font-mono">Total</span>
        <div className="flex items-baseline gap-1">
          <span className="text-base sm:text-lg font-black font-mono text-cyan-300">{total}</span>
        </div>
        {isDoubles && !isRolling && (
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-[8.5px] font-black uppercase font-mono tracking-wider text-amber-300 bg-amber-950/80 border border-amber-500/50 px-1.5 py-0.2 rounded shadow-sm animate-pulse inline-block mt-0.5"
          >
            DOUBLES!
          </motion.span>
        )}
      </div>
    </div>
  );
}
