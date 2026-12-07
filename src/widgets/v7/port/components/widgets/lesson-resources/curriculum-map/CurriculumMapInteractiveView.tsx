/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';
import { CurriculumMapData } from './curriculumMapTypes';
import {
  useCurriculumMapState, MapStageNode,
  BOSS_QUESTIONS_BY_YEAR, SPEED_RUN_QUESTIONS
} from './useCurriculumMapState';
import { useCurriculumMapLayout } from './useCurriculumMapLayout';
import { CurriculumMapHeaderToolbar } from './CurriculumMapHeaderToolbar';
import { CurriculumMapGamificationModals } from './CurriculumMapGamificationModals';
import { CurriculumMapCanvas } from './CurriculumMapCanvas';
import { CurriculumMapQuestLogAndCitadel } from './CurriculumMapQuestLogAndCitadel';
import { appAlert, appConfirm } from '../../../../utils/appDialog';

interface CurriculumMapInteractiveViewProps {
  data: CurriculumMapData;
  blockId: string;
  isTeacherMode: boolean;
  onUpdateData?: (next: CurriculumMapData) => void;
}

export function CurriculumMapInteractiveView({ data, blockId, isTeacherMode, onUpdateData }: CurriculumMapInteractiveViewProps) {
  const {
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
    speedRunScore,
    speedRunQIdx,
    setSpeedRunQIdx,
    setSpeedRunScore,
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
    earnedStars,
    userLevel,
    xpPoints,
    overallPercent,
    achievementBadges,
  } = useCurriculumMapState(data, blockId, onUpdateData);

  const {
    stagePositions,
    treasureChests,
    mapTotalHeight,
    activeAvatarPos,
    pathConnections,
    branchConnections,
    themeConfig,
  } = useCurriculumMapLayout(sortedYears, stageNodes, customPositions, activeNodeId, activeTheme, completedKeys);

  const [activeDragNodeId, setActiveDragNodeId] = useState<string | null>(null);

  const toggleNodeCompletion = (node: MapStageNode, e: React.MouseEvent) => {
    e.stopPropagation();

    if (node.type === 'boss') {
      const questions = BOSS_QUESTIONS_BY_YEAR[node.yearNum] || BOSS_QUESTIONS_BY_YEAR['default'];
      setBossArenaState({
        stage: node,
        questions,
        qIndex: 0,
        bossHp: 100,
        defeated: false,
        feedback: null,
      });
      return;
    }

    const key = node.itemKey;
    const isAlreadyDone = completedKeys.includes(key);

    let nextDone: string[];
    if (isAlreadyDone) {
      nextDone = completedKeys.filter((k) => k !== key);
      playSoundEffect('pop');
    } else {
      nextDone = [...completedKeys, key];
      playSoundEffect('mastery');

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
      });

      setXpSplash({
        id: Date.now(),
        text: '+50 XP MASTERY!',
        x: e.clientX,
        y: e.clientY - 20,
      });
      setTimeout(() => setXpSplash(null), 1800);
    }

    setCompletedKeys(nextDone);
  };

  const openTreasureChest = (chestId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (openedChestIds.includes(chestId)) return;

    playSoundEffect('chest');
    confetti({ particleCount: 120, spread: 80 });

    setOpenedChestIds([...openedChestIds, chestId]);

    const isBranch = chestId.includes('branch');
    const xpBonus = isBranch ? 150 : 100;

    setXpSplash({
      id: Date.now(),
      text: `💎 +${xpBonus} XP CHEST UNLOCKED!`,
      x: e.clientX,
      y: e.clientY - 20,
    });
    setTimeout(() => setXpSplash(null), 2000);
  };

  const submitBossAnswer = (choiceIdx: number) => {
    if (!bossArenaState) return;
    const currentQ = bossArenaState.questions[bossArenaState.qIndex];

    if (choiceIdx === currentQ.answer) {
      playSoundEffect('boss_hit');
      const nextHp = Math.max(0, bossArenaState.bossHp - Math.round(100 / bossArenaState.questions.length));

      if (nextHp <= 0 || bossArenaState.qIndex >= bossArenaState.questions.length - 1) {
        playSoundEffect('boss_defeat');
        confetti({ particleCount: 200, spread: 100 });

        if (!defeatedBossIds.includes(bossArenaState.stage.id)) {
          setDefeatedBossIds([...defeatedBossIds, bossArenaState.stage.id]);
        }

        setBossArenaState({
          ...bossArenaState,
          bossHp: 0,
          defeated: true,
          feedback: `✨ EXCELLENT! Correct answer. ${currentQ.explanation}`,
        });
      } else {
        setBossArenaState({
          ...bossArenaState,
          qIndex: bossArenaState.qIndex + 1,
          bossHp: nextHp,
          feedback: `🎯 Correct! -${Math.round(100 / bossArenaState.questions.length)}% HP to Boss!`,
        });
      }
    } else {
      setBossArenaState({
        ...bossArenaState,
        feedback: `❌ Incorrect. ${currentQ.explanation}`,
      });
    }
  };

  const submitSpeedRunAnswer = (choiceIdx: number) => {
    const currentQ = SPEED_RUN_QUESTIONS[speedRunQIdx % SPEED_RUN_QUESTIONS.length];
    if (choiceIdx === currentQ.answer) {
      playSoundEffect('pop');
      setSpeedRunScore(prev => prev + 25);
    }
    setSpeedRunQIdx(prev => prev + 1);
  };

  const openPythonLab = (node: MapStageNode) => {
    const code = `# Python Interactive Code Lab — ${node.title}
def run_curriculum_challenge():
    topic = "${node.title}"
    print(f"Executing Python code lab for: {topic}")
    
    # Core logic task
    data = [10, 20, 30, 40, 50]
    total = sum(data)
    print(f"Task completed! Total XP calculated: {total}")

run_curriculum_challenge()
`;
    setShowPythonLabModal({ open: true, title: node.title, code });
  };

  const handleExportImage = async () => {
    if (!mapContainerRef.current) return;
    try {
      const dataUrl = await toPng(mapContainerRef.current, { cacheBust: true, quality: 0.95 });
      const link = document.createElement('a');
      link.download = `curriculum_map_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      void appAlert('Failed to export map image.');
    }
  };

  const handleResetProgress = async () => {
    if ((await appConfirm('Reset all map progression, opened chests, and boss battle records for this user?'))) {
      setCompletedKeys([]);
      setOpenedChestIds([]);
      setDefeatedBossIds([]);
      setSpeedRunScore(0);
      localStorage.removeItem(`curriculum_map_progress_${blockId}`);
      localStorage.removeItem(`curriculum_map_chests_${blockId}`);
      localStorage.removeItem(`curriculum_map_bosses_${blockId}`);
    }
  };

  const onNodePointerDown = (nodeId: string, e: React.PointerEvent) => {
    if (!isTeacherMode) return;
    e.stopPropagation();
    setActiveDragNodeId(nodeId);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onNodePointerMove = (nodeId: string, e: React.PointerEvent) => {
    if (!isTeacherMode || activeDragNodeId !== nodeId || !mapContainerRef.current) return;
    const rect = mapContainerRef.current.getBoundingClientRect();
    const relativeX = Math.max(50, Math.min(1150, e.clientX - rect.left));
    const relativeY = Math.max(50, e.clientY - rect.top);

    const updated = {
      ...customPositions,
      [nodeId]: { x: relativeX, y: relativeY },
    };
    setCustomPositions(updated);

    if (onUpdateData) {
      onUpdateData({
        ...data,
        customPositions: updated,
      });
    }

    try {
      localStorage.setItem(`curriculum_map_positions_${blockId}`, JSON.stringify(updated));
    } catch {}
  };

  const onNodePointerUp = (nodeId: string, e: React.PointerEvent) => {
    if (!isTeacherMode) return;
    if (activeDragNodeId === nodeId) {
      setActiveDragNodeId(null);
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  return (
    <div className={`w-full rounded-3xl overflow-hidden shadow-2xl font-sans border border-slate-800 text-left transition-colors duration-500 ${themeConfig.containerBg}`}>
      {/* Header Options & Toolbar */}
      <CurriculumMapHeaderToolbar
        activeView={activeView}
        setActiveView={setActiveView}
        selectedAvatar={selectedAvatar}
        setSelectedAvatarId={setSelectedAvatarId}
        selectedGuild={selectedGuild}
        setSelectedGuildId={setSelectedGuildId}
        activeTheme={activeTheme}
        setActiveTheme={setActiveTheme}
        isSoundMuted={isSoundMuted}
        setIsSoundMuted={setIsSoundMuted}
        sfxMode={sfxMode}
        setSfxMode={setSfxMode}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        userLevel={userLevel}
        xpPoints={xpPoints}
        earnedStars={earnedStars}
        completedCount={completedCount}
        totalItems={totalItems}
        overallPercent={overallPercent}
        setShowBadgesModal={setShowBadgesModal}
        handleExportImage={handleExportImage}
        handleResetProgress={handleResetProgress}
      />

      {/* Floating XP Splash Animation */}
      {xpSplash && (
        <div
          className="fixed z-[100060] font-black text-amber-300 text-sm bg-slate-950/90 border border-amber-400 px-3 py-1.5 rounded-full shadow-2xl animate-bounce pointer-events-none"
          style={{ left: `${xpSplash.x}px`, top: `${xpSplash.y}px` }}
        >
          {xpSplash.text}
        </div>
      )}

      {/* VIEW MODE 1: INTERACTIVE MAP */}
      {activeView === 'map' && (
        <CurriculumMapCanvas
          mapContainerRef={mapContainerRef}
          mapTotalHeight={mapTotalHeight}
          themeConfig={themeConfig}
          pathConnections={pathConnections}
          branchConnections={branchConnections}
          completedKeys={completedKeys}
          treasureChests={treasureChests}
          openedChestIds={openedChestIds}
          openTreasureChest={openTreasureChest}
          activeAvatarPos={activeAvatarPos}
          selectedAvatar={selectedAvatar}
          selectedGuild={selectedGuild}
          userLevel={userLevel}
          stageNodes={stageNodes}
          stagePositions={stagePositions}
          activeNodeId={activeNodeId}
          setActiveNodeId={setActiveNodeId}
          defeatedBossIds={defeatedBossIds}
          isTeacherMode={isTeacherMode}
          activeDragNodeId={activeDragNodeId}
          onNodePointerDown={onNodePointerDown}
          onNodePointerMove={onNodePointerMove}
          onNodePointerUp={onNodePointerUp}
          toggleNodeCompletion={toggleNodeCompletion}
          setIntelModalStage={setIntelModalStage}
          speakQuestBriefing={speakQuestBriefing}
          openPythonLab={openPythonLab}
        />
      )}

      {/* VIEW MODE 2 & 3: QUEST LOG AND CITADEL */}
      {(activeView === 'questlog' || activeView === 'citadel') && (
        <CurriculumMapQuestLogAndCitadel
          activeView={activeView}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          sortedYears={sortedYears}
          stageNodes={stageNodes}
          completedKeys={completedKeys}
          toggleNodeCompletion={toggleNodeCompletion}
          data={data}
        />
      )}

      {/* GAMIFICATION MODALS CONTAINER */}
      <CurriculumMapGamificationModals
        speedRunActive={speedRunActive}
        setSpeedRunActive={setSpeedRunActive}
        speedRunTimeLeft={speedRunTimeLeft}
        speedRunScore={speedRunScore}
        speedRunQIdx={speedRunQIdx}
        submitSpeedRunAnswer={submitSpeedRunAnswer}
        intelModalStage={intelModalStage}
        setIntelModalStage={setIntelModalStage}
        speakQuestBriefing={speakQuestBriefing}
        bossArenaState={bossArenaState}
        setBossArenaState={setBossArenaState}
        submitBossAnswer={submitBossAnswer}
        showBadgesModal={showBadgesModal}
        setShowBadgesModal={setShowBadgesModal}
        achievementBadges={achievementBadges}
        showPythonLabModal={showPythonLabModal}
        setShowPythonLabModal={setShowPythonLabModal}
      />
    </div>
  );
}
