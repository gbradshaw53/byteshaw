import React from 'react';
import { Check } from 'lucide-react';
import { SCENARIOS } from './microbitScenarios';
import { useMicroBitData } from './useMicroBitData';
import { appAlert } from '../../../../utils/appDialog';

interface Props {
  data: ReturnType<typeof useMicroBitData>;
}

export function ScenariosTab({ data }: Props) {
  const { activeScenario, setActiveScenario, scenarioCodeType, setScenarioCodeType } = data;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Scenario Selector */}
      <div className="lg:col-span-5 space-y-3">
        <span className="text-[10px] font-black uppercase text-fuchsia-600 tracking-wider">
          Year 7 Project Showcase
        </span>
        <div className="space-y-2.5">
          {SCENARIOS.map((scen) => {
            const isSelected = activeScenario.id === scen.id;
            return (
              <button
                key={scen.id}
                onClick={() => setActiveScenario(scen)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col gap-1.5 shadow-sm ${
                  isSelected
                    ? 'bg-fuchsia-600 text-white border-fuchsia-600 shadow-md scale-[1.02]'
                    : 'bg-white hover:bg-fuchsia-50 text-slate-800 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-lg ${
                    isSelected ? 'bg-fuchsia-700 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {scen.category}
                  </span>
                </div>
                <h4 className="text-sm font-black">{scen.title}</h4>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Detailed Scenario & Code Preview */}
      <div className="lg:col-span-7 bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 text-white shadow-xl space-y-6">
        <div className="space-y-2 border-b border-slate-800 pb-4">
          <span className="text-[10px] font-black uppercase text-yellow-400 bg-yellow-950/60 border border-yellow-800/60 px-3 py-1 rounded-full">
            {activeScenario.category}
          </span>
          <h3 className="text-xl font-black text-white">{activeScenario.title}</h3>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            {activeScenario.description}
          </p>
        </div>

        {/* Components used badges */}
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase text-slate-400">Hardware Components Used:</span>
          <div className="flex flex-wrap gap-2">
            {activeScenario.componentsUsed.map((compName, cIdx) => (
              <span key={cIdx} className="bg-slate-800 border border-slate-700 text-fuchsia-300 text-xs font-bold px-3 py-1 rounded-xl flex items-center gap-1.5">
                <Check className="w-3 h-3 text-emerald-400" /> {compName}
              </span>
            ))}
          </div>
        </div>

        {/* Python / MakeCode Sample Code */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <button
              onClick={() => setScenarioCodeType('block')}
              className={`text-xs font-bold px-4 py-2 rounded-t-lg transition-colors ${
                scenarioCodeType === 'block'
                  ? 'bg-slate-800 text-white border-b-2 border-indigo-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Block Code
            </button>
            <button
              onClick={() => setScenarioCodeType('python')}
              className={`text-xs font-bold px-4 py-2 rounded-t-lg transition-colors ${
                scenarioCodeType === 'python'
                  ? 'bg-slate-800 text-white border-b-2 border-indigo-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Python Code
            </button>
          </div>

          {scenarioCodeType === 'python' ? (
            <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(activeScenario.pythonCode);
                    void appAlert('MicroPython code copied to clipboard! Ready to paste into Python Editor.');
                  }}
                  className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  Copy Code
                </button>
              </div>
              <pre className="bg-slate-950 border border-slate-800 p-4 rounded-2xl text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed">
                <code>{activeScenario.pythonCode}</code>
              </pre>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              {activeScenario.blockCode}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
