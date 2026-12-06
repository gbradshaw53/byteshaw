import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { CurriculumBlock } from '../../../content/types';
import type { FlowchartData } from './flowchartTypes';
import { safeLocalStorageSet, safeLocalStorageGet, appAlert } from '../shims';
import { FlowchartCanvas } from './FlowchartCanvas';
import { ShapePalette } from './ShapePalette';
import { SystemFlowchartShapePalette } from './SystemFlowchartShapePalette';
import { PropertiesPanel } from './PropertiesPanel';
import { FlowchartWidgetHeader } from './FlowchartWidgetHeader';
import {
  exportFlowchart,
  copyFlowchartImageToClipboard,
  saveFlowchartJson,
  copyFlowchartJsonToClipboard,
  FlowchartExportStyle,
} from './utils/exportUtils';

interface FlowchartWidgetProps {
  block?: CurriculumBlock;
  onUpdateBlock?: (updatedBlock: CurriculumBlock) => void;
  /** 'system' swaps in the ISO 5807-style system-flowchart symbol set
   * (Document/Manual Input/Storage/Display/Comm. Link, alongside Process)
   * instead of the default program-flowchart set (rectangle/diamond/
   * parallelogram/start/stop) — everything else (canvas, connectors,
   * undo/redo, export, save/load) is shared unchanged between the two, so
   * this is a prop rather than a separate copy of this whole component.
   * Storage is still just `block.data` either way — a program-flowchart
   * block and a system-flowchart block are separate CurriculumBlock
   * instances (different `type`), so there's no collision to avoid. */
  variant?: 'program' | 'system';
}

