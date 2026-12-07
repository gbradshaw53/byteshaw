/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef, useState } from 'react';
import { CircleDot, Settings2, Play } from 'lucide-react';
import { CurriculumBlock, SpinnerWheelData } from '../../../types';

interface SpinnerWheelBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

const SLICE_COLORS = ['#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b'];
const SPIN_DURATION_MS = 3200;

function polarPoint(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/** A spinning prize wheel — same idea as a "Wheel of Names", drawn as a
 * plain SVG pie so it needs no external graphics library. Angle 0 is the
 * top (where the fixed pointer sits) and increases clockwise. */
export function SpinnerWheelBlock({ block, isTeacherMode, onUpdateBlock }: SpinnerWheelBlockProps) {
  const data: SpinnerWheelData = useMemo(() => block.spinnerWheelData || { title: 'Spin the Wheel', segments: [] }, [block.spinnerWheelData]);

  const [segmentsDraft, setSegmentsDraft] = useState(() => (data.segments || []).join('\n'));
  const [showEditor, setShowEditor] = useState((data.segments || []).length === 0);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = (updates: Partial<SpinnerWheelData>) => {
    onUpdateBlock({ ...block, spinnerWheelData: { ...data, ...updates } });
  };

  const saveSegments = () => {
    const parsed = segmentsDraft.split('\n').map((s) => s.trim()).filter(Boolean);
    persist({ segments: parsed });
    setShowEditor(false);
  };

  const segments = data.segments || [];
  const segAngle = segments.length > 0 ? 360 / segments.length : 0;

  const handleSpin = () => {
    if (segments.length === 0 || isSpinning) return;
    setIsSpinning(true);
    const winnerIdx = Math.floor(Math.random() * segments.length);
    const targetMod = (360 - (winnerIdx * segAngle + segAngle / 2)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    let delta = targetMod - currentMod;
    if (delta < 0) delta += 360;
    const newRotation = rotation + 5 * 360 + delta;
    setRotation(newRotation);

    if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
    spinTimeoutRef.current = setTimeout(() => {
      setIsSpinning(false);
      persist({ lastResult: segments[winnerIdx] });
    }, SPIN_DURATION_MS);
  };

  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 4;

  return (
    <div className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-rose-600 to-orange-500 text-white p-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <CircleDot className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wide text-rose-100 block leading-tight">Spinner Wheel</span>
            <span className="text-sm font-bold">{data.title || 'Spin the Wheel'}</span>
          </div>
        </div>
        {isTeacherMode && (
          <button
            type="button"
            onClick={() => setShowEditor((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5" /> {showEditor ? 'Hide Segments' : 'Edit Segments'}
          </button>
        )}
      </div>

      {isTeacherMode && showEditor && (
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-2.5">
          <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Wheel Segments (one per line)</label>
          <textarea
            value={segmentsDraft}
            onChange={(e) => setSegmentsDraft(e.target.value)}
            rows={6}
            placeholder={'Sequencing\nSelection\nIteration\n...'}
            className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={saveSegments}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black cursor-pointer transition-colors"
            >
              Save Segments
            </button>
          </div>
        </div>
      )}

      <div className="p-6 flex flex-col items-center gap-4">
        {segments.length === 0 ? (
          <p className="text-sm text-slate-400 italic py-8">
            {isTeacherMode ? 'Add wheel segments above to get started.' : 'This wheel hasn\'t been set up yet.'}
          </p>
        ) : (
          <>
            <div className="relative" style={{ width: size, height: size }}>
              {/* Fixed pointer */}
              <div className="absolute left-1/2 -translate-x-1/2 -top-1 z-10" style={{ width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '18px solid #1e293b' }} />
              <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                style={{ transform: `rotate(${rotation}deg)`, transition: isSpinning ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.12,0.67,0.1,1)` : 'none' }}
                className="drop-shadow-lg"
              >
                <circle cx={cx} cy={cy} r={r} fill="#0f172a" />
                {segments.map((label, i) => {
                  const startAngle = i * segAngle;
                  const endAngle = (i + 1) * segAngle;
                  const p1 = polarPoint(cx, cy, r - 3, startAngle);
                  const p2 = polarPoint(cx, cy, r - 3, endAngle);
                  const largeArc = segAngle > 180 ? 1 : 0;
                  const path = `M ${cx} ${cy} L ${p1.x} ${p1.y} A ${r - 3} ${r - 3} 0 ${largeArc} 1 ${p2.x} ${p2.y} Z`;
                  const labelPt = polarPoint(cx, cy, r * 0.62, startAngle + segAngle / 2);
                  return (
                    <g key={i}>
                      <path d={path} fill={SLICE_COLORS[i % SLICE_COLORS.length]} stroke="#0f172a" strokeWidth={1.5} />
                      <text
                        x={labelPt.x}
                        y={labelPt.y}
                        fill="#fff"
                        fontSize={segments.length > 8 ? 9 : 11}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${startAngle + segAngle / 2}, ${labelPt.x}, ${labelPt.y})`}
                      >
                        {label.length > 16 ? `${label.slice(0, 15)}…` : label}
                      </text>
                    </g>
                  );
                })}
                <circle cx={cx} cy={cy} r={14} fill="#1e293b" stroke="#f8fafc" strokeWidth={2} />
              </svg>
            </div>

            {isTeacherMode && (
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 disabled:opacity-50 text-white rounded-2xl text-sm font-black shadow-lg cursor-pointer transition-all"
              >
                <Play className="w-4 h-4" /> {isSpinning ? 'Spinning…' : 'Spin the Wheel'}
              </button>
            )}

            {data.lastResult && !isSpinning && (
              <div className="text-center">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Result</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">{data.lastResult}</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
