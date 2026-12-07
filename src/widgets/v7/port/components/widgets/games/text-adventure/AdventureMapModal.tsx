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
import { useAdventureMapModal } from './useAdventureMapModal';
export { type SectorInfo, SECTOR_TOPOLOGY } from './adventureMapModalParts';
import { type AdventureMapModalProps } from './adventureMapModalParts';
import { AdventureMapModalPartA } from './AdventureMapModalPartA';

export function AdventureMapModal({
  isOpen,
  onClose,
  adventureData,
  character,
  currentChapterId,
  locationName,
  storyLog = [],
  onTravelAction
}: AdventureMapModalProps) {
  const s = useAdventureMapModal({ isOpen, onClose, adventureData, character, currentChapterId, locationName, storyLog, onTravelAction });
  const {  } = s;
  return createPortal(
    <div className="fixed inset-0 top-0 left-0 right-0 bottom-0 z-[100005] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn">
      <AdventureMapModalPartA s={s} />
    </div>,
    document.body
  );
}
