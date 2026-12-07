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
 * 19. Flowchart Standard Symbols
 */
export const FlowchartSymbolsDiagram: React.FC = () => (
  <div className="my-4 p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs font-bold">
      <div className="p-2 bg-white dark:bg-slate-900 border rounded-xl flex flex-col items-center gap-1">
        <div className="w-12 h-6 rounded-full border-2 border-slate-700 bg-slate-100 dark:bg-slate-800" />
        <span>Terminator (Start/Stop)</span>
      </div>
      <div className="p-2 bg-white dark:bg-slate-900 border rounded-xl flex flex-col items-center gap-1">
        <div className="w-12 h-6 border-2 border-slate-700 bg-slate-100 dark:bg-slate-800" />
        <span>Process</span>
      </div>
      <div className="p-2 bg-white dark:bg-slate-900 border rounded-xl flex flex-col items-center gap-1">
        <div className="w-6 h-6 rotate-45 border-2 border-slate-700 bg-slate-100 dark:bg-slate-800 my-1" />
        <span>Decision</span>
      </div>
      <div className="p-2 bg-white dark:bg-slate-900 border rounded-xl flex flex-col items-center gap-1">
        <div className="w-12 h-6 -skew-x-12 border-2 border-slate-700 bg-slate-100 dark:bg-slate-800" />
        <span>Input / Output</span>
      </div>
    </div>
  </div>
);

/**
 * 20. Fraction Expression Boxes (2022 Paper 1 Q3(d)(ii) & 2024 Paper 1 Q3(e))
 */
