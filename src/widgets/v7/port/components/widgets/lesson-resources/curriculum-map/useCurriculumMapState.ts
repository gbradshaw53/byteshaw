import React, { useState, useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import { CurriculumMapData } from './curriculumMapTypes';
import {
  GameTheme, SfxMode, AvatarOption, HouseGuild, MapStageNode,
  AchievementBadge, BossQuestion, GUILDS, AVATARS, SPEED_RUN_QUESTIONS,
  BOSS_QUESTIONS_BY_YEAR
} from './curriculumMapDataConstants';
import { getYearGroupDisplayName } from '../../../../utils/yearGroupUtils';
import { appAlert } from '../../../../utils/appDialog';

export type { GameTheme, SfxMode, AvatarOption, HouseGuild, MapStageNode, AchievementBadge, BossQuestion };
export { GUILDS, AVATARS, SPEED_RUN_QUESTIONS, BOSS_QUESTIONS_BY_YEAR };

function getUserKey(): string {
  const raw = localStorage.getItem('cs_logged_in_user') || '';
  return raw.trim() ? raw.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_user';
}

function getProgressStorageKey(blockId: string): string {
  return `curriculum_map_progress_${blockId}_${getUserKey()}`;
}

function getChestStorageKey(blockId: string): string {
  return `curriculum_map_chests_${blockId}_${getUserKey()}`;
}

function getPositionsStorageKey(blockId: string): string {
  return `curriculum_map_positions_${blockId}`;
}

function getBossDefeatedStorageKey(blockId: string): string {
  return `curriculum_map_bosses_${blockId}_${getUserKey()}`;
}

export function useCurriculumMapState(
  data: CurriculumMapData,
  blockId: string,
  onUpdateData?: (next: CurriculumMapData) => void
) {
  const [completedKeys, setCompletedKeys] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(getProgressStorageKey(blockId));
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [openedChestIds, setOpenedChestIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(getChestStorageKey(blockId));
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [defeatedBossIds, setDefeatedBossIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(getBossDefeatedStorageKey(blockId));
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [customPositions, setCustomPositions] = useState<Record<string, { x: number; y: number }>>(() => {
    try {
      const fromData = data.customPositions;
      if (fromData && Object.keys(fromData).length > 0) return fromData;
      const raw = localStorage.getItem(getPositionsStorageKey(blockId));
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [selectedGuildId, setSelectedGuildId] = useState<string>('turing');
  const [activeTheme, setActiveTheme] = useState<GameTheme>('quantum_cpu');
  const [sfxMode, setSfxMode] = useState<SfxMode>('scifi');
  const [activeView, setActiveView] = useState<'map' | 'questlog' | 'citadel'>('map');
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>('robot');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeNodeId, setActiveNodeId] = useState<string>('');
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);
  const [xpSplash, setXpSplash] = useState<{ id: number; text: string; x: number; y: number } | null>(null);

  const [speedRunActive, setSpeedRunActive] = useState<boolean>(false);
  const [speedRunTimeLeft, setSpeedRunTimeLeft] = useState<number>(60);
  const [speedRunScore, setSpeedRunScore] = useState<number>(0);
  const [speedRunQIdx, setSpeedRunQIdx] = useState<number>(0);

  const [intelModalStage, setIntelModalStage] = useState<{ stage: MapStageNode; isFlipped: boolean } | null>(null);

  const [showBadgesModal, setShowBadgesModal] = useState<boolean>(false);
  const [showPythonLabModal, setShowPythonLabModal] = useState<{ open: boolean; title: string; code: string } | null>(null);
  const [bossArenaState, setBossArenaState] = useState<{
    stage: MapStageNode;
    questions: BossQuestion[];
    qIndex: number;
    bossHp: number;
    defeated: boolean;
    feedback: string | null;
  } | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(getProgressStorageKey(blockId), JSON.stringify(completedKeys));
    } catch {}
  }, [completedKeys, blockId]);

  useEffect(() => {
    try {
      localStorage.setItem(getChestStorageKey(blockId), JSON.stringify(openedChestIds));
    } catch {}
  }, [openedChestIds, blockId]);

  useEffect(() => {
    try {
      localStorage.setItem(getBossDefeatedStorageKey(blockId), JSON.stringify(defeatedBossIds));
    } catch {}
  }, [defeatedBossIds, blockId]);

  useEffect(() => {
    if (!speedRunActive) return;
    if (speedRunTimeLeft <= 0) {
      setSpeedRunActive(false);
      confetti({ particleCount: 100, spread: 70 });
      void appAlert(`⏱️ TIME UP! Speed Run Score: ${speedRunScore} XP!`);
      return;
    }
    const timer = setInterval(() => {
      setSpeedRunTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [speedRunActive, speedRunTimeLeft, speedRunScore]);

  const selectedAvatar = useMemo(() => {
    return AVATARS.find(a => a.id === selectedAvatarId) || AVATARS[0];
  }, [selectedAvatarId]);

  const selectedGuild = useMemo(() => {
    return GUILDS.find(g => g.id === selectedGuildId) || GUILDS[0];
  }, [selectedGuildId]);

  const speakQuestBriefing = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } else {
      void appAlert('Speech synthesis is not supported on this browser.');
    }
  };

  const playSoundEffect = (type: 'pop' | 'chest' | 'mastery' | 'boss_hit' | 'boss_defeat') => {
    if (isSoundMuted) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = sfxMode === 'arcade' ? 'square' : 'sine';

      if (type === 'boss_hit') {
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'boss_defeat') {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.6);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
      } else if (type === 'chest') {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'mastery') {
        osc.frequency.setValueAtTime(523, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1046, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else {
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch {}
  };

  const { sortedYears, stageNodes } = useMemo(() => {
    const sorted = [...(data.years || [])].sort((a, b) => {
      const numA = parseInt(a.num.replace(/[^0-9]/g, '') || '0', 10);
      const numB = parseInt(b.num.replace(/[^0-9]/g, '') || '0', 10);
      return numA - numB;
    });

    const nodes: MapStageNode[] = [];

    sorted.forEach((yr) => {
      // Resolves the school's own configured name for this year group
      // (School Settings → e.g. "Year 7" shown as "Remove") instead of
      // this app's generic "Year N" label — applies live to every saved
      // curriculum map, no data migration needed, since yr.num itself
      // still just stores the bare year number/range.
      const yearLabel = getYearGroupDisplayName(yr.num);
      const realmTitle = `${yearLabel}${yr.tag ? ` • ${yr.tag}` : ''}`;
      let lastMainNodeId = '';

      yr.chevron.forEach((group, cIdx) => {
        const groupItems = group.items.length > 0 ? group.items : [group.title];

        groupItems.forEach((itemTxt, iIdx) => {
          const nodeId = `${yr.id}-c-${cIdx}-${iIdx}`;

          nodes.push({
            id: nodeId,
            yearId: yr.id,
            yearNum: yr.num,
            realmTitle,
            groupTitle: group.title,
            title: itemTxt,
            color: group.color,
            items: [itemTxt],
            type: 'main',
            badgeTag: group.color === 'gold' ? 'Core Module' : 'Topic Unit',
            itemKey: nodeId,
          });

          lastMainNodeId = nodeId;
        });
      });

      yr.upper.forEach((group, uIdx) => {
        const groupItems = group.items.length > 0 ? group.items : [group.title];

        groupItems.forEach((itemTxt, iIdx) => {
          const nodeId = `${yr.id}-u-${uIdx}-${iIdx}`;

          nodes.push({
            id: nodeId,
            yearId: yr.id,
            yearNum: yr.num,
            realmTitle,
            groupTitle: group.title,
            title: itemTxt,
            color: 'gold',
            items: [itemTxt],
            type: 'branch',
            badgeTag: '⭐ SIDE QUEST',
            itemKey: nodeId,
            parentId: lastMainNodeId || `${yr.id}-c-0-0`,
          });
        });
      });

      if (yr.upper.length === 0) {
        const branchId = `${yr.id}-bonus-branch`;
        nodes.push({
          id: branchId,
          yearId: yr.id,
          yearNum: yr.num,
          realmTitle,
          groupTitle: `${yearLabel} Enrichment`,
          title: `${yearLabel} Coding Mini-Project`,
          color: 'gold',
          items: [`Advanced Extension Task`, `Practical Implementation`],
          type: 'branch',
          badgeTag: '💎 ENRICHMENT',
          itemKey: branchId,
          parentId: lastMainNodeId || `${yr.id}-c-0-0`,
        });
      }

      if (yr.connectorAssessment || yr.tag) {
        const bossId = `${yr.id}-boss`;
        nodes.push({
          id: bossId,
          yearId: yr.id,
          yearNum: yr.num,
          realmTitle,
          groupTitle: `${yearLabel} Assessment`,
          title: yr.connectorAssessment || `End of ${yearLabel} Exam Checkpoint`,
          color: 'boss',
          items: [`Review all ${yearLabel} modules`, `Complete Practice Questions`, `Exam Verification`],
          type: 'boss',
          badgeTag: 'BOSS CHECKPOINT ☠️',
          itemKey: bossId,
        });
      }
    });

    nodes.push({
      id: 'citadel-final',
      yearId: 'citadel',
      yearNum: '🏆',
      realmTitle: 'Final Destination: Mastery Citadel',
      groupTitle: 'Graduation & Career Pathways',
      title: 'Mastery Citadel & Higher Education',
      color: 'citadel',
      items: [
        ...(data.furtherStudy || ['A Level Computer Science', 'T-Level Digital']),
        ...(data.careerPaths || ['Software Engineer', 'AI Specialist', 'Cybersecurity Operator']),
        ...(data.skills || ['Problem Solving', 'Data Analysis', 'Algorithms']),
      ],
      type: 'citadel',
      badgeTag: 'VICTORY REALM 🏰',
      itemKey: 'citadel-final',
    });

    return { sortedYears: sorted, stageNodes: nodes };
  }, [data]);

  useEffect(() => {
    if (!activeNodeId && stageNodes.length > 0) {
      setActiveNodeId(stageNodes[0].id);
    }
  }, [stageNodes, activeNodeId]);

  const { totalItems, completedCount, totalStars, earnedStars, userLevel, xpPoints } = useMemo(() => {
    let total = stageNodes.length;
    let completed = 0;

    stageNodes.forEach((node) => {
      if (completedKeys.includes(node.itemKey)) completed++;
    });

    const chestXp = openedChestIds.length * 100;
    const bossXp = defeatedBossIds.length * 200;
    const xp = completed * 50 + chestXp + bossXp + speedRunScore;
    const level = Math.floor(xp / 200) + 1;

    let totalMaxStars = stageNodes.length * 3;
    let totalEarnedStars = 0;

    stageNodes.forEach((node) => {
      if (completedKeys.includes(node.itemKey)) totalEarnedStars += 3;
    });

    return {
      totalItems: total,
      completedCount: completed,
      totalStars: totalMaxStars,
      earnedStars: totalEarnedStars,
      userLevel: level,
      xpPoints: xp,
    };
  }, [stageNodes, completedKeys, openedChestIds, defeatedBossIds, speedRunScore]);

  const overallPercent = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  const achievementBadges = useMemo<AchievementBadge[]>(() => {
    return [
      {
        id: 'syntax_master',
        title: 'Syntax Master 🧙‍♂️',
        desc: 'Complete at least 5 topic units across the curriculum map.',
        icon: '🧙‍♂️',
        unlocked: completedCount >= 5,
        progress: `${Math.min(5, completedCount)} / 5 Nodes`,
      },
      {
        id: 'treasure_hunter',
        title: 'Treasure Hunter 💎',
        desc: 'Unlock at least 2 bonus loot chests.',
        icon: '💎',
        unlocked: openedChestIds.length >= 2,
        progress: `${Math.min(2, openedChestIds.length)} / 2 Chests`,
      },
      {
        id: 'boss_slayer',
        title: 'Boss Slayer ☠️',
        desc: 'Defeat at least 1 Boss Assessment Checkpoint.',
        icon: '☠️',
        unlocked: defeatedBossIds.length >= 1,
        progress: `${Math.min(1, defeatedBossIds.length)} / 1 Boss`,
      },
      {
        id: 'quantum_archon',
        title: 'Quantum Archon 👑',
        desc: 'Reach Level 5 and earn over 1,000 XP.',
        icon: '👑',
        unlocked: userLevel >= 5 && xpPoints >= 1000,
        progress: `${xpPoints} / 1,000 XP`,
      },
    ];
  }, [completedCount, openedChestIds, defeatedBossIds, userLevel, xpPoints]);

  return {
    completedKeys,
    setCompletedKeys,
    openedChestIds,
    setOpenedChestIds,
    defeatedBossIds,
    setDefeatedBossIds,
    customPositions,
    setCustomPositions,
    selectedGuildId,
    setSelectedGuildId,
    activeTheme,
    setActiveTheme,
    sfxMode,
    setSfxMode,
    activeView,
    setActiveView,
    selectedAvatarId,
    setSelectedAvatarId,
    searchQuery,
    setSearchQuery,
    activeNodeId,
    setActiveNodeId,
    isSoundMuted,
    setIsSoundMuted,
    xpSplash,
    setXpSplash,
    speedRunActive,
    setSpeedRunActive,
    speedRunTimeLeft,
    setSpeedRunTimeLeft,
    speedRunScore,
    setSpeedRunScore,
    speedRunQIdx,
    setSpeedRunQIdx,
    intelModalStage,
    setIntelModalStage,
    showBadgesModal,
    setShowBadgesModal,
    showPythonLabModal,
    setShowPythonLabModal,
    bossArenaState,
    setBossArenaState,
    mapContainerRef,
    selectedAvatar,
    selectedGuild,
    speakQuestBriefing,
    playSoundEffect,
    sortedYears,
    stageNodes,
    totalItems,
    completedCount,
    totalStars,
    earnedStars,
    userLevel,
    xpPoints,
    overallPercent,
    achievementBadges,
  };
}
