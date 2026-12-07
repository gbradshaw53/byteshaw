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
 * 1. Playing Cards Diagram (2021 Paper 1 Q3(f))
 */
export const PlayingCardsDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3">
      🃏 Figure: Four Playing Cards for Computer Abstraction
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto">
      <div className="aspect-[2.5/3.5] bg-white rounded-xl border-2 border-slate-300 shadow-md p-3 flex flex-col justify-between text-red-600 font-serif select-none hover:scale-105 transition-transform">
        <div className="text-left font-bold leading-none">
          <div className="text-lg">A</div>
          <div className="text-xs">♥</div>
        </div>
        <div className="text-3xl text-center">♥</div>
        <div className="text-right font-bold leading-none rotate-180">
          <div className="text-lg">A</div>
          <div className="text-xs">♥</div>
        </div>
      </div>

      <div className="aspect-[2.5/3.5] bg-white rounded-xl border-2 border-slate-300 shadow-md p-3 flex flex-col justify-between text-slate-900 font-serif select-none hover:scale-105 transition-transform">
        <div className="text-left font-bold leading-none">
          <div className="text-lg">Q</div>
          <div className="text-xs">♠</div>
        </div>
        <div className="text-center">
          <div className="inline-block p-1.5 border border-slate-300 rounded bg-slate-50">
            <span className="text-xl">👸♠</span>
          </div>
        </div>
        <div className="text-right font-bold leading-none rotate-180">
          <div className="text-lg">Q</div>
          <div className="text-xs">♠</div>
        </div>
      </div>

      <div className="aspect-[2.5/3.5] bg-white rounded-xl border-2 border-slate-300 shadow-md p-3 flex flex-col justify-between text-slate-900 font-serif select-none hover:scale-105 transition-transform">
        <div className="text-left font-bold leading-none">
          <div className="text-lg">4</div>
          <div className="text-xs">♣</div>
        </div>
        <div className="grid grid-cols-2 gap-1 text-center text-sm px-2">
          <span>♣</span><span>♣</span><span>♣</span><span>♣</span>
        </div>
        <div className="text-right font-bold leading-none rotate-180">
          <div className="text-lg">4</div>
          <div className="text-xs">♣</div>
        </div>
      </div>

      <div className="aspect-[2.5/3.5] bg-white rounded-xl border-2 border-slate-300 shadow-md p-3 flex flex-col justify-between text-red-600 font-serif select-none hover:scale-105 transition-transform">
        <div className="text-left font-bold leading-none">
          <div className="text-lg">7</div>
          <div className="text-xs">♦</div>
        </div>
        <div className="grid grid-cols-2 gap-0.5 text-center text-xs px-2">
          <span>♦</span><span>♦</span><span className="col-span-2 text-center">♦</span><span>♦</span><span>♦</span>
        </div>
        <div className="text-right font-bold leading-none rotate-180">
          <div className="text-lg">7</div>
          <div className="text-xs">♦</div>
        </div>
      </div>
    </div>
  </div>
);

/**
 * 2. Run-Length Encoding 10x9 Pixel Matrix (2021 Paper 1 Q5(d))
 */
