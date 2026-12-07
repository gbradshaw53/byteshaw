// Split out of FlowchartTree.tsx (copied from CompshawV7) to keep files under 500 lines.
import React from 'react';
import { Plus, Trash2, Info } from 'lucide-react';
import { FlowBlock, InterpreterState, sanitizeVarName } from './evaluator';
import { type FlowchartTreeProps, SYMBOL_OPTIONS } from './FlowchartTree';

export function useFlowchartTree({ blocks, parentBlockId, branch, align = 'center', ...shared }: FlowchartTreeProps) {
  const {
    selectedBlockId, setSelectedBlockId, hoveredBlockId, setHoveredBlockId,
    hoveredConnectorId, setHoveredConnectorId, activeInsertConnectorId, setActiveInsertConnectorId,
    validationErrors, interpreter, onAddBlock, onDeleteBlock,
  } = shared;

  const renderConnector = (insertIndex: number, connParentBlockId?: string, connBranch?: 'then' | 'else' | 'body') => {
    const connId = `conn-${connParentBlockId || 'root'}-${connBranch || 'main'}-${insertIndex}`;
    const isHovered = hoveredConnectorId === connId;
    const isActivePath = interpreter.status === 'running' || interpreter.status === 'paused';
    const isMenuOpen = activeInsertConnectorId === connId;

    return (
      <div
        id={connId}
        className="flex flex-col items-center justify-center relative w-full select-none"
        style={{ height: '36px' }}
      >
        <div
          className={`w-0.5 h-full transition-all duration-300 ${
            isHovered
              ? 'bg-emerald-500 scale-x-150'
              : isActivePath
              ? 'bg-emerald-400 border-dashed animate-pulse'
              : 'bg-slate-300'
          }`}
        />

        {/* Darkened from slate-300 for visibility, but kept at its
            original 4/6px size (unlike the other arrowheads elsewhere in
            this file) — this one sits right below the "+" circle button
            in a fixed 36px-tall connector with no room to spare; sizing
            it up the same way made it touch the circle, reading as one
            merged blob rather than two separate elements. */}
        <div
          className={`absolute bottom-0 w-0 h-0 border-l-[4px] border-r-[4px] border-t-[6px] border-l-transparent border-r-transparent transition-colors ${
            isHovered ? 'border-t-emerald-500' : 'border-t-slate-400 dark:border-t-slate-500'
          }`}
        />

        <div
          className={`flowchart-export-hide absolute top-1/2 -translate-y-1/2 z-20 flex items-center justify-center transition-all ${
            isHovered || isMenuOpen ? 'opacity-100 scale-110' : 'opacity-30 dark:opacity-45 hover:opacity-100'
          }`}
        >
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveInsertConnectorId(isMenuOpen ? null : connId);
              }}
              className={`w-5 h-5 ${isMenuOpen ? 'bg-indigo-600 scale-110 ring-2 ring-indigo-400' : 'bg-emerald-500 hover:bg-emerald-600'} rounded-full flex items-center justify-center text-white cursor-pointer shadow-md transition-all`}
              title="Click to insert a flowchart symbol"
            >
              <Plus className={`w-3 h-3 text-white transition-transform ${isMenuOpen ? 'rotate-45' : ''}`} />
            </button>

            {isMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveInsertConnectorId(null);
                  }}
                />

                <div
                  className="absolute top-7 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 shadow-2xl z-50 flex flex-col gap-2 min-w-[240px] animate-in fade-in zoom-in-95 duration-150 select-none"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Insert Flowchart Symbol</span>
                    <button
                      onClick={() => setActiveInsertConnectorId(null)}
                      className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {SYMBOL_OPTIONS.map(sym => (
                      <button
                        key={sym.type}
                        onClick={() => {
                          onAddBlock(insertIndex, sym.type, connParentBlockId, connBranch);
                          setActiveInsertConnectorId(null);
                        }}
                        className={`px-2.5 py-1.5 ${sym.color} font-extrabold text-[10px] rounded-lg transition-transform hover:scale-105 cursor-pointer shadow-xs text-center`}
                      >
                        {sym.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return { blocks, parentBlockId, branch, align, shared, selectedBlockId, setSelectedBlockId, hoveredBlockId, setHoveredBlockId, hoveredConnectorId, setHoveredConnectorId, activeInsertConnectorId, setActiveInsertConnectorId, validationErrors, interpreter, onAddBlock, onDeleteBlock, renderConnector };
}

export type FlowchartTreeState = ReturnType<typeof useFlowchartTree>;
