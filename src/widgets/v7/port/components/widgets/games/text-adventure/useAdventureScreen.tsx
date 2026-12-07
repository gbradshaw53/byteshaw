// Split out of AdventureScreen.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Terminal,
  Send,
  Sparkles,
  MapPin,
  Save,
  RotateCcw,
  BookOpen,
  Dice5,
  Loader2,
  ChevronRight,
  Shield,
  Heart,
  Zap,
  Coins,
  Cpu,
  User,
  Package,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Compass,
  Route,
  ArrowRight,
  Lock,
  CheckCircle2,
  Scan,
  Radar,
  Map as MapIcon
} from 'lucide-react';
import {
  CharacterProfile,
  StoryLogEntry,
  TextAdventureData,
  QuestChapter,
  AdventureItem
} from './types';
import { AdventureCharacterInventory } from './AdventureCharacterInventory';
import { resolveLocationImageUrl } from './locationImageHelper';
import { MarkdownStoryText } from './MarkdownStoryText';
import { AdventureMapModal, SECTOR_TOPOLOGY } from './AdventureMapModal';
import { type AdventureScreenProps } from './AdventureScreen';

export function useAdventureScreen({
  adventureData,
  character,
  storyLog,
  currentChapterId,
  locationName,
  isLoadingAi,
  activeItemModal,
  diceAnimation,
  setActiveItemModal,
  onSendAction,
  onUseItem,
  onEquipItem,
  onUnequipItem,
  onDropItem,
  onOpenSaveLoadModal,
  onOpenCharacterModal,
  onResetGame
}: AdventureScreenProps) {
  const [bannerMode, setBannerMode] = useState<'photo' | 'map'>('photo');
  const [inputText, setInputText] = useState('');
  const [showMobileInventory, setShowMobileInventory] = useState(false);
  const [showSceneVisual, setShowSceneVisual] = useState(true);
  const [isExpandedScene, setIsExpandedScene] = useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const logContainerRef = useRef<HTMLDivElement>(null);
  const screenContainerRef = useRef<HTMLDivElement>(null);

  const activeChapter = adventureData.chapters.find(c => c.id === currentChapterId) || adventureData.chapters[0];
  const currentChapterIdx = adventureData.chapters.findIndex(c => c.id === currentChapterId);
  const activeWeekNumber = currentChapterIdx >= 0 ? adventureData.chapters[currentChapterIdx].weekNumber : 1;
  const activeSector = SECTOR_TOPOLOGY.find(s => s.weekNumber === activeWeekNumber) || SECTOR_TOPOLOGY[0];

  // Determine visited locations across the adventure history
  const visitedLocationNames = useMemo(() => {
    const set = new Set<string>();
    if (locationName) set.add(locationName.toLowerCase().trim());
    storyLog.forEach(entry => {
      if (entry.locationName) set.add(entry.locationName.toLowerCase().trim());
      if (entry.text) {
        SECTOR_TOPOLOGY.forEach(sector => {
          sector.chambers.forEach(chamber => {
            if (entry.text.toLowerCase().includes(chamber.name.toLowerCase())) {
              set.add(chamber.name.toLowerCase().trim());
            }
          });
        });
      }
    });
    return set;
  }, [storyLog, locationName]);

  // Check if a specific chamber is discovered
  const isChamberDiscovered = (chamber: typeof SECTOR_TOPOLOGY[0]['chambers'][0], cIdx: number) => {
    if (cIdx === 0) return true;
    const cleanName = chamber.name.toLowerCase().trim();
    if (visitedLocationNames.has(cleanName)) return true;
    for (const visited of visitedLocationNames) {
      if (visited.includes(cleanName) || cleanName.includes(visited)) return true;
    }
    return false;
  };

  // Auto-scroll to bottom of story log on new entries
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTo({
        top: logContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [storyLog.length, isLoadingAi]);

  // Handle Fullscreen toggle and escape key listener
  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (screenContainerRef.current?.requestFullscreen) {
        screenContainerRef.current.requestFullscreen().catch(() => {});
      }
      setIsFullscreen(true);
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoadingAi) return;
    onSendAction(inputText.trim());
    setInputText('');
  };

  const handleChoiceClick = (choice: string) => {
    if (isLoadingAi) return;
    onSendAction(choice);
  };

  // Get the latest choices from the last AI/narrator entry
  const latestAiEntry = [...storyLog].reverse().find(e => e.speaker === 'narrator' || e.speaker === 'npc' || e.speaker === 'system');
  const availableChoices = latestAiEntry?.choices || [
    'Examine the area closely',
    'Check your inventory for useful items',
    'Advance cautiously to the next sector'
  ];

  const currentLocationImage = resolveLocationImageUrl(locationName, adventureData.theme, latestAiEntry?.imageUrl);

  return { adventureData, character, storyLog, currentChapterId, locationName, isLoadingAi, activeItemModal, diceAnimation, setActiveItemModal, onSendAction, onUseItem, onEquipItem, onUnequipItem, onDropItem, onOpenSaveLoadModal, onOpenCharacterModal, onResetGame, bannerMode, setBannerMode, inputText, setInputText, showMobileInventory, setShowMobileInventory, showSceneVisual, setShowSceneVisual, isExpandedScene, setIsExpandedScene, isMapModalOpen, setIsMapModalOpen, isFullscreen, setIsFullscreen, logContainerRef, screenContainerRef, activeChapter, currentChapterIdx, activeWeekNumber, activeSector, visitedLocationNames, isChamberDiscovered, toggleFullscreen, handleSubmit, handleChoiceClick, latestAiEntry, availableChoices, currentLocationImage };
}

export type AdventureScreenState = ReturnType<typeof useAdventureScreen>;
