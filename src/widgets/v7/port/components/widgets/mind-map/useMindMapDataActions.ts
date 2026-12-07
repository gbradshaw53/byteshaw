import React, { type RefObject } from 'react';
import { CurriculumBlock, MindMapData, MindMapNodeItem, MindMapShapeItem, MindMapDrawingStroke } from '../../../types';
import { MindMapTemplate } from './mindMapTypes';
import { autoLayoutMindMap } from './mindMapLayout';
import { appConfirm } from '../../../utils/appDialog';

interface UseMindMapDataActionsParams {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  mindMapData: MindMapData;
  pan: { x: number; y: number };
  zoom: number;
  containerRef: RefObject<HTMLDivElement>;
  setSelectedNodeId: (id: string | null) => void;
  setSelectedShapeId: (id: string | null) => void;
}

/**
 * Owns every node/shape/drawing CRUD operation on the mind map's data
 * (add/update/delete/collapse nodes, add/update/delete shapes, freehand
 * drawing updates, auto-layout, and template application). Split out of
 * MindMapBlock.tsx purely to keep that file under the 500-line limit.
 */
export function useMindMapDataActions({
  block,
  onUpdateBlock,
  mindMapData,
  pan,
  zoom,
  containerRef,
  setSelectedNodeId,
  setSelectedShapeId,
}: UseMindMapDataActionsParams) {
  const updateData = React.useCallback((newData: MindMapData) => {
    onUpdateBlock({
      ...block,
      mindMapData: newData,
    });
  }, [block, onUpdateBlock]);

  // Node CRUD handlers
  const handleUpdateNode = (updatedNode: MindMapNodeItem) => {
    const updatedNodes = mindMapData.nodes.map(n => n.id === updatedNode.id ? updatedNode : n);
    updateData({ ...mindMapData, nodes: updatedNodes });
  };

  const handleAddChildNode = (parentId: string) => {
    const parent = mindMapData.nodes.find(n => n.id === parentId);
    if (!parent) return;

    const parentX = parent.x ?? 0;
    const parentY = parent.y ?? 0;
    const isRight = parentX >= 0;
    const newX = parentX + (isRight ? 200 : -200);
    const existingSiblings = mindMapData.nodes.filter(n => n.parentId === parentId);
    const newY = parentY + existingSiblings.length * 60 - 30;

    const newNode: MindMapNodeItem = {
      id: `node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      parentId,
      text: 'New Idea',
      shape: 'rounded',
      color: parent.color || '#38bdf8',
      textColor: '#ffffff',
      fontSize: 14,
      x: newX,
      y: newY,
    };

    updateData({
      ...mindMapData,
      nodes: [...mindMapData.nodes, newNode],
    });
    setSelectedNodeId(newNode.id);
  };

  const handleAddSiblingNode = (siblingId: string) => {
    const sibling = mindMapData.nodes.find(n => n.id === siblingId);
    if (!sibling || !sibling.parentId) return;

    const parent = mindMapData.nodes.find(n => n.id === sibling.parentId);
    const siblingX = sibling.x ?? 0;
    const siblingY = sibling.y ?? 0;

    const newNode: MindMapNodeItem = {
      id: `node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      parentId: sibling.parentId,
      text: 'New Idea',
      shape: sibling.shape || 'rounded',
      color: sibling.color || parent?.color || '#38bdf8',
      textColor: '#ffffff',
      fontSize: sibling.fontSize || 14,
      x: siblingX,
      y: siblingY + 70,
    };

    updateData({
      ...mindMapData,
      nodes: [...mindMapData.nodes, newNode],
    });
    setSelectedNodeId(newNode.id);
  };

  const handleDeleteNode = (nodeId: string) => {
    const node = mindMapData.nodes.find(n => n.id === nodeId);
    if (!node || !node.parentId) return; // Cannot delete root

    // Collect all descendant ids recursively
    const idsToDelete = new Set<string>([nodeId]);
    let added = true;
    while (added) {
      added = false;
      mindMapData.nodes.forEach(n => {
        if (n.parentId && idsToDelete.has(n.parentId) && !idsToDelete.has(n.id)) {
          idsToDelete.add(n.id);
          added = true;
        }
      });
    }

    const remainingNodes = mindMapData.nodes.filter(n => !idsToDelete.has(n.id));
    updateData({ ...mindMapData, nodes: remainingNodes });
    setSelectedNodeId(null);
  };

  const handleToggleCollapse = (nodeId: string) => {
    const updated = mindMapData.nodes.map(n => n.id === nodeId ? { ...n, isCollapsed: !n.isCollapsed } : n);
    updateData({ ...mindMapData, nodes: updated });
  };

  // Add generic root child node
  const handleAddRootChild = () => {
    const root = mindMapData.nodes.find(n => !n.parentId) || mindMapData.nodes[0];
    if (root) handleAddChildNode(root.id);
  };

  // Shape CRUD
  const handleAddShape = (type: 'rectangle' | 'circle' | 'callout' | 'sticky') => {
    const shapes = mindMapData.shapes || [];
    const newShape: MindMapShapeItem = {
      id: `shape-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type,
      x: -pan.x / zoom + (containerRef.current?.clientWidth || 800) / (2 * zoom) - 70,
      y: -pan.y / zoom + (containerRef.current?.clientHeight || 600) / (2 * zoom) - 50,
      width: type === 'sticky' ? 140 : 150,
      height: type === 'sticky' ? 120 : 90,
      color: type === 'sticky' ? '#f59e0b' : '#6366f1',
      text: type === 'sticky' ? 'Classroom Note...' : '',
    };
    updateData({ ...mindMapData, shapes: [...shapes, newShape] });
    setSelectedShapeId(newShape.id);
  };

  const handleUpdateShape = (updatedShape: MindMapShapeItem) => {
    const shapes = (mindMapData.shapes || []).map(s => s.id === updatedShape.id ? updatedShape : s);
    updateData({ ...mindMapData, shapes });
  };

  const handleDeleteShape = (shapeId: string) => {
    const shapes = (mindMapData.shapes || []).filter(s => s.id !== shapeId);
    updateData({ ...mindMapData, shapes });
    setSelectedShapeId(null);
  };

  // Freehand drawing updates
  const handleUpdateStrokes = (strokes: MindMapDrawingStroke[]) => {
    updateData({ ...mindMapData, drawings: strokes });
  };

  const handleClearDrawings = async () => {
    if ((await appConfirm('Clear all pen and highlighter drawings on this mind map?'))) {
      updateData({ ...mindMapData, drawings: [] });
    }
  };

  // Auto Layout
  const handleAutoLayout = () => {
    const positions = autoLayoutMindMap(mindMapData.nodes);
    const updated = mindMapData.nodes.map(n => {
      const pos = positions[n.id];
      if (pos) return { ...n, x: pos.x, y: pos.y };
      return n;
    });
    updateData({ ...mindMapData, nodes: updated });
  };

  // Templates
  const handleApplyTemplate = async (tmpl: MindMapTemplate) => {
    if ((await appConfirm(`Apply "${tmpl.name}" template? This will format the mind map branches.`))) {
      const idMap: Record<string, string> = {};
      const newNodes: MindMapNodeItem[] = tmpl.nodes.map((n, idx) => {
        const id = `node-${Date.now()}-${idx}`;
        idMap[String(idx)] = id;
        return {
          ...n,
          id,
          parentId: n.parentId === null ? null : (idMap[n.parentId] || idMap['0']),
        };
      });

      updateData({
        ...mindMapData,
        title: tmpl.name,
        nodes: newNodes,
        shapes: [],
        drawings: [],
      });
    }
  };

  return {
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
  };
}
