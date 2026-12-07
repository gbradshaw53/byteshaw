import React, { useState, useEffect } from 'react';
import { audio } from '../../../../lib/audio';
import { 
  Volume2, 
  VolumeX, 
  Music, 
  Sliders, 
  Zap, 
  Play, 
  Pause, 
  Activity
} from 'lucide-react';

export const AudioController: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(audio.getInitialized());
  const [musicPlaying, setMusicPlaying] = useState(audio.getMusicPlaying());
  const [sfxEnabled, setSfxEnabled] = useState(audio.getSFXEnabled());
  const [masterVolume, setMasterVolume] = useState(audio.getMasterVolume());
  const [musicVolume, setMusicVolume] = useState(audio.getMusicVolume());
  const [sfxVolume, setSfxVolume] = useState(audio.getSFXVolume());
  const [activeTrack, setActiveTrack] = useState(audio.getActiveTrack());

  useEffect(() => {
    const unsubscribe = audio.subscribe(() => {
      setIsInitialized(audio.getInitialized());
      setMusicPlaying(audio.getMusicPlaying());
      setSfxEnabled(audio.getSFXEnabled());
      setMasterVolume(audio.getMasterVolume());
      setMusicVolume(audio.getMusicVolume());
      setSfxVolume(audio.getSFXVolume());
      setActiveTrack(audio.getActiveTrack());
    });
    return unsubscribe;
  }, []);

  const handleInitAndToggleMusic = () => {
    audio.init();
    audio.toggleMusic();
    audio.playClick();
  };

  const handleToggleSFX = () => {
    audio.init();
    audio.setSFXEnabled(!sfxEnabled);
    audio.playClick();
  };

  const handleTrackChange = (track: 'cyberpunk' | 'synthwave' | 'chiptune' | 'drone') => {
    audio.init();
    audio.setTrack(track);
    audio.playClick();
  };

  const handleMasterVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setMasterVolume(val);
    audio.setMasterVolume(val);
  };

  const handleMusicVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setMusicVolume(val);
    audio.setMusicVolume(val);
  };

  const handleSfxVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setSfxVolume(val);
    audio.setSFXVolume(val);
  };

  const testSfx = (type: 'laser' | 'saw' | 'ram' | 'shield' | 'explosion') => {
    audio.init();
    if (type === 'laser') audio.playLaser();
    if (type === 'saw') audio.playSaw();
    if (type === 'ram') audio.playRam();
    if (type === 'shield') audio.playShieldBlock();
    if (type === 'explosion') audio.playExplosion();
  };

  return (
    <div className="relative font-mono">
      <button
        type="button"
        onClick={() => {
          audio.init();
          setIsOpen(!isOpen);
          audio.playClick();
        }}
        className={`flex items-center gap-1.5 px-3 py-2 border rounded-sm text-[10px] font-black uppercase tracking-wider transition-all duration-150 cursor-pointer select-none ${
          isOpen
            ? 'bg-[#39ff14] text-black border-[#39ff14] shadow-[0_0_15px_rgba(57,255,20,0.4)]'
            : musicPlaying
              ? 'bg-[#39ff14]/10 text-[#39ff14] border-[#39ff14]/30 hover:bg-[#39ff14] hover:text-black hover:border-transparent shadow-[0_0_10px_rgba(57,255,20,0.1)]'
              : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10 hover:border-white/20'
        }`}
        title="Open Audio Controls & Soundtracks"
      >
        {musicPlaying ? (
          <Activity size={11} className="animate-pulse text-current" />
        ) : sfxEnabled ? (
          <Volume2 size={11} />
        ) : (
          <VolumeX size={11} />
        )}
        <span>AUDIO MODULE</span>
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 mt-2 w-80 bg-[#0c0c0e]/95 border-2 border-[#39ff14]/30 rounded-sm p-4 shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-50 animate-fade-in text-white text-xs space-y-4 backdrop-blur-md">
            
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <span className="text-[10px] text-[#39ff14] font-black uppercase tracking-widest flex items-center gap-1">
                <Sliders size={12} />
                AUDIO MIXER PANEL
              </span>
              <span className="text-[8px] bg-white/10 text-white/50 px-1 py-0.5 rounded-sm">
                V1.2
              </span>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-white/70 font-bold uppercase">
                  <span className="flex items-center gap-1">
                    {masterVolume === 0 ? <VolumeX size={11} /> : <Volume2 size={11} />}
                    MASTER VOLUME
                  </span>
                  <span className="text-[#39ff14] font-black">{(masterVolume * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={masterVolume}
                  onChange={handleMasterVolChange}
                  className="w-full accent-[#39ff14] h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="border border-white/5 bg-white/5 rounded-sm p-2.5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-[#39ff14]/80 flex items-center gap-1 uppercase">
                    <Music size={11} />
                    BACKGROUND MUSIC
                  </span>
                  <button
                    type="button"
                    onClick={handleInitAndToggleMusic}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-sm text-[9px] font-black uppercase tracking-wider cursor-pointer transition select-none ${
                      musicPlaying 
                        ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' 
                        : 'bg-[#39ff14]/20 text-[#39ff14] hover:bg-[#39ff14]/30'
                    }`}
                  >
                    {musicPlaying ? <Pause size={9} /> : <Play size={9} />}
                    {musicPlaying ? 'Mute' : 'Play Theme'}
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1 pt-1">
                  <button
                    type="button"
                    onClick={() => handleTrackChange('cyberpunk')}
                    className={`px-1.5 py-1 rounded-sm text-[8px] font-black border text-center transition cursor-pointer select-none uppercase truncate ${
                      activeTrack === 'cyberpunk'
                        ? 'bg-[#39ff14]/10 text-[#39ff14] border-[#39ff14]/30'
                        : 'bg-transparent text-white/50 border-white/5 hover:bg-white/5'
                    }`}
                    title="Driving cyberpunk synthwave beat"
                  >
                    CYBER
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTrackChange('synthwave')}
                    className={`px-1.5 py-1 rounded-sm text-[8px] font-black border text-center transition cursor-pointer select-none uppercase truncate ${
                      activeTrack === 'synthwave'
                        ? 'bg-[#39ff14]/10 text-[#39ff14] border-[#39ff14]/30'
                        : 'bg-transparent text-white/50 border-white/5 hover:bg-white/5'
                    }`}
                    title="80s melodic synthwave track"
                  >
                    SYNTH
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTrackChange('chiptune')}
                    className={`px-1.5 py-1 rounded-sm text-[8px] font-black border text-center transition cursor-pointer select-none uppercase truncate ${
                      activeTrack === 'chiptune'
                        ? 'bg-[#39ff14]/10 text-[#39ff14] border-[#39ff14]/30'
                        : 'bg-transparent text-white/50 border-white/5 hover:bg-white/5'
                    }`}
                    title="Fast 8-bit battle tune"
                  >
                    CHIP
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTrackChange('drone')}
                    className={`px-1.5 py-1 rounded-sm text-[8px] font-black border text-center transition cursor-pointer select-none uppercase truncate ${
                      activeTrack === 'drone'
                        ? 'bg-[#39ff14]/10 text-[#39ff14] border-[#39ff14]/30'
                        : 'bg-transparent text-white/50 border-white/5 hover:bg-white/5'
                    }`}
                    title="Deep space atmospheric drone"
                  >
                    ORBIT
                  </button>
                </div>

                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[9px] text-white/50">
                    <span>MUSIC VOLUME</span>
                    <span>{(musicVolume * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    disabled={!musicPlaying}
                    value={musicVolume}
                    onChange={handleMusicVolChange}
                    className="w-full accent-[#39ff14] h-1 bg-white/10 rounded-lg appearance-none cursor-pointer disabled:opacity-30"
                  />
                </div>
              </div>

              <div className="border border-white/5 bg-white/5 rounded-sm p-2.5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-white/80 flex items-center gap-1 uppercase">
                    <Zap size={11} className="text-[#39ff14]" />
                    SOUND EFFECTS (SFX)
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleSFX}
                    className={`px-2 py-0.5 rounded-sm text-[8px] font-bold uppercase transition select-none cursor-pointer ${
                      sfxEnabled 
                        ? 'bg-[#39ff14]/15 text-[#39ff14]' 
                        : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {sfxEnabled ? 'ACTIVE' : 'MUTED'}
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] text-white/50">
                    <span>SFX VOLUME</span>
                    <span>{(sfxVolume * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    disabled={!sfxEnabled}
                    value={sfxVolume}
                    onChange={handleSfxVolChange}
                    className="w-full accent-[#39ff14] h-1 bg-white/10 rounded-lg appearance-none cursor-pointer disabled:opacity-30"
                  />
                </div>

                <div className="space-y-1 pt-1">
                  <span className="text-[8px] text-white/40 font-mono uppercase block">Test Synth Modulators:</span>
                  <div className="grid grid-cols-5 gap-1">
                    <button
                      type="button"
                      onClick={() => testSfx('laser')}
                      className="px-1 py-1 rounded-sm text-[8px] bg-white/5 border border-white/10 hover:bg-white/10 hover:text-[#39ff14] transition cursor-pointer select-none text-center font-mono truncate"
                      title="Test Laser sound"
                    >
                      PEW
                    </button>
                    <button
                      type="button"
                      onClick={() => testSfx('saw')}
                      className="px-1 py-1 rounded-sm text-[8px] bg-white/5 border border-white/10 hover:bg-white/10 hover:text-[#39ff14] transition cursor-pointer select-none text-center font-mono truncate"
                      title="Test Saw Blade sound"
                    >
                      SAW
                    </button>
                    <button
                      type="button"
                      onClick={() => testSfx('ram')}
                      className="px-1 py-1 rounded-sm text-[8px] bg-white/5 border border-white/10 hover:bg-white/10 hover:text-[#39ff14] transition cursor-pointer select-none text-center font-mono truncate"
                      title="Test Ram Crash sound"
                    >
                      SLAM
                    </button>
                    <button
                      type="button"
                      onClick={() => testSfx('shield')}
                      className="px-1 py-1 rounded-sm text-[8px] bg-white/5 border border-white/10 hover:bg-white/10 hover:text-[#39ff14] transition cursor-pointer select-none text-center font-mono truncate"
                      title="Test Shield Block sound"
                    >
                      DEF
                    </button>
                    <button
                      type="button"
                      onClick={() => testSfx('explosion')}
                      className="px-1 py-1 rounded-sm text-[8px] bg-white/5 border border-white/10 hover:bg-white/10 hover:text-[#39ff14] transition cursor-pointer select-none text-center font-mono truncate"
                      title="Test Explosion sound"
                    >
                      BOOM
                    </button>
                  </div>
                </div>
              </div>

            </div>

            <div className="text-[8px] text-white/40 font-mono uppercase text-center border-t border-white/10 pt-2 leading-relaxed">
              👉 Browser requires interaction (click) to authorize audio playback nodes.
            </div>

          </div>
        </>
      )}
    </div>
  );
};
