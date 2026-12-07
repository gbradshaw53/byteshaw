/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  Laptop, Printer, Server, Monitor, HardDrive, Cpu, ArrowRight,
  Lock, AlertTriangle, Layers, Database, ShieldAlert, Wifi, Home, Building2,
  Clock, ShieldCheck, ShieldX, Radio, Eye, Camera, Car, HelpCircle, Binary
} from "lucide-react";

/**
 * 13. TCP/IP 4-Layer Stack Diagram (2023 Paper 1 Q2(a))
 */
export const TcpIpModelDiagram: React.FC<{ data?: any }> = () => (
  <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
    <div className="max-w-xs mx-auto space-y-2 text-center font-bold text-xs">
      <div className="p-3 bg-amber-500/10 border-2 border-dashed border-amber-500 text-amber-700 dark:text-amber-300 rounded-xl shadow-xs">
        [ 1. Application Layer ]
      </div>
      <div className="text-slate-400 text-xs">↓</div>
      <div className="p-3 bg-amber-500/10 border-2 border-dashed border-amber-500 text-amber-700 dark:text-amber-300 rounded-xl shadow-xs">
        [ 2. Transport Layer ]
      </div>
      <div className="text-slate-400 text-xs">↓</div>
      <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 rounded-xl shadow-xs">
        3. Internet Layer (IP)
      </div>
      <div className="text-slate-400 text-xs">↓</div>
      <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400 rounded-xl shadow-xs">
        4. Link / Network Interface Layer
      </div>
    </div>
  </div>
);

/**
 * 14. Maze Game Diagram (2023 Paper 1 Q4(f)) - Authentic Edexcel Exam Graphic
 */
export const MazeDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-white dark:bg-slate-950 rounded-2xl border-2 border-slate-300 dark:border-slate-700 text-center">
    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3">
      Figure: Maze Game for Decomposition &amp; Abstraction
    </div>
    <div className="inline-block p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative">
      <svg viewBox="0 0 240 240" className="w-52 h-52 select-none">
        {/* Entrance Arrow Bottom-Left */}
        <g transform="translate(10, 200)">
          <line x1="0" y1="0" x2="25" y2="0" stroke="#0f172a" strokeWidth="3" />
          <polygon points="25,-5 35,0 25,5" fill="#0f172a" />
        </g>
        
        {/* Exit Arrow Top-Right */}
        <g transform="translate(195, 25)">
          <line x1="0" y1="0" x2="25" y2="0" stroke="#0f172a" strokeWidth="3" />
          <polygon points="25,-5 35,0 25,5" fill="#0f172a" />
        </g>

        {/* Maze Outer & Inner Walls */}
        <g stroke="#0f172a" strokeWidth="6" strokeLinecap="square" fill="none">
          {/* Outer Border with gaps */}
          <line x1="50" y1="30" x2="190" y2="30" />
          <line x1="190" y1="45" x2="190" y2="210" />
          <line x1="190" y1="210" x2="50" y2="210" />
          <line x1="50" y1="185" x2="50" y2="30" />

          {/* Internal Maze Corridors */}
          <line x1="70" y1="50" x2="170" y2="50" />
          <line x1="70" y1="50" x2="70" y2="120" />
          <line x1="70" y1="120" x2="100" y2="120" />
          <line x1="90" y1="70" x2="150" y2="70" />
          <line x1="150" y1="70" x2="150" y2="100" />
          <line x1="120" y1="90" x2="120" y2="140" />
          <line x1="120" y1="140" x2="170" y2="140" />
          <line x1="170" y1="140" x2="170" y2="190" />
          <line x1="90" y1="140" x2="90" y2="190" />
          <line x1="90" y1="170" x2="140" y2="170" />
          <line x1="140" y1="170" x2="140" y2="190" />
        </g>
      </svg>
    </div>
  </div>
);

/**
 * 15. 3-Shade Pixel Graphic (2023 Paper 1 Q5(b)) - Authentic Exam Graphic
 */
