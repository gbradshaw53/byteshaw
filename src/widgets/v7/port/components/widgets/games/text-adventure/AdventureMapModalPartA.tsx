// Split out of AdventureMapModal.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Compass,
  MapPin,
  X,
  Cpu,
  Radio,
  Layers,
  Database,
  ShieldAlert,
  Sparkles,
  Lock,
  CheckCircle2,
  Navigation,
  ArrowRight,
  Route,
  Zap,
  Crosshair,
  Radar,
  Scan,
  EyeOff,
  Eye
} from 'lucide-react';
import { CharacterProfile, TextAdventureData, StoryLogEntry } from './types';
import type { AdventureMapModalState } from './useAdventureMapModal';
import { SECTOR_TOPOLOGY } from './adventureMapModalParts';

export function AdventureMapModalPartA({ s }: { s: AdventureMapModalState }) {
  const { onClose, locationName, activeWeekNumber, selectedSectorId, setSelectedSectorId, isChamberDiscovered, discoveryStats, selectedSector, isCurrentSector, isCompletedSector, isLockedSector, handleNavigateToChamber } = s;
  return (
    <>
      <div className="relative w-full max-w-5xl bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="px-5 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-900 to-cyan-900 border border-cyan-500/40 text-cyan-300 shadow-lg shadow-cyan-950/50">
              <Compass className="w-5 h-5 animate-pulse text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white tracking-wide flex items-center gap-2">
                  <span>Mainframe Topology Map</span>
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/80 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                  <Radar className="w-3 h-3 text-cyan-400 animate-spin" />
                  <span>Fog of War: Active</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Current Location: <span className="text-amber-400 font-bold">{locationName}</span> (Sector {activeWeekNumber}: {SECTOR_TOPOLOGY[activeWeekNumber - 1]?.title})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Territory Discovery Progress Pill */}
            <div className="hidden sm:flex flex-col items-end">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Territory Mapped: <strong className="text-cyan-300">{discoveryStats.percent}%</strong> ({discoveryStats.discovered}/{discoveryStats.total})
              </div>
              <div className="w-28 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${discoveryStats.percent}%` }}
                />
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* Visual Interactive Topological Circuit Grid */}
          <div className="relative bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-6 overflow-hidden">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/40 to-slate-950/80 pointer-events-none" />

            {/* Interactive Sector Nodes */}
            <div className="relative">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 relative z-10">
                {SECTOR_TOPOLOGY.map((sector) => {
                  const SectorIcon = sector.icon;
                  const isCurrent = sector.weekNumber === activeWeekNumber;
                  const isCompleted = sector.weekNumber < activeWeekNumber;
                  const isLocked = sector.weekNumber > activeWeekNumber;
                  const isSelected = selectedSectorId === sector.id;

                  return (
                    <button
                      key={sector.id}
                      type="button"
                      onClick={() => setSelectedSectorId(sector.id)}
                      className={`relative p-3.5 rounded-2xl border text-left transition-all duration-300 cursor-pointer flex flex-col justify-between group ${
                        isLocked
                          ? isSelected
                            ? 'bg-slate-950/90 border-slate-700 shadow-md ring-1 ring-slate-600 opacity-80'
                            : 'bg-slate-950/40 border-slate-800/60 opacity-60 hover:opacity-80'
                          : isSelected
                            ? `bg-slate-800/90 ${sector.accentBorder} shadow-lg ring-2 ring-cyan-500/50 ${sector.glowColor}`
                            : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                      }`}
                    >
                      {/* Status Radar Badge */}
                      <div className="flex items-center justify-between mb-2">
                        <div className={`p-2 rounded-xl ${isLocked ? 'bg-slate-900/40 text-slate-600' : isSelected ? 'bg-slate-900' : 'bg-slate-900/80'} border border-slate-800`}>
                          {isLocked ? (
                            <Lock className="w-4 h-4 text-slate-500" />
                          ) : (
                            <SectorIcon className={`w-4 h-4 ${sector.color}`} />
                          )}
                        </div>

                        {isCurrent ? (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[10px] font-black text-amber-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping inline-block" />
                            ACTIVE
                          </span>
                        ) : isCompleted ? (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-black text-emerald-400">
                            <CheckCircle2 className="w-3 h-3" />
                            CHARTED
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-800 text-[10px] font-semibold text-slate-500">
                            <EyeOff className="w-3 h-3" />
                            FOG OF WAR
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                          Sector {sector.weekNumber}
                        </div>
                        <div className="text-xs sm:text-sm font-black text-white group-hover:text-amber-300 transition-colors">
                          {isLocked ? 'Uncharted Sector' : sector.title}
                        </div>
                        <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                          {isLocked ? `Unlocks in Week ${sector.weekNumber}` : sector.subTitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Sub-node Radar Ping Banner */}
              <div className="mt-4 p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Crosshair className="w-4 h-4 text-amber-400 animate-spin" />
                  <span>
                    Current Active Zone: <strong className="text-white">{locationName}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Discovered & Visited
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" /> Unexplored Signal
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-slate-700 inline-block" /> Fog of War (Locked)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Selected Sector Details & Chamber Fast-Travel Actions */}
          <div className={`p-5 sm:p-6 rounded-2xl border ${
            isLockedSector
              ? 'border-slate-800 bg-slate-950/80 shadow-lg'
              : `${selectedSector.accentBorder} bg-gradient-to-br ${selectedSector.bgGradient} shadow-xl`
          } relative overflow-hidden`}>
            
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              
              {/* Sector Summary */}
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-xl ${isLockedSector ? 'bg-slate-900 border-slate-800' : `bg-slate-900/90 border ${selectedSector.accentBorder}`}`}>
                    {isLockedSector ? (
                      <Lock className="w-5 h-5 text-slate-500" />
                    ) : (
                      <selectedSector.icon className={`w-5 h-5 ${selectedSector.color}`} />
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Sector {selectedSector.weekNumber} Intelligence Dossier
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {isLockedSector ? (
                        <span className="text-slate-400 tracking-wider">
                          [ENCRYPTED MAINFRAME DOMAIN &mdash; UNCHARTED]
                        </span>
                      ) : (
                        `${selectedSector.title} — ${selectedSector.subTitle}`
                      )}
                    </h3>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                  {isLockedSector ? (
                    <span className="text-slate-500 italic">
                      Mainframe firewall encrypts all satellite telemetry for this sector. High-level security protocols prevent remote scanning until your quest reaches Week {selectedSector.weekNumber}.
                    </span>
                  ) : (
                    selectedSector.description
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {!isLockedSector ? (
                    <>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-cyan-300 font-semibold">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Curriculum Focus: {selectedSector.curriculumTheme}</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-950/50 border border-rose-800/60 text-xs text-rose-300 font-semibold">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                        <span>Guardian: {selectedSector.guardian}</span>
                      </div>
                    </>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-500 font-semibold">
                      <Lock className="w-3.5 h-3.5 text-slate-600" />
                      <span>Encrypted Telemetry &bull; Unlocks with Term Week {selectedSector.weekNumber}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Status Pill */}
              <div className="shrink-0 flex flex-col items-start md:items-end gap-2">
                {isCurrentSector ? (
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-black flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-400 animate-bounce" />
                    <span>Active Sector Territory</span>
                  </div>
                ) : isCompletedSector ? (
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-black flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Sector Mastered & Charted</span>
                  </div>
                ) : (
                  <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 text-xs font-bold flex items-center gap-1.5">
                    <EyeOff className="w-4 h-4 text-slate-600" />
                    <span>Shrouded in Fog of War</span>
                  </div>
                )}
              </div>

            </div>

            {/* Chamber Grid with Fog of War Restrictions */}
            <div className="mt-5 pt-5 border-t border-slate-800/80">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                  <Route className="w-4 h-4 text-amber-400" />
                  <span>Chambers & Sub-System Nodes</span>
                </h4>
                <span className="text-[10px] text-slate-400">
                  {isLockedSector ? 'Coordinates masked by firewall' : 'Only charted territory is accessible for fast travel'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {selectedSector.chambers.map((chamber, cIdx) => {
                  const isCurrentChamber = locationName.toLowerCase().includes(chamber.name.toLowerCase()) || 
                                           chamber.name.toLowerCase().includes(locationName.toLowerCase());
                  const isDiscovered = isChamberDiscovered(selectedSector, chamber, cIdx);

                  // If sector is locked (future week) -> Completely shrouded
                  if (isLockedSector) {
                    return (
                      <div
                        key={cIdx}
                        className="p-3 rounded-xl border border-slate-800/50 bg-slate-950/40 flex flex-col justify-between opacity-50 select-none"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold text-slate-600">Node #{cIdx + 1}</span>
                            <Lock className="w-3 h-3 text-slate-600" />
                          </div>
                          <h5 className="text-xs font-bold text-slate-500 tracking-wider">
                            ??? [LOCKED NODE]
                          </h5>
                          <p className="text-[10px] text-slate-600 mt-1 leading-tight line-clamp-2">
                            Encrypted in deep cyberspace fog.
                          </p>
                        </div>
                        <div className="mt-3 pt-2 border-t border-slate-900 flex items-center justify-between">
                          <span className="text-[9px] text-slate-600 font-mono">ENCRYPTED</span>
                          <span className="text-[10px] text-slate-600 font-black px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                            Uncharted
                          </span>
                        </div>
                      </div>
                    );
                  }

                  // Active or Cleared sector: Check if discovered
                  return (
                    <div
                      key={cIdx}
                      className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                        isCurrentChamber
                          ? 'bg-amber-950/40 border-amber-500/60 shadow-md ring-1 ring-amber-500/40'
                          : isDiscovered
                            ? 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                            : 'bg-slate-950/40 border-dashed border-cyan-900/60 hover:border-cyan-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold text-slate-400">
                            Node #{cIdx + 1}
                          </span>
                          {isCurrentChamber ? (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 flex items-center gap-1">
                              <span className="w-1 h-1 rounded-full bg-slate-950 animate-ping" />
                              HERE
                            </span>
                          ) : isDiscovered ? (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                              VISITED
                            </span>
                          ) : (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/80 flex items-center gap-0.5">
                              <Scan className="w-2.5 h-2.5" />
                              SIGNAL
                            </span>
                          )}
                        </div>

                        <h5 className="text-xs font-black text-white">
                          {isDiscovered ? chamber.name : `??? [Unexplored Node #${cIdx + 1}]`}
                        </h5>

                        <p className="text-[10px] text-slate-300 mt-1 leading-tight line-clamp-2">
                          {isDiscovered ? (
                            chamber.description
                          ) : (
                            <span className="text-cyan-400/80 italic">
                              Weak signature detected. Navigate or explore this zone to chart full room details.
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between">
                        <span className="text-[9px] font-semibold text-cyan-400 truncate max-w-[100px]">
                          {isDiscovered ? chamber.challenge : 'Mystery Challenge'}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleNavigateToChamber(chamber.name, isDiscovered, cIdx)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 transition-all cursor-pointer ${
                            isDiscovered
                              ? 'bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 border border-slate-700'
                              : 'bg-cyan-950/80 hover:bg-cyan-500 hover:text-slate-950 text-cyan-300 border border-cyan-700/60 shadow-sm'
                          }`}
                          title={isDiscovered ? `Travel to ${chamber.name}` : `Explore and discover Node #${cIdx + 1}`}
                        >
                          <span>{isDiscovered ? 'Travel' : 'Explore'}</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Fog of War active &bull; Uncharted sectors decrypt as your journey and curriculum week advance.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors cursor-pointer"
          >
            Close Map
          </button>
        </div>

      </div>
    </>
  );
}
