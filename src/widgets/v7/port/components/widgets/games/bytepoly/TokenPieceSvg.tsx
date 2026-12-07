/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface TokenPieceSvgProps {
  tokenId: string;
  className?: string;
}

export const TokenPieceSvg: React.FC<TokenPieceSvgProps> = ({ tokenId, className = 'w-full h-full' }) => {
  switch (tokenId) {
    case 'dog':
      // Scottie Dog Token
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <defs>
            <linearGradient id="dogGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="40%" stopColor="#eab308" />
              <stop offset="85%" stopColor="#854d0e" />
            </linearGradient>
            <filter id="dogShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1" stdDeviation="0.8" floodColor="#000" floodOpacity="0.6" />
            </filter>
          </defs>
          <g filter="url(#dogShadow)">
            {/* Scottie Dog Silhouette */}
            {/* Ears */}
            <path d="M12 7L15 2L17 8Z" fill="url(#dogGrad)" />
            <path d="M9 9L11 4L13 10Z" fill="url(#dogGrad)" />
            {/* Head & Beard */}
            <path d="M10 8H18L23 13V16L18 15L15 14V13H10Z" fill="url(#dogGrad)" />
            {/* Collar */}
            <rect x="12" y="13" width="5" height="2" rx="0.5" fill="#ef4444" />
            {/* Body */}
            <path d="M11 14C11 14 13 13 16 14L20 16L24 18V23H21L19 19H14L12 23H9V17L11 14Z" fill="url(#dogGrad)" />
            {/* Legs */}
            <rect x="9" y="21" width="3" height="5" rx="1" fill="url(#dogGrad)" />
            <rect x="14" y="21" width="3" height="5" rx="1" fill="url(#dogGrad)" />
            <rect x="18" y="21" width="3" height="5" rx="1" fill="url(#dogGrad)" />
            <rect x="22" y="21" width="3" height="5" rx="1" fill="url(#dogGrad)" />
            {/* Tail */}
            <path d="M23 18L28 12L26 11L22 16Z" fill="url(#dogGrad)" />
            {/* Eye & Nose detail */}
            <circle cx="17" cy="10" r="0.8" fill="#422006" />
            <circle cx="22.5" cy="13.5" r="1" fill="#1c1917" />
          </g>
        </svg>
      );

    case 'roadster':
      // Classic Roadster Car Token
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <defs>
            <linearGradient id="carGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="35%" stopColor="#38bdf8" />
              <stop offset="85%" stopColor="#0369a1" />
            </linearGradient>
            <linearGradient id="wheelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <g>
            {/* Windshield */}
            <path d="M13 13L16 8H19L18 13Z" fill="#bae6fd" opacity="0.9" />
            {/* Car Body */}
            <path d="M3 17C3 15 5 13 8 13L14 12L20 13C25 13 28 14 29 17L29.5 19.5C29.5 20.5 28.5 21 27 21H5C3.5 21 3 20.5 3 19V17Z" fill="url(#carGrad)" />
            {/* Hood grille & headlights */}
            <rect x="28" y="16" width="2.5" height="3" rx="0.5" fill="#f8fafc" />
            <circle cx="27" cy="15.5" r="1.2" fill="#fef08a" />
            {/* Steering Wheel */}
            <path d="M12 13.5L14 11" stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
            {/* Wheels */}
            <circle cx="8.5" cy="21" r="3.5" fill="url(#wheelGrad)" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="8.5" cy="21" r="1.2" fill="#f8fafc" />
            <circle cx="23.5" cy="21" r="3.5" fill="url(#wheelGrad)" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="23.5" cy="21" r="1.2" fill="#f8fafc" />
          </g>
        </svg>
      );

    case 'tophat':
      // Vintage Top Hat Token
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <defs>
            <linearGradient id="hatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="30%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
          </defs>
          <g>
            {/* Crown */}
            <path d="M9 20L10 6C10 5 11 4 12 4H20C21 4 22 5 22 6L23 20H9Z" fill="url(#hatGrad)" stroke="#94a3b8" strokeWidth="0.5" />
            {/* Gloss Highlight on Crown */}
            <path d="M11 7L12 19" stroke="#cbd5e1" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
            {/* Ribbon Band */}
            <path d="M9.2 17.5L9 20H23L22.8 17.5C20 18.2 12 18.2 9.2 17.5Z" fill="url(#ribbonGrad)" />
            {/* Brim */}
            <ellipse cx="16" cy="21.5" rx="13" ry="3.5" fill="url(#hatGrad)" stroke="#cbd5e1" strokeWidth="0.8" />
            <ellipse cx="16" cy="21" rx="12" ry="2.8" fill="none" stroke="#f8fafc" strokeWidth="0.4" opacity="0.6" />
          </g>
        </svg>
      );

    case 'robot':
      // RoboByte Tin Toy Robot
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <defs>
            <linearGradient id="botGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="40%" stopColor="#10b981" />
              <stop offset="90%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <g>
            {/* Antenna */}
            <line x1="16" y1="2" x2="16" y2="6" stroke="#10b981" strokeWidth="1.5" />
            <circle cx="16" cy="2" r="1.8" fill="#f43f5e" />
            {/* Ears */}
            <rect x="6" y="9" width="2" height="4" rx="1" fill="#64748b" />
            <rect x="24" y="9" width="2" height="4" rx="1" fill="#64748b" />
            {/* Head */}
            <rect x="8" y="6" width="16" height="11" rx="2.5" fill="url(#botGrad)" stroke="#022c22" strokeWidth="1" />
            {/* Eyes Visor */}
            <rect x="10" y="8.5" width="12" height="3.5" rx="1" fill="#0f172a" />
            <circle cx="13" cy="10.2" r="1.1" fill="#22d3ee" />
            <circle cx="19" cy="10.2" r="1.1" fill="#22d3ee" />
            {/* Mouth Grill */}
            <rect x="12" y="13.5" width="8" height="2" rx="0.5" fill="#1e293b" />
            <line x1="14" y1="13.5" x2="14" y2="15.5" stroke="#10b981" strokeWidth="0.6" />
            <line x1="16" y1="13.5" x2="16" y2="15.5" stroke="#10b981" strokeWidth="0.6" />
            <line x1="18" y1="13.5" x2="18" y2="15.5" stroke="#10b981" strokeWidth="0.6" />
            {/* Body */}
            <path d="M9 18H23V26C23 27 22 28 21 28H11C10 28 9 27 9 26V18Z" fill="url(#botGrad)" stroke="#022c22" strokeWidth="1" />
            {/* Chest Meter */}
            <circle cx="16" cy="22.5" r="2.8" fill="#0f172a" stroke="#fbbf24" strokeWidth="0.8" />
            <line x1="16" y1="22.5" x2="17.5" y2="20.8" stroke="#f43f5e" strokeWidth="1" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'thimble':
      // Silver Thimble
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <defs>
            <linearGradient id="thimbleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fecdd3" />
              <stop offset="35%" stopColor="#f43f5e" />
              <stop offset="85%" stopColor="#881337" />
            </linearGradient>
          </defs>
          <g>
            {/* Dome Top */}
            <path d="M10 12C10 7 12.5 4 16 4C19.5 4 22 7 22 12V23H10V12Z" fill="url(#thimbleGrad)" stroke="#fda4af" strokeWidth="0.8" />
            {/* Dimple texture grid */}
            <circle cx="13" cy="8" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="16" cy="7" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="19" cy="8" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="12" cy="11" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="16" cy="11" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="20" cy="11" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="13" cy="14" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="16" cy="14" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="19" cy="14" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="12" cy="17" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="16" cy="17" r="0.7" fill="#881337" opacity="0.6" />
            <circle cx="20" cy="17" r="0.7" fill="#881337" opacity="0.6" />
            {/* Band at base */}
            <rect x="9" y="22" width="14" height="3" rx="1" fill="#ffe4e6" stroke="#f43f5e" strokeWidth="0.8" />
            {/* Base rim */}
            <ellipse cx="16" cy="25" rx="7.5" ry="2" fill="url(#thimbleGrad)" />
          </g>
        </svg>
      );

    case 'boot':
      // Iron Boot Token
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <defs>
            <linearGradient id="bootGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffedd5" />
              <stop offset="35%" stopColor="#ea580c" />
              <stop offset="85%" stopColor="#7c2d12" />
            </linearGradient>
          </defs>
          <g>
            {/* Boot Shaft */}
            <path d="M10 5H18V15L27 18C28 18.5 28.5 20 28 21.5L27.5 23H6V10C6 7 8 5 10 5Z" fill="url(#bootGrad)" stroke="#fdba74" strokeWidth="0.8" />
            {/* Laces */}
            <line x1="12" y1="9" x2="16" y2="9" stroke="#ffedd5" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="12" y1="12" x2="16" y2="12" stroke="#ffedd5" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="12" y1="15" x2="16" y2="15" stroke="#ffedd5" strokeWidth="1.2" strokeLinecap="round" />
            {/* Heavy Sole & Tread */}
            <rect x="5" y="23" width="23" height="4" rx="1" fill="#1c1917" stroke="#78350f" strokeWidth="0.5" />
            <line x1="8" y1="27" x2="8" y2="25" stroke="#78350f" strokeWidth="1" />
            <line x1="13" y1="27" x2="13" y2="25" stroke="#78350f" strokeWidth="1" />
            <line x1="18" y1="27" x2="18" y2="25" stroke="#78350f" strokeWidth="1" />
            <line x1="23" y1="27" x2="23" y2="25" stroke="#78350f" strokeWidth="1" />
          </g>
        </svg>
      );

    case 'wheelbarrow':
      // Wheelbarrow
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <defs>
            <linearGradient id="barrowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#dbeafe" />
              <stop offset="35%" stopColor="#3b82f6" />
              <stop offset="85%" stopColor="#1e3a8a" />
            </linearGradient>
          </defs>
          <g>
            {/* Basin */}
            <path d="M8 9L24 10L22 18H10L8 9Z" fill="url(#barrowGrad)" stroke="#93c5fd" strokeWidth="0.8" />
            {/* Handles */}
            <path d="M4 12L10 18" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
            <path d="M4 15L11 19" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
            {/* Legs */}
            <path d="M12 18L10 24" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
            {/* Front Wheel */}
            <circle cx="24" cy="22" r="3.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="24" cy="22" r="1.2" fill="#f8fafc" />
            <line x1="24" y1="18.2" x2="24" y2="25.8" stroke="#94a3b8" strokeWidth="0.6" />
            <line x1="20.2" y1="22" x2="27.8" y2="22" stroke="#94a3b8" strokeWidth="0.6" />
          </g>
        </svg>
      );

    case 'cowboy':
      // Wild Cowboy Hat & Badge Token
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <defs>
            <linearGradient id="cowboyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="35%" stopColor="#f59e0b" />
              <stop offset="85%" stopColor="#78350f" />
            </linearGradient>
          </defs>
          <g>
            {/* Hat Crown */}
            <path d="M11 16C11 10 13 6 16 6C19 6 21 10 21 16H11Z" fill="url(#cowboyGrad)" stroke="#fde68a" strokeWidth="0.8" />
            {/* Indent on top of crown */}
            <path d="M14 6C15 7.5 17 7.5 18 6" stroke="#78350f" strokeWidth="1" strokeLinecap="round" />
            {/* Hat Band */}
            <rect x="11" y="14" width="10" height="2" fill="#7f1d1d" />
            {/* Sheriff Star on Band */}
            <polygon points="16,13.5 16.5,14.8 17.8,14.8 16.7,15.6 17.1,16.8 16,16 14.9,16.8 15.3,15.6 14.2,14.8 15.5,14.8" fill="#fef08a" />
            {/* Brim */}
            <path d="M3 18C8 16 24 16 29 18C29.5 20.5 26 21 16 21C6 21 2.5 20.5 3 18Z" fill="url(#cowboyGrad)" stroke="#fde68a" strokeWidth="0.8" />
          </g>
        </svg>
      );

    default:
      return null;
  }
};
