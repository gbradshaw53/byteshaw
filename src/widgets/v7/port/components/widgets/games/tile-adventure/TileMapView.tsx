/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from "react";
import { DungeonLevel, CharacterProfile, TeamMember, MapTile } from "./types";
import { renderTileGame, renderMiniMap } from "./tileRenderer";
import {
  playFootstepSound,
  playSwitchToggleSound,
  setSoundMuted,
  getSoundMuted
} from "./soundEffects";
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
  Map,
  Eye
} from "lucide-react";

interface TileMapViewProps {
  level: DungeonLevel;
  character: CharacterProfile | null;
  teammates?: TeamMember[];
  exploredTiles: Set<string>;
  onMove: (dx: number, dy: number) => void;
  onPing?: (text: string) => void;
  onInteractAdjacent?: () => void;
}

export const TileMapView: React.FC<TileMapViewProps> = ({
  level,
  character,
  teammates = [],
  exploredTiles,
  onMove
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement>(null);

  // Settings
  const [zoom, setZoom] = useState(1.15);
  const [isMuted, setIsMutedState] = useState(getSoundMuted());
  const [showMinimap, setShowMinimap] = useState(true);

  // Smooth Camera & Player Position (interpolated)
  const playerPosRef = useRef({ x: character?.position.x ?? 2, y: character?.position.y ?? 2 });
  const targetPosRef = useRef({ x: character?.position.x ?? 2, y: character?.position.y ?? 2 });
  const cameraPosRef = useRef({ x: (character?.position.x ?? 2) * 56, y: (character?.position.y ?? 2) * 56 });
  const animFrameIdRef = useRef<number | null>(null);

  const tileSize = 56;

  // Sync target position when character updates
  useEffect(() => {
    if (character) {
      targetPosRef.current = { x: character.position.x, y: character.position.y };
    }
  }, [character?.position.x, character?.position.y]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMutedState(next);
    setSoundMuted(next);
  };

  // Main 60 FPS Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      // 1. Smoothly interpolate player position towards target
      const lerpSpeed = 16;
      const dx = targetPosRef.current.x - playerPosRef.current.x;
      const dy = targetPosRef.current.y - playerPosRef.current.y;

      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        playerPosRef.current.x += dx * Math.min(1, dt * lerpSpeed);
        playerPosRef.current.y += dy * Math.min(1, dt * lerpSpeed);
      } else {
        playerPosRef.current.x = targetPosRef.current.x;
        playerPosRef.current.y = targetPosRef.current.y;
      }

      // 2. Smoothly follow camera
      const targetCamX = playerPosRef.current.x * tileSize + tileSize / 2;
      const targetCamY = playerPosRef.current.y * tileSize + tileSize / 2;
      const camLerpSpeed = 8;
      cameraPosRef.current.x += (targetCamX - cameraPosRef.current.x) * Math.min(1, dt * camLerpSpeed);
      cameraPosRef.current.y += (targetCamY - cameraPosRef.current.y) * Math.min(1, dt * camLerpSpeed);

      // 3. Render Game World
      renderTileGame({
        ctx,
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        tileSize,
        cameraX: cameraPosRef.current.x,
        cameraY: cameraPosRef.current.y,
        zoom,
        time: currentTime,
        exploredTiles,
        level,
        playerPos: playerPosRef.current,
        character,
        teammates
      });

      // 4. Render Minimap
      if (minimapCanvasRef.current && showMinimap) {
        renderMiniMap(minimapCanvasRef.current, level, character, teammates, exploredTiles);
      }

      animFrameIdRef.current = requestAnimationFrame(loop);
    };

    animFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [zoom, exploredTiles, level, character, teammates, showMinimap]);

  // Responsive Canvas Sizing with high-DPI support
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const width = Math.floor(rect.width);
      const height = Math.min(540, Math.max(380, Math.floor(window.innerHeight * 0.55)));

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const handleDirectionalMove = useCallback((dx: number, dy: number) => {
    playFootstepSound();
    onMove(dx, dy);
  }, [onMove]);

  // Find adjacent objects for floating interaction hints
  const adjacentHint = React.useMemo(() => {
    if (!character) return null;
    const px = character.position.x;
    const py = character.position.y;
    const dirs = [
      { dx: 0, dy: -1, label: "North" },
      { dx: 0, dy: 1, label: "South" },
      { dx: -1, dy: 0, label: "West" },
      { dx: 1, dy: 0, label: "East" }
    ];

    for (const d of dirs) {
      const tx = px + d.dx;
      const ty = py + d.dy;
      const t = level.tiles[ty]?.[tx];
      if (!t) continue;
      if (t.type === "chest") return { text: "🎁 Treasure Chest nearby — Move to open!", type: "chest" };
      if (t.type === "monster") return { text: "👾 Rogue Bug in reach — Move to initiate battle!", type: "monster" };
      if (t.type === "binary_switch") return { text: "⚡ Binary Bit Switch — Move to toggle bit state (0 ↔ 1)", type: "switch" };
      if (t.type === "pressure_plate") return { text: "🔘 Dual Pressure Plate — Move onto plate to activate", type: "plate" };
      if (t.type === "portal_next") return { text: "🌀 Hyperspace Exit Portal — Move to teleport to next level", type: "portal" };
      if (t.type === "npc_mentor") return { text: `👩‍💻 Mentor ${t.label || ""} — Move to converse`, type: "mentor" };
    }
    return null;
  }, [character?.position.x, character?.position.y, level.tiles]);

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center w-full bg-slate-950 rounded-2xl p-2 sm:p-3 border border-slate-800 shadow-2xl overflow-hidden select-none"
    >
      {/* Top Banner Toolbar */}
      <div className="w-full flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-amber-400 animate-spin-slow" />
          <span className="font-bold text-amber-300">{level.title}</span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden md:inline text-slate-400 italic">
            Patron: {level.pioneerPatron}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Sound Mute Toggle */}
          <button
            onClick={toggleMute}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            title={isMuted ? "Unmute Audio" : "Mute Audio"}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
          </button>

          {/* Zoom Controls */}
          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg p-0.5">
            <button
              onClick={() => setZoom((z) => Math.max(0.8, z - 0.15))}
              className="p-1 hover:text-amber-300 text-slate-400"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono px-1 text-slate-300 font-bold">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))}
              className="p-1 hover:text-amber-300 text-slate-400"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Minimap Toggle */}
          <button
            onClick={() => setShowMinimap(!showMinimap)}
            className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
              showMinimap ? "bg-indigo-950/80 border-indigo-500 text-indigo-300" : "bg-slate-900 border-slate-700 text-slate-400"
            }`}
            title="Toggle Dungeon Radar Minimap"
          >
            <Map className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[10px] font-bold">Radar</span>
          </button>

          {/* Coordinates */}
          <span className="font-mono bg-slate-900 px-2 py-0.5 rounded text-amber-300 font-bold border border-slate-700 text-[11px]">
            ({character?.position.x ?? 0}, {character?.position.y ?? 0})
          </span>
        </div>
      </div>

      {/* Main Canvas Viewport Area */}
      <div className="relative w-full rounded-xl overflow-hidden border border-slate-800/90 shadow-2xl bg-slate-950 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          className="w-full block cursor-crosshair"
          tabIndex={0}
        />

        {/* Floating Minimap Radar Overlay */}
        {showMinimap && (
          <div className="absolute top-3 right-3 z-30 bg-slate-950/90 border border-slate-700 rounded-xl p-2 shadow-2xl backdrop-blur-md animate-fadeIn">
            <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-800 text-[9px] font-bold text-slate-400">
              <span className="flex items-center gap-1 text-indigo-300">
                <Eye className="w-3 h-3 text-indigo-400" />
                RADAR MINIMAP
              </span>
              <span className="text-[8px] text-amber-300 font-mono">
                {exploredTiles.size} / {level.width * level.height} Tiles
              </span>
            </div>
            <canvas
              ref={minimapCanvasRef}
              width={140}
              height={100}
              className="rounded-lg border border-slate-800/80 block"
            />
          </div>
        )}

        {/* Floating Context Action Banner */}
        {adjacentHint && (
          <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 z-30 bg-slate-900/95 border border-amber-500/60 text-amber-200 px-4 py-1.5 rounded-full text-xs font-bold shadow-2xl backdrop-blur-md flex items-center gap-2 animate-bounce">
            <span>{adjacentHint.text}</span>
          </div>
        )}
      </div>

      {/* Controls & Touch D-Pad Footer */}
      <div className="mt-3 flex flex-wrap items-center justify-between w-full pt-2 border-t border-slate-800/70 gap-3">
        <div className="text-[11px] text-slate-400 space-y-0.5">
          <div>
            <span className="font-semibold text-slate-300">Keyboard Controls:</span> Move with{" "}
            <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-amber-300 font-mono text-xs">WASD</kbd> or{" "}
            <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-amber-300 font-mono text-xs">Arrow Keys</kbd>.
          </div>
          <div className="text-[10px] text-slate-500">
            Press <kbd className="px-1 bg-slate-800 rounded text-slate-300">I</kbd> for Inventory,{" "}
            <kbd className="px-1 bg-slate-800 rounded text-slate-300">T</kbd> for 4-Player Team Squad.
          </div>
        </div>

        {/* Tactile Virtual Touch D-Pad */}
        <div className="flex flex-col items-center gap-1 mx-auto sm:mx-0">
          <button
            onClick={() => handleDirectionalMove(0, -1)}
            className="w-10 h-10 bg-slate-800 hover:bg-slate-700 active:bg-amber-600 text-white rounded-xl flex items-center justify-center border border-slate-700 active:scale-90 transition-all shadow-lg"
            aria-label="Move Up"
          >
            <ChevronUp className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleDirectionalMove(-1, 0)}
              className="w-10 h-10 bg-slate-800 hover:bg-slate-700 active:bg-amber-600 text-white rounded-xl flex items-center justify-center border border-slate-700 active:scale-90 transition-all shadow-lg"
              aria-label="Move Left"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => handleDirectionalMove(0, 1)}
              className="w-10 h-10 bg-slate-800 hover:bg-slate-700 active:bg-amber-600 text-white rounded-xl flex items-center justify-center border border-slate-700 active:scale-90 transition-all shadow-lg"
              aria-label="Move Down"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
            <button
              onClick={() => handleDirectionalMove(1, 0)}
              className="w-10 h-10 bg-slate-800 hover:bg-slate-700 active:bg-amber-600 text-white rounded-xl flex items-center justify-center border border-slate-700 active:scale-90 transition-all shadow-lg"
              aria-label="Move Right"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
