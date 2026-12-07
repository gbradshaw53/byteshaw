import React from 'react';
import { TutorialChallenge } from './types';
import { TUTORIALS } from './presets';
import { Award, BookOpen, Compass, Shield, Zap, CheckCircle2 } from 'lucide-react';

interface LabChallengesProps {
  completedChallenges: string[];
  activeChallengeId: string | null;
  onSelectChallenge: (challenge: TutorialChallenge | null) => void;
  onResetChallenge: () => void;
}

export const LabChallenges: React.FC<LabChallengesProps> = ({
  completedChallenges,
  activeChallengeId,
  onSelectChallenge,
  onResetChallenge,
}) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'navigation':
        return <Compass className="text-[#39ff14]" size={16} />;
      case 'sensing':
        return <Zap className="text-[#38bdf8]" size={16} />;
      case 'elimination':
        return <Shield className="text-[#ff3e3e]" size={16} />;
      default:
        return <BookOpen className="text-[#ff00ff]" size={16} />;
    }
  };

  return (
    <div id="tutorial-laboratory-panel" className="bg-[#0c0c0e] border border-white/10 rounded-sm p-5 shadow-[0_0_20px_rgba(0,0,0,0.5)] h-full flex flex-col justify-between">
      <div>
        <h2 className="text-sm font-black font-display tracking-widest text-[#39ff14] mb-1.5 flex items-center gap-2 uppercase">
          <BookOpen size={16} className="text-[#39ff14]" />
          SIMULATION SETUP // CHALLENGE LAB
        </h2>
        <p className="text-[11px] text-white/50 mb-4 leading-relaxed font-sans">
          Complete these guided cyber exercises to master fundamental coding components before unleashing your robot against classmates in combat!
        </p>

        <div className="space-y-3">
          {TUTORIALS.map((tut, idx) => {
            const isCompleted = completedChallenges.includes(tut.id);
            const isActive = activeChallengeId === tut.id;

            return (
              <button
                key={tut.id}
                id={`challenge-card-${tut.id}`}
                onClick={() => onSelectChallenge(isActive ? null : tut)}
                className={`w-full text-left p-3.5 rounded-sm border text-sm transition-all focus:outline-none flex justify-between items-center cursor-pointer ${
                  isActive
                    ? 'bg-[#39ff14]/5 border-[#39ff14]/40 shadow-[0_0_15px_rgba(57,255,20,0.06)] ring-1 ring-[#39ff14]/20'
                    : 'bg-[#111114] border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-[#0c0c0e] border border-white/10 rounded-sm">
                    {getIcon(tut.targetType)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white font-sans text-xs">
                        {idx + 1}. {tut.title}
                      </span>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded-sm font-mono font-black ${
                        tut.difficulty === 'Beginner' ? 'bg-[#39ff14]/15 text-[#39ff14] border border-[#39ff14]/20' :
                        tut.difficulty === 'Intermediate' ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/20' :
                        'bg-[#ff3e3e]/15 text-[#ff3e3e] border border-[#ff3e3e]/20'
                      }`}>
                        {tut.difficulty.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/50 mt-0.5 font-sans leading-tight">
                      {tut.objective}
                    </p>
                  </div>
                </div>

                <div className="flex items-center ml-2">
                  {isCompleted ? (
                    <div className="flex items-center gap-1.5 text-[#39ff14] font-black text-[9px] bg-[#39ff14]/15 px-2.5 py-1 rounded-sm border border-[#39ff14]/20 shadow-sm font-sans uppercase tracking-wider">
                      <CheckCircle2 size={11} />
                      CLEARED
                    </div>
                  ) : (
                    <div className="text-[10px] text-white/40 font-black font-sans uppercase tracking-widest">
                      {isActive ? 'ACTIVE 🚀' : 'START ↳'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {activeChallengeId && (
          <div className="mt-5 bg-[#111114] p-4 border border-white/10 rounded-sm shadow-inner">
            {TUTORIALS.map((tut) => {
              if (tut.id !== activeChallengeId) return null;

              return (
                <div key={tut.id} className="space-y-3.5 text-xs font-sans">
                  <div className="flex justify-between items-center border-b border-white/10 pb-2">
                    <span className="font-black font-mono text-white/40 uppercase tracking-wider text-[9px]">
                      EXERCISE EXECUTION DECK
                    </span>
                    <button
                      id="reset-challenge-btn"
                      onClick={onResetChallenge}
                      className="text-[#39ff14] hover:text-white font-black text-[9px] uppercase tracking-wider underline cursor-pointer"
                    >
                      RESET PRESET
                    </button>
                  </div>

                  <div className="space-y-2">
                    {tut.instructions.map((line, keyIdx) => (
                      <div key={keyIdx} className="flex gap-2 text-white/80 leading-relaxed font-sans text-[11px]">
                        <span className="text-[#39ff14] font-black">•</span>
                        <p>{line}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-[#0c0c0e] p-3 rounded-sm border border-white/10 text-white/70 leading-relaxed font-sans">
                    <span className="text-[#39ff14] font-black text-[9px] tracking-widest uppercase block mb-1">
                      SUCCESS PARAMETER:
                    </span>
                    <p className="font-sans leading-relaxed text-[11px] text-white/85">
                      {tut.id === 'tut-1' && "Reach within proximity step (25px) of the golden GOAL target zone."}
                      {tut.id === 'tut-2' && "Sensory sweep and attack the training dummy bot to destroy its core."}
                      {tut.id === 'tut-3' && "Eliminate the Charging RamBot utilizing defensive shields or lasers before round timer limit runs out!"}
                    </p>
                  </div>

                  <div className="text-[10px] font-mono text-white/40 text-center uppercase tracking-wider">
                    MODULE COMPILER BLOCK LIMIT: <span className="text-[#39ff14] font-black">{tut.maxCommands} UNITS</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-white/10 mt-5 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Award className="text-[#39ff14]" size={18} />
          <div>
            <span className="block text-[11px] font-black uppercase text-white/80 font-mono tracking-wide">CLASSROOM METRICS:</span>
            <span className="block text-[10px] font-mono text-white/40 uppercase">
              {completedChallenges.length} OF {TUTORIALS.length} SIMULATIONS COMPLETE
            </span>
          </div>
        </div>

        {completedChallenges.length === TUTORIALS.length && (
          <span className="bg-[#39ff14]/10 text-[#39ff14] text-[9px] font-black tracking-widest py-1 px-2.5 rounded-sm border border-[#39ff14]/30 shadow-md uppercase">
            🏅 CAPTAIN GENERAL
          </span>
        )}
      </div>
    </div>
  );
};
