import React, { useState } from 'react';
import { FlowchartData } from './flowchartTypes';
import { Layers, Copy, Trash2 } from 'lucide-react';
import { getShapePort } from './canvasGeometry';
import { ShapePropertiesView } from './properties/ShapePropertiesView';
import { ConnectorPropertiesView } from './properties/ConnectorPropertiesView';
import { ExercisesView } from './properties/ExercisesView';
import { TemplatesView } from './properties/TemplatesView';
import { TASKS } from './properties/flowchartTemplates';

interface Props {
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  data: FlowchartData;
  setData: (data: FlowchartData) => void;
  onConnect: () => void;
  pushState: (nextState: FlowchartData) => void;
  handleDuplicate: () => void;
}

export const PropertiesPanel: React.FC<Props> = ({
  selectedIds,
  setSelectedIds,
  data,
  setData,
  onConnect,
  pushState,
  handleDuplicate,
}) => {
  const [view, setView] = useState<'properties' | 'exercises' | 'templates'>('properties');
  const [validationResult, setValidationResult] = useState<Record<number, string>>({});

  const selectedShape = data.shapes.find((s) => selectedIds.length === 1 && s.id === selectedIds[0]);
  const selectedConnector = data.connectors.find((c) => selectedIds.length === 1 && c.id === selectedIds[0]);

  // Recalculates ports on dimensions update
  const updateConnectorPoints = (
    shapeId: string,
    x: number,
    y: number,
    width: number,
    height: number,
    connectors: FlowchartData['connectors']
  ) => {
    return connectors.map((conn) => {
      let updatedPoints = [...conn.points];
      const tempShape = {
        x,
        y,
        width,
        height,
        type: data.shapes.find((s) => s.id === shapeId)?.type || 'rectangle',
      };

      if (conn.fromNodeId === shapeId) {
        const port = conn.fromPort || 'bottom';
        updatedPoints[0] = getShapePort(tempShape, port);
      }
      if (conn.toNodeId === shapeId) {
        const port = conn.toPort || 'top';
        updatedPoints[updatedPoints.length - 1] = getShapePort(tempShape, port);
      }
      return { ...conn, points: updatedPoints };
    });
  };

  const updateShape = (updates: Partial<typeof selectedShape>) => {
    if (!selectedShape) return;
    const nextShapes = data.shapes.map((s) =>
      s.id === selectedShape.id ? { ...s, ...updates } : s
    );

    const s = nextShapes.find((x) => x.id === selectedShape.id);
    let nextConnectors = [...data.connectors];
    if (s && (updates.width !== undefined || updates.height !== undefined)) {
      nextConnectors = updateConnectorPoints(s.id, s.x, s.y, s.width, s.height, nextConnectors);
    }

    setData({
      ...data,
      shapes: nextShapes,
      connectors: nextConnectors,
    });
  };

  const updateShapeComplete = (updates: Partial<typeof selectedShape>) => {
    if (!selectedShape) return;
    const nextShapes = data.shapes.map((s) =>
      s.id === selectedShape.id ? { ...s, ...updates } : s
    );
    const s = nextShapes.find((x) => x.id === selectedShape.id);
    let nextConnectors = [...data.connectors];
    if (s && (updates.width !== undefined || updates.height !== undefined)) {
      nextConnectors = updateConnectorPoints(s.id, s.x, s.y, s.width, s.height, nextConnectors);
    }

    pushState({
      ...data,
      shapes: nextShapes,
      connectors: nextConnectors,
    });
  };

  const updateConnector = (updates: Partial<typeof selectedConnector>) => {
    if (!selectedConnector) return;
    const nextConnectors = data.connectors.map((c) =>
      c.id === selectedConnector.id ? { ...c, ...updates } : c
    );
    setData({ ...data, connectors: nextConnectors });
  };

  const updateConnectorComplete = (updates: Partial<typeof selectedConnector>) => {
    if (!selectedConnector) return;
    const nextConnectors = data.connectors.map((c) =>
      c.id === selectedConnector.id ? { ...c, ...updates } : c
    );
    pushState({ ...data, connectors: nextConnectors });
  };

  const handleBulkColorChange = (color: string) => {
    const nextShapes = data.shapes.map((s) =>
      selectedIds.includes(s.id) ? { ...s, color } : s
    );
    const nextConnectors = data.connectors.map((c) =>
      selectedIds.includes(c.id) ? { ...c, color } : c
    );
    pushState({ ...data, shapes: nextShapes, connectors: nextConnectors });
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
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
  };

  const checkTask = (taskId: number) => {
    const shapeTypes = data.shapes.map((s) => s.type);
    if (taskId === 1) {
      return (['start', 'rectangle', 'stop'] as const).every((t) => shapeTypes.includes(t))
        ? 'Pass! You have Start, Action, and Stop nodes.'
        : 'Missing: Please include a Start, a Rectangle (Action), and a Stop node.';
    }
    if (taskId === 2) {
      return shapeTypes.includes('diamond')
        ? 'Pass! You added a Decision (Diamond) node.'
        : 'Missing: Add a Diamond node to represent a condition check.';
    }
    if (taskId === 3) {
      return (['start', 'diamond', 'rectangle', 'stop'] as const).every((t) => shapeTypes.includes(t)) &&
        data.connectors.length >= 4
        ? 'Pass! Timer sequence logic built successfully.'
        : 'Missing: Ensure you have Start, Diamond, Action, Stop and loop connectors.';
    }
    if (taskId === 4) {
      return shapeTypes.includes('parallelogram')
        ? 'Pass! Input/Output parallelogram integrated.'
        : 'Missing: Add a Parallelogram node to capture system input/output.';
    }
    if (taskId === 5) {
      return data.shapes.length >= 6 && data.connectors.length >= 5
        ? 'Pass! Highly detailed flowchart structure completed.'
        : `Missing: Current counts are ${data.shapes.length} shapes and ${data.connectors.length} connectors. Build at least 6 shapes & 5 links.`;
    }
    return 'Task not found';
  };

  const handleValidateTask = (taskId: number) => {
    const result = checkTask(taskId);
    setValidationResult((prev) => ({ ...prev, [taskId]: result }));
  };

  const loadTemplate = (templateData: FlowchartData) => {
    pushState(templateData);
    setSelectedIds([]);
  };

  const swatches = [
    { value: '#059669', name: 'Start/Stop' },
    { value: '#2563eb', name: 'Action' },
    { value: '#d97706', name: 'Decision' },
    { value: '#7c3aed', name: 'IO' },
    { value: '#e11d48', name: 'Stop' },
    { value: '#475569', name: 'Neutral' },
  ];

  return (
    <div className="w-80 bg-slate-900 border-l border-slate-800 p-4 text-white flex flex-col shadow-2xl h-full select-none overflow-y-auto">
      {/* Tab Selectors */}
      <div className="flex bg-slate-950 rounded-xl p-1 mb-5 border border-slate-800 shrink-0">
        {(['properties', 'exercises', 'templates'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setView(tab)}
            className={`flex-1 text-xs py-2 rounded-lg transition-all cursor-pointer ${
              view === tab
                ? 'bg-slate-800 text-cyan-400 font-bold shadow-md shadow-slate-950/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 space-y-6">
        {view === 'properties' ? (
          selectedShape ? (
            <ShapePropertiesView
              selectedShape={selectedShape}
              updateShape={updateShape}
              updateShapeComplete={updateShapeComplete}
              handleDuplicate={handleDuplicate}
              handleDeleteSelected={handleDeleteSelected}
              swatches={swatches}
            />
          ) : selectedConnector ? (
            <ConnectorPropertiesView
              selectedConnector={selectedConnector}
              updateConnector={updateConnector}
              updateConnectorComplete={updateConnectorComplete}
              handleDeleteSelected={handleDeleteSelected}
              data={data}
              pushState={pushState}
            />
          ) : selectedIds.length > 1 ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  Bulk Selection Properties
                </span>
                <span className="text-[10px] bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded font-bold">
                  {selectedIds.length} Selected
                </span>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider">
                  Apply Bulk Fill Color
                </label>
                <div className="grid grid-cols-6 gap-1.5">
                  {swatches.map((swatch) => (
                    <button
                      key={swatch.value}
                      onClick={() => handleBulkColorChange(swatch.value)}
                      className="h-6 w-full rounded border border-slate-950 cursor-pointer shadow-sm hover:scale-110 active:scale-95 transition-all"
                      style={{ backgroundColor: swatch.value }}
                      title={swatch.name}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-800">
                <button
                  onClick={handleDuplicate}
                  className="flex items-center justify-center gap-1.5 bg-slate-800 text-slate-200 p-2.5 rounded-lg text-xs font-semibold hover:bg-slate-700 transition-all shadow cursor-pointer"
                >
                  <Copy size={13} /> Duplicate All
                </button>
                <button
                  onClick={handleDeleteSelected}
                  className="flex items-center justify-center gap-1.5 bg-rose-900/50 border border-rose-800 text-rose-200 p-2.5 rounded-lg text-xs font-semibold hover:bg-rose-900 transition-all shadow cursor-pointer"
                >
                  <Trash2 size={13} /> Delete All
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-slate-200 text-xs mb-3 flex items-center gap-1.5">
                  <Layers size={13} className="text-cyan-400" /> Standard Legend
                </h4>
                <ul className="space-y-2.5">
                  <li className="flex items-center text-[11px] text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2.5 shrink-0 shadow shadow-emerald-500/30"></span>
                    <div>
                      <span className="font-semibold text-white">Start / Stop</span>
                      <p className="text-[10px] text-slate-500">Flow entry/exit</p>
                    </div>
                  </li>
                  <li className="flex items-center text-[11px] text-slate-300">
                    <span className="w-2.5 h-2.5 rounded bg-blue-500 mr-2.5 shrink-0 shadow shadow-blue-500/30"></span>
                    <div>
                      <span className="font-semibold text-white">Rectangle (Action)</span>
                      <p className="text-[10px] text-slate-500">Computations/steps</p>
                    </div>
                  </li>
                  <li className="flex items-center text-[11px] text-slate-300">
                    <span
                      className="w-2.5 h-2.5 mr-2.5 shrink-0 bg-amber-500 shadow shadow-amber-500/30"
                      style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
                    ></span>
                    <div>
                      <span className="font-semibold text-white">Diamond (Decision)</span>
                      <p className="text-[10px] text-slate-500">True/False checks</p>
                    </div>
                  </li>
                  <li className="flex items-center text-[11px] text-slate-300">
                    <span
                      className="w-2.5 h-2.5 mr-2.5 shrink-0 bg-purple-500 shadow shadow-purple-500/30"
                      style={{ clipPath: 'polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)' }}
                    ></span>
                    <div>
                      <span className="font-semibold text-white">Parallelogram (I/O)</span>
                      <p className="text-[10px] text-slate-500">Input/Output values</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-2">
                <span className="font-bold text-slate-300 block uppercase text-[10px] tracking-wider mb-1">
                  Keyboard Shortcuts
                </span>
                <p>
                  <kbd className="bg-slate-800 px-1 py-0.5 rounded text-slate-200">Del</kbd> /{' '}
                  <kbd className="bg-slate-800 px-1 py-0.5 rounded text-slate-200">Backspace</kbd> : Delete selected items
                </p>
                <p>
                  <kbd className="bg-slate-800 px-1 py-0.5 rounded text-slate-200">Ctrl+D</kbd> : Duplicate selected shapes
                </p>
                <p>
                  <kbd className="bg-slate-800 px-1 py-0.5 rounded text-slate-200">Shift+Click</kbd> : Select multiple nodes
                </p>
              </div>
            </div>
          )
        ) : view === 'exercises' ? (
          <ExercisesView
            validationResult={validationResult}
            handleValidateTask={handleValidateTask}
          />
        ) : (
          <TemplatesView loadTemplate={loadTemplate} />
        )}
      </div>
    </div>
  );
};
