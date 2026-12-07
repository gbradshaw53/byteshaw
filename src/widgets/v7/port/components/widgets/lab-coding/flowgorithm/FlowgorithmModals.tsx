/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { X, Plus, Trash2 } from 'lucide-react';
import { Subroutine } from './evaluator';
import { DialogState, SubModalMode } from './types';
import { FlowgorithmReferenceGuideModal } from './FlowgorithmReferenceGuideModal';
import { FlowgorithmClassroomTasksModal } from './FlowgorithmClassroomTasksModal';

interface FlowgorithmModalsProps {
  showSubModal: boolean;
  setShowSubModal: (show: boolean) => void;
  subModalMode: SubModalMode;
  subFormName: string;
  setSubFormName: (name: string) => void;
  subFormReturnType: 'None' | 'Integer' | 'Real' | 'String' | 'Boolean';
  setSubFormReturnType: (type: 'None' | 'Integer' | 'Real' | 'String' | 'Boolean') => void;
  subFormReturnVar: string;
  setSubFormReturnVar: (val: string) => void;
  subFormParameters: Array<{ name: string; type: 'Integer' | 'Real' | 'String' | 'Boolean' }>;
  setSubFormParameters: (params: Array<{ name: string; type: 'Integer' | 'Real' | 'String' | 'Boolean' }>) => void;
  activeSubroutine: Subroutine;
  handleSaveSubroutine: () => void;
  showInstructions: boolean;
  setShowInstructions: (show: boolean) => void;
  showClassroomTasks: boolean;
  setShowClassroomTasks: (show: boolean) => void;
  dialog: DialogState;
  setDialog: React.Dispatch<React.SetStateAction<DialogState>>;
}

// NOTE: this component previously carried its own local duplicate of the
// subroutine-form state (subNameInput/subReturnType/etc.) and expected prop
// names (subModalOpen, subroutines, setSubroutines) that FlowgorithmWidget.tsx
// never actually passed — the real, working form state and save/validation
// logic live in useFlowgorithmData.ts / useFlowgorithmFileAndSubOps.ts, and
// were always passed under different names (showSubModal, subFormName,
// handleSaveSubroutine, ...). Because of that mismatch, `subModalOpen` was
// always undefined here, so `{subModalOpen && ...}` never rendered — the
// "Create/Edit Subroutine" modal was permanently dead. Fixed by binding
// directly to the real, already-correct hook state instead of shadowing it.
export const FlowgorithmModals: React.FC<FlowgorithmModalsProps> = ({
  showSubModal,
  setShowSubModal,
  subModalMode,
  subFormName,
  setSubFormName,
  subFormReturnType,
  setSubFormReturnType,
  subFormReturnVar,
  setSubFormReturnVar,
  subFormParameters,
  setSubFormParameters,
  activeSubroutine,
  handleSaveSubroutine,
  showInstructions,
  setShowInstructions,
  showClassroomTasks,
  setShowClassroomTasks,
  dialog,
  setDialog,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSaveSubroutine();
  };

  return (
    <>
      {/* SUBROUTINE SETTINGS MODAL */}
      {/* z-[100010]: matches the app's own convention for portal-rendered
          dialogs that must always be visible/clickable above everything
          else on the page (ModalsStack.tsx, the export modals, etc. all
          use 100000+) — this used to be a plain z-50, which is nowhere
          near that tier and could end up visually buried behind other
          layered widget UI on a busy curriculum page, opening in the DOM
          (confirmed working) but never actually visible/reachable. */}
      {showSubModal && createPortal(
        <div className="fixed inset-0 z-[100010] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-800 dark:text-slate-100">
                {subModalMode === 'create' ? 'Create New Subroutine Function' : `Configure Subroutine: ${activeSubroutine.name}`}
              </h3>
              <button onClick={() => setShowSubModal(false)} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold uppercase text-[10px] text-slate-400">Subroutine Name</label>
                <input
                  type="text"
                  required
                  disabled={subModalMode === 'edit' && activeSubroutine.name === 'Main'}
                  value={subFormName}
                  onChange={(e) => setSubFormName(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold uppercase text-[10px] text-slate-400">Return Type</label>
                  <select
                    value={subFormReturnType}
                    onChange={(e) => setSubFormReturnType(e.target.value as 'None' | 'Integer' | 'Real' | 'String' | 'Boolean')}
                    className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none"
                  >
                    <option value="None">None (Void Procedure)</option>
                    <option value="Integer">Integer</option>
                    <option value="Real">Real</option>
                    <option value="String">String</option>
                    <option value="Boolean">Boolean</option>
                  </select>
                </div>

                {subFormReturnType !== 'None' && (
                  <div className="space-y-1">
                    <label className="font-bold uppercase text-[10px] text-slate-400">Return Variable Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. result"
                      value={subFormReturnVar}
                      onChange={(e) => setSubFormReturnVar(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 font-bold focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Parameters builder */}
              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold uppercase text-[10px] text-slate-400">Parameters ({subFormParameters.length})</label>
                  <button
                    type="button"
                    onClick={() => setSubFormParameters([...subFormParameters, { name: `param${subFormParameters.length + 1}`, type: 'Integer' }])}
                    className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50 rounded-lg font-black text-[10px] flex items-center gap-1 cursor-pointer hover:bg-indigo-100"
                  >
                    <Plus className="w-3 h-3" /> Add Parameter
                  </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {subFormParameters.map((p, pIdx) => (
                    <div key={pIdx} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      <input
                        type="text"
                        required
                        value={p.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSubFormParameters(subFormParameters.map((item, idx) => idx === pIdx ? { ...item, name: val } : item));
                        }}
                        placeholder="Parameter name"
                        className="flex-1 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 bg-white dark:bg-slate-900 font-bold"
                      />
                      <select
                        value={p.type}
                        onChange={(e) => {
                          const val = e.target.value as 'Integer' | 'Real' | 'String' | 'Boolean';
                          setSubFormParameters(subFormParameters.map((item, idx) => idx === pIdx ? { ...item, type: val } : item));
                        }}
                        className="border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 bg-white dark:bg-slate-900 font-bold"
                      >
                        <option value="Integer">Integer</option>
                        <option value="Real">Real</option>
                        <option value="String">String</option>
                        <option value="Boolean">Boolean</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setSubFormParameters(subFormParameters.filter((_, idx) => idx !== pIdx))}
                        className="p-1 text-red-500 hover:text-red-700 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowSubModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-sm cursor-pointer"
                >
                  Save Subroutine
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* REFERENCE GUIDE MODAL */}
      <FlowgorithmReferenceGuideModal isOpen={showInstructions} onClose={() => setShowInstructions(false)} />

      {/* CLASSROOM TASKS MODAL */}
      <FlowgorithmClassroomTasksModal isOpen={showClassroomTasks} onClose={() => setShowClassroomTasks(false)} />

      {/* CUSTOM ALERT/CONFIRM DIALOG — this is what "Load Demo Preset" /
          Teaching Presets, Reset Flowchart, etc. all pop up. Same z-index
          reasoning as the subroutine modal above. */}
      {dialog.show && createPortal(
        <div className="fixed inset-0 z-[100010] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4 text-center animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100">{dialog.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{dialog.message}</p>
            <div className="flex justify-center gap-2 pt-2">
              {dialog.type === 'confirm' && (
                <button
                  onClick={() => setDialog(prev => ({ ...prev, show: false }))}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                onClick={() => {
                  if (dialog.onConfirm) dialog.onConfirm();
                  setDialog(prev => ({ ...prev, show: false }));
                }}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-sm cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
