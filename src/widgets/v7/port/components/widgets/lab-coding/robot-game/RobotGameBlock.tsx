import React, { useState, useEffect } from 'react';
import { RobotConfig, TutorialChallenge } from './types';
import { BOT_PRESETS, TUTORIALS } from './presets';
import { WelcomeScreen } from './WelcomeScreen';
import { AudioController } from './AudioController';
import { CodeEditor } from './CodeEditor';
import { LabChallenges } from './LabChallenges';
import { Arena } from './Arena';
import { ClassLeagues } from './ClassLeagues';
import { StudentProfile } from './StudentProfile';
import { ThemedDialog } from './ThemedDialog';
import { auth, db } from '../../../../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { Cpu, BookOpen, Crosshair, Trophy, Users, User, Play, Sparkles } from 'lucide-react';
import { getErrorMessage } from '../../../../utils/errors';
import { isMainAppTeacher, getMainAppStudentIdentity } from './mainAppIdentity';
import { safeLocalStorageSet, safeLocalStorageGet } from '../../../../utils/safeStorage';
import { portalScopedKey } from '../../../../utils/portalFamily';
import { useRobotGameBlock } from './useRobotGameBlock';

export interface RobotGameBlockProps {
  blockId?: string;
  onStudentScoreChange?: (points: number) => void;
  /** True only when actually opened Full Screen or in the dedicated
   * standalone tab (?codewars=true) — the two contexts this widget's
   * full-page WelcomeScreen intro (see below) is meant for. Everywhere
   * else — inline on a normal curriculum page, or while a teacher has it
   * open for editing — a lightweight launch card is shown instead. */
  isFullscreen?: boolean;
  isStandalone?: boolean;
}

