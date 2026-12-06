import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, CheckCircle2, AlertCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { CTTab } from './types';

interface AbstractionMissionProps {
  studentName: string;
  mapLayers: { trees: boolean; clouds: boolean; houses: boolean; subway: boolean };
  abstractionStep: number;
  selectedStations: string[];
  abstractFeedback: 'none' | 'success' | 'fail';
  layersAreAbstracted: boolean;
  toggleLayer: (layer: 'trees' | 'clouds' | 'houses' | 'subway') => void;
  setAbstractionStep: (step: number) => void;
  handleStationClick: (station: string) => void;
  handleVerifyAbstraction: () => void;
  handleResetChallenge: (challenge: 'decomp' | 'pattern' | 'abstract' | 'logic' | 'debug' | 'binary') => void;
  setActiveTab: (tab: CTTab) => void;
}

export function AbstractionMission({
  studentName,
  mapLayers,
  abstractionStep,
  selectedStations,
  abstractFeedback,
  layersAreAbstracted,
  toggleLayer,
  setAbstractionStep,
  handleStationClick,
  handleVerifyAbstraction,
  handleResetChallenge,
  setActiveTab
}: AbstractionMissionProps) {
  return (
    <motion.div
      key="abstraction-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
          <Layers className="w-6 h-6" />
          <h3 className="text-xl font-black tracking-tight">Mission 3: The Subway Mapmaker</h3>
        </div>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong>The Scenario:</strong> You are designing a transit subway map for visitors to find campus stations. The real map has buildings, trees, clouds, and complex road curves. But for subway riders, all these details are complete clutter!
          <br />
          <strong>Your Mission:</strong> 
          {abstractionStep === 1 ? (
            <span> 1) Turn <strong>OFF</strong> all the non-essential map layers (Trees, Clouds, Houses) using the buttons to leave only the subway network.</span>
          ) : (
            <span> 2) Excellent! Now click on the train stations in order from left to right: <strong>A ➔ B ➔ C ➔ D</strong> to verify the transit route.</span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Layer Toggles Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <span className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider block border-b border-gray-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
              🎨 Map Layer Toggles
            </span>

            <div className="space-y-3.5">
              {/* Trees toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-slate-300 flex items-center gap-1.5">🌳 Trees & Parks</span>
                <button
                  onClick={() => toggleLayer('trees')}
                  className={`px-3 py-2 rounded-lg text-xs font-black transition-colors cursor-pointer ${mapLayers.trees ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200' : 'bg-slate-100 text-slate-400 border border-transparent'}`}
                >
                  {mapLayers.trees ? 'Visible (Clutter!)' : 'Abstracted (Hidden)'}
                </button>
              </div>

              {/* Clouds toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-slate-300 flex items-center gap-1.5">☁️ Cloud Textures</span>
                <button
                  onClick={() => toggleLayer('clouds')}
                  className={`px-3 py-2 rounded-lg text-xs font-black transition-colors cursor-pointer ${mapLayers.clouds ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200' : 'bg-slate-100 text-slate-400 border border-transparent'}`}
                >
                  {mapLayers.clouds ? 'Visible (Clutter!)' : 'Abstracted (Hidden)'}
                </button>
              </div>

              {/* Houses toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-slate-300 flex items-center gap-1.5">🏠 Building Shapes</span>
                <button
                  onClick={() => toggleLayer('houses')}
                  className={`px-3 py-2 rounded-lg text-xs font-black transition-colors cursor-pointer ${mapLayers.houses ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200' : 'bg-slate-100 text-slate-400 border border-transparent'}`}
                >
                  {mapLayers.houses ? 'Visible (Clutter!)' : 'Abstracted (Hidden)'}
                </button>
              </div>

              {/* Subway Lines toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-slate-300 flex items-center gap-1.5 font-bold">🚇 Subway Tracks</span>
                <button
                  onClick={() => toggleLayer('subway')}
                  className={`px-3 py-2 rounded-lg text-xs font-black transition-colors cursor-pointer ${mapLayers.subway ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200' : 'bg-slate-100 text-slate-400 border border-transparent'}`}
                >
                  {mapLayers.subway ? 'Visible (Keep!)' : 'Hidden'}
                </button>
              </div>
            </div>

            {/* Abstraction State Meter */}
            <div className="border-t border-gray-100 dark:border-slate-800 pt-3 text-center">
              {layersAreAbstracted ? (
                <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-full uppercase tracking-wider inline-block">
                  ✨ Perfect Abstraction!
                </span>
              ) : (
                <span className="text-xs font-extrabold text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full uppercase tracking-wider inline-block">
                  Too many useless details!
                </span>
              )}
            </div>
          </div>

          {/* Proceed to Path Tracing Button */}
          {layersAreAbstracted && abstractionStep === 1 && (
            <button
              onClick={() => setAbstractionStep(2)}
              className="w-full py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 text-white text-sm font-black rounded-xl shadow-md transition-all cursor-pointer text-center block"
            >
              Step 2: Trace the Transit Path
            </button>
          )}
        </div>

        {/* Interactive Transit Map Canvas */}
        <div className="lg:col-span-8 bg-slate-900 border-2 border-slate-800 rounded-xl p-5 relative overflow-hidden h-[320px] flex items-center justify-center">
          <svg width="100%" height="100%" viewBox="0 0 400 240" className="absolute inset-0 w-full h-full select-none">
            {/* Background Map Grid Pattern */}
            <defs>
              <pattern id="city-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#ffffff" strokeWidth="0.5" strokeOpacity="0.04" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#city-grid)" />

            {/* Clouds Layer (Noise) */}
            {mapLayers.clouds && (
              <g fill="#ffffff" fillOpacity="0.12" className="transition-opacity duration-300">
                <ellipse cx="60" cy="40" rx="35" ry="14" />
                <ellipse cx="280" cy="50" rx="45" ry="17" />
              </g>
            )}

            {/* Houses & Buildings Layer (Noise) */}
            {mapLayers.houses && (
              <g fill="#475569" stroke="#334155" strokeWidth="1.5" strokeOpacity="0.3" fillOpacity="0.35" className="transition-opacity duration-300">
                <rect x="30" y="150" width="30" height="25" rx="2" />
                <polygon points="30,150 45,135 60,150" />
                
                <rect x="230" y="160" width="40" height="30" rx="2" />
                <polygon points="230,160 250,140 270,160" />
                
                <rect x="320" y="80" width="30" height="30" rx="2" />
                <polygon points="320,80 335,65 350,80" />
              </g>
            )}

            {/* Trees Layer (Noise) */}
            {mapLayers.trees && (
              <g fill="#10b981" fillOpacity="0.25" className="transition-opacity duration-300">
                <circle cx="120" cy="180" r="10" />
                <circle cx="135" cy="185" r="12" />
                <circle cx="128" cy="172" r="10" />
                
                <circle cx="210" cy="70" r="12" />
                <circle cx="222" cy="75" r="8" />
              </g>
            )}

            {/* Subway Tracks (Essential) */}
            {mapLayers.subway && (
              <g className="transition-opacity duration-300">
                {/* Subway Line Connection */}
                <path 
                  d="M 50,120 L 150,60 L 250,180 L 350,120" 
                  fill="none" 
                  stroke="#6366f1" 
                  strokeWidth="5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  strokeDasharray={abstractionStep === 2 ? 'none' : '4,4'}
                  className={abstractionStep === 2 ? 'stroke-indigo-500 animate-pulse' : 'stroke-indigo-800/60'}
                />

                {/* Stations Tunnels and Lines */}
                <g fill="#1e1b4b" stroke="#6366f1" strokeWidth="3" className="cursor-pointer">
                  {/* Station A */}
                  <circle 
                    cx="50" cy="120" r="14" 
                    onClick={() => abstractionStep === 2 && handleStationClick('A')}
                    className={`transition-colors ${selectedStations.includes('A') ? 'fill-emerald-500 stroke-emerald-300' : 'fill-indigo-950 hover:fill-indigo-900'}`}
                  />
                  <text x="50" y="124" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" pointerEvents="none">A</text>

                  {/* Station B */}
                  <circle 
                    cx="150" cy="60" r="14" 
                    onClick={() => abstractionStep === 2 && handleStationClick('B')}
                    className={`transition-colors ${selectedStations.includes('B') ? 'fill-emerald-500 stroke-emerald-300' : 'fill-indigo-950 hover:fill-indigo-900'}`}
                  />
                  <text x="150" y="64" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" pointerEvents="none">B</text>

                  {/* Station C */}
                  <circle 
                    cx="250" cy="180" r="14" 
                    onClick={() => abstractionStep === 2 && handleStationClick('C')}
                    className={`transition-colors ${selectedStations.includes('C') ? 'fill-emerald-500 stroke-emerald-300' : 'fill-indigo-950 hover:fill-indigo-900'}`}
                  />
                  <text x="250" y="184" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" pointerEvents="none">C</text>

                  {/* Station D */}
                  <circle 
                    cx="350" cy="120" r="14" 
                    onClick={() => abstractionStep === 2 && handleStationClick('D')}
                    className={`transition-colors ${selectedStations.includes('D') ? 'fill-emerald-500 stroke-emerald-300' : 'fill-indigo-950 hover:fill-indigo-900'}`}
                  />
                  <text x="350" y="124" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" pointerEvents="none">D</text>
                </g>
              </g>
            )}
          </svg>

          {/* Path tracing visual tracker */}
          {abstractionStep === 2 && (
            <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-lg border border-indigo-500/30 text-xs text-indigo-300 space-y-1 font-mono">
              <div>📍 Sequence: {selectedStations.join(' ➔ ') || 'None'}</div>
              <div className="text-[10px] text-slate-400">Click A ➔ B ➔ C ➔ D</div>
            </div>
          )}
        </div>
      </div>

      {/* Abstraction feedback drawer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
        <div className="text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400">
          {abstractionStep === 2 ? (
            <span>Stations Traveled: <strong className="text-indigo-600 font-extrabold">{selectedStations.length} / 4</strong></span>
          ) : (
            <span>Toggle all clutter off to proceed.</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleResetChallenge('abstract')}
            className="p-3 border-2 border-gray-200 hover:bg-gray-100 dark:border-slate-800 dark:hover:bg-slate-800 rounded-xl text-slate-500 transition-all cursor-pointer flex items-center gap-1.5 font-bold"
            title="Reset Challenge"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="text-xs">Reset Map</span>
          </button>

          {abstractionStep === 2 && (
            <button
              onClick={handleVerifyAbstraction}
              disabled={selectedStations.length === 0}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 disabled:pointer-events-none text-white text-sm font-black rounded-xl shadow-md transition-all cursor-pointer"
            >
              Verify Transit Route
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {abstractFeedback === 'success' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-start gap-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-emerald-900 dark:text-emerald-400 font-black text-lg block">🎫 Perfect Transit Abstracting!</strong>
              <p className="leading-relaxed">
                Excellent navigation, {studentName}! By hiding the clouds, buildings, and trees, you left only the essential subway network. London Underground maps and Google Maps use this exact same abstraction process to keep navigation readable for millions of commuters daily!
              </p>
              <button
                onClick={() => setActiveTab('algorithm')}
                className="mt-2 text-indigo-600 dark:text-indigo-400 hover:underline font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Move to Logic Gate Circuits Lab</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {abstractFeedback === 'fail' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-800/40 rounded-2xl flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-rose-900 dark:text-rose-400 font-black text-lg block">Incorrect Route Sequence</strong>
              <p className="leading-relaxed">
                Whoops! Your train derailed. Please click the stations in the exact order: **A ➔ B ➔ C ➔ D**. Click the Reset button to clear your route and try again!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
