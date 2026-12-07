import React from 'react';
import { Sparkles, Lightbulb } from 'lucide-react';
import { MICROBIT_COMPONENTS, ComponentInfo } from './microbitComponents';
import { FlippableBoard } from './FlippableBoard';
import { useMicroBitData } from './useMicroBitData';
import { useMicroBitFullscreen } from './microbitFullscreen';

interface Props {
  data: ReturnType<typeof useMicroBitData>;
}

function renderHotspots(side: 'front' | 'back', selectedComponent: ComponentInfo, onClick: (comp: ComponentInfo) => void) {
  return MICROBIT_COMPONENTS.filter(c => c.side === side).map((comp) => {
    const isSelected = selectedComponent.id === comp.id;
    return (
      <button
        key={comp.id}
        onClick={() => onClick(comp)}
        style={{ left: `${comp.x}%`, top: `${comp.y}%` }}
        className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all cursor-pointer shadow-lg z-20 ${
          isSelected
            ? 'bg-yellow-400 text-slate-950 scale-125 ring-4 ring-yellow-400/50 animate-bounce'
            : 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white ring-2 ring-white/80'
        }`}
        title={comp.name}
      >
        ✦
      </button>
    );
  });
}

export function ExplorerTab({ data }: Props) {
  const { currentSide, setCurrentSide, selectedComponent, handleComponentClick, setSelectedComponent } = data;
  const isFullscreen = useMicroBitFullscreen();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Micro:bit Board Viewer with Flip */}
      <FlippableBoard
        currentSide={currentSide}
        onFlip={() => setCurrentSide(currentSide === 'front' ? 'back' : 'front')}
        labelClassName="text-fuchsia-400 bg-fuchsia-950/60 border border-fuchsia-800/60"
        buttonClassName="bg-gradient-to-r from-fuchsia-500 to-indigo-500 hover:from-fuchsia-600 hover:to-indigo-600"
        frontLabel="🌟 Front View (LEDs & Buttons)"
        backLabel="🔧 Back View (Processor & Antenna)"
        renderFrontOverlay={() => renderHotspots('front', selectedComponent, handleComponentClick)}
        renderBackOverlay={() => renderHotspots('back', selectedComponent, handleComponentClick)}
        footerHint={
          <span className="text-[11px] text-slate-400 bg-slate-800/80 px-3 py-1 rounded-lg border border-slate-700">
            💡 Click any glowing pin on the board to inspect its function!
          </span>
        }
      />

      {/* Right: Component Detail Card */}
      <div className={`${isFullscreen ? 'lg:col-span-4 text-[1.05rem]' : 'lg:col-span-5'} bg-gradient-to-br from-fuchsia-50 via-purple-50 to-indigo-50 border-2 border-fuchsia-200 rounded-3xl p-6 shadow-lg flex flex-col justify-between space-y-4`}>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase text-fuchsia-600 tracking-wider bg-fuchsia-100 px-3 py-1 rounded-full">
              Component Inspector
            </span>
            <span className="text-xs font-bold text-slate-500 uppercase">
              Side: {selectedComponent.side}
            </span>
          </div>

          <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-fuchsia-600" />
            {selectedComponent.name}
          </h3>

          <div className="bg-white/80 border border-fuchsia-100 rounded-2xl p-4 shadow-sm space-y-2">
            <h4 className="text-[11px] font-black uppercase text-slate-400">What does it do?</h4>
            <p className="text-sm font-medium text-slate-700 leading-relaxed">
              {selectedComponent.description}
            </p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 shadow-sm space-y-2">
            <h4 className="text-[11px] font-black uppercase text-yellow-700 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-yellow-600" /> Fun Year 7 Fact
            </h4>
            <p className="text-xs font-bold text-yellow-900 leading-relaxed">
              {selectedComponent.funFact}
            </p>
          </div>
        </div>

        {/* Component Quick Selector List */}
        <div className="space-y-2 pt-2 border-t border-fuchsia-200/60">
          <span className="text-[10px] font-black uppercase text-slate-500">Jump to Component:</span>
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
            {MICROBIT_COMPONENTS.map((comp) => (
              <button
                key={comp.id}
                onClick={() => {
                  setCurrentSide(comp.side);
                  setSelectedComponent(comp);
                }}
                className={`text-xs px-2.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  selectedComponent.id === comp.id
                    ? 'bg-fuchsia-600 text-white shadow-md'
                    : 'bg-white hover:bg-fuchsia-100 text-slate-700 border border-slate-200'
                }`}
              >
                {comp.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
