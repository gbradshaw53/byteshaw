import React from 'react';
import { createPortal } from 'react-dom';
import { StudentProfileData } from './useStudentProfileData';

export function PresentationOverlay({ data }: { data: StudentProfileData }) {
  const { presentationClass, setPresentationClass } = data;

  if (!presentationClass) return null;

  return createPortal(
    <div className="fixed inset-0 bg-[#0c0c0e] z-[10000] flex flex-col justify-between p-8 font-sans select-none border-8 border-[#39ff14]">
      <div className="flex justify-between items-center border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <span className="bg-[#39ff14]/15 text-[#39ff14] font-black tracking-widest px-3 py-1.5 rounded-sm border border-[#39ff14]/20 uppercase italic text-xs">
            ROBO-STRIKE PRESENTATION MODE
          </span>
          <span className="text-white/20">/</span>
          <span className="font-extrabold text-white/60 uppercase tracking-wider text-xs">CONNECTED SCHOOLROOM GATEWAY</span>
        </div>

        <button
          onClick={() => setPresentationClass(null)}
          className="bg-red-600/15 hover:bg-red-600 border border-red-500/20 text-red-400 hover:text-white font-mono font-black text-xs px-5 py-2.5 rounded-sm transition cursor-pointer uppercase tracking-wider"
        >
          Close Presentation [ESC]
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center max-w-5xl mx-auto space-y-10 py-10">
        <div>
          <span className="text-xs font-black text-white/40 uppercase tracking-[0.25em] font-mono block mb-2">
            ACTIVE SECTOR / CLASSROOM
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-[#39ff14] tracking-tight uppercase">
            {presentationClass.className}
          </h2>
        </div>

        <div className="bg-[#111114] border-2 border-dashed border-[#39ff14]/30 rounded-lg p-10 md:p-14 w-full shadow-[0_0_50px_rgba(57,255,20,0.05)] relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#39ff14] to-transparent animate-pulse" />

          <span className="text-xs font-black text-[#39ff14] tracking-[0.3em] font-mono block mb-6">
            ENTER THIS CODE TO REGISTER
          </span>

          <div className="text-7xl md:text-9xl font-black text-white tracking-widest font-mono uppercase selection:bg-[#39ff14]/30 selection:text-[#39ff14] drop-shadow-[0_0_20px_rgba(255,255,255,0.1)] select-all">
            {presentationClass.code}
          </div>

          <div className="text-[10px] tracking-widest font-mono text-white/30 uppercase mt-6">
            CLICK OR DOUBLE-CLICK TO HIGHLIGHT CODE
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left max-w-4xl">
          <div className="bg-white/5 border border-white/5 p-5 rounded-sm space-y-2">
            <div className="text-[#39ff14] font-black text-sm font-mono">01 // NAVIGATE</div>
            <p className="text-[11px] font-mono text-white/60 leading-relaxed uppercase">
              Cadets, open <span className="text-white font-extrabold">"My Profile"</span> in your ROBO-STRIKE terminal console.
            </p>
          </div>
          <div className="bg-white/5 border border-white/5 p-5 rounded-sm space-y-2">
            <div className="text-[#39ff14] font-black text-sm font-mono">02 // SUBMIT CODE</div>
            <p className="text-[11px] font-mono text-white/60 leading-relaxed uppercase">
              Paste code <strong className="text-white font-black">{presentationClass.code}</strong> into the Classroom Code field.
            </p>
          </div>
          <div className="bg-white/5 border border-white/5 p-5 rounded-sm space-y-2">
            <div className="text-[#39ff14] font-black text-sm font-mono">03 // COMMENCE WAR</div>
            <p className="text-[11px] font-mono text-white/60 leading-relaxed uppercase">
              Confirm registration. Your scripts, squad lists, and standings will sync in real-time.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 pt-6 flex justify-between items-center text-[10px] font-mono text-white/40 uppercase">
        <span>SYSTEM ALERT: ROBOT WARS COMBAT ZONE ONLINE // READY Cadet Workstations</span>
        <span>{new Date().toLocaleTimeString()}</span>
      </div>
    </div>,
    document.body
  );
}
