/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DungeonLevel, CharacterProfile, TeamMember, MapTile } from "./types";
import { drawTileObject } from './tileObjects';

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  canvasWidth: number;
  canvasHeight: number;
  tileSize: number;
  cameraX: number;
  cameraY: number;
  zoom: number;
  time: number; // in ms for animations
  exploredTiles: Set<string>;
  level: DungeonLevel;
  playerPos: { x: number; y: number }; // interpolated world position
  character: CharacterProfile | null;
  teammates: TeamMember[];
}

export function renderTileGame(rc: RenderContext) {
  const { ctx, canvasWidth, canvasHeight, tileSize, cameraX, cameraY, zoom, time, exploredTiles, level, playerPos, character, teammates } = rc;

  ctx.save();
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // Background deep abyss
  ctx.fillStyle = "#030712";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Apply Camera Transform
  ctx.translate(canvasWidth / 2, canvasHeight / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  const tileW = tileSize;
  const tileH = tileSize;

  // Calculate visible tile range
  const halfViewW = (canvasWidth / 2) / zoom;
  const halfViewH = (canvasHeight / 2) / zoom;
  const minX = Math.max(0, Math.floor((cameraX - halfViewW) / tileW) - 1);
  const maxX = Math.min(level.width - 1, Math.ceil((cameraX + halfViewW) / tileW) + 1);
  const minY = Math.max(0, Math.floor((cameraY - halfViewH) / tileH) - 1);
  const maxY = Math.min(level.height - 1, Math.ceil((cameraY + halfViewH) / tileH) + 1);

  // 1. Render Base Floor & Grid for visible tiles
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const tile = level.tiles[y]?.[x];
      if (!tile) continue;

      const px = x * tileW;
      const py = y * tileH;
      const isRevealed = exploredTiles.has(`${x},${y}`);

      if (!isRevealed) {
        // Fogged Tile
        ctx.fillStyle = "#020617";
        ctx.fillRect(px, py, tileW, tileH);
        ctx.strokeStyle = "rgba(15, 23, 42, 0.6)";
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, tileW, tileH);
        continue;
      }

      // Base Floor
      ctx.fillStyle = (x + y) % 2 === 0 ? "#0f172a" : "#111827";
      ctx.fillRect(px, py, tileW, tileH);

      // Cyber Grid Traces
      ctx.strokeStyle = "rgba(30, 41, 59, 0.6)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, tileW, tileH);

      // Subtle circuit dot
      ctx.fillStyle = "rgba(56, 189, 248, 0.15)";
      ctx.fillRect(px + tileW / 2 - 1, py + tileH / 2 - 1, 2, 2);
    }
  }

  // 2. Render Objects / Mechanics / Walls
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const tile = level.tiles[y]?.[x];
      if (!tile) continue;

      const px = x * tileW;
      const py = y * tileH;
      const isRevealed = exploredTiles.has(`${x},${y}`);
      if (!isRevealed) continue;

      drawTileObject(ctx, tile, px, py, tileW, tileH, time, x, y);
    }
  }

  // 3. Render Teammates
  teammates.forEach((tm) => {
    if (tm.id === character?.id) return;
    const isRevealed = exploredTiles.has(`${Math.round(tm.position.x)},${Math.round(tm.position.y)}`);
    if (!isRevealed) return;

    const tpx = tm.position.x * tileW + tileW / 2;
    const tpy = tm.position.y * tileH + tileH / 2;

    // Teammate glow circle
    ctx.save();
    ctx.shadowColor = "rgba(99, 102, 241, 0.8)";
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.arc(tpx, tpy, tileW * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = "#312e81";
    ctx.fill();
    ctx.strokeStyle = "#818cf8";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Emoji Avatar
    ctx.shadowBlur = 0;
    ctx.font = `${Math.floor(tileW * 0.42)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tm.avatar || "👩‍💻", tpx, tpy);

    // Teammate Name Badge
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    const nameText = tm.name.split(" ")[0];
    const textWidth = ctx.measureText(nameText).width;
    ctx.fillRect(tpx - textWidth / 2 - 4, tpy - tileW * 0.52 - 10, textWidth + 8, 12);
    ctx.strokeStyle = "#6366f1";
    ctx.lineWidth = 1;
    ctx.strokeRect(tpx - textWidth / 2 - 4, tpy - tileW * 0.52 - 10, textWidth + 8, 12);
    ctx.fillStyle = "#c7d2fe";
    ctx.fillText(nameText, tpx, tpy - tileW * 0.52 - 4);

    // Ping Beacon animation if active
    if (tm.lastPing && time - tm.lastPing.timestamp < 6000) {
      const pingAge = (time - tm.lastPing.timestamp) / 6000;
      const pulseRadius = (tileW * 0.4) + pingAge * tileW * 1.5;
      ctx.beginPath();
      ctx.arc(tpx, tpy, pulseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(34, 211, 238, ${1 - pingAge})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Ping text balloon
      ctx.font = "bold 10px sans-serif";
      ctx.fillStyle = "#06b6d4";
      ctx.fillText(tm.lastPing.text, tpx, tpy - tileW * 0.8);
    }

    ctx.restore();
  });

  // 4. Render Player Character
  if (character) {
    const ppx = playerPos.x * tileW + tileW / 2;
    const ppy = playerPos.y * tileH + tileH / 2;

    ctx.save();
    // Drop Shadow
    ctx.beginPath();
    ctx.ellipse(ppx, ppy + tileH * 0.35, tileW * 0.32, tileH * 0.12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fill();

    // Pulse Ring
    const pulse = Math.sin(time / 200) * 2;
    ctx.shadowColor = "rgba(245, 158, 11, 0.85)";
    ctx.shadowBlur = 14 + pulse;

    // Body Circle
    ctx.beginPath();
    ctx.arc(ppx, ppy, tileW * 0.38, 0, Math.PI * 2);
    const grad = ctx.createLinearGradient(ppx - tileW * 0.38, ppy - tileW * 0.38, ppx + tileW * 0.38, ppy + tileW * 0.38);
    grad.addColorStop(0, "#f59e0b");
    grad.addColorStop(1, "#e11d48");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Player Avatar Emoji
    ctx.shadowBlur = 0;
    ctx.font = `${Math.floor(tileW * 0.46)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(character.avatar || "👩‍💻", ppx, ppy + 1);

    // "YOU" Label
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(ppx - 14, ppy - tileW * 0.52 - 10, 28, 12);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1;
    ctx.strokeRect(ppx - 14, ppy - tileW * 0.52 - 10, 28, 12);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("YOU", ppx, ppy - tileW * 0.52 - 4);

    ctx.restore();
  }

  // 5. Floating Ambient Data Particles
  ctx.save();
  ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
  ctx.font = "bold 9px monospace";
  for (let i = 0; i < 15; i++) {
    const seed = (i * 137.5) % 1000;
    const px = ((seed * 17 + time * 0.02) % (level.width * tileW));
    const py = ((seed * 31 + Math.sin((time + seed) / 600) * 20) % (level.height * tileH));
    ctx.fillText(i % 2 === 0 ? "1" : "0", px, py);
  }
  ctx.restore();

  // Restore Camera Transform
  ctx.restore();

  // 6. Viewport Vignette Darkness Overlay
  const vigGrad = ctx.createRadialGradient(canvasWidth / 2, canvasHeight / 2, canvasHeight * 0.35, canvasWidth / 2, canvasHeight / 2, canvasHeight * 0.7);
  vigGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
  vigGrad.addColorStop(1, "rgba(3, 7, 18, 0.65)");
  ctx.fillStyle = vigGrad;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}


export function renderMiniMap(
  canvas: HTMLCanvasElement,
  level: DungeonLevel,
  character: CharacterProfile | null,
  teammates: TeamMember[],
  exploredTiles: Set<string>
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const cellW = w / level.width;
  const cellH = h / level.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  ctx.fillRect(0, 0, w, h);

  // Draw explored tiles
  for (let y = 0; y < level.height; y++) {
    for (let x = 0; x < level.width; x++) {
      const tile = level.tiles[y]?.[x];
      const isRevealed = exploredTiles.has(`${x},${y}`);

      if (!isRevealed) {
        ctx.fillStyle = "#020617";
        ctx.fillRect(x * cellW, y * cellH, cellW, cellH);
        continue;
      }

      if (tile.type === "wall") {
        ctx.fillStyle = "#475569";
      } else if (tile.type === "chest") {
        ctx.fillStyle = "#fbbf24";
      } else if (tile.type === "monster") {
        ctx.fillStyle = "#ef4444";
      } else if (tile.type === "portal_next") {
        ctx.fillStyle = "#2dd4bf";
      } else if (tile.type === "door_locked") {
        ctx.fillStyle = "#dc2626";
      } else if (tile.type === "binary_switch") {
        ctx.fillStyle = "#38bdf8";
      } else {
        ctx.fillStyle = "#1e293b";
      }

      ctx.fillRect(x * cellW, y * cellH, cellW, cellH);
    }
  }

  // Draw teammates blips
  teammates.forEach((tm) => {
    if (tm.id === character?.id) return;
    ctx.fillStyle = "#818cf8";
    ctx.beginPath();
    ctx.arc(tm.position.x * cellW + cellW / 2, tm.position.y * cellH + cellH / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Draw player blip
  if (character) {
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(character.position.x * cellW + cellW / 2, character.position.y * cellH + cellH / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Border
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, w, h);
}
