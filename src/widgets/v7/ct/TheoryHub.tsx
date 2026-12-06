import React from 'react';
import { motion } from 'motion/react';
import { 
  Scissors, Compass, Layers, BrainCircuit, Lightbulb, RefreshCw, 
  ArrowRight, Cpu, Anchor, Zap
} from 'lucide-react';
import { CTTab } from './types';

interface TheoryHubProps {
  selectedPillarFilter: 'all' | 'decomp' | 'pattern' | 'abstract' | 'algo';
  setSelectedPillarFilter: (filter: 'all' | 'decomp' | 'pattern' | 'abstract' | 'algo') => void;
  setActiveTab: (tab: CTTab) => void;
}

export function TheoryHub({
  selectedPillarFilter,
  setSelectedPillarFilter,
  setActiveTab
}: TheoryHubProps) {
  return (
    <motion.div
      key="learn-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-8"
    >
      {/* Title & Interactive Instructions */}
      <div className="text-center space-y-2 max-w-3xl mx-auto">
        <span className="text-xs uppercase font-extrabold tracking-wider bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-full border border-indigo-200 dark:border-indigo-900/40 inline-block">
          🎓 Core Concepts Mapping Hub
        </span>
        <h3 className="text-2xl font-black text-slate-900 dark:text-white">Connecting the 6 Missions to Computational Thinking Terms</h3>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Computational Thinking is how computer scientists solve complex real-world problems. Click on any <strong>Core Term Pillar</strong> below to highlight exactly which interactive missions put that concept into action!
        </p>
      </div>

      {/* 4 Pillars of Computational Thinking Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Decomposition */}
        <div 
          onClick={() => setSelectedPillarFilter(selectedPillarFilter === 'decomp' ? 'all' : 'decomp')}
          className={`cursor-pointer rounded-2xl p-5 transition-all border-2 flex flex-col justify-between space-y-4 relative overflow-hidden select-none ${
            selectedPillarFilter === 'decomp' 
              ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-500 shadow-md ring-2 ring-blue-400/20' 
              : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:border-blue-300 hover:shadow-sm'
          }`}
        >
          <div className="space-y-2.5">
            <div className="p-2.5 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-xl w-fit">
              <Scissors className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-black text-slate-950 dark:text-white">1. Decomposition</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Breaking down a complex problem into smaller, simpler, more manageable chunks.
            </p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400">
              {selectedPillarFilter === 'decomp' ? 'Active Filter' : 'Click to Filter'}
            </span>
            <span className="text-[10px] font-bold text-slate-400">Missions 1 & 5</span>
          </div>
        </div>

        {/* Pattern Recognition */}
        <div 
          onClick={() => setSelectedPillarFilter(selectedPillarFilter === 'pattern' ? 'all' : 'pattern')}
          className={`cursor-pointer rounded-2xl p-5 transition-all border-2 flex flex-col justify-between space-y-4 relative overflow-hidden select-none ${
            selectedPillarFilter === 'pattern' 
              ? 'bg-pink-50/70 dark:bg-pink-950/30 border-pink-500 shadow-md ring-2 ring-pink-400/20' 
              : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:border-pink-300 hover:shadow-sm'
          }`}
        >
          <div className="space-y-2.5">
            <div className="p-2.5 bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-400 rounded-xl w-fit">
              <Compass className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-black text-slate-950 dark:text-white">2. Pattern Recognition</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Finding similarities, trends, or repeating characteristics within data or code.
            </p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-black uppercase text-pink-600 dark:text-pink-400">
              {selectedPillarFilter === 'pattern' ? 'Active Filter' : 'Click to Filter'}
            </span>
            <span className="text-[10px] font-bold text-slate-400">Missions 2 & 5</span>
          </div>
        </div>

        {/* Abstraction */}
        <div 
          onClick={() => setSelectedPillarFilter(selectedPillarFilter === 'abstract' ? 'all' : 'abstract')}
          className={`cursor-pointer rounded-2xl p-5 transition-all border-2 flex flex-col justify-between space-y-4 relative overflow-hidden select-none ${
            selectedPillarFilter === 'abstract' 
              ? 'bg-violet-50/70 dark:bg-violet-950/30 border-violet-500 shadow-md ring-2 ring-violet-400/20' 
              : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:border-violet-300 hover:shadow-sm'
          }`}
        >
          <div className="space-y-2.5">
            <div className="p-2.5 bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 rounded-xl w-fit">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-black text-slate-950 dark:text-white">3. Abstraction</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Filtering out non-essential background details to focus solely on crucial parameters.
            </p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-black uppercase text-violet-600 dark:text-violet-400">
              {selectedPillarFilter === 'abstract' ? 'Active Filter' : 'Click to Filter'}
            </span>
            <span className="text-[10px] font-bold text-slate-400">Mission 3</span>
          </div>
        </div>

        {/* Algorithmic Thinking */}
        <div 
          onClick={() => setSelectedPillarFilter(selectedPillarFilter === 'algo' ? 'all' : 'algo')}
          className={`cursor-pointer rounded-2xl p-5 transition-all border-2 flex flex-col justify-between space-y-4 relative overflow-hidden select-none ${
            selectedPillarFilter === 'algo' 
              ? 'bg-cyan-50/70 dark:bg-cyan-950/30 border-cyan-500 shadow-md ring-2 ring-cyan-400/20' 
              : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:border-cyan-300 hover:shadow-sm'
          }`}
        >
          <div className="space-y-2.5">
            <div className="p-2.5 bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 rounded-xl w-fit">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-black text-slate-950 dark:text-white">4. Algorithmic Thinking</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Designing step-by-step logic rules or automated search strategies to solve systems.
            </p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-black uppercase text-cyan-600 dark:text-cyan-400">
              {selectedPillarFilter === 'algo' ? 'Active Filter' : 'Click to Filter'}
            </span>
            <span className="text-[10px] font-bold text-slate-400">Missions 4, 5 & 6</span>
          </div>
        </div>
      </div>

      {/* Reset Filters Option if any active */}
      {selectedPillarFilter !== 'all' && (
        <div className="flex justify-center">
          <button 
            onClick={() => setSelectedPillarFilter('all')}
            className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full text-xs font-black text-slate-600 dark:text-slate-300 transition-all flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Show All Terms & Missions</span>
          </button>
        </div>
      )}

      {/* Visual Connection Grid (The 6 Interactive Labs) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-slate-800 pb-2">
          <h4 className="text-base font-black text-slate-800 dark:text-slate-200">Interactive Missions & CT Term Mapping</h4>
          <span className="text-[11px] font-mono text-slate-400 italic">Sorted sequentially</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Mission 1 */}
          <div className={`rounded-xl p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm transition-all flex flex-col justify-between gap-4 ${
            selectedPillarFilter !== 'all' && selectedPillarFilter !== 'decomp' ? 'opacity-30 scale-[0.98]' : 'ring-2 ring-indigo-500/10'
          }`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded">
                  MISSION 1
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                  Decomposition
                </span>
              </div>
              <h5 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                <Scissors className="w-4 h-4 text-blue-500" />
                <span>Smartphone App Architect</span>
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                How do we build a massive chat platform like WhatsApp? We decompose it! We break it down into secure user profiles, message databases, UI screens, and notifications.
              </p>
            </div>
            <button 
              onClick={() => setActiveTab('decomposition')}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg text-xs font-black text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
            >
              Launch Mission 1
            </button>
          </div>

          {/* Mission 2 */}
          <div className={`rounded-xl p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm transition-all flex flex-col justify-between gap-4 ${
            selectedPillarFilter !== 'all' && selectedPillarFilter !== 'pattern' ? 'opacity-30 scale-[0.98]' : 'ring-2 ring-indigo-500/10'
          }`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded">
                  MISSION 2
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-pink-50 dark:bg-pink-950 text-pink-600 dark:text-pink-400">
                  Pattern Recognition
                </span>
              </div>
              <h5 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-pink-500" />
                <span>Warehouse Drone Inspector</span>
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Instead of sending 12 raw commands to fly a square course, students look for repeating instruction sequences (the pattern) and group them into a compact looping algorithm.
              </p>
            </div>
            <button 
              onClick={() => setActiveTab('pattern')}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg text-xs font-black text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
            >
              Launch Mission 2
            </button>
          </div>

          {/* Mission 3 */}
          <div className={`rounded-xl p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm transition-all flex flex-col justify-between gap-4 ${
            selectedPillarFilter !== 'all' && selectedPillarFilter !== 'abstract' ? 'opacity-30 scale-[0.98]' : 'ring-2 ring-indigo-500/10'
          }`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded">
                  MISSION 3
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-violet-50 dark:bg-violet-950 text-violet-600 dark:text-violet-400">
                  Abstraction
                </span>
              </div>
              <h5 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-violet-500" />
                <span>Subway Mapmaker Transit</span>
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Students strip away houses, clouds, and leafy trees (clutter layers) to isolate ONLY the crucial transit connections. This represents the essence of data abstraction.
              </p>
            </div>
            <button 
              onClick={() => setActiveTab('abstraction')}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg text-xs font-black text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
            >
              Launch Mission 3
            </button>
          </div>

          {/* Mission 4 */}
          <div className={`rounded-xl p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm transition-all flex flex-col justify-between gap-4 ${
            selectedPillarFilter !== 'all' && selectedPillarFilter !== 'algo' ? 'opacity-30 scale-[0.98]' : 'ring-2 ring-indigo-500/10'
          }`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded">
                  MISSION 4
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400">
                  Algorithmic Thinking
                </span>
              </div>
              <h5 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-cyan-500" />
                <span>Logic Gate Circuit locksmith</span>
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Students combine boolean true/false signals with hardware AND, OR, XOR operations to formulate precise logic gates. It demonstrates automated conditional decision trees!
              </p>
            </div>
            <button 
              onClick={() => setActiveTab('algorithm')}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg text-xs font-black text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
            >
              Launch Mission 4
            </button>
          </div>

          {/* Mission 5 */}
          <div className={`rounded-xl p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm transition-all flex flex-col justify-between gap-4 ${
            selectedPillarFilter !== 'all' && selectedPillarFilter !== 'decomp' && selectedPillarFilter !== 'pattern' && selectedPillarFilter !== 'algo' ? 'opacity-30 scale-[0.98]' : 'ring-2 ring-indigo-500/10'
          }`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded">
                  MISSION 5
                </span>
                <div className="flex gap-1 flex-wrap">
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">Decomp</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400">Algo</span>
                </div>
              </div>
              <h5 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-emerald-500" />
                <span>Smart-City Bug Hunter</span>
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Spotted an infinite loop blocking traffic? Students isolate logic block operations, find the missing variable decrement, and verify the step-by-step resolution.
              </p>
            </div>
            <button 
              onClick={() => setActiveTab('debugging')}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg text-xs font-black text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
            >
              Launch Mission 5
            </button>
          </div>

          {/* Mission 6 */}
          <div className={`rounded-xl p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm transition-all flex flex-col justify-between gap-4 ${
            selectedPillarFilter !== 'all' && selectedPillarFilter !== 'algo' ? 'opacity-30 scale-[0.98]' : 'ring-2 ring-indigo-500/10'
          }`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded">
                  MISSION 6
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400">
                  Algorithmic Thinking
                </span>
              </div>
              <h5 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                <Anchor className="w-4 h-4 text-orange-500" />
                <span>Deep-Sea Sonar Search</span>
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Using the elite Binary Search algorithm, students halve the remaining depth interval with each guess. Searching logarithmicly is the peak of algorithmic efficiency!
              </p>
            </div>
            <button 
              onClick={() => setActiveTab('binary_search')}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg text-xs font-black text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
            >
              Launch Mission 6
            </button>
          </div>

        </div>
      </div>

      {/* Fun Interactive Teaser Card */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-slate-900 dark:to-slate-900 border border-indigo-100/60 dark:border-indigo-900/40 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 mt-6">
        <div className="space-y-2">
          <h4 className="text-lg font-black text-gray-950 dark:text-white flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-indigo-500 animate-pulse" />
            <span>Put Your New Knowledge to the Test!</span>
          </h4>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            These interactive tools are how computer science students build a solid foundation. Run through the missions sequentially, or pick your favorite CT pillar to master!
          </p>
        </div>
        <button
          onClick={() => setActiveTab('decomposition')}
          className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black rounded-xl transition-all cursor-pointer flex items-center gap-2 shrink-0 shadow-md shadow-indigo-100 dark:shadow-none"
        >
          <span>Begin App Architect Mission</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
