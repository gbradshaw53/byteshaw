import React from 'react';
import { Play, Square, Diamond, AlertOctagon } from 'lucide-react';

interface Props {
  onAddShape: (type: 'rectangle' | 'diamond' | 'parallelogram' | 'start' | 'stop') => void;
  onSetConnectorType: (type: 'straight' | 'curve' | 'angular') => void;
  connectorType: 'straight' | 'curve' | 'angular';
}

// Lucide has no parallelogram glyph — HelpCircle stood in for it, which
// didn't actually communicate the shape. Drawn to match lucide's own
// outline style (24x24 viewbox, stroke-based, currentColor) so it sits
// consistently alongside Play/Square/Diamond/AlertOctagon in the palette.
const ParallelogramIcon: React.FC<{ size?: number; className?: string }> = ({ size = 14, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polygon points="8,4 22,4 16,20 2,20" />
  </svg>
);

export const ShapePalette: React.FC<Props> = ({ onAddShape, onSetConnectorType, connectorType }) => {
  const shapeItems = [
    { type: 'start' as const, label: 'Start', color: 'bg-emerald-600 hover:bg-emerald-500', icon: Play },
    { type: 'stop' as const, label: 'Stop', color: 'bg-rose-600 hover:bg-rose-500', icon: AlertOctagon },
    { type: 'rectangle' as const, label: 'Action', color: 'bg-blue-600 hover:bg-blue-500', icon: Square },
    { type: 'diamond' as const, label: 'Decision', color: 'bg-amber-600 hover:bg-amber-500', icon: Diamond },
    { type: 'parallelogram' as const, label: 'Input/Output', color: 'bg-purple-600 hover:bg-purple-500', icon: ParallelogramIcon },
  ];

  const handleDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData('text/plain', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="w-44 bg-slate-950 border-r border-slate-800 p-3 flex flex-col gap-5 select-none">
      <div>
        <div className="text-[10px] font-bold text-slate-500 mb-3 uppercase tracking-wider">Drag Shapes</div>
        <div className="flex flex-col gap-2">
          {shapeItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.type}
                draggable
                onDragStart={(e) => handleDragStart(e, item.type)}
                onClick={() => onAddShape(item.type)}
                className={`flex items-center gap-2 px-3 py-2 ${item.color} text-white rounded-lg cursor-grab active:cursor-grabbing hover:scale-[1.02] active:scale-[0.98] transition-all text-xs font-semibold shadow-md shadow-slate-950/40`}
              >
                <Icon size={14} className="shrink-0" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-[10px] font-bold text-slate-500 mb-3 uppercase tracking-wider">Connectors</div>
        <div className="flex flex-col gap-1.5">
          {(['straight', 'curve', 'angular'] as const).map((type) => {
            const isActive = connectorType === type;
            return (
              <button
                key={type}
                onClick={() => onSetConnectorType(type)}
                className={`w-full py-1.5 px-3 rounded-md text-left text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                    : 'bg-slate-900/50 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
