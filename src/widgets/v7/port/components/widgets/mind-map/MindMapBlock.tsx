/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { toPng } from 'html-to-image';
import { CurriculumBlock, CurriculumPages, SectionConfig, MindMapData, MindMapNodeItem, MindMapShapeItem, MindMapDrawingStroke } from '../../../types';
import { MindMapToolbar } from './MindMapToolbar';
import { MindMapNodeComponent } from './MindMapNodeComponent';
import { MindMapShapeComponent } from './MindMapShapeComponent';
import { MindMapDrawingCanvas } from './MindMapDrawingCanvas';
import { MindMapPresentationOverlay } from './MindMapPresentationOverlay';
import { MindMapLibraryModal } from './MindMapLibraryModal';
import { MIND_MAP_THEMES } from './mindMapTypes';
import { generateBranchPath } from './mindMapLayout';
import { useMindMapDataActions } from './useMindMapDataActions';
import { MindMapSessionMonitorModal } from './MindMapSessionMonitorModal';
import { JoinMindMapSessionModal } from './JoinMindMapSessionModal';
import { StudentMindMapSessionPage } from './StudentMindMapSessionPage';
import { MindMapSessionInfo } from '../../../types';
import { useMindMapBlock } from './useMindMapBlock';

export interface MindMapBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  allPages?: CurriculumPages;
  sections?: SectionConfig[];
  isFullscreen?: boolean;
  setIsFullscreen?: (val: boolean) => void;
  userRole?: string;
  /** Renders at h-full instead of the usual fixed h-[640px]/fullscreen
   * sizing, so a caller that already provides its own sized flex/grid
   * container (the Live Mind Map Session monitor and student session
   * page — see MindMapSessionMonitorModal.tsx/StudentMindMapSessionPage.tsx,
   * both of which add their own header bar above this canvas) can control
   * layout instead of this component fighting it with isFullscreen's own
   * `fixed inset-0`. */
  fillContainer?: boolean;
}

