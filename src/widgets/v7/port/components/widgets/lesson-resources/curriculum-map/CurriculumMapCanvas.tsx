import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Mic, Terminal, Crown } from 'lucide-react';
import { MapStageNode, AvatarOption, HouseGuild } from './useCurriculumMapState';

interface CurriculumMapCanvasProps {
  mapContainerRef: React.RefObject<HTMLDivElement | null>;
  mapTotalHeight: number;
  themeConfig: any;
  pathConnections: Array<{ fromId: string; toId: string; p1: { x: number; y: number }; p2: { x: number; y: number } }>;
  branchConnections: Array<{ branchId: string; branchPos: { x: number; y: number }; parentPos: { x: number; y: number } }>;
  completedKeys: string[];
  treasureChests: Array<{ id: string; yearNum: string; xPercent: number; yPixel: number; bonusXp: number; isBranchBonus?: boolean }>;
  openedChestIds: string[];
  openTreasureChest: (chestId: string, e: React.MouseEvent) => void;
  activeAvatarPos: { x: number; y: number; side: 'left' | 'right' };
  selectedAvatar: AvatarOption;
  selectedGuild: HouseGuild;
  userLevel: number;
  stageNodes: MapStageNode[];
  stagePositions: Record<string, { x: number; y: number; side: 'left' | 'right' }>;
  activeNodeId: string;
  setActiveNodeId: (id: string) => void;
  defeatedBossIds: string[];
  isTeacherMode: boolean;
  activeDragNodeId: string | null;
  onNodePointerDown: (nodeId: string, e: React.PointerEvent) => void;
  onNodePointerMove: (nodeId: string, e: React.PointerEvent) => void;
  onNodePointerUp: (nodeId: string, e: React.PointerEvent) => void;
  toggleNodeCompletion: (node: MapStageNode, e: React.MouseEvent) => void;
  setIntelModalStage: (val: { stage: MapStageNode; isFlipped: boolean } | null) => void;
  speakQuestBriefing: (text: string) => void;
  openPythonLab: (node: MapStageNode) => void;
}

