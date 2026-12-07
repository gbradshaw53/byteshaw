// Split out of tileRenderer.ts (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DungeonLevel, CharacterProfile, TeamMember, MapTile } from "./types";

export function drawTileObject(ctx: CanvasRenderingContext2D, tile: MapTile, px: number, py: number, tw: number, th: number, time: number, x: number, y: number) {
  const cx = px + tw / 2;
  const cy = py + th / 2;

  switch (tile.type) {
    case "wall": {
      // 3D Cyber Server Wall
      ctx.save();
      // Drop Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(px + 3, py + 3, tw, th);

      // Main Wall Body
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(px + 2, py + 2, tw - 4, th - 4);

      // Top Bevel
      ctx.fillStyle = "#334155";
      ctx.fillRect(px + 2, py + 2, tw - 4, (th - 4) * 0.35);

      // Wall Rim Border
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 2, py + 2, tw - 4, th - 4);

      // Server LED indicators
      const ledTick = Math.floor((time + x * 200 + y * 300) / 400) % 3;
      ctx.fillStyle = ledTick === 0 ? "#10b981" : ledTick === 1 ? "#38bdf8" : "#f59e0b";
      ctx.beginPath();
      ctx.arc(px + 8, py + 8, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      break;
    }

    case "door_locked": {
      // Laser Grid Locked Door
      ctx.save();
      ctx.fillStyle = "#450a0a";
      ctx.fillRect(px + 2, py + 2, tw - 4, th - 4);

      const pulse = Math.sin(time / 150) * 0.3 + 0.7;
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px + 3, py + 3, tw - 6, th - 6);

      // Laser beams across
      ctx.strokeStyle = "rgba(248, 113, 113, 0.9)";
      ctx.lineWidth = 1.5;
      for (let i = 1; i <= 3; i++) {
        const lineY = py + (th / 4) * i;
        ctx.beginPath();
        ctx.moveTo(px + 4, lineY);
        ctx.lineTo(px + tw - 4, lineY);
        ctx.stroke();
      }

      ctx.font = `${Math.floor(tw * 0.35)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🔒", cx, cy);
      ctx.restore();
      break;
    }

    case "door_open": {
      // Open Gateway
      ctx.save();
      ctx.fillStyle = "#064e3b";
      ctx.fillRect(px + 4, py + 4, tw - 8, th - 8);
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 4, py + 4, tw - 8, th - 8);

      ctx.font = `${Math.floor(tw * 0.35)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🚪", cx, cy);
      ctx.restore();
      break;
    }

    case "binary_switch": {
      // Glowing Binary Obelisk
      ctx.save();
      const isOn = tile.binaryValue === 1;

      // Base Pad
      ctx.beginPath();
      ctx.arc(cx, cy, tw * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = isOn ? "#064e3b" : "#1e1b4b";
      ctx.fill();
      ctx.strokeStyle = isOn ? "#34d399" : "#a855f7";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Glowing Center
      ctx.shadowColor = isOn ? "#10b981" : "#a855f7";
      ctx.shadowBlur = 10;
      ctx.font = `bold ${Math.floor(tw * 0.36)}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isOn ? "#6ee7b7" : "#c084fc";
      ctx.fillText(isOn ? "1" : "0", cx, cy);

      // Label below
      ctx.font = "bold 8px monospace";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("BIT", cx, cy + tw * 0.32);
      ctx.restore();
      break;
    }

    case "pressure_plate": {
      // Hexagonal Pressure Plate
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, tw * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = "#1e1b4b";
      ctx.fill();
      ctx.strokeStyle = "#818cf8";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, tw * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = "#4f46e5";
      ctx.fill();

      ctx.font = `${Math.floor(tw * 0.28)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🔘", cx, cy);
      ctx.restore();
      break;
    }

    case "chest": {
      // 3D Treasure Chest with Floating Prompt
      ctx.save();
      const floatY = Math.sin(time / 250) * 3;

      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 12;

      ctx.font = `${Math.floor(tw * 0.52)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🎁", cx, cy + floatY);

      // Prompt Indicator Ring
      ctx.beginPath();
      ctx.arc(cx, cy + floatY + tw * 0.3, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#fbbf24";
      ctx.fill();

      ctx.restore();
      break;
    }

    case "chest_open": {
      ctx.save();
      ctx.font = `${Math.floor(tw * 0.42)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("📦", cx, cy);
      ctx.restore();
      break;
    }

    case "monster": {
      // Glitch Monster Entity
      ctx.save();
      const bobY = Math.sin((time + x * 300) / 200) * 3;

      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 12;

      ctx.font = `${Math.floor(tw * 0.52)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("👾", cx, cy + bobY);

      // Monster HP Mini-bar
      ctx.fillStyle = "#450a0a";
      ctx.fillRect(cx - tw * 0.35, cy - tw * 0.4 + bobY, tw * 0.7, 4);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(cx - tw * 0.35, cy - tw * 0.4 + bobY, tw * 0.7, 4);

      ctx.restore();
      break;
    }

    case "npc_mentor": {
      // Holographic Mentor Pedestal
      ctx.save();
      const bobY = Math.sin(time / 300) * 2;

      // Holo Base
      ctx.beginPath();
      ctx.ellipse(cx, cy + tw * 0.3, tw * 0.32, tw * 0.12, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(6, 182, 212, 0.25)";
      ctx.fill();
      ctx.strokeStyle = "#06b6d4";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Mentor Avatar
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 14;
      ctx.font = `${Math.floor(tw * 0.48)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("👩‍💻", cx, cy + bobY);

      ctx.restore();
      break;
    }

    case "portal_next": {
      // Swirling Hyperspace Vortex
      ctx.save();
      const rot = (time / 800) % (Math.PI * 2);

      ctx.translate(cx, cy);
      ctx.rotate(rot);

      ctx.shadowColor = "#14b8a6";
      ctx.shadowBlur = 16;

      ctx.beginPath();
      ctx.arc(0, 0, tw * 0.36, 0, Math.PI * 2);
      ctx.strokeStyle = "#2dd4bf";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.font = `${Math.floor(tw * 0.45)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🌀", 0, 0);

      ctx.restore();
      break;
    }

    case "terminal": {
      ctx.save();
      ctx.fillStyle = "#1e1b4b";
      ctx.fillRect(px + 4, py + 4, tw - 8, th - 8);
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 4, py + 4, tw - 8, th - 8);

      ctx.font = `${Math.floor(tw * 0.38)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("💻", cx, cy);
      ctx.restore();
      break;
    }
  }
}
