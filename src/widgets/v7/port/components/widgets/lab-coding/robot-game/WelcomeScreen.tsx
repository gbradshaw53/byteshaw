import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Cpu, Play, Award, Users, BookOpen, ChevronRight, Activity, Radio } from 'lucide-react';

interface WelcomeScreenProps {
  onEnter: () => void;
  /** True when RobotGameBlock is being rendered inline on a normal page
   * that ALSO happens to be showing it Full Screen — i.e. nested inside
   * InteractiveBlock.tsx's own document.body portal (z-[100000] content
   * over a z-[9998] backdrop). Portaling this too, straight to document.
   * body, used to make it a SIBLING of that fullscreen frame rather than
   * a descendant of it — its own lower z-[9990] then rendered it hidden
   * behind that frame instead of inside it, which read as "Full Screen
   * just shows nothing" (the genuinely standalone-tab case has no such
   * competing portal, which is exactly why this only ever broke in Full
   * Screen and not the separate-tab route). false is also correct for the
   * standalone-tab route, since nothing else there portals to body either.
   */
  isFullscreen?: boolean;
}

export function WelcomeScreen({ onEnter, isFullscreen }: WelcomeScreenProps) {
  const [bootStep, setBootStep] = useState(0);
  const [isBooting, setIsBooting] = useState(false);

  useEffect(() => {
    if (!isBooting) return;

    const intervals = [300, 600, 900, 1200, 1500];
    const timers = intervals.map((delay, idx) => 
      setTimeout(() => {
        setBootStep(idx + 1);
        if (idx === intervals.length - 1) {
          onEnter();
        }
      }, delay)
    );

    return () => timers.forEach(clearTimeout);
  }, [isBooting, onEnter]);

  const steps = [
    'CONNECTING TO CENTRAL DEPOT NODE...',
    'ESTABLISHING ENCRYPTED ACADEMIC TUNNEL...',
    'INJECTING SENSORY CORRELATION BLOCKCHAIN...',
    'COMPILING COGNITIVE COMPILATION DECK...',
    'WARPING INTO CODEWARS AUTONOMOUS ARENA...'
  ];

  return createPortal(
    // Still always portaled to document.body even in the Full Screen case
    // — restructuring this to render inline there too would need pulling
    // the whole JSX tree below out from under this single return, a much
    // larger change for the same result. Portaling to body ALWAYS makes
    // this a sibling of InteractiveBlock.tsx's own fullscreen frame
    // (z-[100000] content over a z-[9998] backdrop, also portaled to
    // body) rather than a descendant of it, so the fix that actually
    // matters is just making sure this wins that sibling stacking
    // comparison in the one case where that frame exists at all — a
    // plain z-[9990] (correct, and higher than everything else, for the
    // standalone-tab route, which has no such competing frame) rendered
    // this BEHIND that frame instead of inside it whenever Full Screen
    // was used instead, which read as "Full Screen just shows nothing".
    <div className={`fixed inset-0 ${isFullscreen ? 'z-[100001]' : 'z-[9990]'} flex flex-col justify-between bg-[#040405] text-white p-6 md:p-10 overflow-y-auto select-none`}>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,_rgba(0,0,0,0.25)_50%),_linear-gradient(90deg,_rgba(255,0,0,0.06),_rgba(0,255,0,0.02),_rgba(0,0,255,0.06))] bg-[size:100%_4px,_3px_100%] pointer-events-none opacity-40" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(57,255,20,0.03)_0%,_transparent_75%)] pointer-events-none" />

      <header className="max-w-6xl w-full mx-auto flex justify-between items-center border-b border-white/5 pb-4 md:pb-6 relative z-10 font-mono">
        <div className="flex items-center gap-2">
          <div className="bg-[#39ff14]/10 border border-[#39ff14]/30 p-1.5 rounded-sm shadow-[0_0_15px_rgba(57,255,20,0.15)]">
            <Cpu className="text-[#39ff14] animate-pulse" size={20} />
          </div>
          <div>
            <h1 className="text-xs md:text-sm font-black uppercase tracking-widest text-[#39ff14] leading-none">
              CODEWARS ENGINE
            </h1>
            <p className="text-[9px] text-white/40 uppercase tracking-tighter mt-0.5">
              Workstation Bootstrapper v2.2
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[9px] text-white/35">
          <div className="hidden sm:flex items-center gap-1.5 bg-[#111114] px-2.5 py-1 rounded-sm border border-white/5">
            <span className="w-1.5 h-1.5 bg-[#39ff14] rounded-full animate-ping" />
            <span className="font-extrabold uppercase text-[#39ff14]">DEPOT ONLINE</span>
          </div>
          <span className="font-mono">PORT_3000 // UTC_LIVE</span>
        </div>
      </header>

      <main className="max-w-4xl w-full mx-auto my-auto py-8 md:py-12 space-y-8 relative z-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-[#39ff14]/5 border border-[#39ff14]/20 px-3.5 py-1 rounded-full text-[10px] font-mono uppercase text-[#39ff14] tracking-widest shadow-[0_0_15px_rgba(57,255,20,0.05)]">
            <Radio size={11} className="animate-pulse" />
            LIVE MULTIPLAYER & LOCAL LAB COMPILER
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-white uppercase italic leading-none">
            CODEWARS <span className="text-[#39ff14] shadow-[#39ff14]/10">CYBER-ARENA</span>
          </h2>
          <p className="text-xs sm:text-sm font-mono text-white/55 max-w-2xl mx-auto uppercase leading-relaxed">
            Welcome cadet! Compile pre-programmed cognitive command sequences, clear guided logic research loops, and challenge live classroom leaderboards in full-scale autonomous robot warfare.
          </p>
        </div>

        {isBooting ? (
          <div className="max-w-md mx-auto bg-[#0a0a0c] border border-[#39ff14]/30 rounded-sm p-6 space-y-6 text-center font-mono shadow-[0_0_30px_rgba(57,255,20,0.1)]">
            <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
              <div className="absolute inset-0 border-4 border-[#39ff14] border-t-transparent rounded-full animate-spin" />
              <Cpu className="text-[#39ff14] animate-pulse" size={24} />
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase text-[#39ff14] tracking-widest">
                LAUNCHING SYSTEM CONTEXT
              </h4>
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#39ff14] transition-all duration-300"
                  style={{ width: `${(bootStep / steps.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="h-10 text-[10px] text-white/60 uppercase tracking-wide flex items-center justify-center">
              {bootStep > 0 ? (
                <div className="flex items-center gap-2">
                  <Activity size={12} className="text-[#39ff14] animate-pulse" />
                  {steps[bootStep - 1]}
                </div>
              ) : (
                'INITIALIZING CONTEXT LINK...'
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#39ff14] flex items-center gap-2 border-b border-white/5 pb-2">
              <BookOpen size={14} />
              CADET INSTRUCTION MANUAL // GETTING STARTED
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#0b0b0d] border border-white/5 hover:border-white/15 p-4 rounded-sm transition space-y-2.5 flex items-start gap-3">
                <div className="p-2 bg-[#39ff14]/10 border border-[#39ff14]/20 rounded-sm text-[#39ff14] shrink-0 mt-0.5">
                  <Cpu size={16} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    1. BUILD & PROGRAM BOTS
                  </h4>
                  <p className="text-[10px] font-mono text-white/50 leading-relaxed uppercase">
                    Select a bot from your depot roster or add custom bots. Use the sensory line-code compiler to script modular logic. Apply movement, targeting, and weapon controls.
                  </p>
                </div>
              </div>

              <div className="bg-[#0b0b0d] border border-white/5 hover:border-white/15 p-4 rounded-sm transition space-y-2.5 flex items-start gap-3">
                <div className="p-2 bg-[#39ff14]/10 border border-[#39ff14]/20 rounded-sm text-[#39ff14] shrink-0 mt-0.5">
                  <Play size={16} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    2. DEPLOY TO LIVE ARENA
                  </h4>
                  <p className="text-[10px] font-mono text-white/50 leading-relaxed uppercase">
                    Pick up to 4 contestant bots from the arena roster, configure championship rounds, choose environmental hazards, and run multi-bot simulation rounds live.
                  </p>
                </div>
              </div>

              <div className="bg-[#0b0b0d] border border-white/5 hover:border-white/15 p-4 rounded-sm transition space-y-2.5 flex items-start gap-3">
                <div className="p-2 bg-[#39ff14]/10 border border-[#39ff14]/20 rounded-sm text-[#39ff14] shrink-0 mt-0.5">
                  <Award size={16} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    3. SOLVE LOGIC RESEARCH LABS
                  </h4>
                  <p className="text-[10px] font-mono text-white/50 leading-relaxed uppercase">
                    Enter the Research Labs to complete pre-configured coding tests. Slay targets, survive sweeps, and optimize programs within max-line code constraints to win lab medals.
                  </p>
                </div>
              </div>

              <div className="bg-[#0b0b0d] border border-white/5 hover:border-white/15 p-4 rounded-sm transition space-y-2.5 flex items-start gap-3">
                <div className="p-2 bg-[#39ff14]/10 border border-[#39ff14]/20 rounded-sm text-[#39ff14] shrink-0 mt-0.5">
                  <Users size={16} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    4. ENTER SCHOOL LEAGUE STANDINGS
                  </h4>
                  <p className="text-[10px] font-mono text-white/50 leading-relaxed uppercase">
                    Navigate to Leagues and sign in using a Classroom Code (like <span className="text-[#39ff14] font-bold">ALPHA7</span> or <span className="text-[#39ff14] font-bold">SANDBOX</span>). Submit robots to team battle decks and duel live classmate networks.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-center">
              <button
                id="boot-workstation-btn"
                onClick={() => setIsBooting(true)}
                className="group relative bg-[#39ff14] hover:bg-white text-black font-black py-4 px-10 rounded-sm text-xs tracking-widest uppercase transition duration-200 cursor-pointer shadow-[0_0_30px_rgba(57,255,20,0.25)] flex items-center gap-2 border border-[#39ff14] select-none"
              >
                INITIALIZE COGNITIVE WORKSTATION
                <ChevronRight size={14} className="group-hover:translate-x-1 transition duration-150" />
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-6xl w-full mx-auto text-center border-t border-white/5 pt-4 text-[9px] font-mono text-white/30 flex justify-between relative z-10">
        <span>DEPOT COMPILED IN ACCORDANCE WITH HIGH CLASSROOM STANDARDS</span>
        <span>© 2026 CODEWARS CORE AUTOMATION</span>
      </footer>
    </div>,
    document.body
  );
}