export const Pixel3ShadeImageDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-white dark:bg-slate-950 rounded-2xl border-2 border-slate-300 dark:border-slate-700 text-center">
    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3">
      Figure: Original Graphic with 3 Colour Shades (Black, Grey, White)
    </div>
    <div className="inline-block p-3 bg-white dark:bg-slate-900 border-2 border-slate-400 rounded-xl shadow-md">
      <div className="grid grid-cols-11 grid-rows-5 gap-0.5 w-64 h-32">
        {/* Row 1: Black, 9x Grey, Black */}
        <div className="bg-slate-950" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-950" />
        
        {/* Row 2: Grey, Black, White, White, Black, White, White, Black, White, White, Grey */}
        <div className="bg-slate-400" /><div className="bg-slate-950" /><div className="bg-white border border-slate-200" /><div className="bg-white border border-slate-200" /><div className="bg-slate-950" /><div className="bg-white border border-slate-200" /><div className="bg-white border border-slate-200" /><div className="bg-slate-950" /><div className="bg-white border border-slate-200" /><div className="bg-white border border-slate-200" /><div className="bg-slate-400" />
        
        {/* Row 3: Grey, White, Black, White, White, Black, White, White, Black, White, Grey */}
        <div className="bg-slate-400" /><div className="bg-white border border-slate-200" /><div className="bg-slate-950" /><div className="bg-white border border-slate-200" /><div className="bg-white border border-slate-200" /><div className="bg-slate-950" /><div className="bg-white border border-slate-200" /><div className="bg-white border border-slate-200" /><div className="bg-slate-950" /><div className="bg-white border border-slate-200" /><div className="bg-slate-400" />
        
        {/* Row 4: Grey, White, White, Black, White, White, Black, White, White, Black, Grey */}
        <div className="bg-slate-400" /><div className="bg-white border border-slate-200" /><div className="bg-white border border-slate-200" /><div className="bg-slate-950" /><div className="bg-white border border-slate-200" /><div className="bg-white border border-slate-200" /><div className="bg-slate-950" /><div className="bg-white border border-slate-200" /><div className="bg-white border border-slate-200" /><div className="bg-slate-950" /><div className="bg-slate-400" />

        {/* Row 5: Black, 9x Grey, Black */}
        <div className="bg-slate-950" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-400" /><div className="bg-slate-950" />
      </div>
    </div>
  </div>
);

/**
 * 16. Trace Table Diagram (2022 Paper 1 Q5(c))
 */
export const TraceTableDiagram: React.FC<{ data?: { headers: string[]; rows: (string | number)[][] } }> = ({ data }) => {
  const headers = data?.headers || ['count', 'accept', 'reject', 'weight', 'Display'];
  const rows = data?.rows || [
    [0, 0, 0, 0, ''],
    [1, '', '', 404, ''],
    ['', 1, '', '', ''],
    [2, '', '', 393, ''],
    ['', '', 1, '', ''],
    [3, '', '', 395, ''],
    ['', 2, '', '', ''],
    [4, '', '', 405, ''],
    ['', 3, '', '', ''],
    ['', '', '', '', '3, 1']
  ];

  return (
    <div className="my-4 overflow-x-auto">
      <table className="min-w-full text-center border-collapse border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <thead className="bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
          <tr>
            {headers.map((h, idx) => (
              <th key={idx} className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className="p-2 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
                >
                  {cell !== '' ? cell : '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/**
 * 17. Knowledge Graph Card (2020 Paper 1 Q3(h))
 */
export const KnowledgeGraphDiagram: React.FC = () => (
  <div className="my-4 max-w-sm mx-auto p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md space-y-3 text-left font-sans">
    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
      <div>
        <h4 className="font-bold text-base text-slate-900 dark:text-slate-100">Pearson</h4>
        <span className="text-xs text-slate-500">Publishing company</span>
      </div>
      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-indigo-600">
        P
      </div>
    </div>
    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
      <p><strong>Website:</strong> pearson.com</p>
      <p><strong>CEO:</strong> John Fallon</p>
      <p><strong>Headquarters:</strong> London, United Kingdom</p>
      <p><strong>Founded:</strong> 1844</p>
    </div>
  </div>
);

/**
 * 18. Sound Graph Grid Diagram (2023 Paper 1 Q5(f))
 */
export const SoundGraphGridDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
      📊 10 Hz Sampled Signal Plot:
    </div>
    <div className="max-w-md mx-auto bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
      <div className="h-44 border-b-2 border-l-2 border-slate-700 relative grid grid-cols-10 grid-rows-6 gap-0">
        {Array.from({ length: 60 }).map((_, i) => (
          <div key={i} className="border-r border-t border-slate-100 dark:border-slate-800/60" />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-slate-400 mt-1">
        <span>0.0s</span>
        <span>Time (1.0s total at 10Hz)</span>
        <span>1.0s</span>
      </div>
    </div>
  </div>
);

