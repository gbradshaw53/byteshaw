import React from 'react';
import { Settings, Save, Check, Loader2, Trophy } from 'lucide-react';
import { StudentProfileData } from './useStudentProfileData';

export function StudentDashboard({ data }: { data: StudentProfileData }) {
  const {
    handleSubmitProfile, displayName, setDisplayName, profile, localSaving, saveSuccess,
    roster, completedChallenges, onResetEverything,
  } = data;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-6">

        <form onSubmit={handleSubmitProfile} className="bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-5">
          <h3 className="text-sm font-extrabold uppercase tracking-widest text-[#39ff14] pb-2 border-b border-white/10 flex items-center gap-2">
            <Settings size={15} />
            CADET PROFILE OVERHAUL
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest font-mono">
                CADET NICKNAME
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={20}
                placeholder="e.g. Captain Sarah"
                className="w-full bg-[#111114] border border-white/10 rounded-sm p-2.5 text-xs text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-[#39ff14] font-mono tracking-wide"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest font-mono">
                SCHOOL CLASS ASSIGNMENT
              </label>
              <div className="w-full bg-[#111114]/50 border border-white/5 rounded-sm p-3 text-xs text-white/70 font-mono tracking-tight select-none">
                {profile?.className || 'Free Coding Sandbox'}
                <span className="block text-[9px] text-white/30 uppercase mt-0.5 font-black">
                  CODE: {profile?.classCode || 'SANDBOX'}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              id="save-profile-btn"
              type="submit"
              disabled={localSaving}
              className="bg-[#39ff14] hover:bg-white text-black font-black uppercase tracking-wider px-6 py-3.5 rounded-sm text-xs transition duration-150 cursor-pointer flex items-center gap-2 shadow-[0_0_15px_rgba(57,255,20,0.2)]"
            >
              {localSaving ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  SYNCHRONIZING...
                </>
              ) : saveSuccess ? (
                <>
                  <Check size={14} />
                  PROFILE STYLED & SAVED!
                </>
              ) : (
                <>
                  <Save size={14} />
                  SAVE NICKNAME CHANGES
                </>
              )}
            </button>
          </div>
        </form>

        <div className="bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-widest text-[#39ff14] border-b border-white/10 pb-2">
            SYNCHRONIZED DECK SUMMARY ({roster.length} UNITS IN STACK)
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {roster.map((bot) => (
              <div key={bot.id} className="p-3 rounded-sm border border-white/5 bg-[#111114] flex justify-between items-center font-mono text-[11px]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: bot.color }} />
                  <span className="font-extrabold uppercase text-white">{bot.name}</span>
                </div>
                <span className="text-[10px] text-white/40 uppercase">
                  {bot.program.length} INS / {bot.chassis}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="lg:col-span-5 space-y-6">
        <div className="bg-[#0c0c0e] border border-[#39ff14]/20 rounded-sm p-6 space-y-5 shadow-[0_0_15px_rgba(57,255,20,0.05)]">
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#39ff14] mb-1 flex items-center gap-2">
              <Trophy size={14} />
              ACADEMIC UNIT LAB ACHIEVEMENTS
            </h3>
            <p className="text-[11px] text-white/50 leading-relaxed font-mono">
              Medals earned by solving Coding Lab tutorial constraints.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center font-mono bg-[#111114] p-4 rounded-sm border border-white/5">
            <div>
              <span className="block text-[10px] text-white/30 uppercase">LAB MODULES</span>
              <span className="text-2xl font-black text-white">{completedChallenges.length} / 5</span>
            </div>
            <div>
              <span className="block text-[10px] text-white/30 uppercase">CORRECT DATA</span>
              <span className="text-lg font-black text-[#39ff14] leading-[2.2rem]">100% SECURE</span>
            </div>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {completedChallenges.length === 0 ? (
              <div className="p-4 rounded-sm bg-white/5 border border-white/10 text-center text-white/45">
                No STEM exercise medals cleared yet. Launch the Coding labs!
              </div>
            ) : (
              <div className="space-y-2">
                {completedChallenges.map((cid, i) => (
                  <div key={cid} className="p-2.5 rounded-sm border border-[#39ff14]/30 bg-[#39ff14]/5 flex items-center gap-3">
                    <span className="text-base shrink-0">🏅</span>
                    <div>
                      <span className="font-extrabold uppercase text-white text-[10px] tracking-wide block">MEDAL {i+1} CLEARED</span>
                      <span className="text-[9px] text-white/50 uppercase">Lab Key: {cid}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 bg-[#111114] rounded-sm border border-white/5 flex items-center gap-3 font-mono text-xs">
            <div className="bg-[#39ff14]/15 border border-[#39ff14]/20 p-2 text-xl shrink-0">
              {completedChallenges.length >= 5 ? '🎓' : completedChallenges.length >= 3 ? '🧠' : '👶'}
            </div>
            <div>
              <strong className="text-white block uppercase text-[10px] tracking-widest">
                {completedChallenges.length >= 5 ? 'COMMAND GRANDMASTER' : completedChallenges.length >= 3 ? 'LOGIC EXPERT' : 'STEM SCIENCE APPRENTICE'}
              </strong>
              <span className="text-[9px] text-white/40 uppercase">CLASS RANK STATUS APPROVED</span>
            </div>
          </div>

        </div>

        <div className="bg-[#111114] border border-white/5 rounded-sm p-5 font-mono text-[11px] text-white/40 leading-relaxed uppercase space-y-2 select-none">
          <div className="font-black text-white/65">INTEGRATION DIRECTIVE // CLS9</div>
          <p>Your classmate profiles and depot robot units are synced inside the school's live cloud network database. Keep coding!</p>
        </div>

        <div className="bg-[#111114] border border-red-500/20 rounded-sm p-5 space-y-3.5 shadow-[0_0_15px_rgba(239,68,68,0.02)]">
          <h4 className="text-xs font-black uppercase tracking-widest text-red-500 border-b border-white/10 pb-2 flex items-center gap-2">
            <Settings size={14} className="text-red-500 animate-spin-slow" />
            SYSTEM PURGE OVERRIDE
          </h4>
          <p className="text-[10px] font-mono text-white/50 leading-relaxed uppercase">
            Wipe all custom code configs, reset lab medals, clear storage cache, and disconnect this cadet workstation.
          </p>
          <button
            type="button"
            onClick={onResetEverything}
            className="w-full bg-red-600/10 hover:bg-red-600 border border-red-500/20 text-red-400 hover:text-white font-black py-2.5 px-3 rounded-sm text-[10px] font-mono uppercase tracking-wider transition duration-150 cursor-pointer flex items-center justify-center gap-2"
          >
            Clear & Reset Everything
          </button>
        </div>

      </div>
    </div>
  );
}
