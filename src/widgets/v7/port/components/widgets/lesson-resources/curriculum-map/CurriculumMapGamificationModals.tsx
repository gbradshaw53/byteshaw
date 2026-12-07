import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Timer, X, Sparkles, BookOpen, Mic, Swords, ChevronRight,
  Terminal
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MapStageNode, AchievementBadge, BossQuestion, SPEED_RUN_QUESTIONS } from './useCurriculumMapState';
import { appAlert } from '../../../../utils/appDialog';

interface CurriculumMapGamificationModalsProps {
  // Speed Run
  speedRunActive: boolean;
  setSpeedRunActive: (active: boolean) => void;
  speedRunTimeLeft: number;
  speedRunScore: number;
  speedRunQIdx: number;
  submitSpeedRunAnswer: (choiceIdx: number) => void;

  // Mission Intel Flashcard
  intelModalStage: { stage: MapStageNode; isFlipped: boolean } | null;
  setIntelModalStage: (val: { stage: MapStageNode; isFlipped: boolean } | null) => void;
  speakQuestBriefing: (text: string) => void;

  // Boss Arena
  bossArenaState: {
    stage: MapStageNode;
    questions: BossQuestion[];
    qIndex: number;
    bossHp: number;
    defeated: boolean;
    feedback: string | null;
  } | null;
  setBossArenaState: (val: any) => void;
  submitBossAnswer: (choiceIdx: number) => void;

  // Badges Modal
  showBadgesModal: boolean;
  setShowBadgesModal: (open: boolean) => void;
  achievementBadges: AchievementBadge[];

  // Python Lab Modal
  showPythonLabModal: { open: boolean; title: string; code: string } | null;
  setShowPythonLabModal: (val: { open: boolean; title: string; code: string } | null) => void;
}

