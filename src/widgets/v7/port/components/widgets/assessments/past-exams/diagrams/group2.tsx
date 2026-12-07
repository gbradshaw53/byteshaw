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
 * 7. Matching Pairs Diagram (2021 Paper 1 Q3(b))
 */
export const MatchingDiagram: React.FC<{ data?: { left: string[]; right: string[] } }> = ({ data }) => {
  const left = data?.left || ['Making decisions', 'Removing unnecessary detail', 'Repeating code'];
  const right = data?.right || ['Abstraction', 'Initialisation', 'Iteration', 'Selection', 'Sequence'];

  return (
    <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3">
        🧩 Draw a straight line to match each use on the left to the correct computer science term on the right:
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-xl mx-auto items-center">
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
            Use / Description
          </div>
          {left.map((item, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-medium text-xs text-slate-800 dark:text-slate-200 shadow-xs flex items-center justify-between">
              <span>{item}</span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
            Term
          </div>
          {right.map((term, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold text-xs text-slate-800 dark:text-slate-200 shadow-xs flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
              <span>{term}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 8. Input-Process-Output Model
 */
export const IpoModelDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
    <div className="flex items-center justify-center gap-3 max-w-md mx-auto text-center font-bold text-xs">
      <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs flex-1">
        Input
      </div>
      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
      <div className="p-3 bg-amber-500/10 rounded-xl border-2 border-dashed border-amber-500 text-amber-700 dark:text-amber-300 shadow-xs flex-1">
        [ Process ]
      </div>
      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
      <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs flex-1">
        Output
      </div>
    </div>
  </div>
);

/**
 * 9. Caesar Cipher Table Diagram
 */
export const CaesarTableDiagram: React.FC<{ data?: any }> = () => (
  <div className="my-4 overflow-x-auto">
    <table className="min-w-full text-center border-collapse border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
      <thead className="bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
        <tr>
          <th className="p-2.5 border border-slate-200 dark:border-slate-700">Plain Text</th>
          <th className="p-2.5 border border-slate-200 dark:border-slate-700">Shift</th>
          <th className="p-2.5 border border-slate-200 dark:border-slate-700">Cipher Text</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
        <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">brakes</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 font-bold">+4</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold">________________</td>
        </tr>
        <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">clutch</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold">____</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">a j s r a f</td>
        </tr>
      </tbody>
    </table>
  </div>
);

/**
 * 10. Connectivity Media FTTC Diagram (2019 Paper 1 Q4(e)) - Authentic Edexcel Exam Visual
 */
export const ConnectivityMediaDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-white dark:bg-slate-950 rounded-2xl border-2 border-slate-300 dark:border-slate-700 shadow-sm">
    <div className="text-center font-bold text-xs text-slate-500 dark:text-slate-400 mb-2">
      Figure: Two Different Types of Connectivity Media
    </div>
    
    <div className="max-w-xl mx-auto">
      <svg viewBox="0 0 700 320" className="w-full h-auto select-none">
        {/* Perspective Road & Pavement */}
        <polygon points="40,240 240,280 480,240 680,180 660,160 480,210 240,240 60,210" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
        <polygon points="20,260 240,310 480,270 700,200 680,180 480,240 240,280 40,240" fill="#94a3b8" stroke="#64748b" strokeWidth="2" />

        {/* Customer's Home (Left) */}
        <g transform="translate(180, 70)">
          {/* House walls */}
          <polygon points="20,100 80,100 80,160 20,160" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <polygon points="80,100 130,80 130,140 80,160" fill="#334155" stroke="#1e293b" strokeWidth="2" />
          {/* Roof */}
          <polygon points="10,100 50,50 90,100" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <polygon points="50,50 110,35 140,80 80,100" fill="#0f172a" stroke="#0f172a" strokeWidth="2" />
          {/* Windows */}
          <rect x="35" y="115" width="15" height="15" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="55" y="115" width="15" height="15" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="95" y="100" width="15" height="15" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="35" y="140" width="15" height="15" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="55" y="140" width="15" height="15" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.5" />
          {/* Label */}
          <rect x="0" y="10" width="110" height="30" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          <text x="55" y="30" fill="#0f172a" fontSize="12" fontWeight="bold" textAnchor="middle">Customer's home</text>
        </g>

        {/* Green-coloured street cabinet (Middle) */}
        <g transform="translate(390, 80)">
          {/* Cabinet */}
          <rect x="15" y="55" width="22" height="35" rx="3" fill="#15803d" stroke="#14532d" strokeWidth="2" />
          <line x1="26" y1="55" x2="26" y2="90" stroke="#14532d" strokeWidth="1" />
          {/* Label */}
          <rect x="-35" y="0" width="130" height="40" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          <text x="30" y="17" fill="#0f172a" fontSize="11" fontWeight="bold" textAnchor="middle">Green-coloured</text>
          <text x="30" y="32" fill="#0f172a" fontSize="11" fontWeight="bold" textAnchor="middle">street cabinet</text>
        </g>

        {/* Local Telephone Exchange Building (Right) */}
        <g transform="translate(520, 60)">
          {/* Building */}
          <polygon points="20,60 120,30 120,120 20,150" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <polygon points="120,30 150,45 150,135 120,120" fill="#334155" stroke="#1e293b" strokeWidth="2" />
          {/* Windows grid */}
          <rect x="35" y="80" width="12" height="12" fill="#f8fafc" stroke="#1e293b" />
          <rect x="55" y="74" width="12" height="12" fill="#f8fafc" stroke="#1e293b" />
          <rect x="75" y="68" width="12" height="12" fill="#f8fafc" stroke="#1e293b" />
          <rect x="95" y="62" width="12" height="12" fill="#f8fafc" stroke="#1e293b" />
          {/* Label */}
          <rect x="90" y="110" width="80" height="50" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          <text x="130" y="128" fill="#0f172a" fontSize="11" fontWeight="bold" textAnchor="middle">Local</text>
          <text x="130" y="141" fill="#0f172a" fontSize="11" fontWeight="bold" textAnchor="middle">telephone</text>
          <text x="130" y="154" fill="#0f172a" fontSize="11" fontWeight="bold" textAnchor="middle">exchange</text>
        </g>

        {/* Cable A: From Customer's Home to Street Cabinet */}
        <path d="M 230,230 C 230,270 310,280 405,170" fill="none" stroke="#0f172a" strokeWidth="2" strokeDasharray="4,4" />
        {/* Label Box A */}
        <g transform="translate(305, 235)">
          <rect x="0" y="0" width="30" height="26" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <text x="15" y="18" fill="#0f172a" fontSize="14" fontWeight="bold" textAnchor="middle">A</text>
        </g>

        {/* Cable B: From Street Cabinet to Telephone Exchange */}
        <path d="M 415,170 C 430,210 500,240 550,200" fill="none" stroke="#0f172a" strokeWidth="2" strokeDasharray="4,4" />
        {/* Label Box B */}
        <g transform="translate(485, 215)">
          <rect x="0" y="0" width="30" height="26" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <text x="15" y="18" fill="#0f172a" fontSize="14" fontWeight="bold" textAnchor="middle">B</text>
        </g>
      </svg>
    </div>
  </div>
);

/**
 * 11. CPU Bus Architecture Diagram (2019 Paper 1 Q5(b))
 */
export const CpuBusDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-white dark:bg-slate-950 rounded-2xl border-2 border-slate-300 dark:border-slate-700 shadow-sm">
    <div className="flex items-center justify-between max-w-lg mx-auto p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
      <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border-2 border-slate-700 font-bold text-xs flex-1 text-slate-900 dark:text-slate-100">
        Central<br />processing<br />unit
      </div>
      
      <div className="px-4 flex flex-col items-center gap-2">
        <div className="flex items-center gap-1">
          <span className="text-xs font-bold text-slate-400">──&gt;</span>
          <div className="p-3 bg-amber-500/10 border-2 border-dashed border-amber-600 rounded-lg font-bold text-sm text-amber-700 dark:text-amber-400 w-12 text-center">
            A
          </div>
          <span className="text-xs font-bold text-slate-400">──&gt;</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs font-bold text-slate-400">&lt;──</span>
          <div className="w-12 h-0.5 bg-slate-400" />
          <span className="text-xs font-bold text-slate-400">&lt;──</span>
        </div>
      </div>

      <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border-2 border-slate-700 font-bold text-xs flex-1 text-slate-900 dark:text-slate-100">
        Main<br />memory
      </div>
    </div>
  </div>
);

/**
 * 12. Ransomware Screen Notification (2019 Paper 1 Q6(d))
 */
export const RansomwareDialog: React.FC = () => (
  <div className="my-4 max-w-md mx-auto p-6 bg-slate-950 text-slate-100 rounded-2xl border-2 border-red-500 shadow-xl space-y-3 font-sans">
    <div className="flex items-center justify-between border-b border-red-500/30 pb-3">
      <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
        <Lock className="w-5 h-5" />
        <span>YOUR FILES HAVE BEEN ENCRYPTED!</span>
      </div>
      <span className="p-1 rounded bg-red-500/20 text-red-300 text-xs font-mono">14 Days Left</span>
    </div>
    <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
      <p className="font-semibold text-white">Thank you for clicking our link. Your important files are no longer accessible.</p>
      <p><strong>Can I get access to my files?</strong><br />Yes, you can. Simply send your payment as described below.</p>
      <p><strong>How do I pay?</strong><br />Send £500 in Bitcoin to wallet: <code className="bg-slate-800 text-amber-400 px-1 rounded">abc123def456ghi789</code></p>
    </div>
  </div>
);

