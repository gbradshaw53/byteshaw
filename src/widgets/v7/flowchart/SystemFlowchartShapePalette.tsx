import React from 'react';
import { Square } from 'lucide-react';

interface Props {
  onAddShape: (type: 'rectangle' | 'document' | 'manual_input' | 'storage' | 'display' | 'comm_link') => void;
  onSetConnectorType: (type: 'straight' | 'curve' | 'angular') => void;
  connectorType: 'straight' | 'curve' | 'angular';
}

// Lucide has no ISO 5807 system-flowchart glyphs — these small custom icons
// mirror ShapePalette.tsx's own ParallelogramIcon approach (24x24 viewbox,
// stroke-based, currentColor) so they sit consistently alongside it.
const DocumentIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 4 H21 V16 Q12 22 3 16 Z" />
  </svg>
);
const ManualInputIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <polygon points="3,10 21,4 21,20 3,20" />
  </svg>
);
const StorageIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="12" cy="6" rx="9" ry="3" />
    <path d="M3 6 V18 A9 3 0 0 0 21 18 V6" />
  </svg>
);
const DisplayIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 5 H15 Q21 5 21 12 Q21 19 15 19 H3 Z" />
  </svg>
);
const CommLinkIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 4 L12 12 L3 20 Z M21 4 L12 12 L21 20 Z" />
  </svg>
);

/** Symbol palette for the System Flowchart widget — same drag/click
 * mechanics as the program-flowchart ShapePalette.tsx (plain draggable
 * divs, not <button>s — some browsers suppress native drag initiation on
 * form controls), just a different symbol set: the ISO 5807-style shapes
 * used to show how data moves between INPUT/OUTPUT DEVICES, STORAGE, and
 * PROCESSES at the system level, rather than a program's own algorithm
 * logic (which is what the plain Flowchart Builder's rectangle/diamond/
 * parallelogram set is for). */
export const SystemFlowchartShapePalette: React.FC<Props> = ({ onAddShape, onSetConnectorType, connectorType }) => {
  const shapeItems = [
    { type: 'manual_input' as const, label: 'Manual Input', color: 'bg-amber-600 hover:bg-amber-500', icon: ManualInputIcon },
    { type: 'rectangle' as const, label: 'Process', color: 'bg-blue-600 hover:bg-blue-500', icon: Square },
    { type: 'document' as const, label: 'Document', color: 'bg-sky-600 hover:bg-sky-500', icon: DocumentIcon },
    { type: 'storage' as const, label: 'Storage', color: 'bg-purple-600 hover:bg-purple-500', icon: StorageIcon },
    { type: 'display' as const, label: 'Display', color: 'bg-teal-600 hover:bg-teal-500', icon: DisplayIcon },
    { type: 'comm_link' as const, label: 'Comm. Link', color: 'bg-rose-600 hover:bg-rose-500', icon: CommLinkIcon },
  ];

  const handleDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData('text/plain', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="w-44 bg-slate-950 border-r border-slate-800 p-3 flex flex-col gap-5 select-none">
      <div>
        <div className="text-[10px] font-bold text-slate-500 mb-3 uppercase tracking-wider">Drag Symbols</div>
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