export const FractionExpressionDiagram: React.FC<{ data?: { numerator: string[]; denominator: string[] } }> = ({ data }) => {
  const num = data?.numerator || ['1028', '640', '15'];
  const den = data?.denominator || ['1024', '1024', '8'];

  return (
    <div className="my-4 flex items-center justify-center">
      <div className="inline-flex flex-col items-center font-mono font-bold text-sm bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md">
        <div className="flex items-center gap-2 pb-2">
          {num.map((item, i) => (
            <React.Fragment key={i}>
              <span className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 min-w-[50px] text-center">{item}</span>
              {i < num.length - 1 && <span className="text-slate-400">×</span>}
            </React.Fragment>
          ))}
        </div>
        <div className="w-full h-0.5 bg-slate-800 dark:bg-slate-200 my-1" />
        <div className="flex items-center gap-2 pt-2">
          {den.map((item, i) => (
            <React.Fragment key={i}>
              <span className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 min-w-[50px] text-center">{item}</span>
              {i < den.length - 1 && <span className="text-slate-400">×</span>}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 21. FDE 3-Bus Architecture Diagram (2024 Paper 1 Q4(e))
 */
export const FdeBusCompleteDiagram: React.FC<{ data?: any }> = () => (
  <div className="my-4 p-5 bg-white dark:bg-slate-950 rounded-2xl border-2 border-slate-300 dark:border-slate-700 shadow-sm">
    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3 flex items-center justify-between">
      <span>⚙️ CPU Fetch-Decode-Execute Bus Architecture</span>
      <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">RAM • Clock • CPU Control Unit</span>
    </div>
    <div className="max-w-xl mx-auto p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center justify-around gap-3">
        <div className="p-3 bg-white dark:bg-slate-800 border-2 border-slate-700 rounded-xl font-bold text-xs text-center w-24">
          RAM
        </div>
        <div className="flex items-center gap-2">
          <div className="p-3 bg-white dark:bg-slate-800 border-2 border-slate-700 rounded-xl font-bold text-xs text-center flex items-center gap-1 w-24 justify-center">
            <Clock className="w-4 h-4 text-amber-500" /> Clock
          </div>
          <span className="text-slate-400 font-bold">── pulses ──&gt;</span>
        </div>
        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 border-2 border-indigo-600 rounded-xl font-bold text-xs text-center w-28 text-indigo-700 dark:text-indigo-300">
          CPU<br />(Control Unit)
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-3">
          <span className="w-28 text-xs font-bold text-slate-600 dark:text-slate-400 text-right">Control bus:</span>
          <div className="flex-1 h-2 bg-indigo-500 rounded-full" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-28 text-xs font-bold text-amber-600 dark:text-amber-400 text-right">[ Address bus ]:</span>
          <div className="flex-1 h-2 bg-amber-400 rounded-full border border-dashed border-amber-600" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-28 text-xs font-bold text-emerald-600 dark:text-emerald-400 text-right">[ Data bus ]:</span>
          <div className="flex-1 h-2 bg-emerald-500 rounded-full border border-dashed border-emerald-600" />
        </div>
      </div>
    </div>
  </div>
);

/**
 * 22. Shift Table Diagram (2024 Paper 1 Q2(d)(i))
 */
export const ShiftTableDiagram: React.FC<{ data?: any }> = () => (
  <div className="my-4 overflow-x-auto">
    <table className="min-w-full text-center border-collapse border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
      <thead className="bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
        <tr>
          <th className="p-2.5 border border-slate-200 dark:border-slate-700">Binary pattern</th>
          <th className="p-2.5 border border-slate-200 dark:border-slate-700">Shift Operation</th>
          <th className="p-2.5 border border-slate-200 dark:border-slate-700">8-bit binary result</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
        <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">1010 0011</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400">Logical shift left by 3</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold">0001 1000</td>
        </tr>
        <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">1100 1010</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 text-purple-600 dark:text-purple-400">Arithmetic shift right by 2</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold">1111 0010</td>
        </tr>
      </tbody>
    </table>
  </div>
);

/**
 * 23. Airport Parking Barrier Control Diagram (2024 Paper 1 Q4(d))
 */
export const AirportBarrierDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-xl mx-auto p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
      <div className="flex flex-col items-center">
        <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 mb-1">
          <Car className="w-6 h-6" />
        </div>
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">1. Vehicle Approaches</span>
      </div>

      <div className="text-slate-400">──&gt;</div>

      <div className="flex flex-col items-center">
        <div className="p-3 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mb-1">
          <Camera className="w-6 h-6" />
        </div>
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">2. ANPR Camera Reads Plate</span>
      </div>

      <div className="text-slate-400">──&gt;</div>

      <div className="flex flex-col items-center">
        <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 mb-1">
          <Database className="w-6 h-6" />
        </div>
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">3. Database Checks Fee</span>
      </div>

      <div className="text-slate-400">──&gt;</div>

      <div className="flex flex-col items-center">
        <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mb-1">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">4. Barrier Raises</span>
      </div>
    </div>
  </div>
);

/**
 * 24. Intellectual Property Protection Table (2024 Paper 1 Q5(b))
 */
export const IpProtectionTableDiagram: React.FC<{ data?: any }> = () => (
  <div className="my-4 overflow-x-auto">
    <table className="min-w-full text-center border-collapse border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
      <thead className="bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
        <tr>
          <th className="p-2.5 border border-slate-200 dark:border-slate-700">Intellectual property</th>
          <th className="p-2.5 border border-slate-200 dark:border-slate-700">Method of protection</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
        <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">A hardware invention</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 font-bold">Patent</td>
        </tr>
        <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 font-bold">An advertising slogan</td>
          <td className="p-2.5 border border-slate-200 dark:border-slate-800 text-purple-600 dark:text-purple-400 font-bold">Trademark / Copyright</td>
        </tr>
      </tbody>
    </table>
  </div>
);

/**
 * 25. Anti-Malware Flowchart Diagram (2024 Paper 1 Q5(d))
 */
export const AntiMalwareFlowchartDiagram: React.FC = () => (
  <div className="my-4 p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3">
      🛡️ Anti-Malware Signature Scanning Flowchart
    </div>
    <div className="max-w-md mx-auto space-y-2 text-xs font-bold">
      <div className="p-2 rounded-full bg-slate-200 dark:bg-slate-800 w-24 mx-auto">Start</div>
      <div className="text-slate-400">↓</div>
      <div className="p-2.5 bg-white dark:bg-slate-900 border rounded-xl">Open suspect file & signature database</div>
      <div className="text-slate-400">↓</div>
      <div className="p-2.5 bg-white dark:bg-slate-900 border rounded-xl">Compare bytes in file to virus signatures</div>
      <div className="text-slate-400">↓</div>
      <div className="p-3 bg-amber-500/10 border-2 border-amber-500 rounded-xl text-amber-700 dark:text-amber-300">
        Found matches?
      </div>
      <div className="grid grid-cols-2 gap-4 pt-1">
        <div className="flex flex-col items-center">
          <span className="text-[11px] text-emerald-600 font-bold">No ──&gt;</span>
          <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border border-emerald-300 rounded-lg w-full">File is clean</div>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[11px] text-red-600 font-bold">Yes ──&gt;</span>
          <div className="p-2 bg-red-50 dark:bg-red-950/40 text-red-600 border border-red-300 rounded-lg w-full">Quarantine / Isolate file</div>
        </div>
      </div>
      <div className="text-slate-400 pt-2">↓</div>
      <div className="p-2 rounded-full bg-slate-200 dark:bg-slate-800 w-24 mx-auto">Stop</div>
    </div>
  </div>
);

