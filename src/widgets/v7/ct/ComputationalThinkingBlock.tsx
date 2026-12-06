/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React from 'react';
import { AnimatePresence } from 'motion/react';
import { 
  Layers, Scissors, Compass, CheckCircle2, 
  Lightbulb, Trophy, Zap, Cpu, Anchor
} from 'lucide-react';
import { CurriculumBlock } from '../shims';
import { TheoryHub } from './TheoryHub';
import { DecompositionMission } from './DecompositionMission';
import { PatternMission } from './PatternMission';
import { AbstractionMission } from './AbstractionMission';
import { AlgorithmMission } from './AlgorithmMission';
import { DebuggingMission } from './DebuggingMission';
import { BinarySearchMission } from './BinarySearchMission';
import { useCTState } from './useCTState';

interface ComputationalThinkingBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
}

export function ComputationalThinkingBlock({
  block,
  isTeacherMode,
  isEditingSettings,
  onUpdateBlock,
  onStudentScoreChange
}: ComputationalThinkingBlockProps) {
  const {
    activeTab, setActiveTab,
    studentName, setStudentName,
    selectedPillarFilter, setSelectedPillarFilter,
    scores,
    handleTextChange,
    selectedDecompIds, decompFeedback, handleToggleDecomp, handleVerifyDecomp,
    selectedPatternId, isDroneAnimating, handlePatternSelect,
    mapLayers, abstractionStep, selectedStations, abstractFeedback, layersAreAbstracted,
    toggleLayer, setAbstractionStep, handleStationClick, handleVerifyAbstraction,
    inputB, inputC, gate1Operator, gate2Operator, logicFeedback,
    setInputB, setInputC, setGate1Operator, setGate2Operator, setLogicFeedback, evaluateLogic,
    debugStatus, selectedFixOption, carCounter, debugFeedback,
    handleRunBuggyCode, handleApplyFix, handleRunPatchedCode,
    targetDepth, binaryGuess, guessesList, pingsLeft, binaryStatus, minDepth, maxDepth, sonarAnimation, activeDivingDepth,
    setBinaryGuess, handlePingSonar,
    handleResetChallenge,
    totalCompleted
  } = useCTState(block, onUpdateBlock, onStudentScoreChange);

  return (
    <div className="space-y-6" id={`block-computational-thinking-${block.id}`}>
      {isTeacherMode && isEditingSettings ? (
        <div className="space-y-4 border-2 border-dashed border-indigo-200 rounded-xl p-5 bg-indigo-50/20">
          <span className="text-sm font-extrabold text-indigo-600 uppercase tracking-wider">Configure Computational Thinking Widget</span>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Widget Title</label>
            <input
              type="text"
              value={block.title}
              onChange={(e) => handleTextChange('title', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white font-bold text-slate-800"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Intro Explanation</label>
            <textarea
              value={block.content}
              onChange={(e) => handleTextChange('content', e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-slate-800"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Dashboard Banner */}
          <div className="bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-radial-gradient opacity-10 pointer-events-none" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-widest font-extrabold text-indigo-200 bg-indigo-900/40 px-3 py-1.5 rounded-full border border-indigo-400/20 inline-block">
                  ⚡ Year 9 CS Interactive Mission Control
                </span>
                <h2 className="text-2xl md:text-3xl font-black tracking-tight mt-1">{block.title}</h2>
                <p className="text-sm md:text-base text-indigo-100 max-w-2xl leading-relaxed">{block.content}</p>
              </div>

              {/* Progress Hub */}
              <div className="bg-slate-900/50 backdrop-blur-md rounded-xl p-5 border border-indigo-400/20 flex flex-col items-center justify-center text-center shrink-0 w-full lg:w-60 shadow-lg">
                <span className="text-xs font-bold text-indigo-200 uppercase tracking-wider">Missions Cleared</span>
                <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3 mb-2">
                  {Object.entries(scores).map(([key, isDone], idx) => (
                    <div 
                      key={key} 
                      title={key.toUpperCase()}
                      className={`w-6.5 h-6.5 rounded-full flex items-center justify-center text-[11px] font-black transition-all ${isDone ? 'bg-emerald-500 text-white scale-110 shadow-sm shadow-emerald-400' : 'bg-slate-700 text-slate-300'}`}
                    >
                      {idx + 1}
                    </div>
                  ))}
                </div>
                <div className="text-sm font-black text-emerald-400 mt-1 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-yellow-400 animate-bounce" />
                  <span>{totalCompleted} / 6 Complete</span>
                </div>
                <div className="text-xs text-slate-300 font-bold mt-1">Earn 110 Class XP Points</div>
              </div>
            </div>

            {/* Student Name Box */}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-indigo-500/30 pt-4">
              <span className="text-xs uppercase font-extrabold text-indigo-200">Enter Your Name:</span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="bg-indigo-950/50 border border-indigo-400/30 rounded-lg px-3 py-1 text-sm text-white font-extrabold focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all w-60"
              />
            </div>
          </div>

          {/* Navigation Tab Rail */}
          <div className="flex flex-wrap gap-2 bg-slate-100 dark:bg-slate-900/60 p-2 rounded-xl border border-gray-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('learn')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'learn' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-slate-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/40'}`}
            >
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>📚 Theory Hub</span>
            </button>
            <button
              onClick={() => setActiveTab('decomposition')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'decomposition' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-slate-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/40'}`}
            >
              <Scissors className="w-4 h-4 text-blue-500" />
              <span>1. Decomposition</span>
              {scores.decomposition && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
            </button>
            <button
              onClick={() => setActiveTab('pattern')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'pattern' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-slate-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/40'}`}
            >
              <Compass className="w-4 h-4 text-pink-500" />
              <span>2. Patterns</span>
              {scores.pattern && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
            </button>
            <button
              onClick={() => setActiveTab('abstraction')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'abstraction' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-slate-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/40'}`}
            >
              <Layers className="w-4 h-4 text-violet-500" />
              <span>3. Abstraction</span>
              {scores.abstraction && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
            </button>
            <button
              onClick={() => setActiveTab('algorithm')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'algorithm' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-slate-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/40'}`}
            >
              <Zap className="w-4 h-4 text-cyan-500" />
              <span>4. Logic Circuits</span>
              {scores.algorithm && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
            </button>
            <button
              onClick={() => setActiveTab('debugging')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'debugging' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-slate-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/40'}`}
            >
              <Cpu className="w-4 h-4 text-emerald-500" />
              <span>5. Bug Hunter</span>
              {scores.debugging && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
            </button>
            <button
              onClick={() => setActiveTab('binary_search')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'binary_search' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-slate-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/40'}`}
            >
              <Anchor className="w-4 h-4 text-orange-500" />
              <span>6. Sonar Search</span>
              {scores.binary_search && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
            </button>
          </div>

          {/* ACTIVE TAB STAGE */}
          <div className="bg-slate-50/40 dark:bg-slate-900/10 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 min-h-[440px]">
            <AnimatePresence mode="wait">
              {activeTab === 'learn' && (
                <TheoryHub
                  selectedPillarFilter={selectedPillarFilter}
                  setSelectedPillarFilter={setSelectedPillarFilter}
                  setActiveTab={setActiveTab}
                />
              )}

              {activeTab === 'decomposition' && (
                <DecompositionMission
                  studentName={studentName}
                  selectedDecompIds={selectedDecompIds}
                  decompFeedback={decompFeedback}
                  handleToggleDecomp={handleToggleDecomp}
                  handleVerifyDecomp={handleVerifyDecomp}
                  handleResetChallenge={handleResetChallenge}
                  setActiveTab={setActiveTab}
                />
              )}

              {activeTab === 'pattern' && (
                <PatternMission
                  studentName={studentName}
                  selectedPatternId={selectedPatternId}
                  isDroneAnimating={isDroneAnimating}
                  handlePatternSelect={handlePatternSelect}
                  setActiveTab={setActiveTab}
                />
              )}

              {activeTab === 'abstraction' && (
                <AbstractionMission
                  studentName={studentName}
                  mapLayers={mapLayers}
                  abstractionStep={abstractionStep}
                  selectedStations={selectedStations}
                  abstractFeedback={abstractFeedback}
                  layersAreAbstracted={layersAreAbstracted}
                  toggleLayer={toggleLayer}
                  setAbstractionStep={setAbstractionStep}
                  handleStationClick={handleStationClick}
                  handleVerifyAbstraction={handleVerifyAbstraction}
                  handleResetChallenge={handleResetChallenge}
                  setActiveTab={setActiveTab}
                />
              )}

              {activeTab === 'algorithm' && (
                <AlgorithmMission
                  studentName={studentName}
                  inputB={inputB}
                  inputC={inputC}
                  gate1Operator={gate1Operator}
                  gate2Operator={gate2Operator}
                  logicFeedback={logicFeedback}
                  setInputB={setInputB}
                  setInputC={setInputC}
                  setGate1Operator={setGate1Operator}
                  setGate2Operator={setGate2Operator}
                  setLogicFeedback={setLogicFeedback}
                  evaluateLogic={evaluateLogic}
                  handleResetChallenge={handleResetChallenge}
                  setActiveTab={setActiveTab}
                />
              )}

              {activeTab === 'debugging' && (
                <DebuggingMission
                  studentName={studentName}
                  debugStatus={debugStatus}
                  selectedFixOption={selectedFixOption}
                  carCounter={carCounter}
                  debugFeedback={debugFeedback}
                  handleRunBuggyCode={handleRunBuggyCode}
                  handleApplyFix={handleApplyFix}
                  handleRunPatchedCode={handleRunPatchedCode}
                  handleResetChallenge={handleResetChallenge}
                  setActiveTab={setActiveTab}
                />
              )}

              {activeTab === 'binary_search' && (
                <BinarySearchMission
                  studentName={studentName}
                  targetDepth={targetDepth}
                  binaryGuess={binaryGuess}
                  guessesList={guessesList}
                  pingsLeft={pingsLeft}
                  binaryStatus={binaryStatus}
                  minDepth={minDepth}
                  maxDepth={maxDepth}
                  sonarAnimation={sonarAnimation}
                  activeDivingDepth={activeDivingDepth}
                  setBinaryGuess={setBinaryGuess}
                  handlePingSonar={handlePingSonar}
                  handleResetChallenge={handleResetChallenge}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
