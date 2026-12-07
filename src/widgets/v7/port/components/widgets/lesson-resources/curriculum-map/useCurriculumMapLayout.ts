import { useMemo } from 'react';
import { GameTheme, MapStageNode } from './useCurriculumMapState';

export function useCurriculumMapLayout(
  sortedYears: any[],
  stageNodes: MapStageNode[],
  customPositions: Record<string, { x: number; y: number }>,
  activeNodeId: string,
  activeTheme: GameTheme,
  completedKeys: string[]
) {
  const stagePositions = useMemo(() => {
    const posMap: Record<string, { x: number; y: number; side: 'left' | 'right' }> = {};
    let currentY = 120;
    const yearSpacing = 620;
    const nodeYStep = 170;

    sortedYears.forEach((yr) => {
      let yearStartY = currentY;

      const mainNodes = stageNodes.filter((n) => n.yearId === yr.id && n.type === 'main');
      mainNodes.forEach((node, idx) => {
        if (customPositions[node.id]) {
          const cp = customPositions[node.id];
          posMap[node.id] = { x: cp.x, y: cp.y, side: cp.x < 600 ? 'right' : 'left' };
          return;
        }

        const angle = (idx / Math.max(1, mainNodes.length)) * Math.PI * 2.2;
        const waveX = 600 + Math.sin(angle) * 260;
        const nodeY = yearStartY + idx * nodeYStep;

        posMap[node.id] = {
          x: Math.round(waveX),
          y: Math.round(nodeY),
          side: waveX < 600 ? 'right' : 'left',
        };
      });

      const branchNodes = stageNodes.filter((n) => n.yearId === yr.id && n.type === 'branch');
      branchNodes.forEach((bNode) => {
        if (customPositions[bNode.id]) {
          const cp = customPositions[bNode.id];
          posMap[bNode.id] = { x: cp.x, y: cp.y, side: cp.x < 600 ? 'right' : 'left' };
          return;
        }

        const parentPos = bNode.parentId && posMap[bNode.parentId] ? posMap[bNode.parentId] : null;
        const baseX = parentPos ? parentPos.x : 600;
        const baseY = parentPos ? parentPos.y : yearStartY + 100;

        const offsetX = baseX > 600 ? -220 : 220;
        const offsetY = 60;

        posMap[bNode.id] = {
          x: Math.round(baseX + offsetX),
          y: Math.round(baseY + offsetY),
          side: offsetX < 0 ? 'right' : 'left',
        };
      });

      const bossNode = stageNodes.find((n) => n.yearId === yr.id && n.type === 'boss');
      if (bossNode) {
        if (customPositions[bossNode.id]) {
          const cp = customPositions[bossNode.id];
          posMap[bossNode.id] = { x: cp.x, y: cp.y, side: cp.x < 600 ? 'right' : 'left' };
        } else {
          const bossY = yearStartY + mainNodes.length * nodeYStep + 80;
          posMap[bossNode.id] = {
            x: 600,
            y: Math.round(bossY),
            side: 'left',
          };
        }
      }

      currentY += Math.max(mainNodes.length * nodeYStep + 220, yearSpacing);
    });

    const citadelNode = stageNodes.find((n) => n.id === 'citadel-final');
    if (citadelNode) {
      if (customPositions['citadel-final']) {
        const cp = customPositions['citadel-final'];
        posMap['citadel-final'] = { x: cp.x, y: cp.y, side: cp.x < 600 ? 'right' : 'left' };
      } else {
        posMap['citadel-final'] = {
          x: 600,
          y: Math.round(currentY + 120),
          side: 'left',
        };
      }
    }

    return posMap;
  }, [sortedYears, stageNodes, customPositions]);

  const treasureChests = useMemo(() => {
    const chests = [];
    sortedYears.forEach((yr, idx) => {
      const yrNodes = stageNodes.filter(n => n.yearId === yr.id && n.type === 'main');
      if (yrNodes.length > 0) {
        const midNode = yrNodes[Math.floor(yrNodes.length / 2)];
        const pos = stagePositions[midNode.id];
        if (pos) {
          chests.push({
            id: `chest_${yr.id}`,
            yearNum: yr.num,
            xPercent: ((pos.x + (idx % 2 === 0 ? 180 : -180)) / 1200) * 100,
            yPixel: pos.y + 40,
            bonusXp: 100,
            isBranchBonus: false,
          });
        }
      }

      const branchNodes = stageNodes.filter(n => n.yearId === yr.id && n.type === 'branch');
      if (branchNodes.length > 0) {
        const branchPos = stagePositions[branchNodes[0].id];
        if (branchPos) {
          chests.push({
            id: `chest_branch_${yr.id}`,
            yearNum: yr.num,
            xPercent: ((branchPos.x + 90) / 1200) * 100,
            yPixel: branchPos.y - 30,
            bonusXp: 150,
            isBranchBonus: true,
          });
        }
      }
    });
    return chests;
  }, [sortedYears, stageNodes, stagePositions]);

  const mapTotalHeight = useMemo(() => {
    let maxY = 1200;
    Object.values(stagePositions).forEach((p) => {
      if (p.y > maxY) maxY = p.y;
    });
    return maxY + 320;
  }, [stagePositions]);

  const activeAvatarPos = useMemo(() => {
    if (activeNodeId && stagePositions[activeNodeId]) {
      return stagePositions[activeNodeId];
    }
    const firstNode = stageNodes[0];
    if (firstNode && stagePositions[firstNode.id]) {
      return stagePositions[firstNode.id];
    }
    return { x: 600, y: 150, side: 'left' as const };
  }, [activeNodeId, stagePositions, stageNodes]);

  const pathConnections = useMemo(() => {
    const mainNodes = stageNodes.filter((n) => n.type === 'main' || n.type === 'boss' || n.type === 'citadel');
    const path: Array<{ fromId: string; toId: string; p1: { x: number; y: number }; p2: { x: number; y: number } }> = [];

    for (let i = 0; i < mainNodes.length - 1; i++) {
      const fromId = mainNodes[i].id;
      const toId = mainNodes[i + 1].id;
      const p1 = stagePositions[fromId];
      const p2 = stagePositions[toId];

      if (p1 && p2) {
        path.push({ fromId, toId, p1, p2 });
      }
    }
    return path;
  }, [stageNodes, stagePositions]);

  const branchConnections = useMemo(() => {
    const branches = stageNodes.filter((n) => n.type === 'branch');
    const connections: Array<{ branchId: string; branchPos: { x: number; y: number }; parentPos: { x: number; y: number } }> = [];

    branches.forEach((b) => {
      const bPos = stagePositions[b.id];
      const pPos = b.parentId ? stagePositions[b.parentId] : null;

      if (bPos && pPos) {
        connections.push({ branchId: b.id, branchPos: bPos, parentPos: pPos });
      }
    });

    return connections;
  }, [stageNodes, stagePositions]);

  const themeConfig = useMemo(() => {
    switch (activeTheme) {
      case 'computing':
        return {
          containerBg: 'bg-slate-950',
          pathStroke: '#3b82f6',
          branchStroke: '#f59e0b',
          gridBg: 'bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px]',
          activeGlow: 'shadow-[0_0_35px_rgba(59,130,246,0.9)] ring-4 ring-blue-400',
          labelBg: 'bg-slate-900/90 border-slate-700 text-slate-100',
        };
      case 'cyberpunk':
        return {
          containerBg: 'bg-[#09090b]',
          pathStroke: '#f43f5e',
          branchStroke: '#a855f7',
          gridBg: 'bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] [background-size:32px_32px]',
          activeGlow: 'shadow-[0_0_40px_rgba(244,63,94,0.9)] ring-4 ring-rose-500',
          labelBg: 'bg-zinc-900/90 border-rose-900/60 text-zinc-100',
        };
      case 'fantasy':
        return {
          containerBg: 'bg-slate-950',
          pathStroke: '#10b981',
          branchStroke: '#eab308',
          gridBg: 'bg-[radial-gradient(#064e3b_1px,transparent_1px)] [background-size:28px_28px]',
          activeGlow: 'shadow-[0_0_35px_rgba(16,185,129,0.9)] ring-4 ring-emerald-400',
          labelBg: 'bg-emerald-950/90 border-emerald-800 text-emerald-100',
        };
      case 'pirate':
        return {
          containerBg: 'bg-[#1c1917]',
          pathStroke: '#d97706',
          branchStroke: '#f59e0b',
          gridBg: 'bg-[radial-gradient(#44403c_1px,transparent_1px)] [background-size:30px_30px]',
          activeGlow: 'shadow-[0_0_35px_rgba(217,119,6,0.9)] ring-4 ring-amber-400',
          labelBg: 'bg-stone-900/90 border-stone-700 text-amber-100',
        };
      case 'dragon':
        return {
          containerBg: 'bg-[#18080a]',
          pathStroke: '#ef4444',
          branchStroke: '#f97316',
          gridBg: 'bg-[radial-gradient(#450a0a_1px,transparent_1px)] [background-size:26px_26px]',
          activeGlow: 'shadow-[0_0_35px_rgba(239,68,68,0.9)] ring-4 ring-red-500',
          labelBg: 'bg-red-950/90 border-red-800 text-red-100',
        };
      case 'space':
        return {
          containerBg: 'bg-[#030712]',
          pathStroke: '#38bdf8',
          branchStroke: '#c084fc',
          gridBg: 'bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] [background-size:28px_28px]',
          activeGlow: 'shadow-[0_0_35px_rgba(56,189,248,0.9)] ring-4 ring-sky-400',
          labelBg: 'bg-slate-900/90 border-indigo-900 text-indigo-100',
        };
      default:
        return {
          containerBg: 'bg-slate-950',
          pathStroke: '#06b6d4',
          branchStroke: '#a855f7',
          gridBg: 'bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] [background-size:28px_28px]',
          activeGlow: 'shadow-[0_0_35px_rgba(6,182,212,0.9)] ring-4 ring-cyan-400',
          labelBg: 'bg-slate-900/95 border-slate-700 text-slate-100',
        };
    }
  }, [activeTheme]);

  return {
    stagePositions,
    treasureChests,
    mapTotalHeight,
    activeAvatarPos,
    pathConnections,
    branchConnections,
    themeConfig,
  };
}
