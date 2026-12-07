import React from 'react';
import {
  Monitor, Laptop, Printer, Network, Wifi, HardDrive, ShieldCheck,
  Router, Cloud, Globe, Server
} from 'lucide-react';

export interface NetworkDevice {
  id: string;
  name: string;
  type: 'pc' | 'laptop' | 'printer' | 'switch' | 'wap' | 'local_server' | 'router' | 'modem' | 'firewall' | 'isp_cloud' | 'dns' | 'web_server';
  zone: 'lan' | 'wan';
  x: number;
  y: number;
  ip: string;
  mac: string;
  status: 'online' | 'busy' | 'blocked';
}

export interface NetworkLink {
  id: string;
  fromId: string;
  toId: string;
  bandwidthMb: number;
  type: 'ethernet' | 'fiber' | 'wireless';
}

export interface PacketTraceStep {
  nodeId: string;
  nodeName: string;
  action: string;
  status: 'success' | 'blocked' | 'info' | 'warning';
  detail: string;
}

export const DEFAULT_DEVICES: NetworkDevice[] = [
  // LAN Devices
  { id: 'dev-pc1', name: 'Workstation PC 1', type: 'pc', zone: 'lan', x: 80, y: 80, ip: '192.168.1.10', mac: '00:1A:2B:3C:4D:01', status: 'online' },
  { id: 'dev-pc2', name: 'Laptop A', type: 'laptop', zone: 'lan', x: 80, y: 190, ip: '192.168.1.11', mac: '00:1A:2B:3C:4D:02', status: 'online' },
  { id: 'dev-printer', name: 'Office Printer', type: 'printer', zone: 'lan', x: 80, y: 300, ip: '192.168.1.15', mac: '00:1A:2B:3C:4D:15', status: 'online' },
  { id: 'dev-switch', name: 'Core LAN Switch', type: 'switch', zone: 'lan', x: 260, y: 190, ip: '192.168.1.2', mac: '00:1A:2B:EE:00:01', status: 'online' },
  { id: 'dev-fileserver', name: 'Intranet File Server', type: 'local_server', zone: 'lan', x: 260, y: 320, ip: '192.168.1.100', mac: '00:1A:2B:EE:00:99', status: 'online' },

  // Boundary Devices
  { id: 'dev-firewall', name: 'Hardware Firewall', type: 'firewall', zone: 'lan', x: 420, y: 190, ip: '192.168.1.1', mac: '00:1A:2B:FW:01:01', status: 'online' },
  { id: 'dev-router', name: 'Edge Gateway Router', type: 'router', zone: 'wan', x: 580, y: 190, ip: '82.165.197.1', mac: 'E0:22:33:44:55:66', status: 'online' },

  // WAN Devices
  { id: 'dev-isp', name: 'ISP Fiber WAN Cloud', type: 'isp_cloud', zone: 'wan', x: 730, y: 190, ip: '10.0.0.1', mac: 'AA:BB:CC:DD:EE:01', status: 'online' },
  { id: 'dev-dns', name: 'Global DNS Server', type: 'dns', zone: 'wan', x: 880, y: 90, ip: '8.8.8.8', mac: 'AA:BB:CC:DD:EE:08', status: 'online' },
  { id: 'dev-web', name: 'Remote Web Server', type: 'web_server', zone: 'wan', x: 880, y: 280, ip: '104.21.55.2', mac: 'AA:BB:CC:DD:EE:99', status: 'online' },
];

export const DEFAULT_LINKS: NetworkLink[] = [
  { id: 'link-1', fromId: 'dev-pc1', toId: 'dev-switch', bandwidthMb: 1000, type: 'ethernet' },
  { id: 'link-2', fromId: 'dev-pc2', toId: 'dev-switch', bandwidthMb: 1000, type: 'ethernet' },
  { id: 'link-3', fromId: 'dev-printer', toId: 'dev-switch', bandwidthMb: 1000, type: 'ethernet' },
  { id: 'link-4', fromId: 'dev-fileserver', toId: 'dev-switch', bandwidthMb: 1000, type: 'ethernet' },
  { id: 'link-5', fromId: 'dev-switch', toId: 'dev-firewall', bandwidthMb: 1000, type: 'ethernet' },
  { id: 'link-6', fromId: 'dev-firewall', toId: 'dev-router', bandwidthMb: 1000, type: 'ethernet' },
  { id: 'link-7', fromId: 'dev-router', toId: 'dev-isp', bandwidthMb: 10000, type: 'fiber' },
  { id: 'link-8', fromId: 'dev-isp', toId: 'dev-dns', bandwidthMb: 10000, type: 'fiber' },
  { id: 'link-9', fromId: 'dev-isp', toId: 'dev-web', bandwidthMb: 10000, type: 'fiber' },
];

export const renderDeviceIcon = (type: NetworkDevice['type']) => {
  switch (type) {
    case 'pc':
      return <Monitor className="w-5 h-5 text-indigo-400" />;
    case 'laptop':
      return <Laptop className="w-5 h-5 text-cyan-400" />;
    case 'printer':
      return <Printer className="w-5 h-5 text-emerald-400" />;
    case 'switch':
      return <Network className="w-5 h-5 text-amber-400" />;
    case 'wap':
      return <Wifi className="w-5 h-5 text-sky-400" />;
    case 'local_server':
      return <HardDrive className="w-5 h-5 text-purple-400" />;
    case 'firewall':
      return <ShieldCheck className="w-5 h-5 text-rose-400" />;
    case 'router':
      return <Router className="w-5 h-5 text-orange-400" />;
    case 'modem':
      return <Cloud className="w-5 h-5 text-blue-400" />;
    case 'isp_cloud':
      return <Globe className="w-5 h-5 text-teal-400" />;
    case 'dns':
      return <Server className="w-5 h-5 text-indigo-300" />;
    case 'web_server':
      return <Globe className="w-5 h-5 text-emerald-300" />;
    default:
      return <Monitor className="w-5 h-5 text-slate-400" />;
  }
};
