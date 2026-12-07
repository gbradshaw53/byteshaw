/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Server, Wifi, AlertTriangle } from 'lucide-react';
import { GROUP_COLORS } from './boardData';
import { tokenFor } from './playerTokens';
import { TileIcon } from './TileIcon';
import { PlayerPieceToken } from './PlayerPieceToken';
import { BoardTile, PlayerState } from './types';

type Orientation = 'bottom' | 'left' | 'top' | 'right' | 'corner';

interface BytePolyTileCardProps {
  tile: BoardTile;
  owner?: PlayerState;
  chipTier: number; // 0-5, mirrors UpgradeTier for the owner
  playersHere: PlayerState[];
  activePlayerId?: string;
  isSelected: boolean;
  onClick: () => void;
  orientation: Orientation;
}

const CORNER_THEME: Record<number, { bg: string; border: string; badge: string; badgeColor: string; sub: string; icon: React.ReactNode }> = {
  0: { bg: 'linear-gradient(135deg, #065f46 0%, #064e3b 40%, #022c22 100%)', border: '#10b981', badge: 'START', badgeColor: 'bg-emerald-400 text-slate-950', sub: '+200 BITS', icon: null },
  10: { bg: 'linear-gradient(135deg, #78350f 0%, #451a03 40%, #1c1917 100%)', border: '#f59e0b', badge: 'DEBUG', badgeColor: 'bg-amber-400 text-slate-950', sub: 'VISITING', icon: null },
  20: { bg: 'linear-gradient(135deg, #075985 0%, #0c4a6e 40%, #0f172a 100%)', border: '#38bdf8', badge: 'FREE WI-FI', badgeColor: 'bg-cyan-400 text-slate-950', sub: 'BOUNTY POT', icon: <Wifi className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" /> },
  30: { bg: 'linear-gradient(135deg, #881337 0%, #4c0519 40%, #1c1917 100%)', border: '#f43f5e', badge: 'SEGFAULT', badgeColor: 'bg-rose-500 text-white', sub: 'GO TO DEBUG', icon: <AlertTriangle className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" /> },
};

const KIND_BADGE: Record<string, { label: string; bg: string }> = {
  station: { label: 'PIONEER', bg: 'bg-purple-700' },
  utility: { label: 'UTILITY', bg: 'bg-amber-600' },
  tax: { label: 'AUDIT', bg: 'bg-rose-700' },
  chance: { label: 'UPDATE', bg: 'bg-cyan-600' },
  community_chest: { label: 'SHELL', bg: 'bg-fuchsia-700' },
};

const KIND_TINT: Record<string, { bg: string; border: string }> = {
  station: { bg: 'linear-gradient(135deg, rgba(124, 58, 237, 0.25), #090e1a 85%)', border: '#7c3aed88' },
  utility: { bg: 'linear-gradient(135deg, rgba(217, 119, 6, 0.25), #090e1a 85%)', border: '#d9770688' },
  tax: { bg: 'linear-gradient(135deg, rgba(225, 29, 72, 0.25), #090e1a 85%)', border: '#e11d4888' },
  chance: { bg: 'linear-gradient(135deg, rgba(8, 145, 178, 0.25), #090e1a 85%)', border: '#0891b288' },
  community_chest: { bg: 'linear-gradient(135deg, rgba(192, 38, 211, 0.25), #090e1a 85%)', border: '#c026d388' },
};

function PlayerTokensOverlay({ playersHere, activePlayerId }: { playersHere: PlayerState[]; activePlayerId?: string }) {
  if (playersHere.length === 0) return null;
  // A small overlapping stack pinned to one corner — anywhere bigger or
  // full-width would blot out the tile's name/price/owner strip entirely on
  // a board this dense, leaving no way to tell what square it even is.
  return (
    <div className="absolute top-0.5 right-0.5 flex -space-x-1.5 pointer-events-none z-30">
      {playersHere.slice(0, 4).map((p) => (
        <React.Fragment key={p.id}>
          <PlayerPieceToken token={tokenFor(p.tokenId)} size="xs" isActive={p.id === activePlayerId} />
        </React.Fragment>
      ))}
    </div>
  );
}

function HardwareUpgradeBadge({ chipTier }: { chipTier: number }) {
  if (chipTier === 0) return null;
  if (chipTier === 5) {
    return (
      <div className="flex items-center gap-0.5 bg-amber-400 text-slate-950 font-black text-[8px] sm:text-[9px] px-1 py-0.2 rounded-full shadow-md animate-pulse shrink-0" title="Mainframe Hub">
        <Server className="w-2.5 h-2.5" />
        <span>HUB</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-0.5 shrink-0" title={`${chipTier} chips installed`}>
      {Array.from({ length: chipTier }).map((_, i) => (
        <div key={i} className="w-1.5 sm:w-2 h-2 sm:h-2.5 rounded-xs bg-emerald-400 border border-white/80 shadow-xs" />
      ))}
    </div>
  );
}

/** One board tile, styled to match the real game's PCB/console aesthetic —
 * a coloured group header, a CS icon + name in the body, the owner's name
 * strip, and any players currently standing here. */
export function BytePolyTileCard({ tile, owner, chipTier, playersHere, activePlayerId, isSelected, onClick, orientation }: BytePolyTileCardProps) {
  const isCorner = orientation === 'corner';
  const groupColors = tile.group ? GROUP_COLORS[tile.group] : null;
  const isHorizontal = orientation === 'bottom' || orientation === 'top';

  if (isCorner) {
    const theme = CORNER_THEME[tile.id] || CORNER_THEME[0];
    return (
      <button
        type="button"
        onClick={onClick}
        style={{ background: theme.bg, borderColor: theme.border }}
        className={`relative w-full h-full text-left transition-all duration-150 select-none flex flex-col justify-between p-1 sm:p-1.5 border-2 cursor-pointer group min-h-0 min-w-0 ${
          isSelected ? 'ring-2 ring-cyan-400 z-20 overflow-hidden shadow-xl' : 'overflow-hidden hover:brightness-110'
        }`}
      >
        <div className="flex items-center justify-between w-full shrink-0">
          <span className={`text-[6.5px] sm:text-[7.5px] font-black px-1 py-0.2 rounded uppercase tracking-tight shadow-sm truncate max-w-[80%] ${theme.badgeColor}`}>{theme.badge}</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-0.5 my-0.5 min-h-0 overflow-hidden w-full">
          <div className="p-0.5 sm:p-1 rounded-lg bg-black/40 border border-white/20 group-hover:scale-110 transition-transform shadow-inner text-cyan-300 shrink-0">
            {theme.icon || <TileIcon name={tile.icon} className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />}
          </div>
          <span className="text-[7.5px] sm:text-[8.5px] font-extrabold text-white text-center leading-tight break-words px-0.5 w-full">{tile.name}</span>
        </div>
        <div className="w-full text-center shrink-0">
          <span className="text-[6.5px] sm:text-[7.5px] font-mono font-bold text-emerald-300 bg-slate-950/80 border border-slate-700 px-1 py-0.2 rounded block truncate w-full">{theme.sub}</span>
        </div>
        <PlayerTokensOverlay playersHere={playersHere} activePlayerId={activePlayerId} />
      </button>
    );
  }

  let tileStyle = { background: 'linear-gradient(135deg, #1e293b, #0f172a)', border: 'rgba(51, 65, 85, 0.8)' };
  if (groupColors) {
    // Reuse GROUP_COLORS' bg tailwind class as a soft tint via its hex-ish accent border.
    tileStyle = { background: `linear-gradient(135deg, rgba(255,255,255,0.06), #090e1a 85%)`, border: `${groupColorHex(tile.group)}bb` };
  } else if (KIND_TINT[tile.kind]) {
    tileStyle = { background: KIND_TINT[tile.kind].bg, border: KIND_TINT[tile.kind].border };
  }
  // An owned tile's border/glow switches to the OWNER's colour, solid and
  // bright, so ownership reads at a glance across a dense 40-tile board
  // rather than relying on the small text strip alone.
  const ownerHex = owner ? tokenFor(owner.tokenId).bgHex : null;
  const ownedBoxShadow = ownerHex ? `0 0 0 1.5px ${ownerHex}, 0 0 8px 1px ${ownerHex}99, inset 0 0 12px ${ownerHex}33` : undefined;

  // The outer tile is ALWAYS a column flex, regardless of which side of the
  // board it's on — a row/row-reverse layout for left/right column tiles
  // put `flex-1` (flex-basis: 0%) and `w-full`/`h-full` in direct conflict
  // on the main axis, which collapsed the whole tile's content to nothing.
  // The coloured group/kind badge is instead an absolutely-positioned bar
  // pinned to whichever edge faces the board's interior, with the content
  // padded clear of it — that works identically for every orientation.
  const badgeEdgeClasses: Record<Orientation, string> = {
    bottom: 'top-0 left-0 right-0 h-4 sm:h-5',
    top: 'bottom-0 left-0 right-0 h-4 sm:h-5',
    left: 'top-0 bottom-0 right-0 w-4 sm:w-5',
    right: 'top-0 bottom-0 left-0 w-4 sm:w-5',
    corner: '',
  };
  const contentPaddingClasses: Record<Orientation, string> = {
    bottom: 'pt-4 sm:pt-5',
    top: 'pb-4 sm:pb-5',
    left: 'pr-4 sm:pr-5',
    right: 'pl-4 sm:pl-5',
    corner: '',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        background: tileStyle.background,
        borderColor: isSelected ? '#38bdf8' : ownerHex || tileStyle.border,
        boxShadow: isSelected ? undefined : ownedBoxShadow,
      }}
      className={`relative w-full h-full text-left transition-all duration-150 select-none flex flex-col cursor-pointer group border min-h-0 min-w-0 ${
        isSelected ? 'ring-2 ring-cyan-400 z-20 overflow-hidden shadow-xl' : 'overflow-hidden hover:brightness-110'
      } ${owner ? 'border-[1.5px]' : ''}`}
      title={owner ? `${tile.name} — owned by ${owner.name}` : tile.name}
    >
      {groupColors ? (
        <div className={`absolute z-10 flex items-center justify-center overflow-hidden shadow-sm ${groupColors.bg} ${badgeEdgeClasses[orientation]}`}>
          <HardwareUpgradeBadge chipTier={chipTier} />
        </div>
      ) : (
        KIND_BADGE[tile.kind] && (
          <div
            className={`absolute z-10 flex items-center justify-center font-black text-[6.5px] sm:text-[7.5px] uppercase tracking-wider text-slate-100 shadow-xs py-0.5 ${KIND_BADGE[tile.kind].bg} ${badgeEdgeClasses[orientation]}`}
            style={!isHorizontal ? { writingMode: 'vertical-rl', transform: 'rotate(180deg)' } : undefined}
          >
            <span className="whitespace-nowrap font-black tracking-widest">{KIND_BADGE[tile.kind].label}</span>
          </div>
        )
      )}

      <div className={`flex-1 flex flex-col items-center justify-center p-0.5 text-center gap-0.5 overflow-hidden w-full min-h-0 ${contentPaddingClasses[orientation]}`}>
        <div className="text-cyan-300 opacity-95 group-hover:scale-110 transition-transform shrink-0">
          <TileIcon name={tile.icon} className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
        </div>
        <span className="text-[7.5px] sm:text-[8.5px] leading-[1.12] font-extrabold text-slate-100 break-words line-clamp-2 px-0.5 tracking-tight w-full">{tile.shortName || tile.name}</span>
        {typeof tile.price === 'number' && (
          <span className="text-[6.5px] sm:text-[7.5px] font-mono text-emerald-300 font-black tracking-tight shrink-0 bg-black/60 px-1 rounded border border-emerald-500/30">{tile.price}b</span>
        )}
      </div>

      {owner && (
        <div
          className="w-full py-0.5 px-0.5 text-center text-[6.5px] sm:text-[7.5px] font-black truncate flex items-center justify-center gap-1 border-t shrink-0 shadow-sm"
          style={{ backgroundColor: ownerHex || undefined, borderColor: '#ffffff55', color: '#0f172a', textShadow: '0 1px 0 rgba(255,255,255,0.35)' }}
        >
          <span className="truncate">{owner.name}</span>
        </div>
      )}

      <PlayerTokensOverlay playersHere={playersHere} activePlayerId={activePlayerId} />
    </button>
  );
}

function groupColorHex(group: BoardTile['group']): string {
  const HEX: Record<string, string> = {
    brown: '#92400e', light_blue: '#38bdf8', pink: '#e879f9', orange: '#fb923c',
    red: '#dc2626', yellow: '#ca8a04', green: '#059669', dark_blue: '#4f46e5',
  };
  return (group && HEX[group]) || '#38bdf8';
}
