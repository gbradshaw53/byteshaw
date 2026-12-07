/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play, RotateCcw, Plus, Info
} from 'lucide-react';
import { NetworkDevice, NetworkLink, PacketTraceStep, DEFAULT_DEVICES, DEFAULT_LINKS, renderDeviceIcon } from './network-topology/networkConstants';
import { NetworkTraceLogs } from './network-topology/NetworkTraceLogs';
import { awardXpOnce } from '../../../utils/studentXpOnce';

interface NetworkTopologySimulatorProps {
  blockId?: string;
  onStudentScoreChange?: (points: number) => void;
}

export function NetworkTopologySimulator({ blockId, onStudentScoreChange }: NetworkTopologySimulatorProps = {}) {
  const [devices, setDevices] = useState<NetworkDevice[]>(DEFAULT_DEVICES);
  const [links, setLinks] = useState<NetworkLink[]>(DEFAULT_LINKS);

  const [sourceId, setSourceId] = useState<string>('dev-pc1');
  const [targetId, setTargetId] = useState<string>('dev-web');
  const [protocol, setProtocol] = useState<'http' | 'dns' | 'print' | 'probe'>('http');
  const [firewallStrict, setFirewallStrict] = useState<boolean>(false);

  // Dragging State
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Connect Mode State
  const [connectSource, setConnectSource] = useState<string | null>(null);

  // Traffic Animation State
  const [isSimulating, setIsSimulating] = useState(false);
  const [packetProgress, setPacketProgress] = useState(0);
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [currentHopIndex, setCurrentHopIndex] = useState(0);
  const [traceLogs, setTraceLogs] = useState<PacketTraceStep[]>([]);
  const [simResult, setSimResult] = useState<'success' | 'blocked' | 'idle'>('idle');

  const canvasRef = useRef<HTMLDivElement>(null);

  // Handle Dragging Nodes
  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const dev = devices.find(d => d.id === id);
    if (!dev || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    setDraggingId(id);
    setDragOffset({
      x: (e.clientX - rect.left) - dev.x,
      y: (e.clientY - rect.top) - dev.y
    });
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!draggingId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(40, Math.min(960, (e.clientX - rect.left) - dragOffset.x));
    const newY = Math.max(40, Math.min(380, (e.clientY - rect.top) - dragOffset.y));

    setDevices(prev => prev.map(d => d.id === draggingId ? { ...d, x: newX, y: newY } : d));
  }, [draggingId, dragOffset]);

  const handleMouseUp = () => {
    setDraggingId(null);
  };

  // Add Device
  const handleAddDevice = (type: NetworkDevice['type']) => {
    const id = `dev-${Math.random().toString(36).substring(2, 7)}`;
    const count = devices.length + 1;
    const newDev: NetworkDevice = {
      id,
      name: `${type.toUpperCase()} ${count}`,
      type,
      zone: type === 'web_server' || type === 'dns' || type === 'isp_cloud' ? 'wan' : 'lan',
      x: 150 + (count * 30) % 300,
      y: 100 + (count * 25) % 200,
      ip: `192.168.1.${50 + count}`,
      mac: `00:1A:2B:CC:${count < 10 ? '0' + count : count}:FF`,
      status: 'online'
    };

    setDevices(prev => [...prev, newDev]);
    const switchDev = devices.find(d => d.type === 'switch');
    if (switchDev) {
      setLinks(prev => [...prev, {
        id: `link-${Math.random().toString(36).substring(2, 6)}`,
        fromId: id,
        toId: switchDev.id,
        bandwidthMb: 1000,
        type: 'ethernet'
      }]);
    }
  };

  // Delete Device
  const handleDeleteDevice = (id: string) => {
    if (devices.length <= 3) return;
    setDevices(prev => prev.filter(d => d.id !== id));
    setLinks(prev => prev.filter(l => l.fromId !== id && l.toId !== id));
    if (sourceId === id) setSourceId(devices[0]?.id || '');
    if (targetId === id) setTargetId(devices[1]?.id || '');
  };

  // Connect Mode Click
  const handleDeviceClick = (id: string) => {
    if (!connectSource) {
      setConnectSource(id);
    } else {
      if (connectSource !== id) {
        const exists = links.some(l => (l.fromId === connectSource && l.toId === id) || (l.fromId === id && l.toId === connectSource));
        if (!exists) {
          setLinks(prev => [...prev, {
            id: `link-${Math.random().toString(36).substring(2, 6)}`,
            fromId: connectSource,
            toId: id,
            bandwidthMb: 1000,
            type: 'ethernet'
          }]);
        }
      }
      setConnectSource(null);
    }
  };

  // Compute Dijkstra Path between sourceId and targetId
  const computePath = (start: string, goal: string): string[] => {
    const adj: Record<string, string[]> = {};
    links.forEach(l => {
      if (!adj[l.fromId]) adj[l.fromId] = [];
      if (!adj[l.toId]) adj[l.toId] = [];
      adj[l.fromId].push(l.toId);
      adj[l.toId].push(l.fromId);
    });

    const queue: string[][] = [[start]];
    const visited = new Set<string>([start]);

    while (queue.length > 0) {
      const path = queue.shift()!;
      const curr = path[path.length - 1];

      if (curr === goal) return path;

      const neighbors = adj[curr] || [];
      for (const n of neighbors) {
        if (!visited.has(n)) {
          visited.add(n);
          queue.push([...path, n]);
        }
      }
    }
    return [start, goal];
  };

  // Start Simulation
  const handleStartSimulation = () => {
    if (isSimulating) return;
    const path = computePath(sourceId, targetId);
    setCurrentPath(path);
    setCurrentHopIndex(0);
    setPacketProgress(0);
    setIsSimulating(true);
    setSimResult('idle');
    setTraceLogs([]);
  };

  // Simulation Loop Tick
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isSimulating && currentPath.length > 0) {
      timer = setTimeout(() => {
        if (packetProgress < 1) {
          setPacketProgress(prev => prev + 0.05);
        } else {
          const currId = currentPath[currentHopIndex];
          const currDev = devices.find(d => d.id === currId);

          if (currDev?.type === 'firewall' && firewallStrict && protocol === 'http') {
            setSimResult('blocked');
            setIsSimulating(false);
            setTraceLogs(prev => [
              ...prev,
              {
                nodeId: currId,
                nodeName: currDev.name,
                action: 'Packet Dropped by Firewall Rule',
                status: 'blocked',
                detail: 'Strict firewall rules block unauthenticated HTTP traffic across the gateway.'
              }
            ]);
            return;
          }

          setTraceLogs(prev => [
            ...prev,
            {
              nodeId: currId,
              nodeName: currDev?.name || currId,
              action: `Packet processed at Layer ${currDev?.type === 'switch' ? '2 (MAC switching)' : '3 (IP routing)'}`,
              status: 'success',
              detail: `Encapsulated frame forwarded successfully towards ${targetId}.`
            }
          ]);

          if (currentHopIndex < currentPath.length - 1) {
            setCurrentHopIndex(prev => prev + 1);
            setPacketProgress(0);
          } else {
            setIsSimulating(false);
            setSimResult('success');
            awardXpOnce(blockId, 'network_topology', 25, onStudentScoreChange);
          }
        }
      }, 100);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isSimulating, packetProgress, currentHopIndex, currentPath, devices, targetId, firewallStrict, protocol, onStudentScoreChange]);

  return (
    <div id={`network-topology-simulator-${blockId || 'default'}`} className="w-full space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 shadow-xl border border-slate-800 relative overflow-hidden text-left">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 blur-3xl rounded-full pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="space-y-1 max-w-xl">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Interactive Network Lab
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              LAN / WAN Network Topology & Packet Tracer
            </h2>
            <p className="text-sm text-slate-400">
              Design enterprise topologies, configure firewall security filters, and trace live data packets across LAN and WAN boundaries.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setDevices(DEFAULT_DEVICES);
                setLinks(DEFAULT_LINKS);
                setTraceLogs([]);
                setSimResult('idle');
              }}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reset Default Topology
            </button>
          </div>
        </div>

        {/* Configuration Bar */}
        <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Source Device</label>
            <select
              aria-label="Source Device"
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="w-full bg-slate-800 text-slate-100 text-xs rounded-xl px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer font-semibold"
            >
              {devices.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.ip})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Destination Device</label>
            <select
              aria-label="Destination Device"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full bg-slate-800 text-slate-100 text-xs rounded-xl px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer font-semibold"
            >
              {devices.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.ip})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Protocol / Payload</label>
            <select
              aria-label="Protocol / Payload"
              value={protocol}
              onChange={(e) => setProtocol(e.target.value as 'http' | 'dns' | 'print' | 'probe')}
              className="w-full bg-slate-800 text-slate-100 text-xs rounded-xl px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer font-semibold"
            >
              <option value="http">🌐 HTTP / HTTPS Web Request</option>
              <option value="dns">🔍 DNS Domain Name Lookup</option>
              <option value="print">🖨️ SMB Print Spool Job</option>
              <option value="probe">⚡ ICMP Ping Probe</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={handleStartSimulation}
              disabled={isSimulating}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
            >
              <Play className={`w-4 h-4 ${isSimulating ? 'animate-spin' : ''}`} />
              {isSimulating ? 'Tracing Packet...' : '🚀 Transmit Packet'}
            </button>
          </div>
        </div>

        {/* Toolbar Add Nodes */}
        <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Add Hardware Node:</span>
            <button onClick={() => handleAddDevice('pc')} className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer">
              <Plus size={12} /> PC Workstation
            </button>
            <button onClick={() => handleAddDevice('laptop')} className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer">
              <Plus size={12} /> Laptop
            </button>
            <button onClick={() => handleAddDevice('printer')} className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer">
              <Plus size={12} /> Printer
            </button>
            <button onClick={() => handleAddDevice('wap')} className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer">
              <Plus size={12} /> Wi-Fi Access Point
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={firewallStrict}
                onChange={(e) => setFirewallStrict(e.target.checked)}
                className="rounded border-slate-700 text-amber-500 focus:ring-amber-500"
              />
              <span>🔒 Firewall Strict Block Filter</span>
            </label>
          </div>
        </div>
      </div>

      {/* Main Canvas Workspace */}
      <div
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="w-full h-[420px] bg-slate-950 border border-slate-800 rounded-2xl relative overflow-hidden shadow-inner select-none"
      >
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

        <div className="absolute top-0 bottom-0 left-1/2 w-px border-l border-dashed border-slate-700/60 pointer-events-none flex flex-col items-center pt-3">
          <span className="bg-slate-900 text-slate-400 font-mono text-[10px] px-2 py-0.5 rounded-full border border-slate-700">
            LAN / WAN Boundary (Firewall & Gateway)
          </span>
        </div>

        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {links.map(l => {
            const fromDev = devices.find(d => d.id === l.fromId);
            const toDev = devices.find(d => d.id === l.toId);
            if (!fromDev || !toDev) return null;

            const isPartOfActivePath = isSimulating && currentPath.includes(l.fromId) && currentPath.includes(l.toId);

            return (
              <g key={l.id}>
                <line
                  x1={fromDev.x + 24}
                  y1={fromDev.y + 24}
                  x2={toDev.x + 24}
                  y2={toDev.y + 24}
                  stroke={isPartOfActivePath ? '#f59e0b' : '#334155'}
                  strokeWidth={isPartOfActivePath ? 3 : 2}
                  strokeDasharray={l.type === 'wireless' ? '6 4' : undefined}
                />
              </g>
            );
          })}

          {isSimulating && currentPath.length > 1 && currentHopIndex < currentPath.length - 1 && (() => {
            const currDev = devices.find(d => d.id === currentPath[currentHopIndex]);
            const nextDev = devices.find(d => d.id === currentPath[currentHopIndex + 1]);
            if (!currDev || !nextDev) return null;

            const x = (currDev.x + 24) + ((nextDev.x - currDev.x) * packetProgress);
            const y = (currDev.y + 24) + ((nextDev.y - currDev.y) * packetProgress);

            return (
              <g>
                <circle cx={x} cy={y} r={8} fill="#f59e0b" className="animate-ping opacity-75" />
                <circle cx={x} cy={y} r={6} fill="#fbbf24" />
              </g>
            );
          })()}
        </svg>

        {devices.map(dev => {
          const isSource = sourceId === dev.id;
          const isTarget = targetId === dev.id;
          const isConnecting = connectSource === dev.id;
          const isCurrentHop = isSimulating && currentPath[currentHopIndex] === dev.id;

          return (
            <div
              key={dev.id}
              onMouseDown={(e) => handleMouseDown(e, dev.id)}
              onClick={() => handleDeviceClick(dev.id)}
              style={{ transform: `translate(${dev.x}px, ${dev.y}px)` }}
              className={`absolute w-12 h-12 rounded-2xl flex flex-col items-center justify-center cursor-move transition-shadow ${
                isCurrentHop
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/50 scale-110 z-30'
                  : isConnecting
                  ? 'bg-sky-500 text-white ring-4 ring-sky-400 z-30'
                  : isSource
                  ? 'bg-indigo-600 text-white shadow-md z-20 ring-2 ring-indigo-400'
                  : isTarget
                  ? 'bg-emerald-600 text-white shadow-md z-20 ring-2 ring-emerald-400'
                  : 'bg-slate-900 text-slate-200 border border-slate-700 hover:border-slate-500 z-10'
              }`}
            >
              {renderDeviceIcon(dev.type)}

              <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur text-slate-200 border border-slate-700 px-2 py-0.5 rounded text-[10px] font-mono whitespace-nowrap shadow-md pointer-events-none">
                {dev.name}
              </div>

              <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] font-mono text-slate-400 whitespace-nowrap">
                {dev.ip}
              </div>

              {devices.length > 3 && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeleteDevice(dev.id); }}
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-600 text-white rounded-full flex items-center justify-center text-[9px] hover:bg-rose-700 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete Device"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}

        <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur border border-slate-800 p-2.5 rounded-xl text-xs text-slate-300 flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-bold text-amber-400">
            <Info size={14} /> Guide:
          </span>
          <span>Drag nodes to reposition. Click two nodes to connect links. Select source/destination above and click <strong>Transmit Packet</strong>!</span>
        </div>
      </div>

      <NetworkTraceLogs traceLogs={traceLogs} simResult={simResult} />
    </div>
  );
};