export const PixelGridRleDiagram: React.FC<{ data?: any }> = () => {
  const defaultGrid = [
    [0, 0, 0, 1, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 0, 2, 2, 2, 1, 0, 0],
    [1, 2, 2, 2, 2, 2, 1, 0, 0, 0],
    [1, 1, 2, 2, 2, 2, 1, 1, 0, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 2, 2, 0, 0, 0, 1, 1, 0],
    [1, 2, 2, 2, 0, 0, 0, 1, 0, 0],
    [1, 2, 2, 2, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ];

  const getColorClass = (val: number) => {
    if (val === 0) return 'bg-slate-900 border-slate-700';
    if (val === 1) return 'bg-slate-400 border-slate-300';
    return 'bg-white border-slate-200';
  };

  return (
    <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">
            🖼️ 10 × 9 Pixel Graphic (Continuous row-by-row encoding):
          </div>
          <div className="inline-block p-2 bg-slate-800 rounded-xl shadow-md border border-slate-700">
            <div className="grid grid-cols-10 gap-0.5">
              {defaultGrid.map((row, rIdx) =>
                row.map((cell, cIdx) => (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    title={`Row ${rIdx + 1}, Col ${cIdx + 1}: ${cell === 0 ? 'Black (000)' : cell === 1 ? 'Grey (010)' : 'White (111)'}`}
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-xs border transition-transform hover:scale-125 hover:z-10 cursor-pointer ${getColorClass(cell)}`}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="w-full md:w-56 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="font-bold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">
            Palette Encoding (3-bit)
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-slate-900 border border-slate-700 shrink-0" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">Black</span>
              </div>
              <code className="font-mono font-bold text-amber-600 dark:text-amber-400">000</code>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-slate-400 border border-slate-300 shrink-0" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">Grey</span>
              </div>
              <code className="font-mono font-bold text-amber-600 dark:text-amber-400">010</code>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-white border border-slate-300 shrink-0" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">White</span>
              </div>
              <code className="font-mono font-bold text-amber-600 dark:text-amber-400">111</code>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 italic pt-1">
            Format: [3-bit Colour] + [4-bit Run Length]
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 3. Bus Network Topology Diagram (2021 Paper 1 Q7(e))
 */
export const BusTopologyDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3 flex items-center justify-between">
      <span>🌐 Network Devices: Bus Topology Layout</span>
      <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">Central Backbone Cable</span>
    </div>

    <div className="relative max-w-lg mx-auto p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-1.5 bg-indigo-600 rounded-full z-0 flex items-center justify-between">
        <span className="w-3.5 h-3.5 rounded-full bg-indigo-900 border-2 border-indigo-300 -ml-2 shrink-0" title="Terminator" />
        <span className="w-3.5 h-3.5 rounded-full bg-indigo-900 border-2 border-indigo-300 -mr-2 shrink-0" title="Terminator" />
      </div>

      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 items-center text-center">
        <div className="flex flex-col items-center">
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm mb-2">
            <Laptop className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Laptop A</span>
          <div className="w-0.5 h-6 bg-indigo-400 dark:bg-indigo-500" />
        </div>

        <div className="flex flex-col items-center">
          <div className="w-0.5 h-6 bg-indigo-400 dark:bg-indigo-500 mt-2" />
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm mt-2">
            <Printer className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">Network Printer</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm mb-2">
            <Laptop className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Laptop B</span>
          <div className="w-0.5 h-6 bg-indigo-400 dark:bg-indigo-500" />
        </div>

        <div className="flex flex-col items-center">
          <div className="w-0.5 h-6 bg-indigo-400 dark:bg-indigo-500 mt-2" />
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm mt-2">
            <Server className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">File Server</span>
        </div>
      </div>
    </div>
  </div>
);

/**
 * 4. Sound Wave Sampling Diagram (2019 Paper 1 Q4(a))
 */
export const SoundWaveDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3 flex items-center justify-between">
      <span>📈 Analog Audio Signal Sampling Model</span>
      <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">
        Sample Rate &amp; Bit Depth
      </span>
    </div>

    <div className="max-w-lg mx-auto bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <svg viewBox="0 0 500 240" className="w-full h-auto select-none">
        <line x1="50" y1="20" x2="50" y2="200" stroke="#94a3b8" strokeWidth="2" />
        <line x1="50" y1="120" x2="480" y2="120" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3,3" />
        <line x1="50" y1="200" x2="480" y2="200" stroke="#94a3b8" strokeWidth="2" />

        <text x="35" y="60" fill="#64748b" fontSize="12" fontWeight="bold" textAnchor="end">Amplitude (Y)</text>
        <text x="470" y="225" fill="#64748b" fontSize="12" fontWeight="bold" textAnchor="end">Time (X)</text>

        <path
          d="M 50,120 C 90,20 140,20 180,120 C 220,220 270,220 310,120 C 350,20 400,20 440,120"
          fill="none"
          stroke="#6366f1"
          strokeWidth="3.5"
        />

        <line x1="90" y1="120" x2="90" y2="50" stroke="#ef4444" strokeWidth="2" strokeDasharray="2,2" />
        <circle cx="90" cy="50" r="4" fill="#ef4444" />

        <line x1="120" y1="120" x2="120" y2="35" stroke="#ef4444" strokeWidth="2" strokeDasharray="2,2" />
        <circle cx="120" cy="35" r="4" fill="#ef4444" />

        <line x1="150" y1="120" x2="150" y2="65" stroke="#ef4444" strokeWidth="2" strokeDasharray="2,2" />
        <circle cx="150" cy="65" r="4" fill="#ef4444" />

        <line x1="180" y1="120" x2="180" y2="120" stroke="#ef4444" strokeWidth="2" strokeDasharray="2,2" />
        <circle cx="180" cy="120" r="4" fill="#ef4444" />

        <line x1="90" y1="160" x2="120" y2="160" stroke="#0f172a" strokeWidth="1.5" />
        <text x="105" y="180" fill="#475569" fontSize="10" fontWeight="bold" textAnchor="middle">Sample Interval (1/Hz)</text>
      </svg>
    </div>
  </div>
);

/**
 * 5. Truth Table Diagram
 */
export const TruthTableDiagram: React.FC<{ data?: { headers: string[]; rows: (string | number)[][] } }> = ({ data }) => {
  if (!data || !data.headers || !data.rows) return null;

  return (
    <div className="my-4 overflow-x-auto">
      <table className="min-w-full text-center border-collapse border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <thead className="bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
          <tr>
            {data.headers.map((h, idx) => (
              <th key={idx} className="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
          {data.rows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`p-2.5 border border-slate-200 dark:border-slate-800 font-semibold ${
                    cell === '' || cell === '?'
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold'
                      : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {cell !== '' && cell !== '?' ? cell : '____'}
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
 * 6. Binary Addition Grid Diagram
 */
export const BinaryAdditionDiagram: React.FC<{ data?: { op1: string; op2: string; res?: string } }> = ({ data }) => {
  const op1 = data?.op1 || '0011 1010';
  const op2 = data?.op2 || '1011 0011';
  const res = data?.res;

  const bits1 = op1.replace(/\s+/g, '').split('');
  const bits2 = op2.replace(/\s+/g, '').split('');
  const resBits = res ? res.replace(/\s+/g, '').split('') : null;

  return (
    <div className="my-4 inline-block p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-sm shadow-md border border-slate-800">
      <div className="grid grid-cols-9 gap-2 text-center items-center pb-1">
        <span className="text-slate-500 font-bold" />
        {bits1.map((b, i) => (
          <span key={i} className="font-bold">{b}</span>
        ))}
      </div>

      <div className="grid grid-cols-9 gap-2 text-center items-center border-b-2 border-slate-700 pb-2">
        <span className="text-amber-400 font-bold">+</span>
        {bits2.map((b, i) => (
          <span key={i} className="font-bold">{b}</span>
        ))}
      </div>

      {resBits && (
        <div className="grid grid-cols-9 gap-2 text-center items-center pt-2 text-emerald-400 font-bold">
          <span className="text-slate-500">=</span>
          {resBits.map((b, i) => (
            <span key={i}>{b}</span>
          ))}
        </div>
      )}
    </div>
  );
};

