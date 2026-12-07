/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Grid, AlignLeft, CircleDot, Columns, Square } from 'lucide-react';
import {
  CurriculumBlock,
  WhiteboardData,
  WhiteboardBackground,
} from '../../../types';
import { WhiteboardSessionMonitorModal } from './WhiteboardSessionMonitorModal';
import { WhiteboardHeaderBar } from './WhiteboardHeaderBar';
import { WhiteboardMarkerTray } from './WhiteboardMarkerTray';
import { useWhiteboardStrokeHistory } from './useWhiteboardStrokeHistory';
import { useWhiteboardCanvasEngine } from './useWhiteboardCanvasEngine';
import { useWhiteboardTimer } from './useWhiteboardTimer';
import { useWhiteboardExport } from './useWhiteboardExport';

interface WhiteboardBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  isFullscreen?: boolean;
  setIsFullscreen?: (val: boolean) => void;
}

const BACKGROUND_OPTIONS: { id: WhiteboardBackground; label: string; icon: React.ComponentType<any> }[] = [
  { id: 'plain', label: 'Plain White', icon: Square },
  { id: 'grid', label: 'Math Squared', icon: Grid },
  { id: 'lined', label: 'Lined Paper', icon: AlignLeft },
  { id: 'dots', label: 'Dot Grid', icon: CircleDot },
  { id: 'blackboard', label: 'Blackboard', icon: Square },
  { id: 'split', label: 'Split Working & Answer', icon: Columns },
];

