import React from 'react';
import { Plus, Settings, Trash2 } from 'lucide-react';
import { Subroutine, InterpreterState } from './evaluator';
import { FlowchartTree } from './FlowchartTree';

interface FlowgorithmCanvasProps {
  subroutines: Subroutine[];
  activeSubIndex: number;
  setActiveSubIndex: (idx: number) => void;
  setSelectedBlockId: (id: string | null) => void;
  handleOpenSubModal: (mode: 'create' | 'edit') => void;
  handleDeleteSubroutine: () => void;
  activeSubroutine: Subroutine;
  canvasContainerRef: React.RefObject<HTMLDivElement | null>;
  /** Wraps just the flowchart diagram itself (not the scrollable canvas
   * box's own background/padding/floating overlays around it) — what
   * Export PNG / Copy Flowchart actually snapshot, see
   * useFlowgorithmFileAndSubOps.ts. */
  flowchartContentRef: React.RefObject<HTMLDivElement | null>;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseUp: () => void;
  isStandalone: boolean;
  isPanning: boolean;
  interpreter: InterpreterState;
  validationErrors: Record<string, string>;
  selectedBlockId: string | null;
  hoveredBlockId: string | null;
  setHoveredBlockId: (id: string | null) => void;
  hoveredConnectorId: string | null;
  setHoveredConnectorId: (id: string | null) => void;
  activeInsertConnectorId: string | null;
  setActiveInsertConnectorId: (id: string | null) => void;
  handleAddBlockToActiveSub: (insertIndex: number, type: string, parentBlockId?: string, branch?: 'then' | 'else' | 'body') => void;
  handleDeleteBlock: (blockId: string) => void;
}

export const FlowgorithmCanvas: React.FC<FlowgorithmCanvasProps> = ({
  subroutines,
  activeSubIndex,
  setActiveSubIndex,
  setSelectedBlockId,
  handleOpenSubModal,
  handleDeleteSubroutine,
  activeSubroutine,
  canvasContainerRef,
  flowchartContentRef,
  handleMouseDown,
  handleMouseMove,
  handleMouseUp,
  isStandalone,
  isPanning,
  interpreter,
  validationErrors,
  selectedBlockId,
  hoveredBlockId,
  setHoveredBlockId,
  hoveredConnectorId,
  setHoveredConnectorId,
  activeInsertConnectorId,
  setActiveInsertConnectorId,
  handleAddBlockToActiveSub,
  handleDeleteBlock,
}) => {
  const [zoom, setZoom] = React.useState(1);

  const handleZoomIn = () => setZoom(z => Math.min(z + 0.1, 2));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.1, 0.3));
  const handleZoomReset = () => setZoom(1);

  return (
    <div className="flex-1 flex flex-col gap-6 relative overflow-hidden" id="flowgorithm-canvas-area">
      
      {/* SUBROUTINES TABS HEADER */}
      <div className="bg-white border border-slate-300 rounded-3xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {subroutines.map((sub, idx) => (
            <button
              key={sub.name}
              onClick={() => {
                setActiveSubIndex(idx);
                setSelectedBlockId(null);
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                activeSubIndex === idx 
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm dark:bg-indigo-600 dark:border-indigo-800' 
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:border-slate-700'
              }`}
            >
              {sub.name === 'Main' ? '🏁 Main' : `⚙️ ${sub.name}`}
            </button>
          ))}
          
          <button
            onClick={() => handleOpenSubModal('create')}
            className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-600 text-xs font-black rounded-xl transition-all flex items-center gap-1 cursor-pointer dark:bg-indigo-950/40 dark:border-indigo-900/50 dark:text-indigo-400 dark:hover:bg-indigo-900/60"
            title="Add a subroutine function"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Subroutine</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenSubModal('edit')}
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:border-slate-700"
            title="Subroutine settings (Parameters, Returns)"
          >
            <Settings className="w-4 h-4" />
          </button>
          
          {activeSubroutine.name !== 'Main' && (
            <button
              onClick={handleDeleteSubroutine}
              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer border border-red-200 dark:bg-red-950/20 dark:hover:bg-red-900/30 dark:text-red-400 dark:border-red-900/50"
              title="Delete subroutine"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* MAIN VISUAL CANVAS */}
      <div 
        ref={canvasContainerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`flex-1 bg-slate-50 border border-slate-300 rounded-3xl p-6 shadow-xs overflow-auto min-h-[460px] relative select-none ${
          isStandalone ? 'lg:h-[calc(100vh-220px)]' : ''
        } ${
          isPanning ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        id="flowchart-vertical-canvas"
      >
        {/* Subroutine visual properties tag */}
        <div className="absolute top-4 left-4 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xs border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-[10px] space-y-1 shadow-sm select-none z-10">
          <strong className="text-slate-700 dark:text-slate-200 uppercase font-bold">Scope: {activeSubroutine.name}</strong>
          <p className="text-slate-400">Return: <span className="font-bold text-indigo-600 dark:text-indigo-400">{activeSubroutine.returnType} {activeSubroutine.returnVariable ? `(${activeSubroutine.returnVariable})` : ''}</span></p>
          {activeSubroutine.parameters.length > 0 && (
            <p className="text-slate-400">Params: <span className="font-bold text-slate-600 dark:text-slate-300">{activeSubroutine.parameters.map(p => `${p.type} ${p.name}`).join(', ')}</span></p>
          )}
        </div>

        {/* Zoom Controls */}
        <div className="absolute top-4 right-4 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xs border border-slate-200 dark:border-slate-800 rounded-xl p-1 flex items-center shadow-sm z-10">
          <button onClick={handleZoomOut} className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg cursor-pointer" title="Zoom Out">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
          </button>
          <button onClick={handleZoomReset} className="px-2 text-xs font-bold text-slate-600 hover:text-indigo-600 cursor-pointer" title="Reset Zoom">
            {Math.round(zoom * 100)}%
          </button>
          <button onClick={handleZoomIn} className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg cursor-pointer" title="Zoom In">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
          </button>
        </div>

        <div ref={flowchartContentRef} className="flex flex-col items-center justify-start w-fit min-w-full mx-auto mt-12 px-24 pb-24 transition-transform duration-200 origin-top" style={{ transform: `scale(${zoom})` }}>
          <FlowchartTree
            blocks={activeSubroutine.blocks}
            selectedBlockId={selectedBlockId}
            setSelectedBlockId={setSelectedBlockId}
            hoveredBlockId={hoveredBlockId}
            setHoveredBlockId={setHoveredBlockId}
            hoveredConnectorId={hoveredConnectorId}
            setHoveredConnectorId={setHoveredConnectorId}
            activeInsertConnectorId={activeInsertConnectorId}
            setActiveInsertConnectorId={setActiveInsertConnectorId}
            validationErrors={validationErrors}
            interpreter={interpreter}
            onAddBlock={handleAddBlockToActiveSub}
            onDeleteBlock={handleDeleteBlock}
          />
        </div>
      </div>

    </div>
  );
};
