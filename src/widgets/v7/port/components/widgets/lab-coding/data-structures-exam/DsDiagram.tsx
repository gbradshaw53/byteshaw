/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';

// One small hand-built illustration per topic, matching that question's own
// worked example exactly (same values/labels used in modelAnswer/steps) —
// not a generic stock image, since a stack push/pop trace and a BST
// insertion look nothing alike and a single reusable diagram couldn't
// honestly represent both. Plain divs/flex + a little inline SVG for the
// two tree-shaped ones (precise node/edge positions are much easier to
// hand-place in SVG than fake with CSS borders) — no charting/diagram
// library, kept deliberately simple and static rather than animated.

const Cell: React.FC<{ children: React.ReactNode; highlight?: boolean; label?: string }> = ({ children, highlight, label }) => {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-xs font-mono font-black ${
        highlight ? 'bg-indigo-500/30 border-indigo-400 text-indigo-100' : 'bg-slate-800 border-slate-700 text-slate-200'
      }`}>
        {children}
      </div>
      {label && <span className="text-[9px] text-slate-400 font-bold uppercase">{label}</span>}
    </div>
  );
};

function StackDiagram() {
  return (
    <div className="flex items-start justify-center gap-8 flex-wrap py-2">
      <div className="flex flex-col items-center gap-1.5">
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Stack after reading "(a+("</span>
        {/* Plain top-to-bottom order (not flex-col-reverse) — the TOP
            label is a sibling of the highlighted cell in its own row, so
            it stays pinned next to whichever cell is actually highlighted
            as the top rather than drifting to wherever the box happens to
            end, which is what put "TOP" below the BOTTOM cell before. */}
        <div className="flex flex-col gap-1 p-2 bg-slate-950 rounded-lg border border-slate-800">
          <div className="flex items-center gap-2">
            <Cell highlight>(</Cell>
            <span className="text-[10px] text-indigo-300 font-bold whitespace-nowrap">&larr; TOP</span>
          </div>
          <Cell>(</Cell>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 max-w-[220px]">
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Remaining input: "b*c))"</span>
        <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-[11px] text-emerald-200 leading-relaxed">
          Next character is <code className="font-mono bg-emerald-900/50 px-1 rounded">)</code> &rarr; pop the top "(" off the stack. One "(" now remains.
        </div>
      </div>
    </div>
  );
}

function QueueDiagram() {
  const slots = ['B', 'C', '', '', 'A'];
  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Circular queue, capacity 5 — rear is at index 4</span>
      <div className="flex items-end gap-1.5">
        {slots.map((val, i) => (
          <Cell key={i} highlight={i === 4} label={`idx ${i}`}>{val || '·'}</Cell>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-1 text-[11px] text-indigo-300 font-mono font-bold">
        <span>rear = (4 + 1) MOD 5</span>
        <ArrowRight className="w-3.5 h-3.5" />
        <span className="text-emerald-300">0 (wraps to the front)</span>
      </div>
    </div>
  );
}

function LinkedListDiagram() {
  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="flex flex-col items-center gap-1">
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Before insertion</span>
        <div className="flex items-center gap-1">
          <Cell highlight>A</Cell>
          <ArrowRight className="w-4 h-4 text-slate-500" />
          <Cell>B</Cell>
        </div>
        <span className="text-[10px] text-indigo-300 font-bold">P &rarr; points to A</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">After inserting "X" after P</span>
        <div className="flex items-center gap-1">
          <Cell highlight>A</Cell>
          <div className="flex flex-col items-center">
            <span className="text-[9px] text-emerald-300 font-bold">2. P&rarr;next</span>
            <ArrowRight className="w-4 h-4 text-emerald-400" />
          </div>
          <Cell>
            <span className="text-emerald-300">X</span>
          </Cell>
          <div className="flex flex-col items-center">
            <span className="text-[9px] text-slate-400 font-bold">1. new&rarr;next</span>
            <ArrowRight className="w-4 h-4 text-slate-500" />
          </div>
          <Cell>B</Cell>
        </div>
      </div>
    </div>
  );
}

function TreeDiagram() {
  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Inserting 40 into the BST</span>
      <svg viewBox="0 0 220 130" className="w-56 h-32">
        <line x1="110" y1="25" x2="60" y2="70" stroke="#475569" strokeWidth="2" />
        <line x1="110" y1="25" x2="160" y2="70" stroke="#475569" strokeWidth="2" />
        <line x1="60" y1="70" x2="90" y2="110" stroke="#818cf8" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="110" cy="25" r="20" fill="#1e293b" stroke="#475569" strokeWidth="2" />
        <text x="110" y="30" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#e2e8f0">50</text>
        <circle cx="60" cy="70" r="20" fill="#1e293b" stroke="#475569" strokeWidth="2" />
        <text x="60" y="75" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#e2e8f0">30</text>
        <circle cx="160" cy="70" r="20" fill="#1e293b" stroke="#475569" strokeWidth="2" />
        <text x="160" y="75" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#e2e8f0">70</text>
        <circle cx="90" cy="110" r="18" fill="#312e81" stroke="#818cf8" strokeWidth="2" strokeDasharray="3 2" />
        <text x="90" y="115" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#c7d2fe">40</text>
      </svg>
      <p className="text-[11px] text-slate-300 text-center max-w-xs">
        40 &lt; 50 &rarr; go left. 40 &gt; 30 &rarr; go right. That slot is empty, so 40 is inserted there as the right child of 30.
      </p>
    </div>
  );
}

function TraversalDiagram() {
  const MiniTree = ({ labels, color }: { labels: [string, string, string]; color: string }) => (
    <svg viewBox="0 0 140 100" className="w-32 h-24">
      <line x1="70" y1="22" x2="35" y2="60" stroke="#475569" strokeWidth="2" />
      <line x1="70" y1="22" x2="105" y2="60" stroke="#475569" strokeWidth="2" />
      <circle cx="70" cy="22" r="16" fill="#1e293b" stroke={color} strokeWidth="2" />
      <text x="70" y="27" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#e2e8f0">{labels[0]}</text>
      <circle cx="35" cy="60" r="16" fill="#1e293b" stroke={color} strokeWidth="2" />
      <text x="35" y="65" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#e2e8f0">{labels[1]}</text>
      <circle cx="105" cy="60" r="16" fill="#1e293b" stroke={color} strokeWidth="2" />
      <text x="105" y="65" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#e2e8f0">{labels[2]}</text>
    </svg>
  );
  return (
    <div className="flex items-center justify-center gap-8 flex-wrap py-2">
      <div className="flex flex-col items-center gap-1">
        <span className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider">Pre-order: Node &rarr; Left &rarr; Right</span>
        <MiniTree labels={['1st', '2nd', '3rd']} color="#818cf8" />
      </div>
      <div className="flex flex-col items-center gap-1">
        <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">Post-order: Left &rarr; Right &rarr; Node</span>
        <MiniTree labels={['3rd', '1st', '2nd']} color="#34d399" />
      </div>
    </div>
  );
}

function HashTableDiagram() {
  const slots = ['', '', 'Alice', '', '', ''];
  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">"Ben" also hashes to index 2 — already occupied by "Alice"</span>
      <div className="flex items-end gap-1.5">
        {slots.map((val, i) => (
          <Cell key={i} highlight={i === 2 || i === 3} label={`idx ${i}`}>{val || '·'}</Cell>
        ))}
      </div>
      <div className="flex items-center gap-2 text-[11px] text-indigo-300 font-mono font-bold">
        <span>Linear probing:</span>
        <ArrowDown className="w-3.5 h-3.5" />
        <span className="text-emerald-300">"Ben" stored at index 3 instead</span>
      </div>
    </div>
  );
}

const DIAGRAMS: Record<string, React.ComponentType> = {
  stack: StackDiagram,
  queue: QueueDiagram,
  linkedList: LinkedListDiagram,
  tree: TreeDiagram,
  traversal: TraversalDiagram,
  hashTable: HashTableDiagram,
};

export function DsDiagram({ type }: { type: keyof typeof DIAGRAMS }) {
  const Diagram = DIAGRAMS[type];
  if (!Diagram) return null;
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 overflow-x-auto">
      <Diagram />
    </div>
  );
}