export function WhiteboardBlock({
  block,
  isTeacherMode,
  onUpdateBlock,
  isFullscreen = false,
}: WhiteboardBlockProps) {
  // Ensure default data
  const data: WhiteboardData = useMemo(() => {
    return {
      title: block.whiteboardData?.title || block.title || 'Classroom Mini-Whiteboard',
      questionPrompt:
        block.whiteboardData?.questionPrompt ||
        '3, 2, 1 — Show Me! Write or sketch your answer below.',
      background: block.whiteboardData?.background || 'plain',
      penOnlyMode: block.whiteboardData?.penOnlyMode || false,
      strokes: block.whiteboardData?.strokes || [],
      timerSeconds: block.whiteboardData?.timerSeconds ?? 60,
      isTimerRunning: block.whiteboardData?.isTimerRunning || false,
    };
  }, [block.whiteboardData, block.title]);

  // Local tools state
  const [activeTool, setActiveTool] = useState<'pen' | 'highlighter' | 'eraser'>('pen');
  const [selectedColor, setSelectedColor] = useState('#0f172a');
  const [selectedSize, setSelectedSize] = useState(4.5);
  const [background, setBackground] = useState<WhiteboardBackground>(data.background || 'plain');
  const [penOnlyMode, setPenOnlyMode] = useState(data.penOnlyMode || false);

  // Show-Me / Fullscreen Presentation state
  const [isShowMeMode, setIsShowMeMode] = useState(false);
  const [isRotated180, setIsRotated180] = useState(false);
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [promptText, setPromptText] = useState(data.questionPrompt || '');

  // Live Whiteboard Session (teacher monitor + student join-by-code) —
  // entirely separate from this widget's own shared strokes above; see
  // WhiteboardSessionMonitorModal.tsx and typesWidgetData.ts's
  // WhiteboardSessionInfo/Board doc comments.
  const [isSessionOpen, setIsSessionOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Sync background from props
  useEffect(() => {
    if (data.background) setBackground(data.background);
  }, [data.background]);

  const { strokes, strokesRef, undoStack, redoStack, saveStrokes, handleUndo, handleRedo, handleWipeClean } =
    useWhiteboardStrokeHistory({
      block,
      data,
      background,
      penOnlyMode,
      promptText,
      onUpdateBlock,
      initialStrokes: data.strokes || [],
    });

  const { canvasRef, handlePointerDown, handlePointerMove, handlePointerUp } = useWhiteboardCanvasEngine({
    strokes,
    strokesRef,
    background,
    penOnlyMode,
    activeTool,
    selectedColor,
    selectedSize,
    saveStrokes,
  });

  const { timerSeconds, setTimerSeconds, isTimerRunning, setIsTimerRunning, formatTimer } =
    useWhiteboardTimer(data.timerSeconds ?? 60);

  const { copied, handleExportSnapshot, handleCopyToClipboard } = useWhiteboardExport(
    containerRef,
    data.title,
    background,
  );

  const handlePromptCommit = () => {
    onUpdateBlock({
      ...block,
      whiteboardData: { ...data, questionPrompt: promptText },
    });
  };

  const handleSetBackground = (id: WhiteboardBackground) => {
    setBackground(id);
    onUpdateBlock({
      ...block,
      whiteboardData: { ...data, background: id },
    });
  };

  const handleTogglePenOnlyMode = () => {
    const next = !penOnlyMode;
    setPenOnlyMode(next);
    onUpdateBlock({
      ...block,
      whiteboardData: { ...data, penOnlyMode: next },
    });
  };

  // Background Pattern CSS Styles
  const getBackgroundStyle = () => {
    switch (background) {
      case 'grid':
        return {
          backgroundColor: '#ffffff',
          backgroundImage:
            'linear-gradient(to right, rgba(59, 130, 246, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 130, 246, 0.12) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        };
      case 'lined':
        return {
          backgroundColor: '#ffffff',
          backgroundImage:
            'linear-gradient(to bottom, transparent 27px, rgba(59, 130, 246, 0.18) 28px)',
          backgroundSize: '100% 28px',
        };
      case 'dots':
        return {
          backgroundColor: '#ffffff',
          backgroundImage: 'radial-gradient(rgba(100, 116, 139, 0.25) 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
        };
      case 'blackboard':
        return {
          backgroundColor: '#09231b',
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        };
      case 'split':
        return {
          backgroundColor: '#ffffff',
        };
      case 'plain':
      default:
        return {
          backgroundColor: '#ffffff',
        };
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-2xl border flex flex-col shadow-xl transition-all select-none overflow-hidden ${
        background === 'blackboard'
          ? 'border-emerald-900 bg-emerald-950 text-emerald-100'
          : 'border-slate-300 bg-white text-slate-900'
      } ${
        isFullscreen || isShowMeMode
          ? 'fixed inset-0 z-[9999] rounded-none border-none h-screen'
          : 'h-[620px]'
      } ${isRotated180 ? 'rotate-180' : ''}`}
    >
      <WhiteboardHeaderBar
        title={data.title}
        promptText={promptText}
        setPromptText={setPromptText}
        isEditingPrompt={isEditingPrompt}
        setIsEditingPrompt={setIsEditingPrompt}
        onPromptCommit={handlePromptCommit}
        isTeacherMode={isTeacherMode}
        onOpenSession={() => setIsSessionOpen(true)}
        isShowMeMode={isShowMeMode}
        onToggleShowMe={() => setIsShowMeMode(!isShowMeMode)}
        isRotated180={isRotated180}
        onToggleRotate={() => setIsRotated180(!isRotated180)}
        timerSeconds={timerSeconds}
        isTimerRunning={isTimerRunning}
        onToggleTimer={() => setIsTimerRunning(!isTimerRunning)}
        onResetTimer={() => {
          setIsTimerRunning(false);
          setTimerSeconds(60);
        }}
        formatTimer={formatTimer}
        copied={copied}
        onCopyToClipboard={handleCopyToClipboard}
        onExportSnapshot={handleExportSnapshot}
      />

      {/* Main Drawing Canvas Area */}
      <div
        style={getBackgroundStyle()}
        className="relative flex-1 w-full h-full overflow-hidden cursor-crosshair"
      >
        {/* Split Screen Layout (if background === 'split') */}
        {background === 'split' && (
          <div className="absolute inset-0 flex pointer-events-none z-0">
            <div className="flex-1 border-r-2 border-dashed border-slate-300 p-4">
              <span className="inline-block px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold uppercase tracking-wider">
                📝 Rough Working Out
              </span>
            </div>
            <div className="w-[320px] bg-amber-50/60 p-4 flex flex-col justify-between">
              <span className="inline-block px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg text-xs font-bold uppercase tracking-wider">
                ⭐ Final Answer
              </span>
              <div className="border-2 border-dashed border-amber-300 rounded-xl h-32 flex items-center justify-center text-xs font-bold text-amber-600">
                Write final answer here
              </div>
            </div>
          </div>
        )}

        {/* Canvas Element */}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ touchAction: 'none' }}
          className="absolute inset-0 w-full h-full z-10"
        />
      </div>

      <WhiteboardMarkerTray
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        onWipeClean={handleWipeClean}
        selectedColor={selectedColor}
        setSelectedColor={setSelectedColor}
        background={background}
        selectedSize={selectedSize}
        setSelectedSize={setSelectedSize}
        penOnlyMode={penOnlyMode}
        onTogglePenOnlyMode={handleTogglePenOnlyMode}
        backgroundOptions={BACKGROUND_OPTIONS}
        onSetBackground={handleSetBackground}
        undoStackLength={undoStack.length}
        redoStackLength={redoStack.length}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      {isTeacherMode && (
        <WhiteboardSessionMonitorModal
          isOpen={isSessionOpen}
          onClose={() => setIsSessionOpen(false)}
          initialTitle={data.title}
          initialPrompt={promptText}
          background={background}
        />
      )}
    </div>
  );
}