export const CurriculumMapCanvas: React.FC<CurriculumMapCanvasProps> = ({
  mapContainerRef,
  mapTotalHeight,
  themeConfig,
  pathConnections,
  branchConnections,
  completedKeys,
  treasureChests,
  openedChestIds,
  openTreasureChest,
  activeAvatarPos,
  selectedAvatar,
  selectedGuild,
  userLevel,
  stageNodes,
  stagePositions,
  activeNodeId,
  setActiveNodeId,
  defeatedBossIds,
  isTeacherMode,
  activeDragNodeId,
  onNodePointerDown,
  onNodePointerMove,
  onNodePointerUp,
  toggleNodeCompletion,
  setIntelModalStage,
  speakQuestBriefing,
  openPythonLab,
}) => {
  return (
    <div 
      ref={mapContainerRef}
      className={`relative w-full overflow-x-auto min-h-[900px] select-none ${themeConfig.gridBg}`}
      style={{ height: `${mapTotalHeight}px` }}
    >
      <div className="relative w-full min-w-[1000px] max-w-[1200px] mx-auto h-full">
        
        {/* SVG CANVAS CONNECTOR PATH LINES */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          {pathConnections.map((conn) => {
            const isCompleted = completedKeys.includes(conn.fromId);
            const pathD = `M ${conn.p1.x} ${conn.p1.y} C ${conn.p1.x} ${(conn.p1.y + conn.p2.y) / 2}, ${conn.p2.x} ${(conn.p1.y + conn.p2.y) / 2}, ${conn.p2.x} ${conn.p2.y}`;

            return (
              <g key={`path-${conn.fromId}-${conn.toId}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={isCompleted ? '#10b981' : themeConfig.pathStroke}
                  strokeWidth={isCompleted ? '6' : '4'}
                  strokeDasharray={isCompleted ? 'none' : '10,8'}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </g>
            );
          })}

          {branchConnections.map((branch) => {
            const branchD = `M ${branch.parentPos.x} ${branch.parentPos.y} Q ${(branch.parentPos.x + branch.branchPos.x) / 2} ${branch.branchPos.y}, ${branch.branchPos.x} ${branch.branchPos.y}`;

            return (
              <g key={`branch-${branch.branchId}`}>
                <path
                  d={branchD}
                  fill="none"
                  stroke={themeConfig.branchStroke}
                  strokeWidth="4"
                  strokeDasharray="8,6"
                  strokeLinecap="round"
                />
                <circle
                  cx={branch.parentPos.x}
                  cy={branch.parentPos.y}
                  r="7"
                  fill={themeConfig.branchStroke}
                  stroke="#0f172a"
                  strokeWidth="2"
                  opacity="0.85"
                />
              </g>
            );
          })}
        </svg>

        {/* INTERACTIVE BONUS TREASURE CHESTS */}
        {treasureChests.map((chest) => {
          const isOpened = openedChestIds.includes(chest.id);
          return (
            <motion.div
              key={chest.id}
              whileHover={{ scale: 1.3 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => openTreasureChest(chest.id, e)}
              className={`absolute z-15 -translate-x-1/2 -translate-y-1/2 cursor-pointer p-2.5 rounded-2xl border shadow-2xl transition-all ${
                isOpened
                  ? 'bg-slate-950/80 border-slate-700 text-slate-500 opacity-60'
                  : chest.isBranchBonus
                  ? 'bg-purple-500/30 border-purple-400 text-purple-200 shadow-[0_0_25px_rgba(168,85,247,0.9)] animate-bounce'
                  : 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.8)] animate-bounce'
              }`}
              style={{ left: `${chest.xPercent}%`, top: `${chest.yPixel}px` }}
              title={isOpened ? 'Bonus Chest Claimed' : `Click to Open ${chest.isBranchBonus ? 'Branch Secret Chest (+150 XP!)' : 'Bonus Chest (+100 XP!)'}`}
            >
              <span className="text-2xl">{isOpened ? '📦' : chest.isBranchBonus ? '💎' : '🎁'}</span>
              {!isOpened && (
                <div className={`absolute -top-6 left-1/2 -translate-x-1/2 font-black text-[9px] px-1.5 py-0.5 rounded-md whitespace-nowrap shadow-md ${
                  chest.isBranchBonus ? 'bg-purple-400 text-slate-950' : 'bg-amber-400 text-slate-950'
                }`}>
                  +{chest.bonusXp} XP
                </div>
              )}
            </motion.div>
          );
        })}

        {/* ANIMATED PLAYER AVATAR TOKEN */}
        <motion.div
          className="absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
          animate={{
            left: `${(activeAvatarPos.x / 1200) * 100}%`,
            top: `${activeAvatarPos.y}px`,
          }}
          transition={{ type: 'spring', stiffness: 100, damping: 16 }}
        >
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${selectedAvatar.color} flex items-center justify-center text-3xl shadow-[0_0_35px_rgba(6,182,212,0.9)] border-2 border-white`}
          >
            {selectedAvatar.icon}
          </motion.div>
          <div className="mt-1 px-2.5 py-0.5 rounded-full bg-slate-950/95 text-cyan-300 font-black text-[10px] border border-cyan-400 shadow-xl whitespace-nowrap">
            {selectedGuild.icon} HERO AT LEVEL {userLevel} 🎯
          </div>
        </motion.div>

        {/* MAP STAGE STEPPING STONE NODES */}
        {stageNodes.map((stage, idx) => {
          const pos = stagePositions[stage.id];
          if (!pos) return null;

          const isSelected = activeNodeId === stage.id;
          const isMastered = completedKeys.includes(stage.itemKey);
          const isBossDefeated = defeatedBossIds.includes(stage.id);

          const isBoss = stage.type === 'boss';
          const isCitadel = stage.type === 'citadel';
          const isBranch = stage.type === 'branch';

          const xPercent = (pos.x / 1200) * 100;
          const isLeftHand = pos.side === 'left';

          return (
            <div
              key={stage.id}
              onPointerDown={(e) => onNodePointerDown(stage.id, e)}
              onPointerMove={(e) => onNodePointerMove(stage.id, e)}
              onPointerUp={(e) => onNodePointerUp(stage.id, e)}
              className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 flex items-center group touch-none select-none ${
                isTeacherMode
                  ? 'cursor-grab active:cursor-grabbing hover:scale-105 ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950 rounded-2xl p-1 shadow-2xl'
                  : 'cursor-pointer'
              } ${activeDragNodeId === stage.id ? 'scale-110 ring-4 ring-cyan-400 z-30 shadow-[0_0_35px_rgba(6,182,212,0.9)]' : ''}`}
              style={{ left: `${xPercent}%`, top: `${pos.y}px` }}
              onClick={(e) => {
                if (activeDragNodeId) return;
                setActiveNodeId(stage.id);
                toggleNodeCompletion(stage, e);
              }}
            >
              {/* Realm Ribbon Banner */}
              {stage.type === 'main' && (idx === 0 || stageNodes[idx - 1].yearId !== stage.yearId) && (
                <div className="absolute -top-14 z-20 px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white font-black text-xs uppercase tracking-wider shadow-2xl border border-white/20 whitespace-nowrap flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-300" />
                  <span>{stage.realmTitle}</span>
                </div>
              )}

              {/* Stepping Stone Node Button */}
              <motion.div
                whileHover={{ scale: 1.25, rotate: isBoss ? 6 : isBranch ? -8 : 4 }}
                whileTap={{ scale: 0.95 }}
                className={`relative flex items-center justify-center transition-all duration-300 rounded-2xl border-2 shadow-2xl ${
                  isCitadel
                    ? 'w-20 h-20 bg-gradient-to-br from-amber-400 via-orange-500 to-yellow-300 border-white shadow-[0_0_40px_rgba(245,158,11,0.9)] text-3xl'
                    : isBoss
                    ? isBossDefeated
                      ? 'w-16 h-16 bg-gradient-to-br from-emerald-600 to-teal-800 border-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.9)] text-2xl'
                      : 'w-16 h-16 bg-gradient-to-br from-rose-700 to-purple-950 border-rose-400 shadow-[0_0_30px_rgba(225,29,72,0.8)] text-2xl animate-pulse'
                    : isBranch
                    ? 'w-13 h-13 bg-gradient-to-br from-amber-500 to-purple-700 border-amber-300 shadow-[0_0_25px_rgba(245,158,11,0.8)] text-lg'
                    : isMastered
                    ? 'w-13 h-13 bg-gradient-to-br from-cyan-600 to-blue-800 border-cyan-300 shadow-[0_0_25px_rgba(6,182,212,0.7)] text-lg'
                    : 'w-13 h-13 bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400 text-lg'
                } ${isSelected ? themeConfig.activeGlow : ''}`}
              >
                <span>
                  {isCitadel ? '🏰' : isBoss ? (isBossDefeated ? '🏆' : '☠️') : isBranch ? '⭐' : isMastered ? '🌟' : stage.color === 'gold' ? '⚡' : '📜'}
                </span>

                <div className={`absolute -bottom-3 border text-white font-black text-[9px] px-2 py-0.5 rounded-full shadow-lg ${
                  isBoss ? 'bg-rose-950 border-rose-400 text-rose-300' : isBranch ? 'bg-purple-950 border-amber-400 text-amber-300' : 'bg-slate-950 border-slate-700'
                }`}>
                  {isBoss ? 'BOSS ARENA' : isBranch ? 'SIDE QUEST' : `STEP ${idx + 1}`}
                </div>
              </motion.div>

              {/* LABEL BOX */}
              <div 
                className={`absolute z-10 min-w-[210px] max-w-[270px] p-3 rounded-2xl border shadow-xl backdrop-blur-md transition-all group-hover:scale-105 ${themeConfig.labelBg} ${
                  isLeftHand ? 'right-20 text-right' : 'left-20 text-left'
                }`}
              >
                <div className="flex items-center gap-2 justify-between mb-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400 truncate max-w-[130px]">
                    Year {stage.yearNum} • {stage.groupTitle}
                  </span>
                  {stage.badgeTag && (
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                      isBranch ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40' : 'bg-white/10 text-slate-200'
                    }`}>
                      {stage.badgeTag}
                    </span>
                  )}
                </div>

                <h4 className="text-xs font-black leading-snug text-white line-clamp-2">
                  {stage.title}
                </h4>

                <div className="flex items-center gap-2 mt-2 pt-1.5 border-t border-white/10 justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIntelModalStage({ stage, isFlipped: false });
                      }}
                      className="px-2 py-0.5 bg-amber-950/80 hover:bg-amber-900 text-amber-300 font-bold text-[9px] rounded-lg border border-amber-800 flex items-center gap-1 cursor-pointer"
                      title="Open Mission Intel Flashcard"
                    >
                      <BookOpen className="w-3 h-3 text-amber-400" />
                      <span>Intel</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakQuestBriefing(`Topic Mission: ${stage.title}. Module: ${stage.groupTitle}. Objectives: ${stage.items.join('. ')}`);
                      }}
                      className="p-1 bg-slate-900 hover:bg-cyan-950 text-cyan-300 rounded-lg border border-slate-800 cursor-pointer"
                      title="Listen to Audio Narration"
                    >
                      <Mic className="w-3 h-3 text-cyan-400" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openPythonLab(stage);
                      }}
                      className="px-2 py-0.5 bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 font-bold text-[9px] rounded-lg border border-cyan-800 flex items-center gap-1 cursor-pointer"
                      title="Open Python Code Lab"
                    >
                      <Terminal className="w-3 h-3" />
                      <span>Code</span>
                    </button>
                  </div>

                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                    isMastered || isBossDefeated
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' 
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {isBoss ? (isBossDefeated ? 'Boss Defeated' : 'Challenge Boss') : isMastered ? 'Mastered (+50 XP)' : 'Tap to Master'}
                  </span>
                </div>
              </div>

            </div>
          );
        })}

      </div>
    </div>
  );
};