export const CurriculumMapGamificationModals: React.FC<CurriculumMapGamificationModalsProps> = ({
  speedRunActive,
  setSpeedRunActive,
  speedRunTimeLeft,
  speedRunScore,
  speedRunQIdx,
  submitSpeedRunAnswer,
  intelModalStage,
  setIntelModalStage,
  speakQuestBriefing,
  bossArenaState,
  setBossArenaState,
  submitBossAnswer,
  showBadgesModal,
  setShowBadgesModal,
  achievementBadges,
  showPythonLabModal,
  setShowPythonLabModal,
}) => {
  return (
    <>
      {/* FEATURE: SPEED RUN CHALLENGE MODAL */}
      {createPortal(
      <AnimatePresence>
        {speedRunActive && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg bg-slate-900 border border-rose-500/50 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between border-b border-rose-500/30 pb-3">
                <div className="flex items-center gap-2 text-rose-400 font-black text-base">
                  <Timer className="w-5 h-5 text-rose-400 animate-spin" />
                  <span>60-Second Speed Run Challenge!</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSpeedRunActive(false)}
                  className="p-1 text-slate-400 hover:text-white rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs font-black">
                <span className="text-amber-400 flex items-center gap-1">
                  <Timer className="w-4 h-4 text-amber-400" /> TIME LEFT: {speedRunTimeLeft}s
                </span>
                <span className="text-cyan-400 flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-cyan-400" /> SCORE: {speedRunScore} XP
                </span>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-black text-white leading-relaxed">
                  {SPEED_RUN_QUESTIONS[speedRunQIdx % SPEED_RUN_QUESTIONS.length].question}
                </h4>
                <div className="space-y-2">
                  {SPEED_RUN_QUESTIONS[speedRunQIdx % SPEED_RUN_QUESTIONS.length].options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => submitSpeedRunAnswer(oIdx)}
                      className="w-full text-left p-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-rose-500/50 text-xs font-bold transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <span>{opt}</span>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-rose-400 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}

      {/* FEATURE: MISSION INTEL & FLIP FLASHCARD MODAL */}
      {createPortal(
      <AnimatePresence>
        {intelModalStage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-3xl p-6 md:p-8 space-y-5 shadow-2xl text-white text-center"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>Mission Intel & Key Vocabulary</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIntelModalStage(null)}
                  className="p-1 text-slate-400 hover:text-white rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div
                onClick={() => setIntelModalStage({ ...intelModalStage, isFlipped: !intelModalStage.isFlipped })}
                className="cursor-pointer min-h-[180px] p-6 rounded-2xl bg-slate-950 border-2 border-amber-400/50 hover:border-amber-400 flex flex-col items-center justify-center space-y-3 shadow-xl transition-all hover:scale-105"
              >
                {!intelModalStage.isFlipped ? (
                  <>
                    <div className="text-2xl">🎴</div>
                    <h3 className="text-sm font-black text-white">{intelModalStage.stage.title}</h3>
                    <p className="text-[11px] text-amber-300 font-bold">Tap Card to Flip & Reveal Key Concept Definition 🔄</p>
                  </>
                ) : (
                  <>
                    <div className="text-2xl">💡</div>
                    <p className="text-xs text-slate-200 font-medium leading-relaxed">
                      {intelModalStage.stage.items.join(' • ')}
                    </p>
                    <p className="text-[10px] text-cyan-300 font-black uppercase tracking-wider">Tap to Flip Back</p>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => speakQuestBriefing(intelModalStage.stage.items.join('. '))}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Read Aloud</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIntelModalStage(null)}
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl cursor-pointer shadow-md"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}

      {/* FEATURE 1: BOSS BATTLE QUIZ ARENA MODAL */}
      {createPortal(
      <AnimatePresence>
        {bossArenaState && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-xl bg-slate-900 border border-rose-500/50 rounded-3xl p-6 md:p-8 space-y-6 shadow-[0_0_50px_rgba(225,29,72,0.4)] text-white"
            >
              <div className="flex items-center justify-between border-b border-rose-500/30 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600 to-purple-800 flex items-center justify-center text-2xl border border-rose-400 shadow-lg">
                    ☠️
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase text-rose-400 tracking-wider">
                      YEAR {bossArenaState.stage.yearNum} BOSS ARENA
                    </div>
                    <h3 className="text-base font-black text-white">{bossArenaState.stage.title}</h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setBossArenaState(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1.5 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Swords className="w-4 h-4" /> BOSS HEALTH
                  </span>
                  <span className="text-slate-300">{bossArenaState.bossHp}% HP</span>
                </div>
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                  <div 
                    className="h-full bg-gradient-to-r from-rose-600 to-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${bossArenaState.bossHp}%` }}
                  />
                </div>
              </div>

              {!bossArenaState.defeated ? (
                <div className="space-y-4">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Question {bossArenaState.qIndex + 1} of {bossArenaState.questions.length}
                  </div>
                  <h4 className="text-sm font-black text-white leading-relaxed">
                    {bossArenaState.questions[bossArenaState.qIndex].question}
                  </h4>

                  <div className="space-y-2">
                    {bossArenaState.questions[bossArenaState.qIndex].options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => submitBossAnswer(oIdx)}
                        className="w-full text-left p-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-rose-500/50 text-xs font-bold transition-all cursor-pointer flex items-center justify-between group"
                      >
                        <span>{opt}</span>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-rose-400 transition-colors" />
                      </button>
                    ))}
                  </div>

                  {bossArenaState.feedback && (
                    <div className="p-3.5 rounded-2xl bg-slate-950 border border-amber-500/40 text-xs font-bold text-amber-300">
                      {bossArenaState.feedback}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6 space-y-4 bg-emerald-950/40 border border-emerald-500/50 rounded-2xl p-6">
                  <div className="text-4xl animate-bounce">🏆</div>
                  <h4 className="text-lg font-black text-emerald-300 uppercase">BOSS DEFEATED!</h4>
                  <p className="text-xs text-slate-200">
                    Congratulations! You passed the Year {bossArenaState.stage.yearNum} Boss Checkpoint and earned +200 XP BONUS!
                  </p>
                  <button
                    type="button"
                    onClick={() => setBossArenaState(null)}
                    className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg cursor-pointer"
                  >
                    Claim Victory & Return to Map
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}

      {/* FEATURE 2: BADGES & TROPHIES SHOWCASE MODAL */}
      {createPortal(
      <AnimatePresence>
        {showBadgesModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-2xl bg-slate-900 border border-amber-500/40 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-slate-950 text-2xl font-black shadow-lg">
                    🏆
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Student Achievements & Badges</h3>
                    <p className="text-xs text-slate-400">Unlock trophies by exploring side quests, speed runs, defeating bosses, and mastering curriculum nodes.</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowBadgesModal(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-1">
                {achievementBadges.map((b) => (
                  <div
                    key={b.id}
                    className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      b.unlocked
                        ? 'bg-amber-950/30 border-amber-500/50 text-amber-200'
                        : 'bg-slate-950 border-slate-800 opacity-50'
                    }`}
                  >
                    <div className="text-3xl shrink-0">{b.icon}</div>
                    <div className="space-y-1">
                      <div className="text-xs font-black text-white flex items-center justify-between">
                        <span>{b.title}</span>
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                          b.unlocked ? 'bg-amber-400/20 text-amber-300 border-amber-400/40' : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {b.unlocked ? 'Unlocked' : 'Locked'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">{b.desc}</p>
                      <div className="text-[10px] font-bold text-amber-400 pt-1">{b.progress}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-4 text-right">
                <button
                  type="button"
                  onClick={() => setShowBadgesModal(false)}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Close Showcase
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}

      {/* FEATURE 3: PYTHON CODE LAB MODAL */}
      {createPortal(
      <AnimatePresence>
        {showPythonLabModal && showPythonLabModal.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-xl bg-slate-900 border border-cyan-500/40 rounded-3xl p-6 md:p-8 space-y-5 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-cyan-300 font-black text-sm">
                  <Terminal className="w-5 h-5 text-cyan-400" />
                  <span>Python Code Lab — {showPythonLabModal.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPythonLabModal(null)}
                  className="p-1 text-slate-400 hover:text-white rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono text-xs text-cyan-200 overflow-x-auto whitespace-pre leading-relaxed">
                {showPythonLabModal.code}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-400">Ready to run code in your Python environment!</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(showPythonLabModal.code);
                    void appAlert('Python Code Copied to Clipboard!');
                  }}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs rounded-xl cursor-pointer shadow-md"
                >
                  Copy Code Snippet
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}
    </>
  );
};
