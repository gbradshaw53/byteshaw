// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
import React, { useState } from 'react';
import { RobotConfig, Command } from './types';
import { Plus, HelpCircle, FileJson, Edit2, Check, X } from 'lucide-react';
import { BOT_PRESETS } from './presets';
import { RobotModals } from './RobotModals';
import { RobotAvatar } from './RobotAvatar';
import { CodeEditorInstructionList } from './CodeEditorInstructionList';
import { appAlert } from '../../../../utils/appDialog';

interface CodeEditorProps {
  selectedRobot: RobotConfig;
  onUpdateRobot: (updated: RobotConfig) => void;
  activeLineIndex: number;
  isPlaying: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  selectedRobot,
  onUpdateRobot,
  activeLineIndex,
  isPlaying,
}) => {
  const [showDocModal, setShowDocModal] = useState(false);
  const [shareString, setShareString] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const colors = {
    action: 'border-l-2 border-l-[#39ff14] bg-[#111114] border border-white/10 text-white rounded-sm',
    conditional: 'border-l-2 border-l-[#38bdf8] bg-[#111114] border border-white/10 text-white rounded-sm',
    jump: 'border-l-2 border-l-[#ff00ff] bg-[#111114] border border-white/10 text-white rounded-sm',
  };

  const updateCommands = (newCmds: Command[]) => {
    onUpdateRobot({
      ...selectedRobot,
      program: newCmds,
    });
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndexStr = e.dataTransfer.getData('text/plain');
    const sourceIndex = sourceIndexStr ? parseInt(sourceIndexStr, 10) : draggedIndex;

    setDraggedIndex(null);
    setDragOverIndex(null);

    if (sourceIndex === null || sourceIndex === undefined || isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    const list = [...selectedRobot.program];
    const itemToMove = list[sourceIndex];
    list.splice(sourceIndex, 1);
    list.splice(targetIndex, 0, itemToMove);

    updateCommands(list);
  };

  const addInstruction = (type: 'action' | 'conditional' | 'jump') => {
    const defaultCmds: { [key: string]: Command } = {
      action: {
        id: Math.random().toString(36).substring(2, 9),
        type: 'action',
        actionType: 'move_forward',
        actionParam: 30,
      },
      conditional: {
        id: Math.random().toString(36).substring(2, 9),
        type: 'conditional',
        conditionType: 'enemy_front',
        actionType: 'fire_weapon',
        actionParam: 0,
        jumpTargetLine: 1,
      },
      jump: {
        id: Math.random().toString(36).substring(2, 9),
        type: 'jump',
        actionType: 'wait',
        jumpTargetLine: 1,
      },
    };

    updateCommands([...selectedRobot.program, defaultCmds[type]]);
  };

  const updateCmdField = (index: number, fields: Partial<Command>) => {
    const list = [...selectedRobot.program];
    list[index] = { ...list[index], ...fields };
    updateCommands(list);
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const list = [...selectedRobot.program];
    const temp = list[index];
    list[index] = list[index - 1];
    list[index - 1] = temp;
    updateCommands(list);
  };

  const moveDown = (index: number) => {
    if (index === selectedRobot.program.length - 1) return;
    const list = [...selectedRobot.program];
    const temp = list[index];
    list[index] = list[index + 1];
    list[index + 1] = temp;
    updateCommands(list);
  };

  const deleteCmd = (index: number) => {
    const list = [...selectedRobot.program];
    list.splice(index, 1);
    updateCommands(list);
  };

  const handleSelectPreset = (presetKey: string) => {
    const preset = BOT_PRESETS[presetKey];
    if (preset) {
      onUpdateRobot({
        ...selectedRobot,
        ...preset,
        name: selectedRobot.name, // keep custom name
      });
    }
  };

  const handleExport = () => {
    const json = JSON.stringify(selectedRobot);
    const encoded = btoa(encodeURIComponent(json));
    setShareString(encoded);
    setShowShareModal(true);
  };

  const handleImport = (codeStr: string) => {
    try {
      const decoded = decodeURIComponent(atob(codeStr));
      const parsed = JSON.parse(decoded);
      if (parsed.program && parsed.avatar) {
        onUpdateRobot(parsed);
        setShowShareModal(false);
      } else {
        void appAlert('Invalid Robot Blueprint format.');
      }
    } catch (e) {
      void appAlert('Failed to parse import string. Ensure code string is valid.');
    }
  };

  return (
    <div id="robot-code-editor-root" className="h-full flex flex-col lg:flex-row gap-4 items-start">
      {/* Full "Unit Schematics" card — colour picker + stat bars + weight/
          range/reactor readout. This used to be force-fit into a 40x40px
          header icon slot (every label wrapping onto its own tiny line and
          spilling out over the page); it's a whole card, so it gets its own
          column here instead, at the size it was actually built for. */}
      <div className="w-full lg:w-[240px] shrink-0">
        <RobotAvatar config={selectedRobot} onUpdateRobot={onUpdateRobot} />
      </div>

      <div className="flex-1 min-w-0 w-full h-full flex flex-col bg-[#0c0c0e] border border-white/10 rounded-lg p-4 font-mono text-xs select-none">

      {/* Top Header & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10 mb-4">
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              {isEditingName ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="bg-black text-white px-2 py-0.5 rounded border border-[#39ff14]/50 text-xs font-bold w-32 focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={() => {
                      if (tempName.trim()) {
                        onUpdateRobot({ ...selectedRobot, name: tempName.trim() });
                      }
                      setIsEditingName(false);
                    }}
                    className="text-[#39ff14] hover:bg-[#39ff14]/20 p-1 rounded"
                  >
                    <Check size={12} />
                  </button>
                  <button
                    onClick={() => setIsEditingName(false)}
                    className="text-red-400 hover:bg-red-500/20 p-1 rounded"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 group cursor-pointer" onClick={() => { setTempName(selectedRobot.name); setIsEditingName(true); }}>
                  <span className="font-bold text-white tracking-wide text-sm">{selectedRobot.name}</span>
                  <Edit2 size={11} className="text-white/40 group-hover:text-white transition-colors" />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-[10px] text-white/50 mt-0.5">
              <span>HP: <strong className="text-emerald-400">{selectedRobot.hp}</strong></span>
              <span>•</span>
              <span>Energy: <strong className="text-amber-400">{selectedRobot.energy}</strong></span>
              <span>•</span>
              <span>Lines: <strong className="text-sky-400">{selectedRobot.program.length}</strong></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Load Strategy Preset"
            onChange={(e) => {
              if (e.target.value) {
                handleSelectPreset(e.target.value);
                e.target.value = '';
              }
            }}
            className="bg-[#151519] text-white/80 border border-white/15 rounded px-2 py-1.5 text-[11px] font-mono hover:border-white/30 focus:outline-none cursor-pointer"
          >
            <option value="">⚡ Load Strategy Preset...</option>
            <option value="sniper">Sniper (Stand & Fire)</option>
            <option value="assassin">Assassin (Flank & Blitz)</option>
            <option value="tank">Juggernaut (Shield & Ram)</option>
            <option value="evader">Ghost (Hit & Run)</option>
          </select>

          <button
            onClick={handleExport}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-[#151519] hover:bg-white/10 text-white/80 rounded border border-white/15 transition cursor-pointer text-[11px]"
            title="Export / Share Robot Code"
          >
            <FileJson size={13} className="text-indigo-400" />
            <span>Share</span>
          </button>

          <button
            onClick={() => setShowDocModal(true)}
            className="p-1.5 bg-[#151519] hover:bg-white/10 text-white/80 rounded border border-white/15 transition cursor-pointer"
            title="Programming Guide"
          >
            <HelpCircle size={14} className="text-[#38bdf8]" />
          </button>
        </div>
      </div>

      <CodeEditorInstructionList
        selectedRobot={selectedRobot}
        activeLineIndex={activeLineIndex}
        isPlaying={isPlaying}
        colors={colors}
        draggedIndex={draggedIndex}
        dragOverIndex={dragOverIndex}
        handleDragStart={handleDragStart}
        handleDragOver={handleDragOver}
        handleDragLeave={handleDragLeave}
        handleDrop={handleDrop}
        updateCmdField={updateCmdField}
        moveUp={moveUp}
        moveDown={moveDown}
        deleteCmd={deleteCmd}
      />

      <div className="border-t border-white/10 pt-4 mt-auto">
        <label className="block text-[10px] text-white/40 font-mono font-black uppercase mb-3 tracking-[0.2em] text-center">
          MODULE INJECTOR // APPEND CODE BLOCKS
        </label>
        
        <div className="grid grid-cols-3 gap-3">
          <button
            id="add-action-block-btn"
            onClick={() => addInstruction('action')}
            className="flex flex-col items-center justify-center py-2.5 px-3 rounded-sm border border-white/15 bg-white/5 text-[#39ff14] hover:bg-[#39ff14] hover:text-black hover:border-[#39ff14] transition cursor-pointer text-[10px] font-bold uppercase tracking-wider"
          >
            <Plus size={14} className="mb-0.5" />
            <span>+ Wait / Move</span>
          </button>

          <button
            id="add-conditional-block-btn"
            onClick={() => addInstruction('conditional')}
            className="flex flex-col items-center justify-center py-2.5 px-3 rounded-sm border border-white/15 bg-white/5 text-[#38bdf8] hover:bg-[#38bdf8] hover:text-black hover:border-[#38bdf8] transition cursor-pointer text-[10px] font-bold uppercase tracking-wider"
          >
            <Plus size={14} className="mb-0.5" />
            <span>+ Sense (IF)</span>
          </button>

          <button
            id="add-jump-block-btn"
            onClick={() => addInstruction('jump')}
            className="flex flex-col items-center justify-center py-2.5 px-3 rounded-sm border border-white/15 bg-white/5 text-[#ff00ff] hover:bg-[#ff00ff] hover:text-[0c0c0e] hover:border-[#ff00ff] transition cursor-pointer text-[10px] font-bold uppercase tracking-wider"
          >
            <Plus size={14} className="mb-0.5" />
            <span>+ Loop Jump</span>
          </button>
        </div>
      </div>

      <RobotModals
        showDocModal={showDocModal}
        setShowDocModal={setShowDocModal}
        showShareModal={showShareModal}
        setShowShareModal={setShowShareModal}
        shareString={shareString}
        setShareString={setShareString}
        handleImport={handleImport}
      />
      </div>
    </div>
  );
};
