/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CurriculumBlock } from '../../../types';
import {
  Cpu,
  Sparkles,
  Gamepad2,
  Compass,
  Lightbulb,
  Trophy,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { useMicroBitData } from './microbit/useMicroBitData';
import { ExplorerTab } from './microbit/ExplorerTab';
import { QuizGameTab } from './microbit/QuizGameTab';
import { ScenariosTab } from './microbit/ScenariosTab';
import { ChallengesTab } from './microbit/ChallengesTab';
import { MicroBitFullscreenContext } from './microbit/microbitFullscreen';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../utils/safeStorage';

const FS_SEEN_KEY = 'microbit-fullscreen-used';

interface MicroBitBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange?: (points: number) => void;
}

const TABS = [
  { id: 'explorer', label: 'Explorer Board', Icon: Compass },
  { id: 'game', label: 'Component Quiz', Icon: Gamepad2 },
  { id: 'scenarios', label: 'Project Scenarios', Icon: Lightbulb },
  { id: 'challenges', label: 'Challenges', Icon: Trophy },
] as const;

export function MicroBitBlock({
  block,
  isTeacherMode,
  onStudentScoreChange
}: MicroBitBlockProps) {
  const data = useMicroBitData(block.id, onStudentScoreChange, block.title);
  const { activeTab, setActiveTab, gameScore, gameCompleted, startChallenge } = data;
  const [isFullscreen, setIsFullscreen] = useState(false);
  // The button pulses until a pupil has used full screen once on this device.
  const [fsUsed, setFsUsed] = useState(() => safeLocalStorageGet(FS_SEEN_KEY) === '1');
  const toggleFullscreen = () => {
    setIsFullscreen((f) => !f);
    if (!fsUsed) { setFsUsed(true); safeLocalStorageSet(FS_SEEN_KEY, '1'); }
  };

  // Esc leaves full screen; stop the page behind scrolling while it's open.
  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsFullscreen(false); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prevOverflow; };
  }, [isFullscreen]);

  const content = (
    <div className={isFullscreen
      ? 'fixed inset-0 z-[100000] bg-gradient-to-br from-fuchsia-50 via-white to-indigo-50 overflow-y-auto p-3 md:p-5 font-sans'
      : 'bg-white border-2 border-fuchsia-200 rounded-3xl p-6 shadow-xl space-y-6 max-w-5xl mx-auto my-4 font-sans'}>
      <div className={isFullscreen ? 'max-w-[1600px] mx-auto space-y-4' : 'space-y-6'}>
        {/* Header Banner */}
        <div className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 ${isFullscreen ? 'px-5 py-3' : 'p-6'} rounded-2xl text-white shadow-lg`}>
          {isFullscreen ? (
            <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
              <Cpu className="w-6 h-6 text-yellow-300" /> micro:bit Workshop
            </h2>
          ) : (
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs font-black tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" /> Year 7 Physical Computing
            </div>
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <Cpu className="w-7 h-7 text-yellow-300 animate-pulse" /> BBC micro:bit Interactive Workshop
            </h2>
            <p className="text-fuchsia-100 text-xs font-medium max-w-xl">
              Explore the anatomy of a real pocket computer, master every pin and sensor through interactive challenges, and discover real-world coding projects!
            </p>
          </div>
          )}

          <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap justify-center">
            {/* Tab Navigation */}
            <div className="flex flex-wrap items-center bg-black/20 p-1.5 rounded-xl backdrop-blur-md justify-center">
              {TABS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    setActiveTab(id);
                    if (id === 'game' && gameScore === 0 && !gameCompleted) startChallenge();
                  }}
                  className={`${isFullscreen ? 'px-4 py-2.5 text-sm' : 'px-3 py-2 text-xs'} rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === id ? 'bg-white text-fuchsia-700 shadow-md' : 'text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={toggleFullscreen}
              className={`relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-black shadow-lg cursor-pointer transition-transform hover:scale-105 active:scale-95 ${
                isFullscreen ? 'bg-white text-fuchsia-700 hover:bg-fuchsia-50' : 'bg-yellow-300 text-slate-900 hover:bg-yellow-200 ring-4 ring-yellow-300/40'
              }`}
              title={isFullscreen ? 'Exit full screen (Esc)' : 'Make the workshop fill the whole screen'}
            >
              {!isFullscreen && !fsUsed && <span className="absolute inset-0 rounded-xl ring-4 ring-yellow-200 animate-ping pointer-events-none" />}
              {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
              {isFullscreen ? 'Exit full screen' : 'Full screen'}
            </button>
          </div>
        </div>

        {activeTab === 'explorer' && <ExplorerTab data={data} />}
        {activeTab === 'game' && <QuizGameTab data={data} />}
        {activeTab === 'scenarios' && <ScenariosTab data={data} />}
        {activeTab === 'challenges' && (
          <ChallengesTab blockId={block.id} isTeacherMode={isTeacherMode} onStudentScoreChange={onStudentScoreChange} />
        )}
      </div>
    </div>
  );

  const wrapped = <MicroBitFullscreenContext.Provider value={isFullscreen}>{content}</MicroBitFullscreenContext.Provider>;
  return isFullscreen ? createPortal(wrapped, document.body) : wrapped;
}
