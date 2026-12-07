/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Pen,
  Highlighter,
  Eraser,
  Sparkles,
  MousePointer,
  Square,
  Circle,
  StickyNote,
  MessageSquare,
  Plus,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Palette,
  Layout,
  Trash2,
  Undo2,
  Redo2,
  Sliders,
  Save,
  FolderOpen,
  Users,
} from 'lucide-react';
import { PEN_COLORS, HIGHLIGHTER_COLORS, MIND_MAP_THEMES, MIND_MAP_TEMPLATES, MindMapTemplate } from './mindMapTypes';

interface MindMapToolbarProps {
  isDrawingMode: boolean;
  onToggleDrawingMode: () => void;
  activeTool: 'pen' | 'highlighter' | 'marker' | 'eraser' | 'laser';
  onSelectTool: (tool: 'pen' | 'highlighter' | 'marker' | 'eraser' | 'laser') => void;
  strokeColor: string;
  onSelectStrokeColor: (color: string) => void;
  strokeSize: number;
  onSelectStrokeSize: (size: number) => void;
  onClearDrawing: () => void;
  onAddShape: (type: 'rectangle' | 'circle' | 'callout' | 'sticky') => void;
  onAddNode: () => void;
  onAutoLayout: () => void;
  onStartPresentation: () => void;
  onApplyTemplate: (template: MindMapTemplate) => void;
  currentTheme: string;
  onSelectTheme: (themeId: string) => void;
  onExportPng: () => void;
  onSaveToLibrary?: () => void;
  onOpenLibrary?: () => void;
  /** Opens the Live Mind Map Session monitor (join-by-code, one shared map
   * every joined student sees and edits) — teacher mode only, matching
   * WhiteboardHeaderBar's onOpenSession. */
  onOpenSession?: () => void;
  /** Opens the "enter a code" modal to join someone else's Live Mind Map
   * Session — shown to everyone (student most commonly, but a teacher/
   * admin can join their own or another's to test it), same entry point
   * as the "Join Mind Map" button in AppHeader.tsx, just reachable
   * without leaving the widget. */
  onJoinSession?: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

export function MindMapToolbar({
  isDrawingMode,
  onToggleDrawingMode,
  activeTool,
  onSelectTool,
  strokeColor,
  onSelectStrokeColor,
  strokeSize,
  onSelectStrokeSize,
  onClearDrawing,
  onAddShape,
  onAddNode,
  onAutoLayout,
  onStartPresentation,
  onApplyTemplate,
  currentTheme,
  onSelectTheme,
  onExportPng,
  onSaveToLibrary,
  onOpenLibrary,
  onOpenSession,
  onJoinSession,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: MindMapToolbarProps) {
  const [isShapesMenuOpen, setIsShapesMenuOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);

  return (
    <div className="bg-slate-900/90 border-b border-slate-800 p-2.5 px-4 flex items-center justify-between gap-3 flex-wrap text-white z-30 select-none backdrop-blur-md">
      {/* Left section: Node & Shape creation */}
      <div className="flex items-center gap-2">
        {/* Node creation */}
        <button
          type="button"
          onClick={onAddNode}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95"
          title="Add New Thought Node"
        >
          <Plus className="w-4 h-4" />
          <span>Add Node</span>
        </button>

        {/* Shapes Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsShapesMenuOpen(!isShapesMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 cursor-pointer transition-colors"
            title="Add Shapes & Sticky Notes"
          >
            <Square className="w-3.5 h-3.5 text-amber-400" />
            <span>Shapes</span>
          </button>

          {isShapesMenuOpen && (
            <div
              onClick={() => setIsShapesMenuOpen(false)}
              className="absolute top-10 left-0 w-44 bg-slate-900 border border-slate-700 p-1.5 rounded-xl shadow-2xl z-50 space-y-1 text-left"
            >
              <button
                type="button"
                onClick={() => onAddShape('sticky')}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-slate-800 rounded-lg text-xs font-semibold text-amber-300"
              >
                <StickyNote className="w-4 h-4 text-amber-400" />
                <span>Sticky Note</span>
              </button>
              <button
                type="button"
                onClick={() => onAddShape('rectangle')}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-slate-800 rounded-lg text-xs font-semibold text-slate-200"
              >
                <Square className="w-4 h-4 text-indigo-400" />
                <span>Box Frame</span>
              </button>
              <button
                type="button"
                onClick={() => onAddShape('circle')}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-slate-800 rounded-lg text-xs font-semibold text-slate-200"
              >
                <Circle className="w-4 h-4 text-emerald-400" />
                <span>Circle</span>
              </button>
              <button
                type="button"
                onClick={() => onAddShape('callout')}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-slate-800 rounded-lg text-xs font-semibold text-slate-200"
              >
                <MessageSquare className="w-4 h-4 text-sky-400" />
                <span>Callout</span>
              </button>
            </div>
          )}
        </div>

        {/* Templates dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsTemplatesOpen(!isTemplatesOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 cursor-pointer transition-colors"
            title="Classroom Templates"
          >
            <Layout className="w-3.5 h-3.5 text-purple-400" />
            <span>Templates</span>
          </button>

          {isTemplatesOpen && (
            <div
              onClick={() => setIsTemplatesOpen(false)}
              className="absolute top-10 left-0 w-64 bg-slate-900 border border-slate-700 p-2 rounded-2xl shadow-2xl z-50 space-y-1.5 text-left"
            >
              <span className="text-[10px] font-black uppercase text-slate-400 px-2 block tracking-wider">
                Classroom Templates
              </span>
              {MIND_MAP_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => onApplyTemplate(tmpl)}
                  className="w-full text-left p-2 hover:bg-slate-800 rounded-xl transition-colors space-y-0.5"
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs text-white">
                    <span>{tmpl.icon}</span>
                    <span>{tmpl.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">{tmpl.description}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Middle section: Pen & Freehand Touch Drawing Controls */}
      <div className="flex items-center gap-1 bg-slate-950/70 border border-slate-800 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => {
            if (isDrawingMode) onToggleDrawingMode();
          }}
          className={`p-1.5 px-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
            !isDrawingMode ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
          title="Select & Move Nodes"
        >
          <MousePointer className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Select</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectTool('pen');
            if (!isDrawingMode) onToggleDrawingMode();
          }}
          className={`p-1.5 px-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
            isDrawingMode && activeTool === 'pen'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Pen (Touch / Stylus Draw)"
        >
          <Pen className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Pen</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectTool('highlighter');
            if (!isDrawingMode) onToggleDrawingMode();
          }}
          className={`p-1.5 px-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
            isDrawingMode && activeTool === 'highlighter'
              ? 'bg-amber-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Highlighter"
        >
          <Highlighter className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Highlight</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectTool('laser');
            if (!isDrawingMode) onToggleDrawingMode();
          }}
          className={`p-1.5 px-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
            isDrawingMode && activeTool === 'laser'
              ? 'bg-red-500 text-white shadow-sm animate-pulse'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Laser Pointer (Fading Trail for Presentation)"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Laser</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectTool('eraser');
            if (!isDrawingMode) onToggleDrawingMode();
          }}
          className={`p-1.5 px-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
            isDrawingMode && activeTool === 'eraser'
              ? 'bg-slate-700 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Eraser"
        >
          <Eraser className="w-3.5 h-3.5" />
        </button>

        {/* Color Palette swatches when in drawing mode */}
        {isDrawingMode && (
          <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
            {activeTool === 'highlighter'
              ? HIGHLIGHTER_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onSelectStrokeColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-5 h-5 rounded-full border border-white/20 transition-transform ${
                      strokeColor === c ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                    }`}
                  />
                ))
              : PEN_COLORS.slice(0, 6).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onSelectStrokeColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-5 h-5 rounded-full border border-white/20 transition-transform ${
                      strokeColor === c ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                    }`}
                  />
                ))}

            <button
              type="button"
              onClick={onClearDrawing}
              className="ml-1 p-1 text-slate-400 hover:text-rose-400 text-[10px] font-bold"
              title="Clear all drawings"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Right section: Presentation Mode, Layout, Theme, Zoom */}
      <div className="flex items-center gap-2">
        {/* Live Session Button — teacher mode only */}
        {onOpenSession && (
          <button
            type="button"
            onClick={onOpenSession}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 rounded-xl text-xs font-black shadow-md shadow-cyan-500/20 cursor-pointer transition-all active:scale-95"
            title="Start a Live Session — students join by code and edit this SAME map with you in real time"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Start Live Session</span>
          </button>
        )}

        {/* Join Live Session Button — everyone (student most commonly) */}
        {onJoinSession && (
          <button
            type="button"
            onClick={onJoinSession}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-xl text-xs font-bold border border-slate-700 cursor-pointer transition-colors"
            title="Enter a code to join a teacher's Live Mind Map Session — everyone who joins edits the same shared map"
          >
            <Users className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Join Live Session</span>
          </button>
        )}

        {/* Presentation Mode Button */}
        <button
          type="button"
          onClick={onStartPresentation}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-black shadow-md cursor-pointer transition-all active:scale-95 border border-emerald-400/30"
          title="Start Class Presentation Mode"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Present</span>
        </button>

        {/* Theme Picker */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
            title="Mind Map Themes"
          >
            <Palette className="w-4 h-4" />
          </button>

          {isThemeMenuOpen && (
            <div
              onClick={() => setIsThemeMenuOpen(false)}
              className="absolute top-10 right-0 w-44 bg-slate-900 border border-slate-700 p-1.5 rounded-xl shadow-2xl z-50 space-y-1 text-left"
            >
              {Object.values(MIND_MAP_THEMES).map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => onSelectTheme(th.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                    currentTheme === th.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div
                    style={{ backgroundColor: th.centralNodeColor }}
                    className="w-3 h-3 rounded-full border border-white/30"
                  />
                  <span>{th.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Auto Layout */}
        <button
          type="button"
          onClick={onAutoLayout}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
          title="Auto-Arrange Mind Map"
        >
          <Layout className="w-4 h-4 text-indigo-400" />
        </button>

        {/* Export Image */}
        <button
          type="button"
          onClick={onExportPng}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
          title="Download PNG Image"
        >
          <Download className="w-4 h-4" />
        </button>

        {/* Personal Mind Map Library — save this map to your own account
            (reusable on any curriculum page, on any device, just by signing
            in), or load one you saved previously. Separate from the
            widget's normal autosave, which is scoped to the curriculum page
            it's placed on, same as every other widget. */}
        {onSaveToLibrary && (
          <button
            type="button"
            onClick={onSaveToLibrary}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
            title="Save to My Mind Map Library"
          >
            <Save className="w-4 h-4 text-emerald-400" />
          </button>
        )}
        {onOpenLibrary && (
          <button
            type="button"
            onClick={onOpenLibrary}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
            title="Open My Mind Map Library"
          >
            <FolderOpen className="w-4 h-4 text-amber-400" />
          </button>
        )}

        {/* Zoom Controls */}
        <div className="flex items-center gap-0.5 bg-slate-800 border border-slate-700 rounded-xl p-0.5">
          <button
            type="button"
            onClick={onZoomOut}
            className="p-1 text-slate-400 hover:text-white rounded-lg"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onResetZoom}
            className="px-1 text-[11px] font-mono text-slate-300 hover:text-white font-bold"
            title="Reset View"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            className="p-1 text-slate-400 hover:text-white rounded-lg"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
