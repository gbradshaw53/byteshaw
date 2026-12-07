/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PlayerToken } from './types';
import { TokenPieceSvg } from './TokenPieceSvg';

interface PlayerPieceTokenProps {
  token: PlayerToken;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isActive?: boolean;
  className?: string;
}

const SIZE_CONFIGS = {
  xs: { container: 'w-3 h-3 sm:w-3.5 sm:h-3.5', border: 'border', padding: 'p-0.5' },
  sm: { container: 'w-5 h-5 sm:w-6 sm:h-6', border: 'border', padding: 'p-0.5' },
  md: { container: 'w-6 h-6 sm:w-7 sm:h-7', border: 'border-[1.5px]', padding: 'p-1' },
  lg: { container: 'w-10 h-10', border: 'border-2', padding: 'p-1.5' },
  xl: { container: 'w-13 h-13 sm:w-14 sm:h-14', border: 'border-2', padding: 'p-2' },
};

/** A 3D-styled "pedestal" token piece — a metallic disc with the token's
 * hand-drawn SVG sculpture on top, matching the real game's token art style.
 * We use custom-drawn vector art rather than photographic token imagery
 * (stock photos whose licensing we can't verify for redistribution). */
export function PlayerPieceToken({ token, size = 'md', isActive = false, className = '' }: PlayerPieceTokenProps) {
  const cfg = SIZE_CONFIGS[size];
  return (
    <div
      className={`relative select-none flex items-center justify-center rounded-full transition-transform ${cfg.container} ${cfg.border} ${className} ${
        isActive
          ? 'ring-2 ring-amber-400 border-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.85)] scale-110 z-10'
          : 'border-white/40 shadow-black/80'
      }`}
      style={{
        background: `radial-gradient(circle at 35% 30%, ${token.bgHex}ee, #0f172a 90%)`,
        boxShadow: isActive
          ? `0 0 16px ${token.bgHex}, inset 0 1.5px 2px rgba(255,255,255,0.9), 0 4px 8px rgba(0,0,0,0.8)`
          : `inset 0 1px 2px rgba(255,255,255,0.7), inset 0 -2px 3px rgba(0,0,0,0.6), 0 3px 6px rgba(0,0,0,0.7)`,
      }}
      title={`${token.name} (${token.emoji})`}
    >
      <div className={`w-full h-full ${cfg.padding} flex items-center justify-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]`}>
        <TokenPieceSvg tokenId={token.id} className="w-full h-full object-contain" />
      </div>
      <div className="absolute inset-0 rounded-full border border-white/40 pointer-events-none" />
    </div>
  );
}