export const RobotGameBlock: React.FC<RobotGameBlockProps> = ({ blockId, onStudentScoreChange, isFullscreen, isStandalone }) => {
  const s = useRobotGameBlock({ blockId, onStudentScoreChange, isFullscreen, isStandalone });
  const { showWelcome, setShowWelcome, activeTab, setActiveTab, user, profile, loadingAuth, authError, roster, selectedRobotId, setSelectedRobotId, completedChallenges, activeChallenge, setActiveChallenge, dialogState, setDialogState, handleUpdateRobot, handleCompleteChallenge, handleAddScore, handleSaveProfile, handleResetEverything, selectedRobot } = s;
  if (!isFullscreen && !isStandalone) {
    return (
      <div className="min-h-[280px] bg-[#070709] text-white rounded-2xl border border-white/10 flex flex-col items-center justify-center gap-4 p-8 text-center font-sans">
        <div className="bg-[#39ff14]/10 border border-[#39ff14]/30 p-3 rounded-sm shadow-[0_0_15px_rgba(57,255,20,0.15)]">
          <Cpu className="text-[#39ff14]" size={28} />
        </div>
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-[#39ff14] font-mono">Codewars Cyber-Arena</h3>
          <p className="text-xs font-mono text-white/50 mt-1 max-w-sm">Opens as its own full workstation tab — build bots, run coding labs, and battle in the live arena.</p>
        </div>
        <button
          onClick={() => {
            const rawPath = typeof window !== 'undefined' ? window.location.pathname : '/';
            const pathname = rawPath === '/index.html' ? '/' : rawPath;
            const cleanPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
            const origin = typeof window !== 'undefined' ? window.location.origin : '';
            window.open(`${origin}${cleanPath}?codewars=true`, '_blank');
          }}
          className="group flex items-center gap-2 bg-[#39ff14] hover:bg-white text-black font-black py-2.5 px-6 rounded-sm text-xs tracking-widest uppercase transition duration-200 cursor-pointer shadow-[0_0_20px_rgba(57,255,20,0.2)] border border-[#39ff14]"
        >
          <Play size={14} />
          Launch Arena
        </button>
      </div>
    );
  }

  if (showWelcome) {
    return <WelcomeScreen onEnter={() => setShowWelcome(false)} isFullscreen={isFullscreen} />;
  }

  return (
    <div id="robot-game-root" className="min-h-screen bg-[#070709] text-white flex flex-col font-sans select-none relative overflow-x-hidden">
      <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-30" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(57,255,20,0.04)_0%,_transparent_70%)] pointer-events-none" />

      <header className="sticky top-0 z-40 bg-[#09090b]/95 border-b border-white/10 backdrop-blur-md px-4 md:px-8 py-3 flex justify-between items-center flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#39ff14]/10 border border-[#39ff14]/30 p-2 rounded-sm shadow-[0_0_15px_rgba(57,255,20,0.15)]">
            <Cpu className="text-[#39ff14] animate-pulse" size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xs md:text-sm font-black uppercase tracking-widest text-[#39ff14] font-mono leading-none">
                CODEWARS CYBER-ARENA
              </h1>
              <span className="text-[8px] bg-white/10 text-white/60 px-1.5 py-0.5 rounded-sm font-mono font-bold uppercase">
                V2.2 LIVE
              </span>
            </div>
            <p className="text-[9px] font-mono text-white/40 uppercase tracking-tight mt-0.5">
              {user ? `CADET: ${profile?.displayName || 'Active'} [${profile?.classCode || 'SANDBOX'}]` : 'OFFLINE WORKSTATION // UNREGISTERED'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="hidden sm:flex items-center gap-1.5 bg-[#111114] px-3 py-1.5 rounded-sm border border-white/10 font-mono text-[9px]">
            <span className="w-2 h-2 rounded-full bg-[#39ff14] animate-ping" />
            <span className="text-white/50 uppercase">TOTAL SCORE:</span>
            <span className="text-[#39ff14] font-black">{profile?.totalScore || 0} PTS</span>
          </div>

          <AudioController />
        </div>
      </header>

      <nav className="bg-[#0b0b0d] border-b border-white/10 px-4 md:px-8 flex overflow-x-auto scrollbar-none z-30">
        <div className="flex space-x-1 py-2 font-mono text-xs">
          <button
            id="nav-tab-editor"
            onClick={() => { setActiveChallenge(null); setActiveTab('editor'); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-sm uppercase tracking-wider font-extrabold transition cursor-pointer select-none whitespace-nowrap ${
              activeTab === 'editor' && !activeChallenge
                ? 'bg-[#39ff14] text-black shadow-[0_0_15px_rgba(57,255,20,0.25)]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sparkles size={14} />
            CONSTRUCT BOT DECK ({roster.length})
          </button>

          <button
            id="nav-tab-lab"
            onClick={() => setActiveTab('lab')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-sm uppercase tracking-wider font-extrabold transition cursor-pointer select-none whitespace-nowrap ${
              activeTab === 'lab'
                ? 'bg-[#39ff14] text-black shadow-[0_0_15px_rgba(57,255,20,0.25)]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen size={14} />
            RESEARCH LABS ({completedChallenges.length}/5)
          </button>

          <button
            id="nav-tab-arena"
            onClick={() => setActiveTab('arena')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-sm uppercase tracking-wider font-extrabold transition cursor-pointer select-none whitespace-nowrap ${
              activeTab === 'arena'
                ? 'bg-[#39ff14] text-black shadow-[0_0_15px_rgba(57,255,20,0.25)]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Crosshair size={14} />
            LIVE ARENA SIMULATION
          </button>

          <button
            id="nav-tab-leagues"
            onClick={() => setActiveTab('leagues')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-sm uppercase tracking-wider font-extrabold transition cursor-pointer select-none whitespace-nowrap ${
              activeTab === 'leagues'
                ? 'bg-[#39ff14] text-black shadow-[0_0_15px_rgba(57,255,20,0.25)]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Trophy size={14} />
            CLASSROOM LEAGUES
          </button>

          <button
            id="nav-tab-profile"
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-sm uppercase tracking-wider font-extrabold transition cursor-pointer select-none whitespace-nowrap ${
              activeTab === 'profile'
                ? 'bg-[#39ff14] text-black shadow-[0_0_15px_rgba(57,255,20,0.25)]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <User size={14} />
            {user ? 'CADET PROFILE' : 'CLASSROOM LOGIN'}
          </button>
        </div>
      </nav>

      {roster.length > 1 && activeTab === 'editor' && !activeChallenge && (
        <div className="bg-[#0b0b0d]/80 border-b border-white/5 px-4 md:px-8 py-2 flex items-center gap-2 overflow-x-auto">
          <span className="text-[9px] font-mono text-white/40 uppercase font-black shrink-0">ROSTER SLOTS:</span>
          {roster.map((bot, idx) => (
            <button
              key={bot.id}
              id={`roster-slot-${bot.id}`}
              onClick={() => setSelectedRobotId(bot.id)}
              className={`px-3 py-1.5 rounded-sm text-[10px] font-mono font-bold uppercase transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                selectedRobotId === bot.id
                  ? 'bg-white/15 text-[#39ff14] border border-[#39ff14]/30 shadow-sm'
                  : 'bg-white/5 text-white/60 border border-white/5 hover:bg-white/10'
              }`}
            >
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: bot.color }} />
              <span>0{idx + 1}: {bot.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Arena tab drops the max-w-7xl cap and gets a flex column of its own
          so its Arena panel (h-full) can actually resolve a real, fillable
          height and use the full width — every other tab keeps the
          original centred/capped reading width, which suits their content. */}
      <main className={`flex-1 w-full mx-auto p-4 md:p-8 relative z-20 ${
        activeTab === 'arena' ? 'max-w-none flex flex-col min-h-0' : 'max-w-7xl'
      }`}>
        {activeTab === 'editor' && !activeChallenge && (
          <CodeEditor
            selectedRobot={selectedRobot}
            onUpdateRobot={handleUpdateRobot}
            activeLineIndex={-1}
            isPlaying={false}
          />
        )}

        {activeTab === 'lab' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <LabChallenges
                completedChallenges={completedChallenges}
                activeChallengeId={activeChallenge?.id || null}
                onSelectChallenge={(challenge) => {
                  setActiveChallenge(challenge);
                  if (challenge) {
                    setActiveTab('arena');
                  }
                }}
                onResetChallenge={() => setActiveChallenge(null)}
              />
            </div>
            <div className="lg:col-span-7">
              <Arena
                roster={roster}
                activeChallenge={activeChallenge}
                onCompleteChallenge={handleCompleteChallenge}
                onAddScore={handleAddScore}
              />
            </div>
          </div>
        )}

        {activeTab === 'arena' && (
          <Arena
            roster={roster}
            activeChallenge={activeChallenge}
            onCompleteChallenge={handleCompleteChallenge}
            onAddScore={handleAddScore}
          />
        )}

        {activeTab === 'leagues' && (
          <ClassLeagues
            user={user}
            profile={profile}
            roster={roster}
          />
        )}

        {activeTab === 'profile' && (
          <StudentProfile
            user={user}
            profile={profile}
            loadingAuth={loadingAuth}
            authError={authError}
            roster={roster}
            completedChallenges={completedChallenges}
            onSaveProfile={handleSaveProfile}
            onResetEverything={handleResetEverything}
          />
        )}
      </main>

      <footer className="bg-[#09090b] border-t border-white/10 px-4 md:px-8 py-4 text-center font-mono text-[9px] text-white/30 flex justify-between items-center flex-wrap gap-2">
        <span>CODEWARS ROBOT COMBAT & STEM CODING ACADEMY // v2.2</span>
        <span>SECURE CLOUD DATABASE: FIRESTORE // PORT 3000 INGRESS</span>
      </footer>

      <ThemedDialog
        isOpen={dialogState.isOpen}
        title={dialogState.title}
        message={dialogState.message}
        type={dialogState.type}
        severity={dialogState.severity}
        onClose={(confirmed) => {
          const res = dialogState.resolve;
          setDialogState((prev) => ({ ...prev, isOpen: false }));
          if (res) res(confirmed);
        }}
      />
    </div>
  );
};
