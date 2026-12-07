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
import { type AdventureMapModalProps, type SectorInfo, SECTOR_TOPOLOGY } from './adventureMapModalParts';

export function useAdventureMapModal({
  isOpen,
  onClose,
  adventureData,
  character,
  currentChapterId,
  locationName,
  storyLog = [],
  onTravelAction
}: AdventureMapModalProps) {
  const currentChapterIdx = adventureData.chapters.findIndex(c => c.id === currentChapterId);
  const activeWeekNumber = currentChapterIdx >= 0 ? adventureData.chapters[currentChapterIdx].weekNumber : 1;

  const [selectedSectorId, setSelectedSectorId] = useState<string>(
    SECTOR_TOPOLOGY.find(s => s.weekNumber === activeWeekNumber)?.id || 'ch-week1'
  );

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
  const isChamberDiscovered = (sector: SectorInfo, chamber: typeof SECTOR_TOPOLOGY[0]['chambers'][0], cIdx: number) => {
    // All chambers in completed past weeks are fully discovered
    if (sector.weekNumber < activeWeekNumber) return true;
    // Chambers in future locked weeks are undiscovered
    if (sector.weekNumber > activeWeekNumber) return false;

    // First node of active week is always revealed as entrance
    if (cIdx === 0) return true;

    // Check if player visited or is in this chamber
    const cleanName = chamber.name.toLowerCase().trim();
    if (visitedLocationNames.has(cleanName)) return true;
    for (const visited of visitedLocationNames) {
      if (visited.includes(cleanName) || cleanName.includes(visited)) return true;
    }
    return false;
  };

  // Calculate overall territory discovery stats
  const discoveryStats = useMemo(() => {
    let totalChambers = 0;
    let discoveredChambers = 0;

    SECTOR_TOPOLOGY.forEach(sector => {
      sector.chambers.forEach((chamber, cIdx) => {
        totalChambers++;
        if (isChamberDiscovered(sector, chamber, cIdx)) {
          discoveredChambers++;
        }
      });
    });

    const percent = Math.round((discoveredChambers / totalChambers) * 100);
    return { discovered: discoveredChambers, total: totalChambers, percent };
  }, [visitedLocationNames, activeWeekNumber]);

  if (!isOpen) return null;

  const selectedSector = SECTOR_TOPOLOGY.find(s => s.id === selectedSectorId) || SECTOR_TOPOLOGY[0];
  const isCurrentSector = selectedSector.weekNumber === activeWeekNumber;
  const isCompletedSector = selectedSector.weekNumber < activeWeekNumber;
  const isLockedSector = selectedSector.weekNumber > activeWeekNumber;

  const handleNavigateToChamber = (chamberName: string, isDiscovered: boolean, chamberIdx: number) => {
    if (isDiscovered) {
      onTravelAction(`Travel to ${chamberName} in ${selectedSector.title}`);
    } else {
      onTravelAction(`Explore and scout uncharted Node #${chamberIdx + 1} in ${selectedSector.title}`);
    }
    onClose();
  };

  return { isOpen, onClose, adventureData, character, currentChapterId, locationName, storyLog, onTravelAction, currentChapterIdx, activeWeekNumber, selectedSectorId, setSelectedSectorId, visitedLocationNames, isChamberDiscovered, discoveryStats, selectedSector, isCurrentSector, isCompletedSector, isLockedSector, handleNavigateToChamber };
}

export type AdventureMapModalState = ReturnType<typeof useAdventureMapModal>;
