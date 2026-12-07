import React, { useState } from 'react';
import {
  Compass, Award, Volume2, VolumeX, Search, RotateCcw,
  Sparkles, Download, Flame, Crown, Sliders, ChevronDown, ChevronUp, Layers
} from 'lucide-react';
import { GameTheme, SfxMode, AvatarOption, HouseGuild, AVATARS, GUILDS } from './useCurriculumMapState';

interface CurriculumMapHeaderToolbarProps {
  activeView: 'map' | 'questlog' | 'citadel';
  setActiveView: (view: 'map' | 'questlog' | 'citadel') => void;
  selectedAvatar: AvatarOption;
  setSelectedAvatarId: (id: string) => void;
  selectedGuild: HouseGuild;
  setSelectedGuildId: (id: string) => void;
  activeTheme: GameTheme;
  setActiveTheme: (theme: GameTheme) => void;
  isSoundMuted: boolean;
  setIsSoundMuted: (muted: boolean) => void;
  sfxMode: SfxMode;
  setSfxMode: (mode: SfxMode) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  userLevel: number;
  xpPoints: number;
  earnedStars: number;
  completedCount: number;
  totalItems: number;
  overallPercent: number;
  setShowBadgesModal: (open: boolean) => void;
  handleExportImage: () => void;
  handleResetProgress: () => void;
}

export const CurriculumMapHeaderToolbar: React.FC<CurriculumMapHeaderToolbarProps> = ({
  activeView,
  setActiveView,
  selectedAvatar,
  setSelectedAvatarId,
  selectedGuild,
  setSelectedGuildId,
  activeTheme,
  setActiveTheme,
  isSoundMuted,
  setIsSoundMuted,
  sfxMode,
  setSfxMode,
  searchQuery,
  setSearchQuery,
  userLevel,
  xpPoints,
  earnedStars,
  completedCount,
  totalItems,
  overallPercent,
  setShowBadgesModal,
  handleExportImage,
  handleResetProgress,
}) => {
  const [showOptionsDrawer, setShowOptionsDrawer] = useState<boolean>(false);

  return (
    <div className="bg-slate-900/90 border-b border-slate-800 backdrop-blur-md sticky top-0 z-40">
      {/* Top Main Bar */}
      <div className="p-3.5 flex items-center justify-between gap-3 flex-wrap">
        {/* Left: View Mode Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveView('map')}
              className={`px-3 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                activeView === 'map' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Compass className="w-4 h-4 text-cyan-400" />
              <span>🗺️ Interactive Map</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('questlog')}
              className={`px-3 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                activeView === 'questlog' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>📜 Quest Log ({completedCount}/{totalItems})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('citadel')}
              className={`px-3 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                activeView === 'citadel' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Crown className="w-4 h-4 text-yellow-400" />
              <span>🏰 Mastery Citadel</span>
            </button>
          </div>

          {/* Toggle Scrollable Options Drawer Panel */}
          <button
            type="button"
            onClick={() => setShowOptionsDrawer(!showOptionsDrawer)}
            className={`px-3 py-1.5 rounded-2xl text-xs font-black transition-all cursor-pointer border flex items-center gap-1.5 ${
              showOptionsDrawer
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                : 'bg-slate-950 text-indigo-300 border-indigo-900/60 hover:bg-slate-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span>Course Options</span>
            {showOptionsDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Right: User Stats & Badges */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* User Level & XP Badge */}
          <div className="flex items-center gap-2 bg-gradient-to-r from-indigo-950 to-slate-950 border border-indigo-800/80 px-3 py-1.5 rounded-2xl">
            <span className="text-xl">{selectedAvatar.icon}</span>
            <div>
              <div className="text-[10px] font-black uppercase text-indigo-300 tracking-wider">
                Level {userLevel} Operator
              </div>
              <div className="text-xs font-black text-white flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>{xpPoints} XP</span>
                <span className="text-[10px] text-slate-400">({earnedStars} ⭐)</span>
              </div>
            </div>
          </div>

          {/* Badges Button */}
          <button
            type="button"
            onClick={() => setShowBadgesModal(true)}
            className="px-3 py-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-2xl text-xs font-black shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Award className="w-4 h-4" />
            <span>Trophies</span>
          </button>

          {/* Export Map Image */}
          <button
            type="button"
            onClick={handleExportImage}
            className="p-2 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-2xl transition-colors cursor-pointer"
            title="Export Map Image PNG"
          >
            <Download className="w-4 h-4 text-emerald-400" />
          </button>

          {/* Audio Mute Button */}
          <button
            type="button"
            onClick={() => setIsSoundMuted(!isSoundMuted)}
            className="p-2 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-2xl transition-colors cursor-pointer"
            title={isSoundMuted ? "Unmute SFX Audio" : "Mute SFX Audio"}
          >
            {isSoundMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>
        </div>
      </div>

      {/* SCROLLABLE DOWN OPTIONS PANEL */}
      {showOptionsDrawer && (
        <div className="p-4 border-t border-slate-800 bg-slate-950/95 space-y-4 max-h-96 overflow-y-auto animate-fade-in shadow-inner">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* 1. Theme Selector */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
                Visual Map Theme
              </label>
              <select
                value={activeTheme}
                onChange={(e) => setActiveTheme(e.target.value as GameTheme)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-white focus:border-indigo-500"
              >
                <option value="quantum_cpu">🌌 Quantum CPU World</option>
                <option value="computing">💻 Classic Computing Map</option>
                <option value="cyberpunk">⚡ Cyberpunk Grid</option>
                <option value="fantasy">🧙‍♂️ Fantasy Realm</option>
                <option value="pirate">🏴‍☠️ Pirate Treasure Map</option>
                <option value="dragon">🐉 Volcano Dragon Realm</option>
                <option value="space">🚀 Deep Space Galaxy</option>
              </select>
            </div>

            {/* 2. Avatar Selector */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
                Player Character Avatar
              </label>
              <select
                value={selectedAvatar.id}
                onChange={(e) => setSelectedAvatarId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-white focus:border-indigo-500"
              >
                {AVATARS.map(av => (
                  <option key={av.id} value={av.id}>
                    {av.icon} {av.name} — {av.title}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. House Guild Selector */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
                House Guild Alliance
              </label>
              <select
                value={selectedGuild.id}
                onChange={(e) => setSelectedGuildId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-white focus:border-indigo-500"
              >
                {GUILDS.map(g => (
                  <option key={g.id} value={g.id}>
                    {g.icon} {g.name} ({g.motto})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-900 flex-wrap">
            {/* Search Box */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics, modules, or skills..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 font-medium"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetProgress}
                className="px-3 py-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800/80 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Quest Progress</span>
              </button>

              <button
                type="button"
                onClick={() => setShowOptionsDrawer(false)}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Close Options Panel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
