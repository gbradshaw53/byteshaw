// Split out of MindMapBlock.tsx (copied from CompshawV7) to keep files under 500 lines.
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
import { type MindMapBlockProps } from './MindMapBlock';

export function useMindMapBlock({
  block,
  isTeacherMode,
  onUpdateBlock,
  isFullscreen = false,
  setIsFullscreen,
  userRole,
  fillContainer = false,
}: MindMapBlockProps) {
  // Default data fallback
  const mindMapData: MindMapData = useMemo(() => {
    if (block.mindMapData && block.mindMapData.nodes && block.mindMapData.nodes.length > 0) {
      return block.mindMapData;
    }
    const rootId = `node-root-${block.id}`;
    return {
      title: block.title || 'Interactive Mind Map',
      centralTopic: 'Central Topic',
      layoutStyle: 'organic',
      lineStyle: 'curved',
      theme: 'midnight',
      nodes: [
        { id: rootId, parentId: null, text: 'Central Topic', shape: 'rounded', color: '#6366f1', textColor: '#ffffff', fontSize: 20, icon: '💡', x: 0, y: 0 },
        { id: `node-1-${block.id}`, parentId: rootId, text: 'Key Principle 1', shape: 'rounded', color: '#10b981', textColor: '#ffffff', fontSize: 15, icon: '🎯', x: 240, y: -100 },
        { id: `node-2-${block.id}`, parentId: rootId, text: 'Key Principle 2', shape: 'rounded', color: '#f59e0b', textColor: '#ffffff', fontSize: 15, icon: '⚡', x: 240, y: 100 },
        { id: `node-3-${block.id}`, parentId: rootId, text: 'Examples & Applications', shape: 'rounded', color: '#ec4899', textColor: '#ffffff', fontSize: 15, icon: '🌟', x: -240, y: 0 },
      ],
      shapes: [],
      drawings: [],
    };
  }, [block.mindMapData, block.id, block.title]);

  // Viewport / Navigation State
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 400, y: 300 });
  const [isPanning, setIsPanning] = useState(false);
  const dragPanStart = useRef({ x: 0, y: 0, startPanX: 0, startPanY: 0 });

  // Selection state
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);

  // Drawing mode state — opens straight into pen/draw mode for a
  // super-admin login, since that's the account this widget's touchscreen/
  // stylus workflow is mainly used from; every other role still opens into
  // the normal node-editing mode, unchanged.
  const [isDrawingMode, setIsDrawingMode] = useState(userRole === 'super_admin');
  const [activeDrawingTool, setActiveDrawingTool] = useState<'pen' | 'highlighter' | 'marker' | 'eraser' | 'laser'>('pen');
  const [strokeColor, setStrokeColor] = useState('#ef4444');
  const [strokeSize, setStrokeSize] = useState(3.5);

  // Personal Mind Map Library — save the current map to (or load one from)
  // the signed-in user's own account, independent of which curriculum page
  // it lives on. See MindMapLibraryModal.tsx.
  const [libraryModal, setLibraryModal] = useState<'save' | 'load' | null>(null);

  // Presentation Mode state
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [presentationStep, setPresentationStep] = useState(0);
  const [isSpotlight, setIsSpotlight] = useState(false);

  // Live Mind Map Session (teacher monitor + student join-by-code) — every
  // joined student sees and edits the SAME shared map, seeded from
  // whatever is currently saved here (mindMapData below) at the moment
  // the session starts. Entirely separate from this widget's own saved
  // map: the session lives in its own Firestore doc, and this widget is
  // only updated if the teacher explicitly saves the session's result
  // back onto it when ending. See MindMapSessionMonitorModal.tsx.
  const [isSessionOpen, setIsSessionOpen] = useState(false);

  // Joining someone else's Live Mind Map Session from right here in the
  // widget — the same entry point as the header's "Join Mind Map" button
  // (AppHeader.tsx/App.tsx), just reachable without leaving the widget.
  // Once joined, this widget's own view is replaced by the full-page
  // session (StudentMindMapSessionPage renders `fixed inset-0`, so it
  // covers the whole screen regardless of where in the tree it's mounted
  // from) until the student leaves or the teacher ends it.
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [joinedSession, setJoinedSession] = useState<MindMapSessionInfo | null>(null);

  // Active theme
  const activeThemeId = mindMapData.theme || 'midnight';
  const themeConfig = MIND_MAP_THEMES[activeThemeId] || MIND_MAP_THEMES.midnight;

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasWorldRef = useRef<HTMLDivElement>(null);

  // Center initial view on mount
  useEffect(() => {
    if (containerRef.current) {
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      setPan({ x: width / 2, y: height / 2 });
    }
  }, []);

  const {
    updateData,
    handleUpdateNode,
    handleAddChildNode,
    handleAddSiblingNode,
    handleDeleteNode,
    handleToggleCollapse,
    handleAddRootChild,
    handleAddShape,
    handleUpdateShape,
    handleDeleteShape,
    handleUpdateStrokes,
    handleClearDrawings,
    handleAutoLayout,
    handleApplyTemplate,
  } = useMindMapDataActions({
    block,
    onUpdateBlock,
    mindMapData,
    pan,
    zoom,
    containerRef,
    setSelectedNodeId,
    setSelectedShapeId,
  });

  // Export to PNG
  const handleExportPng = async () => {
    if (!containerRef.current) return;
    try {
      const dataUrl = await toPng(containerRef.current, {
        backgroundColor: themeConfig.canvasBg,
        quality: 0.95,
      });
      const link = document.createElement('a');
      link.download = `${mindMapData.title.replace(/\s+/g, '_')}_mindmap.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed', err);
    }
  };

  // Zoom & Pan Handlers
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      const zoomFactor = -e.deltaY * 0.0015;
      const nextZoom = Math.max(0.3, Math.min(2.0, zoom + zoomFactor));
      setZoom(nextZoom);
    } else {
      setPan(prev => ({ x: prev.x - e.deltaX, y: prev.y - e.deltaY }));
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent) => {
    if (isDrawingMode) return;
    if (e.target === containerRef.current || (e.target as HTMLElement).tagName === 'svg') {
      setSelectedNodeId(null);
      setSelectedShapeId(null);
      setIsPanning(true);
      dragPanStart.current = {
        x: e.clientX,
        y: e.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
      };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent) => {
    if (!isPanning) return;
    const dx = e.clientX - dragPanStart.current.x;
    const dy = e.clientY - dragPanStart.current.y;
    setPan({
      x: dragPanStart.current.startPanX + dx,
      y: dragPanStart.current.startPanY + dy,
    });
  };

  const handleCanvasPointerUp = (e: React.PointerEvent) => {
    if (!isPanning) return;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
    setIsPanning(false);
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') {
        return;
      }

      if (e.key === 'Escape') {
        if (isPresentationMode) setIsPresentationMode(false);
        else {
          setSelectedNodeId(null);
          setSelectedShapeId(null);
        }
      }

      if (isPresentationMode) {
        if (e.key === 'ArrowRight' || e.key === ' ') {
          e.preventDefault();
          setPresentationStep(s => Math.min(mindMapData.nodes.length - 1, s + 1));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setPresentationStep(s => Math.max(0, s - 1));
        }
        return;
      }

      if (selectedNodeId) {
        if (e.key === 'Tab') {
          e.preventDefault();
          handleAddChildNode(selectedNodeId);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          handleAddSiblingNode(selectedNodeId);
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          handleDeleteNode(selectedNodeId);
        }
      } else if (selectedShapeId && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        handleDeleteShape(selectedShapeId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, selectedShapeId, isPresentationMode, mindMapData.nodes]);

  // Focus and center on presentation step node
  useEffect(() => {
    if (isPresentationMode) {
      const currentNode = mindMapData.nodes[presentationStep];
      if (currentNode && containerRef.current) {
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;
        const targetX = width / 2 - (currentNode.x ?? 0) * zoom;
        const targetY = height / 2 - (currentNode.y ?? 0) * zoom;
        setPan({ x: targetX, y: targetY });
      }
    }
  }, [isPresentationMode, presentationStep, zoom, mindMapData.nodes]);

  // Compute hidden nodes when a parent branch is collapsed
  const collapsedParentIds = useMemo(() => {
    const ids = new Set<string>();
    mindMapData.nodes.forEach(n => {
      if (n.isCollapsed) ids.add(n.id);
    });
    return ids;
  }, [mindMapData.nodes]);

  const hiddenNodeIds = useMemo(() => {
    const hidden = new Set<string>();
    if (collapsedParentIds.size === 0) return hidden;

    let added = true;
    while (added) {
      added = false;
      mindMapData.nodes.forEach(n => {
        if (n.parentId && (collapsedParentIds.has(n.parentId) || hidden.has(n.parentId)) && !hidden.has(n.id)) {
          hidden.add(n.id);
          added = true;
        }
      });
    }
    return hidden;
  }, [mindMapData.nodes, collapsedParentIds]);

  const visibleNodes = useMemo(() => {
    return mindMapData.nodes.filter(n => !hiddenNodeIds.has(n.id));
  }, [mindMapData.nodes, hiddenNodeIds]);

  const activePresentationNode = isPresentationMode ? mindMapData.nodes[presentationStep] : null;

  // Joined someone else's Live Session — replace this widget entirely
  // with that full-page session view until the student leaves or the
  // teacher ends it (see the isJoinModalOpen/joinedSession state above).
  return { block, isTeacherMode, onUpdateBlock, isFullscreen, setIsFullscreen, userRole, fillContainer, mindMapData, zoom, setZoom, pan, setPan, isPanning, setIsPanning, dragPanStart, selectedNodeId, setSelectedNodeId, selectedShapeId, setSelectedShapeId, isDrawingMode, setIsDrawingMode, activeDrawingTool, setActiveDrawingTool, strokeColor, setStrokeColor, strokeSize, setStrokeSize, libraryModal, setLibraryModal, isPresentationMode, setIsPresentationMode, presentationStep, setPresentationStep, isSpotlight, setIsSpotlight, isSessionOpen, setIsSessionOpen, isJoinModalOpen, setIsJoinModalOpen, joinedSession, setJoinedSession, activeThemeId, themeConfig, containerRef, canvasWorldRef, updateData, handleUpdateNode, handleAddChildNode, handleAddSiblingNode, handleDeleteNode, handleToggleCollapse, handleAddRootChild, handleAddShape, handleUpdateShape, handleDeleteShape, handleUpdateStrokes, handleClearDrawings, handleAutoLayout, handleApplyTemplate, handleExportPng, handleWheel, handleCanvasPointerDown, handleCanvasPointerMove, handleCanvasPointerUp, collapsedParentIds, hiddenNodeIds, visibleNodes, activePresentationNode };
}

export type MindMapBlockState = ReturnType<typeof useMindMapBlock>;
