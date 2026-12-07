/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface Box {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  pentagon?: boolean;
}

// Layout mirrors the standard GCSE "inside the CPU" diagram: clock feeding
// the Control Unit, PC/MAR/MDR/CIR moving an instruction in from memory,
// and ALU/Decoder/Accumulator carrying it out — connected by the lines
// below, with the three buses running out to Main Memory on the right.
const BOXES: Box[] = [
  { id: 'clock', label: 'System Clock\nPulse', x: 10, y: 150, w: 100, h: 70 },
  { id: 'pc', label: 'Program\nCounter (PC)', x: 150, y: 20, w: 130, h: 60 },
  { id: 'mar', label: 'Memory Address\nRegister (MAR)', x: 320, y: 20, w: 130, h: 60 },
  { id: 'cu', label: 'Control Unit', x: 150, y: 150, w: 130, h: 70 },
  { id: 'mdr', label: 'Memory Data\nRegister (MDR)', x: 320, y: 150, w: 130, h: 70 },
  { id: 'acc', label: 'Accumulator\n& other Registers', x: 150, y: 290, w: 130, h: 70 },
  { id: 'cir', label: 'Current Instruction\nRegister (CIR)', x: 320, y: 290, w: 130, h: 70 },
  { id: 'alu', label: 'Arithmetic &\nLogic Unit (ALU)', x: 150, y: 420, w: 130, h: 70, pentagon: true },
  { id: 'decoder', label: 'Decoder', x: 320, y: 420, w: 130, h: 70 },
];

const CONNECTIONS: [string, string][] = [
  ['pc', 'mar'],
  ['pc', 'cu'],
  ['clock', 'cu'],
  ['cu', 'mdr'],
  ['cu', 'acc'],
  ['mdr', 'cir'],
  ['acc', 'alu'],
  ['cir', 'decoder'],
  ['alu', 'decoder'],
];

function centerOf(box: Box) {
  return { cx: box.x + box.w / 2, cy: box.y + box.h / 2 };
}

// Fat "block arrow" shapes (a rectangular shaft plus a triangular head),
// built as plain polygons rather than SVG line-markers — markers scale
// with stroke width by default, which made the first version's arrowheads
// balloon to several times the size of the line itself. A polygon's size
// never depends on anything else, so what's drawn is exactly what's asked
// for.
function rightArrow(x1: number, x2: number, yMid: number, thickness: number): string {
  const headLen = 22;
  const halfShaft = thickness / 2;
  const halfHead = thickness / 2 + 10;
  const shaftEnd = x2 - headLen;
  return [
    [x1, yMid - halfShaft], [shaftEnd, yMid - halfShaft], [shaftEnd, yMid - halfHead],
    [x2, yMid],
    [shaftEnd, yMid + halfHead], [shaftEnd, yMid + halfShaft], [x1, yMid + halfShaft],
  ].map((p) => p.join(',')).join(' ');
}

function doubleArrow(x1: number, x2: number, yMid: number, thickness: number): string {
  const headLen = 22;
  const halfShaft = thickness / 2;
  const halfHead = thickness / 2 + 10;
  const leftHeadEnd = x1 + headLen;
  const rightHeadStart = x2 - headLen;
  return [
    [x1, yMid],
    [leftHeadEnd, yMid - halfHead], [leftHeadEnd, yMid - halfShaft], [rightHeadStart, yMid - halfShaft], [rightHeadStart, yMid - halfHead],
    [x2, yMid],
    [rightHeadStart, yMid + halfHead], [rightHeadStart, yMid + halfShaft], [leftHeadEnd, yMid + halfShaft], [leftHeadEnd, yMid + halfHead],
  ].map((p) => p.join(',')).join(' ');
}

const BUS_X1 = 470; // a clear 20px gap from the CPU boundary at x=450
const BUS_X2 = 620; // Main Memory's left edge