export const FlowchartWidget: React.FC<FlowchartWidgetProps> = ({ block, onUpdateBlock, variant = 'program' }) => {
  const [data, setData] = useState<FlowchartData>({ shapes: [], connectors: [] });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingShapeId, setEditingShapeId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [connectorType, setConnectorType] = useState<'straight' | 'curve' | 'angular'>('curve');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  // Report-friendly theme — a system flowchart in particular is often
  // built specifically to paste into an A-level write-up, where the
  // default dark background/colour-coding isn't what should end up in the
  // document. Drives BOTH the live editing canvas (so toggling it is
  // actually visible) and every export/copy action — a toggle with no
  // visible effect when clicked just reads as broken.
  const [exportBackground, setExportBackground] = useState<'dark' | 'light'>('dark');
  const [exportMonochrome, setExportMonochrome] = useState(false);
  const exportStyle: FlowchartExportStyle = { background: exportBackground, monochrome: exportMonochrome };

  // Notification states for Copy & Save feedback
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  // History stacks
  const [history, setHistory] = useState<FlowchartData[]>([]);
  const [redoStack, setRedoStack] = useState<FlowchartData[]>([]);

  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ByteShaw: a pupil's diagram is kept in their browser (byteshaw:… so "Save my
  // progress" includes it). An admin editing the page (onUpdateBlock) edits the
  // widget's starting diagram, block.data, instead.
  const isTeacherEditing = Boolean(onUpdateBlock);
  const localStorageKey = block?.id && !isTeacherEditing ? `byteshaw:flowchart:${block.id}` : null;

  // Pupils: their own saved diagram first, else the widget's starting diagram.
  useEffect(() => {
    const fromBlock = block?.data && Array.isArray(block.data.shapes) && Array.isArray(block.data.connectors) ? block.data : null;
    if (!localStorageKey) {
      if (fromBlock) setData(fromBlock);
      return;
    }
    if (fromBlock && !safeLocalStorageGet(localStorageKey)) {
      setData(fromBlock);
      return;
    }
    const saved = safeLocalStorageGet(localStorageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.shapes) && Array.isArray(parsed.connectors)) {
          setData(parsed);
        }
      } catch (e) {
        console.error('Error loading flowchart from localStorage:', e);
      }
    }
  }, [block?.data, localStorageKey]);

  const saveToLocalStorage = (nextData: FlowchartData) => {
    if (localStorageKey) {
      safeLocalStorageSet(localStorageKey, JSON.stringify(nextData));
    }
    if (onUpdateBlock && block) {
      onUpdateBlock({
        ...block,
        data: nextData,
      });
    }
  };

  const handleExplicitSave = () => {
    saveToLocalStorage(data);
    setSaveStatus('Saved!');
    setTimeout(() => setSaveStatus(null), 2500);
  };

  const pushState = (nextState: FlowchartData) => {
    setHistory((prev) => [...prev, data]);
    setRedoStack([]);
    setData(nextState);
    saveToLocalStorage(nextState);
  };

  const updateDataDirectly = (nextState: FlowchartData) => {
    setData(nextState);
    saveToLocalStorage(nextState);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setRedoStack((prevRedo) => [data, ...prevRedo]);
    setHistory((prevHist) => prevHist.slice(0, -1));
    setData(prev);
    setSelectedIds([]);
    saveToLocalStorage(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setHistory((prevHist) => [...prevHist, data]);
    setRedoStack((prevRedo) => prevRedo.slice(1));
    setData(next);
    setSelectedIds([]);
    saveToLocalStorage(next);
  };

  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const clearConfirmTimeoutRef = useRef<any>(null);

  const handleClearAll = () => {
    if (!showClearConfirm) {
      setShowClearConfirm(true);
      if (clearConfirmTimeoutRef.current) clearTimeout(clearConfirmTimeoutRef.current);
      clearConfirmTimeoutRef.current = setTimeout(() => {
        setShowClearConfirm(false);
      }, 4000);
    } else {
      if (clearConfirmTimeoutRef.current) clearTimeout(clearConfirmTimeoutRef.current);
      setShowClearConfirm(false);
      const empty = { shapes: [], connectors: [] };
      pushState(empty);
      setSelectedIds([]);
    }
  };

  useEffect(() => {
    return () => {
      if (clearConfirmTimeoutRef.current) clearTimeout(clearConfirmTimeoutRef.current);
    };
  }, []);

  const handleDuplicate = () => {
    if (selectedIds.length === 0) return;

    const newShapes: FlowchartData['shapes'] = [];
    const idMap = new Map<string, string>();

    selectedIds.forEach((id) => {
      const shape = data.shapes.find((s) => s.id === id);
      if (shape) {
        const newId = `shape-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
        idMap.set(id, newId);
        newShapes.push({
          ...shape,
          id: newId,
          x: Math.round((shape.x + 30) / 10) * 10,
          y: Math.round((shape.y + 30) / 10) * 10,
          text: `${shape.text} (Copy)`,
        });
      }
    });

    const newConnectors: FlowchartData['connectors'] = [];
    data.connectors.forEach((conn) => {
      if (selectedIds.includes(conn.fromNodeId) && selectedIds.includes(conn.toNodeId)) {
        const fromId = idMap.get(conn.fromNodeId);
        const toId = idMap.get(conn.toNodeId);
        if (fromId && toId) {
          const newPoints = conn.points.map((p, idx) => {
            if (idx === 0 || idx === conn.points.length - 1) {
              return p;
            }
            return { x: p.x + 30, y: p.y + 30 };
          });

          newConnectors.push({
            ...conn,
            id: `conn-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            fromNodeId: fromId,
            toNodeId: toId,
            points: newPoints,
          });
        }
      }
    });

    const nextData = {
      shapes: [...data.shapes, ...newShapes],
      connectors: [...data.connectors, ...newConnectors],
    };

    pushState(nextData);
    setSelectedIds(newShapes.map((ns) => ns.id));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const isCmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          const nextData = {
            shapes: data.shapes.filter((s) => !selectedIds.includes(s.id)),
            connectors: data.connectors.filter(
              (c) =>
                !selectedIds.includes(c.id) &&
                !selectedIds.includes(c.fromNodeId) &&
                !selectedIds.includes(c.toNodeId)
            ),
          };
          pushState(nextData);
          setSelectedIds([]);
        }
      } else if (isCmdOrCtrl && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if (isCmdOrCtrl && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (isCmdOrCtrl && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleExplicitSave();
      } else if (isCmdOrCtrl && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDuplicate();
      } else if (e.key === 'Escape' && isFullscreen) {
        e.preventDefault();
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [data, selectedIds, history, redoStack, isFullscreen]);

  const handleExport = (format: 'png' | 'jpg') => {
    exportFlowchart(data, format, 'flowchart', exportStyle);
  };

  const handleExportSvg = () => {
    exportFlowchart(data, 'svg', 'flowchart', exportStyle);
  };

  const handleCopyImage = async () => {
    const success = await copyFlowchartImageToClipboard(data, exportStyle);
    if (success) {
      setCopyStatus('Image Copied!');
      setTimeout(() => setCopyStatus(null), 2500);
    } else {
      const jsonSuccess = await copyFlowchartJsonToClipboard(data);
      if (jsonSuccess) {
        setCopyStatus('JSON Copied!');
        setTimeout(() => setCopyStatus(null), 2500);
      }
    }
  };

  const handleSaveJsonFile = () => {
    saveFlowchartJson(data, 'flowchart');
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && Array.isArray(parsed.shapes) && Array.isArray(parsed.connectors)) {
          pushState(parsed);
          setSelectedIds([]);
          setSaveStatus('File Loaded!');
          setTimeout(() => setSaveStatus(null), 2500);
        } else {
          void appAlert('Invalid flowchart file format.');
        }
      } catch (err) {
        console.error('Failed to parse flowchart file:', err);
        void appAlert('Could not read JSON flowchart file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  type ShapeType = FlowchartData['shapes'][number]['type'];

  const handleAddShape = (type: ShapeType) => {
    const x = 150 + (data.shapes.length * 20) % 200;
    const y = 100 + (data.shapes.length * 20) % 150;
    handleAddShapeAt(type, x, y);
  };

  const handleAddShapeAt = (
    type: ShapeType,
    x: number,
    y: number
  ) => {
    let width = 120;
    let height = 60;
    let text = 'New Node';
    let color = '#2563eb';

    if (type === 'start') {
      width = 100;
      height = 50;
      text = 'Start';
      color = '#059669';
    } else if (type === 'stop') {
      width = 100;
      height = 50;
      text = 'Stop';
      color = '#e11d48';
    } else if (type === 'diamond') {
      width = 120;
      height = 80;
      text = 'Decision';
      color = '#d97706';
    } else if (type === 'parallelogram') {
      width = 120;
      height = 60;
      text = 'Input/Output';
      color = '#7c3aed';
    } else if (type === 'document') {
      width = 120;
      height = 70;
      text = 'Document';
      color = '#0284c7';
    } else if (type === 'manual_input') {
      width = 120;
      height = 60;
      text = 'Manual Input';
      color = '#d97706';
    } else if (type === 'storage') {
      width = 110;
      height = 70;
      text = 'Storage';
      color = '#7c3aed';
    } else if (type === 'display') {
      width = 120;
      height = 60;
      text = 'Display';
      color = '#0d9488';
    } else if (type === 'comm_link') {
      width = 110;
      height = 60;
      text = 'Comm. Link';
      color = '#e11d48';
    }

    const newShape = {
      id: `shape-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type,
      x,
      y,
      width,
      height,
      text,
      color,
    };

    const nextData = {
      ...data,
      shapes: [...data.shapes, newShape],
    };

    pushState(nextData);
    setSelectedIds([newShape.id]);
  };

  const handleConnectModeToggle = () => {
    setIsConnecting(!isConnecting);
  };

  const isStandalone = typeof window !== 'undefined' && window.location.search.includes('widget=');

  // Fixed inset-0 only actually pins to the VIEWPORT if nothing between
  // this element and <body> has its own transform/filter/perspective — an
  // animated Framer Motion wrapper around this widget gives it one, which
  // silently confines "fullscreen" to that ancestor's box instead of the
  // real screen (its top can end up clipped/scrolled out of view, hiding
  // the header's icons). Portaling straight to document.body when
  // fullscreen sidesteps that entirely, matching every modal in this app
  // and FlowchartPracticeWidget's own fullscreen mode.
  const content = (
    <div className={`flex flex-col ${isFullscreen ? 'fixed inset-0 z-[100000] rounded-none' : `${isStandalone ? 'h-[calc(100vh-170px)] md:h-[calc(100vh-150px)] lg:h-[calc(100vh-140px)] flex-1' : 'min-h-[580px] h-[calc(100vh-240px)] max-h-[880px]'} rounded-2xl`} border border-slate-800 overflow-hidden bg-slate-900 shadow-2xl`}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImportJsonFile}
        accept=".json,application/json"
        className="hidden"
      />

      <FlowchartWidgetHeader
        title={variant === 'system' ? 'System Flowchart Designer' : 'Flowchart Designer'}
        exportBackground={exportBackground}
        onSetExportBackground={setExportBackground}
        exportMonochrome={exportMonochrome}
        onSetExportMonochrome={setExportMonochrome}
        isConnecting={isConnecting}
        historyLength={history.length}
        redoStackLength={redoStack.length}
        saveStatus={saveStatus}
        copyStatus={copyStatus}
        showClearConfirm={showClearConfirm}
        fileInputRef={fileInputRef}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen((v) => !v)}
        handleUndo={handleUndo}
        handleRedo={handleRedo}
        handleExplicitSave={handleExplicitSave}
        handleCopyImage={handleCopyImage}
        handleClearAll={handleClearAll}
        handleSaveJsonFile={handleSaveJsonFile}
        handleExport={handleExport}
        handleExportSvg={handleExportSvg}
        onOpenJsonClick={() => fileInputRef.current?.click()}
      />

      <div className="flex flex-1 overflow-hidden" ref={canvasRef}>
        {variant === 'system' ? (
          <SystemFlowchartShapePalette
            onAddShape={handleAddShape}
            onSetConnectorType={setConnectorType}
            connectorType={connectorType}
          />
        ) : (
          <ShapePalette
            onAddShape={handleAddShape}
            onSetConnectorType={setConnectorType}
            connectorType={connectorType}
          />
        )}
        <FlowchartCanvas
          data={data}
          setData={updateDataDirectly}
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}
          editingShapeId={editingShapeId}
          setEditingShapeId={setEditingShapeId}
          isConnecting={isConnecting}
          setIsConnecting={setIsConnecting}
          connectorType={connectorType}
          pushState={pushState}
          onAddShapeAt={handleAddShapeAt}
          canvasTheme={exportBackground}
          monochrome={exportMonochrome}
        />
        <PropertiesPanel
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}
          data={data}
          setData={updateDataDirectly}
          onConnect={handleConnectModeToggle}
          pushState={pushState}
          handleDuplicate={handleDuplicate}
        />
      </div>
    </div>
  );

  return isFullscreen ? createPortal(content, document.body) : content;
};
