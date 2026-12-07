import React from 'react';
import { Sparkles, GripVertical, ArrowUp, ArrowDown, Trash } from 'lucide-react';
import { RobotConfig, Command, ActionType, ConditionType } from './types';

interface CodeEditorInstructionListProps {
  selectedRobot: RobotConfig;
  activeLineIndex: number;
  isPlaying: boolean;
  colors: { action: string; conditional: string; jump: string };
  draggedIndex: number | null;
  dragOverIndex: number | null;
  handleDragStart: (e: React.DragEvent, index: number) => void;
  handleDragOver: (e: React.DragEvent, index: number) => void;
  handleDragLeave: () => void;
  handleDrop: (e: React.DragEvent, targetIndex: number) => void;
  updateCmdField: (index: number, fields: Partial<Command>) => void;
  moveUp: (index: number) => void;
  moveDown: (index: number) => void;
  deleteCmd: (index: number) => void;
}

/**
 * The draggable "Program Instruction Stack" list — split out of
 * CodeEditor.tsx (which was pushing past the 500-line rule once the full
 * RobotAvatar sidebar was restored) since this was already its largest,
 * most self-contained section.
 */
export function CodeEditorInstructionList({
  selectedRobot,
  activeLineIndex,
  isPlaying,
  colors,
  draggedIndex,
  dragOverIndex,
  handleDragStart,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  updateCmdField,
  moveUp,
  moveDown,
  deleteCmd,
}: CodeEditorInstructionListProps) {
  return (
    <div className="flex-1 flex flex-col min-h-[280px] max-h-[380px] overflow-hidden mb-4">
      <div className="flex items-center justify-between text-[10px] font-black text-white/40 tracking-wider mb-2 px-1">
        <span>PROGRAM INSTRUCTION STACK (TOP-DOWN EXECUTION)</span>
        <span>DRAG TO REORDER</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
        {selectedRobot.program.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-white/30 text-center p-6 border border-dashed border-white/10 rounded">
            <Sparkles size={24} className="mb-2 text-white/20 animate-pulse" />
            <p className="text-xs">No instructions programmed.</p>
            <p className="text-[10px] text-white/40 mt-1">Use module injectors below to add behaviors.</p>
          </div>
        ) : (
          selectedRobot.program.map((cmd, idx) => {
            const isExecuting = isPlaying && activeLineIndex === idx;
            const isDragged = draggedIndex === idx;
            const isDragOver = dragOverIndex === idx;

            return (
              <div
                key={cmd.id || idx}
                draggable
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, idx)}
                className={`group relative flex items-center justify-between p-2.5 transition-all ${
                  colors[cmd.type]
                } ${isExecuting ? 'ring-2 ring-[#39ff14] bg-[#1a2e1a] shadow-lg shadow-[#39ff14]/20' : ''} ${
                  isDragged ? 'opacity-40 border-dashed border-white' : ''
                } ${isDragOver ? 'border-t-2 border-t-[#39ff14]' : ''}`}
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="cursor-grab active:cursor-grabbing text-white/30 hover:text-white transition-colors">
                    <GripVertical size={14} />
                  </div>

                  <span className="w-5 text-right font-mono text-[10px] text-white/40 font-bold shrink-0">
                    {idx + 1}.
                  </span>

                  {/* Instruction Configurator */}
                  <div className="flex items-center gap-2 flex-wrap flex-1 text-[11px]">
                    {cmd.type === 'action' && (
                      <>
                        <span className="text-[#39ff14] font-bold uppercase text-[10px] bg-[#39ff14]/10 px-1.5 py-0.5 rounded border border-[#39ff14]/20">
                          Action
                        </span>
                        <select
                          aria-label="Action Type"
                          value={cmd.actionType}
                          onChange={(e) => updateCmdField(idx, { actionType: e.target.value as ActionType })}
                          className="bg-black/60 text-white border border-white/20 rounded px-1.5 py-1 text-[11px] focus:outline-none cursor-pointer"
                        >
                          <option value="move_forward">Move Forward</option>
                          <option value="move_backward">Move Backward</option>
                          <option value="turn_left">Turn Left</option>
                          <option value="turn_right">Turn Right</option>
                          <option value="fire_weapon">Fire Weapon</option>
                          <option value="activate_shield">Activate Shield</option>
                          <option value="repair">Self Repair</option>
                          <option value="wait">Wait / Idle</option>
                        </select>

                        {['move_forward', 'move_backward', 'turn_left', 'turn_right'].includes(cmd.actionType) && (
                          <div className="flex items-center gap-1 text-[10px] text-white/70">
                            <span>Amt:</span>
                            <input
                              type="number"
                              value={cmd.actionParam ?? 30}
                              onChange={(e) => updateCmdField(idx, { actionParam: parseInt(e.target.value) || 10 })}
                              className="w-12 bg-black text-white px-1 py-0.5 rounded border border-white/20 text-center font-mono"
                              step={10}
                              min={10}
                              max={180}
                            />
                          </div>
                        )}
                      </>
                    )}

                    {cmd.type === 'conditional' && (
                      <>
                        <span className="text-[#38bdf8] font-bold uppercase text-[10px] bg-[#38bdf8]/10 px-1.5 py-0.5 rounded border border-[#38bdf8]/20">
                          IF
                        </span>
                        <select
                          aria-label="Condition Type"
                          value={cmd.conditionType}
                          onChange={(e) => updateCmdField(idx, { conditionType: e.target.value as ConditionType })}
                          className="bg-black/60 text-white border border-white/20 rounded px-1.5 py-1 text-[11px] focus:outline-none cursor-pointer"
                        >
                          <option value="enemy_front">Enemy in Front</option>
                          <option value="enemy_low_hp">Enemy HP &lt; 30</option>
                          <option value="my_hp_low">My HP &lt; 40</option>
                          <option value="energy_high">Energy &gt; 50</option>
                          <option value="wall_near">Wall Ahead</option>
                        </select>

                        <span className="text-white/40 text-[10px]">THEN</span>

                        <select
                          aria-label="Conditional Action"
                          value={cmd.actionType}
                          onChange={(e) => updateCmdField(idx, { actionType: e.target.value as ActionType })}
                          className="bg-black/60 text-white border border-white/20 rounded px-1.5 py-1 text-[11px] focus:outline-none cursor-pointer"
                        >
                          <option value="fire_weapon">Fire Weapon</option>
                          <option value="activate_shield">Shield Up</option>
                          <option value="turn_right">Evasive Turn</option>
                          <option value="repair">Repair</option>
                        </select>
                      </>
                    )}

                    {cmd.type === 'jump' && (
                      <>
                        <span className="text-[#ff00ff] font-bold uppercase text-[10px] bg-[#ff00ff]/10 px-1.5 py-0.5 rounded border border-[#ff00ff]/20">
                          GOTO / JUMP
                        </span>
                        <span className="text-white/60">Return to line:</span>
                        <select
                          aria-label="Jump Target Line"
                          value={cmd.jumpTargetLine ?? 1}
                          onChange={(e) => updateCmdField(idx, { jumpTargetLine: parseInt(e.target.value) || 1 })}
                          className="bg-black/60 text-white border border-white/20 rounded px-2 py-1 text-[11px] focus:outline-none cursor-pointer font-bold text-amber-400"
                        >
                          {selectedRobot.program.map((_, lIdx) => (
                            <option key={lIdx} value={lIdx + 1}>
                              Line {lIdx + 1}
                            </option>
                          ))}
                        </select>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions Right */}
                <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => moveUp(idx)}
                    disabled={idx === 0}
                    className="p-1 text-white/50 hover:text-white disabled:opacity-20 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    onClick={() => moveDown(idx)}
                    disabled={idx === selectedRobot.program.length - 1}
                    className="p-1 text-white/50 hover:text-white disabled:opacity-20 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    onClick={() => deleteCmd(idx)}
                    className="text-[#ff3e3e]/70 hover:text-[#ff3e3e] p-1 cursor-pointer ml-1 transition-colors"
                    title="Delete Instruction"
                  >
                    <Trash size={13} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
