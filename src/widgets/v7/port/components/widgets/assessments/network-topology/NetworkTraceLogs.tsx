import React from 'react';
import { Network, CheckCircle2, XCircle } from 'lucide-react';
import { PacketTraceStep } from './networkConstants';

interface NetworkTraceLogsProps {
  traceLogs: PacketTraceStep[];
  simResult: 'success' | 'blocked' | 'idle';
}

export function NetworkTraceLogs({ traceLogs, simResult }: NetworkTraceLogsProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-left">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-amber-500" />
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Packet Trace Log & OSI / TCP-IP Step Analysis
          </h3>
        </div>

        {simResult === 'success' && (
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            <CheckCircle2 className="w-4 h-4" /> Transmission Successful
          </span>
        )}
        {simResult === 'blocked' && (
          <span className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">
            <XCircle className="w-4 h-4" /> Packet Filtered / Blocked
          </span>
        )}
      </div>

      <div className="mt-4 space-y-2 max-h-56 overflow-y-auto pr-1">
        {traceLogs.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs italic">
            No active packet trace logs. Click <strong>Transmit Packet</strong> to initiate simulation.
          </div>
        ) : (
          traceLogs.map((log, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs flex items-start gap-3">
              <div className="mt-0.5">
                {log.status === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                )}
              </div>
              <div className="space-y-0.5 flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-slate-100">{log.nodeName}</span>
                  <span className="font-mono text-[10px] text-slate-400">Hop #{idx + 1}</span>
                </div>
                <div className="text-amber-700 dark:text-amber-400 font-semibold">{log.action}</div>
                <p className="text-slate-600 dark:text-slate-400 text-[11px]">{log.detail}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