export function MindMapBlock({
  block,
  isTeacherMode,
  onUpdateBlock,
  isFullscreen = false,
  setIsFullscreen,
  userRole,
  fillContainer = false,
}: MindMapBlockProps) {
  const s = useMindMapBlock({ block, isTeacherMode, onUpdateBlock, isFullscreen, setIsFullscreen, userRole, fillContainer });
  const { mindMapData, zoom, setZoom, pan, setPan, selectedNodeId, setSelectedNodeId, selectedShapeId, setSelectedShapeId, isDrawingMode, setIsDrawingMode, activeDrawingTool, setActiveDrawingTool, strokeColor, setStrokeColor, strokeSize, setStrokeSize, libraryModal, setLibraryModal, isPresentationMode, setIsPresentationMode, presentationStep, setPresentationStep, isSpotlight, setIsSpotlight, isSessionOpen, setIsSessionOpen, isJoinModalOpen, setIsJoinModalOpen, joinedSession, setJoinedSession, activeThemeId, themeConfig, containerRef, canvasWorldRef, updateData, handleUpdateNode, handleAddChildNode, handleAddSiblingNode, handleDeleteNode, handleToggleCollapse, handleAddRootChild, handleAddShape, handleUpdateShape, handleDeleteShape, handleUpdateStrokes, handleClearDrawings, handleAutoLayout, handleApplyTemplate, handleExportPng, handleWheel, handleCanvasPointerDown, handleCanvasPointerMove, handleCanvasPointerUp, visibleNodes, activePresentationNode } = s;
  if (joinedSession) {
    return (
      <StudentMindMapSessionPage
        session={joinedSession}
        onLeave={() => setJoinedSession(null)}
      />
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border ${themeConfig.borderColor} ${themeConfig.bgClass} flex flex-col shadow-2xl transition-all ${
        fillContainer ? 'h-full' : isFullscreen ? 'fixed inset-0 z-[9999] rounded-none border-none h-screen' : 'h-[640px]'
      }`}
    >
      {/* Top Toolbar */}
      {!isPresentationMode && (
        <MindMapToolbar
          isDrawingMode={isDrawingMode}
          onToggleDrawingMode={() => setIsDrawingMode(!isDrawingMode)}
          activeTool={activeDrawingTool}
          onSelectTool={setActiveDrawingTool}
          strokeColor={strokeColor}
          onSelectStrokeColor={setStrokeColor}
          strokeSize={strokeSize}
          onSelectStrokeSize={setStrokeSize}
          onClearDrawing={handleClearDrawings}
          onAddShape={handleAddShape}
          onAddNode={handleAddRootChild}
          onAutoLayout={handleAutoLayout}
          onStartPresentation={() => {
            setIsPresentationMode(true);
            setPresentationStep(0);
          }}
          onApplyTemplate={handleApplyTemplate}
          currentTheme={activeThemeId}
          onSelectTheme={(th) => updateData({ ...mindMapData, theme: th as any })}
          onExportPng={handleExportPng}
          onSaveToLibrary={() => setLibraryModal('save')}
          onOpenLibrary={() => setLibraryModal('load')}
          onOpenSession={isTeacherMode ? () => setIsSessionOpen(true) : undefined}
          onJoinSession={() => setIsJoinModalOpen(true)}
          zoom={zoom}
          onZoomIn={() => setZoom(z => Math.min(2.0, z + 0.15))}
          onZoomOut={() => setZoom(z => Math.max(0.3, z - 0.15))}
          onResetZoom={() => {
            setZoom(0.85);
            if (containerRef.current) {
              setPan({ x: containerRef.current.clientWidth / 2, y: containerRef.current.clientHeight / 2 });
            }
          }}
          canUndo={false}
          canRedo={false}
          onUndo={() => {}}
          onRedo={() => {}}
        />
      )}

      {/* Main Canvas Area */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        style={{
          backgroundColor: themeConfig.canvasBg,
          backgroundImage: `radial-gradient(${themeConfig.gridColor} 1.5px, transparent 1.5px)`,
          backgroundSize: '24px 24px',
          touchAction: 'none',
        }}
        className="relative flex-1 w-full h-full overflow-hidden cursor-default"
      >
        {/* World Container (Zoomed and Panned) */}
        <div
          ref={canvasWorldRef}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
          }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* SVG Connecting Branches */}
          <svg className="absolute -inset-[3000px] w-[6000px] h-[6000px] pointer-events-none overflow-visible z-0">
            {visibleNodes.map((node) => {
              if (!node.parentId) return null;
              const parent = visibleNodes.find(n => n.id === node.parentId);
              if (!parent) return null;

              const parentX = parent.x ?? 0;
              const parentY = parent.y ?? 0;
              const nodeX = node.x ?? 0;
              const nodeY = node.y ?? 0;

              const pathString = generateBranchPath(parentX, parentY, nodeX, nodeY, mindMapData.lineStyle);
              const branchColor = node.color || parent.color || '#38bdf8';

              return (
                <path
                  key={`branch-${parent.id}-${node.id}`}
                  d={pathString}
                  fill="none"
                  stroke={branchColor}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity={isSpotlight && activePresentationNode && activePresentationNode.id !== node.id && activePresentationNode.id !== parent.id ? 0.2 : 0.85}
                  className="transition-all duration-300"
                />
              );
            })}
          </svg>

          {/* Render Shapes & Sticky Notes */}
          {(mindMapData.shapes || []).map((shape) => (
            <div key={shape.id} className="pointer-events-auto">
              <MindMapShapeComponent
                shape={shape}
                isSelected={selectedShapeId === shape.id}
                onSelect={() => {
                  setSelectedShapeId(shape.id);
                  setSelectedNodeId(null);
                }}
                onUpdate={handleUpdateShape}
                onDelete={() => handleDeleteShape(shape.id)}
                zoom={zoom}
              />
            </div>
          ))}

          {/* Render Mind Map Nodes */}
          {visibleNodes.map((node) => {
            const children = mindMapData.nodes.filter(n => n.parentId === node.id);
            const isSpotlighted = isSpotlight && activePresentationNode?.id === node.id;

            return (
              <div
                key={node.id}
                className="pointer-events-auto"
                style={{
                  opacity: isSpotlight && activePresentationNode && activePresentationNode.id !== node.id ? 0.25 : 1,
                }}
              >
                <MindMapNodeComponent
                  node={node}
                  hasChildren={children.length > 0}
                  childCount={children.length}
                  isRoot={!node.parentId}
                  isSelected={selectedNodeId === node.id}
                  isSpotlighted={!!isSpotlighted}
                  onSelect={() => {
                    setSelectedNodeId(node.id);
                    setSelectedShapeId(null);
                  }}
                  onUpdate={handleUpdateNode}
                  onAddChild={() => handleAddChildNode(node.id)}
                  onAddSibling={() => handleAddSiblingNode(node.id)}
                  onDelete={() => handleDeleteNode(node.id)}
                  onToggleCollapse={() => handleToggleCollapse(node.id)}
                  zoom={zoom}
                />
              </div>
            );
          })}
        </div>

        {/* Freehand Touch / Pen Drawing Canvas */}
        <MindMapDrawingCanvas
          isDrawingMode={isDrawingMode}
          activeTool={activeDrawingTool}
          strokeColor={strokeColor}
          strokeSize={strokeSize}
          strokes={mindMapData.drawings || []}
          onUpdateStrokes={handleUpdateStrokes}
          zoom={zoom}
          pan={pan}
        />

        {/* Presentation Mode HUD */}
        {isPresentationMode && (
          <MindMapPresentationOverlay
            nodes={mindMapData.nodes}
            currentIndex={presentationStep}
            onNavigate={setPresentationStep}
            onExit={() => setIsPresentationMode(false)}
            isSpotlight={isSpotlight}
            onToggleSpotlight={() => setIsSpotlight(!isSpotlight)}
            isDrawingMode={isDrawingMode}
            activeTool={activeDrawingTool}
            onSelectTool={setActiveDrawingTool}
            onToggleDrawingMode={() => setIsDrawingMode(!isDrawingMode)}
          />
        )}
      </div>

      {libraryModal && (
        <MindMapLibraryModal
          isOpen
          mode={libraryModal}
          onClose={() => setLibraryModal(null)}
          currentTitle={mindMapData.title || block.title || 'Untitled Mind Map'}
          mindMapData={mindMapData}
          onSaved={() => {}}
          onLoad={(loadedData) => updateData(loadedData)}
        />
      )}

      {isTeacherMode && (
        <MindMapSessionMonitorModal
          isOpen={isSessionOpen}
          onClose={() => setIsSessionOpen(false)}
          initialTitle={mindMapData.title || block.title || 'Live Mind Map'}
          initialMindMapData={mindMapData}
          onSaveBackToWidget={(finalMindMapData) => updateData(finalMindMapData)}
        />
      )}

      <JoinMindMapSessionModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        onJoined={(session) => {
          setIsJoinModalOpen(false);
          setJoinedSession(session);
        }}
      />
    </div>
  );
}