/** A real, labelled CPU/Memory architecture diagram, matching the standard
 * GCSE "inside the CPU" diagram (PC/MAR/CU/MDR/ACC/CIR/ALU/Decoder wired
 * together, three colour-coded buses out to Main Memory) rather than a
 * simplified stand-in — the walkthrough's first version was all text and
 * buttons with no real graphics at all. Hand-built as SVG (same approach
 * VonNeumannWidget.tsx already uses for its own schematic) so it stays
 * crisp at any size with no separate image asset to manage. */
export function CpuArchitectureDiagram({
  selectedId,
  matchedIds,
  onSelectPart,
  values,
  activeId,
  labelZhById,
}: {
  selectedId?: string | null;
  matchedIds?: Set<string>;
  onSelectPart?: (id: string) => void;
  /** Live register contents to display under a box's label — used by
   * CpuFetchExecuteSimulator.tsx to show the same diagram actually running
   * a fetch-execute cycle, rather than a second, differently-styled widget. */
  values?: Partial<Record<string, string | number>>;
  /** The part currently doing something in a running simulation — drawn
   * with the same highlight ring as a tapped/selected part in the matching
   * activity, since both mean "look here right now". */
  activeId?: string | null;
  /** Chinese Support: a Chinese translation appended as an extra, smaller,
   * gold-coloured line under a box's English label — CPU_COMPONENT_LABELS_ZH
   * in cpuWalkthroughContent.ts. Omit entirely to render English-only. */
  labelZhById?: Record<string, string>;
}) {
  return (
    <div className="w-full overflow-x-auto">
    <svg viewBox="0 0 700 520" className="w-full h-auto select-none mx-auto block" style={{ minWidth: 600, maxWidth: 760 }} role="img" aria-label="Diagram of the CPU's internal components connected to Main Memory by three buses">
      {/* Connecting lines between CPU parts, drawn first so boxes sit on top
          — each carries a small glowing pulse looping along it, staggered
          per line, so the diagram reads as "signals moving between
          components" rather than a static wiring plan. */}
      {CONNECTIONS.map(([fromId, toId], i) => {
        const from = BOXES.find((b) => b.id === fromId)!;
        const to = BOXES.find((b) => b.id === toId)!;
        const a = centerOf(from);
        const b = centerOf(to);
        return (
          <g key={`${fromId}-${toId}`}>
            <line x1={a.cx} y1={a.cy} x2={b.cx} y2={b.cy} stroke="#475569" strokeWidth={3} />
            <circle r={4.5} fill="#7dd3fc">
              <animateMotion dur="2.2s" repeatCount="indefinite" begin={`${i * 0.22}s`} path={`M ${a.cx},${a.cy} L ${b.cx},${b.cy}`} />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="2.2s" repeatCount="indefinite" begin={`${i * 0.22}s`} />
            </circle>
          </g>
        );
      })}

      {BOXES.map((box) => {
        const isMatched = matchedIds?.has(box.id);
        const isSelected = selectedId === box.id || activeId === box.id;
        const value = values?.[box.id];
        const { cx, cy } = centerOf(box);
        const fill = isMatched ? '#064e3b' : isSelected ? '#312e81' : '#1e293b';
        const stroke = isSelected ? '#facc15' : isMatched ? '#10b981' : '#64748b';
        // Values push the label up to make room, rather than overlapping it.
        const zhLabel = labelZhById?.[box.id];
        const labelLines = zhLabel ? [...box.label.split('\n'), zhLabel] : box.label.split('\n');
        const labelYOffset = value !== undefined ? (zhLabel ? -14 : -8) : (zhLabel ? -6 : 0);
        return (
          <g
            key={box.id}
            onClick={() => !isMatched && onSelectPart?.(box.id)}
            style={{ cursor: onSelectPart && !isMatched ? 'pointer' : 'default' }}
          >
            {box.pentagon ? (
              <polygon
                points={`${box.x},${box.y} ${box.x + box.w},${box.y} ${box.x + box.w},${box.y + box.h * 0.6} ${cx},${box.y + box.h} ${box.x},${box.y + box.h * 0.6}`}
                fill={fill} stroke={stroke} strokeWidth={isSelected ? 3.5 : 2}
              />
            ) : (
              <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={8} fill={fill} stroke={stroke} strokeWidth={isSelected ? 3.5 : 2} />
            )}
            {labelLines.map((line, i, arr) => {
              const isZhLine = !!zhLabel && i === arr.length - 1;
              return (
                <text
                  key={i}
                  x={cx}
                  y={cy + labelYOffset + (i - (arr.length - 1) / 2) * (isZhLine ? 15 : 14) + 4}
                  fontSize={isZhLine ? 11.5 : 13}
                  fontWeight={isZhLine ? 600 : 700}
                  fill={isZhLine ? '#fcd34d' : isMatched ? '#6ee7b7' : '#e2e8f0'}
                  textAnchor="middle"
                >
                  {line}
                </text>
              );
            })}
            {value !== undefined && (
              <text x={cx} y={box.y + box.h - 8} fontSize={14} fontWeight={900} fontFamily="monospace" fill="#fde047" textAnchor="middle">
                {value}
              </text>
            )}
          </g>
        );
      })}

      {/* Address Bus — MAR to Memory, one direction */}
      <polygon points={rightArrow(BUS_X1, BUS_X2, 50, 16)} fill="#ef4444" />
      <text x={(BUS_X1 + BUS_X2) / 2} y={34} fontSize={14} fill="#fca5a5" textAnchor="middle" fontWeight={700}>Address Bus</text>
      <circle r={5} fill="#fecaca">
        <animateMotion dur="1.4s" repeatCount="indefinite" path={`M ${BUS_X1},50 L ${BUS_X2 - 24},50`} />
      </circle>

      {/* Data Bus — MDR to/from Memory, both directions: one pulse each way */}
      <polygon points={doubleArrow(BUS_X1, BUS_X2, 185, 16)} fill="#22c55e" />
      <text x={(BUS_X1 + BUS_X2) / 2} y={169} fontSize={14} fill="#86efac" textAnchor="middle" fontWeight={700}>Data Bus</text>
      <circle r={5} fill="#bbf7d0">
        <animateMotion dur="1.4s" repeatCount="indefinite" path={`M ${BUS_X1 + 24},185 L ${BUS_X2 - 24},185`} />
      </circle>
      <circle r={5} fill="#bbf7d0">
        <animateMotion dur="1.4s" repeatCount="indefinite" begin="0.7s" path={`M ${BUS_X2 - 24},185 L ${BUS_X1 + 24},185`} />
      </circle>

      {/* Control Bus — from the Control Unit, routed through the gap below
          the CU/MDR row so it never crosses another box, ending at Memory */}
      <rect x={272} y={185} width={16} height={70} fill="#3b82f6" />
      <polygon points={rightArrow(280, BUS_X2, 255, 16)} fill="#3b82f6" />
      <text x={(BUS_X1 + BUS_X2) / 2} y={239} fontSize={14} fill="#93c5fd" textAnchor="middle" fontWeight={700}>Control Bus</text>
      <circle r={5} fill="#bfdbfe">
        <animateMotion dur="1.4s" repeatCount="indefinite" path={`M 280,185 L 280,255 L ${BUS_X2 - 24},255`} />
      </circle>

      {/* Main Memory */}
      <rect x={620} y={20} width={70} height={280} rx={10} fill="#111827" stroke="#6366f1" strokeWidth={2.5} />
      <text x={655} y={140} fontSize={14} fontWeight={700} fill="#c7d2fe" textAnchor="middle" transform="rotate(90 655 140)">Main Memory (RAM)</text>
    </svg>
    </div>
  );
}
