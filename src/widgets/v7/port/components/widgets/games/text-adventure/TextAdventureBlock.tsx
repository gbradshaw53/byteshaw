/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Gamepad2,
  Sparkles,
  Settings,
  Plus,
  Trash2,
  BookOpen,
  Terminal,
  Shield,
  Zap,
  RotateCcw
} from 'lucide-react';
import { CurriculumBlock, TextAdventureData, AdventureTheme } from '../../../../types';
import { DEFAULT_ADVENTURE_DATA } from './defaultAdventureStory';
import { useTextAdventureEngine } from './useTextAdventureEngine';
import { AdventureScreen } from './AdventureScreen';
import { CharacterCreationModal } from './CharacterCreationModal';
import { SaveLoadModal } from './SaveLoadModal';

interface TextAdventureBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
  themeMode: 'light' | 'dark' | 'sepia';
  isFullscreen?: boolean;
}

export function TextAdventureBlock({
  block,
  isTeacherMode,
  isEditingSettings,
  onUpdateBlock,
  onStudentScoreChange,
  themeMode
}: TextAdventureBlockProps) {
  const adventureData: TextAdventureData = block.textAdventureData || {
    ...DEFAULT_ADVENTURE_DATA,
    title: block.title || DEFAULT_ADVENTURE_DATA.title,
    subtitle: block.content || DEFAULT_ADVENTURE_DATA.subtitle
  };

  const engine = useTextAdventureEngine({
    blockId: block.id,
    adventureData,
    onStudentScoreChange
  });

  const {
    character,
    storyLog,
    currentChapterId,
    locationName,
    isLoadingAi,
    saveSlots,
    isCharacterModalOpen,
    setIsCharacterModalOpen,
    isSaveLoadModalOpen,
    setIsSaveLoadModalOpen,
    activeItemModal,
    setActiveItemModal,
    diceAnimation,
    handleCreateCharacter,
    handleSendAction,
    handleUseItem,
    handleEquipItem,
    handleUnequipItem,
    handleDropItem,
    handleSaveGame,
    handleLoadGame,
    handleDeleteSave,
    handleResetAdventure
  } = engine;

  // Update adventure data settings
  const handleDataChange = (field: keyof TextAdventureData, value: any) => {
    const updated: TextAdventureData = {
      ...adventureData,
      [field]: value
    };
    onUpdateBlock({
      ...block,
      textAdventureData: updated,
      title: field === 'title' ? value : block.title,
      content: field === 'subtitle' ? value : block.content
    });
  };

  // Chapter configuration updater
  const handleChapterChange = (index: number, field: string, value: any) => {
    const newChapters = [...adventureData.chapters];
    newChapters[index] = {
      ...newChapters[index],
      [field]: value
    };
    handleDataChange('chapters', newChapters);
  };

  // Teacher Edit Settings Panel
  if (isTeacherMode && isEditingSettings) {
    return (
      <div className="space-y-5 p-5 bg-slate-900 border border-slate-700 rounded-2xl text-slate-100 shadow-xl">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
          <Gamepad2 className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-black uppercase tracking-wider text-white">
            Configure AI Text Adventure Quest Settings (Year 9)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Quest Title */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-300">Adventure Title</label>
            <input
              type="text"
              value={adventureData.title}
              onChange={(e) => handleDataChange('title', e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
            />
          </div>

          {/* Subtitle */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-300">Subtitle & Learning Scope</label>
            <input
              type="text"
              value={adventureData.subtitle}
              onChange={(e) => handleDataChange('subtitle', e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
            />
          </div>

          {/* Theme Selector */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-300">Visual & Story Theme</label>
            <select
              value={adventureData.theme}
              onChange={(e) => handleDataChange('theme', e.target.value as AdventureTheme)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
            >
              <option value="cyberpunk">Cyberpunk / Mainframe (Neon Blue/Purple)</option>
              <option value="scifi">Sci-Fi Space Odyssey (Cyan/Navy)</option>
              <option value="fantasy">Tech-Fantasy Realm (Gold/Amber)</option>
              <option value="retro_terminal">Retro Terminal CRT (Green/Black)</option>
            </select>
          </div>

          {/* Difficulty */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-300">Difficulty Level</label>
            <select
              value={adventureData.difficulty}
              onChange={(e) => handleDataChange('difficulty', e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
            >
              <option value="easy">Easy (More loot, lower damage)</option>
              <option value="normal">Normal (Balanced Year 9 challenge)</option>
              <option value="hard">Hard (Strict logic checks & higher combat risk)</option>
            </select>
          </div>
        </div>

        {/* Setting Description */}
        <div className="space-y-1.5 text-xs">
          <label className="font-bold text-slate-300">Setting & World Lore (Context for AI)</label>
          <textarea
            value={adventureData.settingDescription}
            onChange={(e) => handleDataChange('settingDescription', e.target.value)}
            rows={2}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
          />
        </div>

        {/* Multi-Week Chapters Editor */}
        <div className="space-y-3 pt-3 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              <span>Multi-Week Curriculum Chapters ({adventureData.chapters.length})</span>
            </h4>
          </div>

          <div className="space-y-3">
            {adventureData.chapters.map((chap, idx) => (
              <div key={chap.id} className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={chap.title}
                    onChange={(e) => handleChapterChange(idx, 'title', e.target.value)}
                    placeholder="Chapter Title"
                    className="font-bold bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                  />
                  <input
                    type="text"
                    value={chap.learningFocus}
                    onChange={(e) => handleChapterChange(idx, 'learningFocus', e.target.value)}
                    placeholder="Learning Focus (e.g. Logic Gates)"
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-indigo-300"
                  />
                  <input
                    type="text"
                    value={chap.bossName || ''}
                    onChange={(e) => handleChapterChange(idx, 'bossName', e.target.value)}
                    placeholder="Boss / Guardian Name"
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-rose-300"
                  />
                </div>
                <input
                  type="text"
                  value={chap.description}
                  onChange={(e) => handleChapterChange(idx, 'description', e.target.value)}
                  placeholder="Chapter narrative goal"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-300 text-[11px]"
                />
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }

  return (
    <div className="w-full h-full" id={`block-text-adventure-${block.id}`}>
      {/* If no character is created yet, render Character Creation Modal */}
      {!character ? (
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8 text-center space-y-4 max-w-lg mx-auto shadow-2xl">
          <div className="text-5xl">⚔️</div>
          <div className="space-y-1">
            <h2 className="text-lg font-black text-white uppercase tracking-wider">{adventureData.title}</h2>
            <p className="text-xs text-slate-400">{adventureData.subtitle}</p>
          </div>
          <button
            onClick={() => setIsCharacterModalOpen(true)}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-indigo-600 to-cyan-500 hover:from-amber-400 hover:via-indigo-500 hover:to-cyan-400 text-white font-black text-sm uppercase tracking-wider shadow-xl transition-transform hover:scale-105 cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>Embark on Quest • Create Character</span>
          </button>
        </div>
      ) : (
        <AdventureScreen
          adventureData={adventureData}
          character={character}
          storyLog={storyLog}
          currentChapterId={currentChapterId}
          locationName={locationName}
          isLoadingAi={isLoadingAi}
          activeItemModal={activeItemModal}
          diceAnimation={diceAnimation}
          setActiveItemModal={setActiveItemModal}
          onSendAction={handleSendAction}
          onUseItem={handleUseItem}
          onEquipItem={handleEquipItem}
          onUnequipItem={handleUnequipItem}
          onDropItem={handleDropItem}
          onOpenSaveLoadModal={() => setIsSaveLoadModalOpen(true)}
          onOpenCharacterModal={() => setIsCharacterModalOpen(true)}
          onResetGame={handleResetAdventure}
          themeMode={themeMode}
        />
      )}

      {/* Character Creation Modal */}
      <CharacterCreationModal
        isOpen={isCharacterModalOpen}
        onClose={() => setIsCharacterModalOpen(false)}
        onCreate={handleCreateCharacter}
      />

      {/* Save / Load Modal */}
      <SaveLoadModal
        isOpen={isSaveLoadModalOpen}
        onClose={() => setIsSaveLoadModalOpen(false)}
        saveSlots={saveSlots}
        character={character}
        onSave={handleSaveGame}
        onLoad={handleLoadGame}
        onDelete={handleDeleteSave}
      />
    </div>
  );
}
export default TextAdventureBlock;
