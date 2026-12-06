import React from 'react';
import { Trash2 } from 'lucide-react';
import { FlowchartData } from '../flowchartTypes';

type FlowchartConnector = FlowchartData['connectors'][number];

interface ConnectorPropertiesViewProps {
  selectedConnector: FlowchartConnector;
  updateConnector: (updates: Partial<FlowchartConnector>) => void;
  updateConnectorComplete: (updates: Partial<FlowchartConnector>) => void;
  handleDeleteSelected: () => void;
  data: FlowchartData;
  pushState: (nextState: FlowchartData) => void;
}

export const ConnectorPropertiesView: React.FC<ConnectorPropertiesViewProps> = ({
  selectedConnector,
  updateConnector,
  updateConnectorComplete,
  handleDeleteSelected,
  data,
  pushState,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
          Link Properties
        </span>
        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
          {selectedConnector.id.split('-')[1] || 'Link'}
        </span>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
          Connector Route Type
        </label>
        <select
          className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg text-xs font-semibold focus:border-cyan-500 outline-none text-white cursor-pointer"
          value={selectedConnector.type}
          onChange={(e) => updateConnectorComplete({ type: e.target.value as FlowchartConnector['type'] })}
        >
          <option value="straight">Straight Routing</option>
          <option value="curve">Curve Spline</option>
          <option value="angular">Angular segments</option>
        </select>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
          Arrow Placement
        </label>
        <select
          className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg text-xs font-semibold focus:border-cyan-500 outline-none text-white cursor-pointer"
          value={selectedConnector.arrowMode || 'end'}
          onChange={(e) => updateConnectorComplete({ arrowMode: e.target.value as FlowchartConnector['arrowMode'] })}
        >
          <option value="end">➔ Arrow at End (Default)</option>
          <option value="start">⬅ Arrow at Start</option>
          <option value="both">↔ Arrows at Both Ends</option>
          <option value="none">— Line Only (No Arrows)</option>
        </select>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
          Route Label (e.g., "Yes" / "No")
        </label>
        <input
          type="text"
          placeholder="No label"
          className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg text-xs font-medium focus:border-cyan-500 outline-none text-white"
          value={selectedConnector.label || ''}
          onChange={(e) => updateConnector({ label: e.target.value })}
          onBlur={(e) => updateConnectorComplete({ label: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider">
          Line Color
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            className="w-10 h-10 bg-slate-950 border border-slate-800 p-1 rounded-lg cursor-pointer shrink-0"
            value={selectedConnector.color || '#94a3b8'}
            onChange={(e) => updateConnector({ color: e.target.value })}
            onBlur={(e) => updateConnectorComplete({ color: e.target.value })}
          />
          <input
            type="text"
            className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg text-xs font-semibold uppercase text-white"
            value={selectedConnector.color || '#94a3b8'}
            onChange={(e) => updateConnector({ color: e.target.value })}
            onBlur={(e) => updateConnectorComplete({ color: e.target.value })}
          />
        </div>
      </div>

      {selectedConnector.type !== 'straight' && selectedConnector.points.length > 2 && (
        <div>
          <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
            Bend Points
          </label>
          <div className="space-y-1.5 max-h-40 overflow-y-auto bg-slate-950 p-2 rounded-lg border border-slate-800 no-scrollbar">
            {selectedConnector.points.slice(1, -1).map((p, idx: number) => {
              const actualIndex = idx + 1;
              return (
                <div key={actualIndex} className="flex items-center justify-between text-xs text-slate-300 py-1 px-1.5 hover:bg-slate-900 rounded">
                  <span className="font-mono text-[11px] text-slate-400">
                    Point {actualIndex}: ({Math.round(p.x)}, {Math.round(p.y)})
                  </span>
                  <button
                    onClick={() => {
                      const nextPoints = [...selectedConnector.points];
                      nextPoints.splice(actualIndex, 1);
                      const updatedConnectors = data.connectors.map((c) =>
                        c.id === selectedConnector.id ? { ...c, points: nextPoints } : c
                      );
                      pushState({ ...data, connectors: updatedConnectors });
                    }}
                    className="text-rose-400 hover:text-rose-300 text-[11px] font-bold cursor-pointer hover:underline flex items-center gap-1"
                    title="Delete this bend point"
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-500 mt-1">
            Tip: You can also double-click or right-click a bend point on the canvas to delete it.
          </p>
        </div>
      )}

      <div className="pt-4 border-t border-slate-800">
        <button
          onClick={handleDeleteSelected}
          className="w-full flex items-center justify-center gap-1.5 bg-rose-900/50 border border-rose-800 text-rose-200 p-2.5 rounded-lg text-xs font-semibold hover:bg-rose-900 active:bg-rose-950 transition-all shadow cursor-pointer"
        >
          <Trash2 size={13} /> Delete Connector
        </button>
      </div>
    </div>
  );
};
