import React from 'react';
import { ChassisType, WeaponType, RobotConfig, EngineCoreType, AuxUtilityType } from './types';
import { Shield, Zap, Crosshair, Cpu, Palette } from 'lucide-react';

interface RobotAvatarProps {
  config: RobotConfig;
  onUpdateRobot?: (updated: RobotConfig) => void;
}

export const RobotAvatar: React.FC<RobotAvatarProps> = ({ config, onUpdateRobot }) => {
  const { chassis, weapon, color, name } = config;
  const engineCore = config.engineCore || 'fusion';
  const auxUtility = config.auxUtility || 'deflector';

  const getSpecs = () => {
    let speed = 50;
    let defense = 50;
    let power = 50;
    let weight = 'Medium';
    let range = 'Medium';

    switch (chassis) {
      case 'tank':
        speed = 30;
        defense = 95;
        weight = 'Heavy (6.2t)';
        break;
      case 'spider':
        speed = 50;
        defense = 75;
        weight = 'Medium (4.5t)';
        break;
      case 'hover':
        speed = 95;
        defense = 35;
        weight = 'Ultralight (1.8t)';
        break;
      case 'biped':
        speed = 70;
        defense = 55;
        weight = 'Light (3.1t)';
        break;
    }

    switch (weapon) {
      case 'laser':
        power = 75;
        range = 'Long (280m)';
        break;
      case 'saw':
        power = 95;
        range = 'Melee (45m)';
        break;
      case 'ram':
        power = 85;
        range = 'Contact (30m)';
        break;
      case 'shield_pulse':
        power = 60;
        range = 'Area Burst (120m)';
        break;
    }

    if (engineCore === 'ion') {
      speed += 15;
      power -= 5;
    } else if (engineCore === 'fission') {
      defense += 10;
      speed -= 5;
    }

    if (auxUtility === 'nanobots') {
      defense += 15;
    } else if (auxUtility === 'scanners') {
      power += 15;
    }

    speed = Math.max(10, Math.min(100, speed));
    defense = Math.max(10, Math.min(100, defense));
    power = Math.max(10, Math.min(100, power));

    return { speed, defense, power, weight, range };
  };

  const specs = getSpecs();

  const presetColors = [
    '#39ff14',
    '#00ffff',
    '#ff007f',
    '#ffaa00',
    '#9d4edd',
    '#ef4444',
  ];

  const handleColorChange = (newColor: string) => {
    if (onUpdateRobot) {
      onUpdateRobot({
        ...config,
        color: newColor,
      });
    }
  };

  return (
    <div id={`avatar-card-${config.id}`} className="bg-[#111114] border border-white/10 rounded-sm p-4 flex flex-col gap-4 relative overflow-hidden group">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,6px_100%] pointer-events-none opacity-40" />
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#39ff14]/40 to-transparent animate-[bounce_4s_infinite] pointer-events-none" style={{ animationDuration: '3s' }} />

      <div className="flex justify-between items-center z-10">
        <div className="flex items-center gap-1.5 font-mono text-[9px] text-white/50 tracking-wider">
          <Cpu size={12} style={{ color }} className="animate-pulse" />
          <span>UNIT SCHEMATICS // ACTIVE</span>
        </div>
        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-sm bg-black/60 border border-white/10 text-white/40 font-bold uppercase tracking-widest">
          {chassis} / {weapon}
        </span>
      </div>

      <div className="aspect-square w-full max-w-[200px] mx-auto bg-black/60 rounded-sm border border-white/5 relative flex items-center justify-center p-2 shadow-[inset_0_0_15px_rgba(0,0,0,0.8)] z-10 group-hover:border-white/15 transition-all">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
          <div className="w-[85%] h-[85%] rounded-full border border-dashed border-white/40 animate-[spin_40s_linear_infinite]" />
          <div className="absolute w-[55%] h-[55%] rounded-full border border-dashed border-white/20 animate-[spin_20s_linear_infinite_reverse]" />
          <div className="absolute w-[25%] h-[25%] rounded-full border border-white/10" />
          <div className="absolute w-full h-[1px] bg-white/10" />
          <div className="absolute h-full w-[1px] bg-white/10" />
        </div>

        <svg
          viewBox="0 0 160 160"
          className="w-full h-full relative drop-shadow-[0_0_8px_var(--avatar-color)]"
          style={{ '--avatar-color': color } as React.CSSProperties}
        >
          <defs>
            <radialGradient id="core-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={color} stopOpacity="1" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="thruster-fire" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor={color} stopOpacity="0.8" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          <circle cx="80" cy="80" r="45" fill="url(#core-glow)" opacity="0.1" />

          {chassis === 'tank' && (
            <g id="chassis-tank">
              <rect x="25" y="70" width="16" height="45" rx="5" fill="#1e293b" stroke="#475569" strokeWidth="2" />
              <line x1="25" y1="80" x2="41" y2="80" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="25" y1="92" x2="41" y2="92" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="25" y1="104" x2="41" y2="104" stroke="#0f172a" strokeWidth="1.5" />

              <rect x="119" y="70" width="16" height="45" rx="5" fill="#1e293b" stroke="#475569" strokeWidth="2" />
              <line x1="119" y1="80" x2="135" y2="80" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="119" y1="92" x2="135" y2="92" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="119" y1="104" x2="135" y2="104" stroke="#0f172a" strokeWidth="1.5" />

              <rect x="41" y="85" width="78" height="12" fill="#334155" stroke="#1e293b" strokeWidth="1.5" />
              <rect x="48" y="65" width="64" height="40" rx="8" fill="#0f172a" stroke={color} strokeWidth="2.5" />
              <rect x="56" y="73" width="48" height="24" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
            </g>
          )}

          {chassis === 'spider' && (
            <g id="chassis-spider">
              <path d="M 52 80 Q 25 55 15 75" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
              <path d="M 15 75 Q 10 85 8 100" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 52 95 Q 20 115 15 105" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
              <path d="M 15 105 Q 10 95 6 120" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />

              <path d="M 108 80 Q 135 55 145 75" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
              <path d="M 145 75 Q 150 85 152 100" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 108 95 Q 140 115 145 105" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
              <path d="M 145 105 Q 150 95 154 120" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />

              <circle cx="80" cy="85" r="14" fill="#1e293b" stroke="#475569" strokeWidth="2" />
              <polygon points="52,70 108,70 118,90 108,105 52,105 42,90" fill="#0f172a" stroke={color} strokeWidth="2.5" />
              <ellipse cx="80" cy="87" rx="14" ry="5" fill="#1e293b" stroke={color} strokeWidth="1" />
            </g>
          )}

          {chassis === 'hover' && (
            <g id="chassis-hover">
              <polygon points="65,105 95,105 85,135 75,135" fill="url(#thruster-fire)" opacity="0.7" />
              <polygon points="50,102 65,102 58,122 53,122" fill="url(#thruster-fire)" opacity="0.4" />
              <polygon points="95,102 110,102 107,122 102,122" fill="url(#thruster-fire)" opacity="0.4" />

              <ellipse cx="80" cy="102" rx="35" ry="7" fill="none" stroke={color} strokeWidth="2.5" opacity="0.85" />
              <ellipse cx="80" cy="107" rx="25" ry="5" fill="none" stroke={color} strokeWidth="1.5" opacity="0.5" />

              <path d="M 45 92 Q 80 52 115 92 Q 80 105 45 92 Z" fill="#0f172a" stroke={color} strokeWidth="2.5" />
              <path d="M 55 86 Q 80 70 105 86" fill="none" stroke={color} strokeWidth="1" opacity="0.8" />
              <circle cx="80" cy="78" r="4" fill={color} />
            </g>
          )}

          {chassis === 'biped' && (
            <g id="chassis-biped">
              <line x1="58" y1="90" x2="48" y2="108" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="48" y1="108" x2="54" y2="128" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
              <path d="M 46 128 L 58 128 L 58 133 L 44 133 Z" fill="#0f172a" stroke={color} strokeWidth="1.5" />
              <circle cx="48" cy="108" r="4" fill="#1e293b" stroke={color} strokeWidth="1" />

              <line x1="102" y1="90" x2="112" y2="108" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="112" y1="108" x2="106" y2="128" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
              <path d="M 114 128 L 102 128 L 102 133 L 116 133 Z" fill="#0f172a" stroke={color} strokeWidth="1.5" />
              <circle cx="112" cy="108" r="4" fill="#1e293b" stroke={color} strokeWidth="1" />

              <rect x="52" y="60" width="56" height="34" rx="10" fill="#0f172a" stroke={color} strokeWidth="2.5" />
              <rect x="62" y="68" width="36" height="15" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
              
              <line x1="68" y1="90" x2="68" y2="100" stroke="#64748b" strokeWidth="2.5" />
              <line x1="92" y1="90" x2="92" y2="100" stroke="#64748b" strokeWidth="2.5" />
            </g>
          )}

          {weapon === 'laser' && (
            <g id="weapon-laser">
              <line x1="80" y1="45" x2="80" y2="10" stroke={color} strokeWidth="1.5" strokeDasharray="3, 5" opacity="0.6" />
              <polygon points="76,12 84,12 80,4" fill={color} />
              <rect x="68" y="44" width="24" height="18" rx="2" fill="#334155" stroke="#1e293b" strokeWidth="1.5" />
              <rect x="73" y="24" width="14" height="24" rx="1" fill="#0f172a" stroke={color} strokeWidth="2" />
              <circle cx="80" cy="24" r="5" fill="#ffffff" stroke={color} strokeWidth="1.5" />
              <path d="M 66 52 Q 54 42 74 36" fill="none" stroke={color} strokeWidth="1" opacity="0.7" />
              <path d="M 94 52 Q 106 42 86 36" fill="none" stroke={color} strokeWidth="1" opacity="0.7" />
            </g>
          )}

          {weapon === 'saw' && (
            <g id="weapon-saw">
              <path d="M 80 54 Q 96 36 102 24" fill="none" stroke="#475569" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="102" cy="24" r="5" fill="#334155" stroke="#1e293b" strokeWidth="1.5" />

              <g className="animate-[spin_1s_linear_infinite]" style={{ transformOrigin: '102px 24px' }}>
                <circle cx="102" cy="24" r="22" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
                <polygon points="102,0 106,6 98,6" fill={color} />
                <polygon points="126,24 120,20 120,28" fill={color} />
                <polygon points="102,48 98,42 106,42" fill={color} />
                <polygon points="78,24 84,28 84,20" fill={color} />
                <polygon points="118,8 113,13 121,14" fill={color} />
                <polygon points="118,40 121,34 113,35" fill={color} />
                <polygon points="86,40 87,34 95,35" fill={color} />
                <polygon points="86,8 95,13 87,14" fill={color} />
                <circle cx="102" cy="24" r="10" fill="#0f172a" stroke={color} strokeWidth="2" />
                <circle cx="102" cy="24" r="3" fill={color} />
              </g>
            </g>
          )}

          {weapon === 'ram' && (
            <g id="weapon-ram">
              <line x1="68" y1="62" x2="62" y2="38" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
              <line x1="92" y1="62" x2="98" y2="38" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
              <polygon points="44,38 116,38 104,18 56,18" fill="#1e293b" stroke="#475569" strokeWidth="2" />
              <polygon points="52,18 64,18 58,4" fill={color} />
              <polygon points="96,18 108,18 102,4" fill={color} />
              <polygon points="74,18 86,18 80,4" fill={color} />
              <line x1="58" y1="28" x2="102" y2="28" stroke="#fbbf24" strokeWidth="3" strokeDasharray="5, 3" />
            </g>
          )}

          {weapon === 'shield_pulse' && (
            <g id="weapon-shield_pulse">
              <ellipse cx="80" cy="52" rx="16" ry="12" fill="url(#core-glow)" opacity="0.4" />
              <circle cx="80" cy="46" r="32" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="4, 15" className="animate-[spin_6s_linear_infinite]" style={{ transformOrigin: '80px 46px' }} />
              <circle cx="80" cy="46" r="22" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3, 8" className="animate-[spin_4s_linear_infinite_reverse]" style={{ transformOrigin: '80px 46px' }} />
              <rect x="74" y="38" width="12" height="18" rx="3" fill="#0f172a" stroke={color} strokeWidth="2.5" />
              <circle cx="80" cy="47" r="4" fill="#ffffff" className="animate-ping" style={{ animationDuration: '2s' }} />
              <path d="M 58 46 Q 62 30 72 38" fill="none" stroke={color} strokeWidth="1.5" />
              <path d="M 102 46 Q 98 30 88 38" fill="none" stroke={color} strokeWidth="1.5" />
            </g>
          )}

          <g id="diagnostics-overlay" opacity="0.6">
            <path d="M 12 12 L 20 12 M 12 12 L 12 20" fill="none" stroke="#ffffff" strokeWidth="0.75" opacity="0.3" />
            <path d="M 148 12 L 140 12 M 148 12 L 148 20" fill="none" stroke="#ffffff" strokeWidth="0.75" opacity="0.3" />
            <path d="M 12 148 L 20 148 M 12 148 L 12 140" fill="none" stroke="#ffffff" strokeWidth="0.75" opacity="0.3" />
            <path d="M 148 148 L 140 148 M 148 148 L 148 140" fill="none" stroke="#ffffff" strokeWidth="0.75" opacity="0.3" />
            <circle cx="80" cy="80" r="1.5" fill={color} />
          </g>
        </svg>

        <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center bg-black/80 px-2 py-1 rounded-sm border border-white/10 font-mono text-[8px] text-white/50">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            SYS_HEALTH OK
          </span>
          <span className="text-[#39ff14] font-bold">100% POW</span>
        </div>
      </div>

      {onUpdateRobot && (
        <div className="bg-black/40 border border-white/5 p-2 rounded-sm z-10">
          <label className="flex items-center gap-1.5 text-[9px] font-mono font-black text-white/40 uppercase tracking-widest mb-1.5">
            <Palette size={10} style={{ color }} />
            <span>Customize Core Color:</span>
          </label>
          <div className="flex gap-2">
            {presetColors.map((c) => (
              <button
                key={c}
                id={`color-preset-${c.replace('#', '')}`}
                onClick={() => handleColorChange(c)}
                className={`w-4 h-4 rounded-full border transition cursor-pointer shrink-0 hover:scale-125 hover:shadow-[0_0_8px_rgba(255,255,255,0.4)] ${
                  color.toLowerCase() === c.toLowerCase()
                    ? 'border-white scale-110 shadow-[0_0_6px_rgba(255,255,255,0.3)]'
                    : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
                title={`Theme Color ${c}`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2 z-10 mt-1">
        <div className="flex justify-between items-center text-[10px] font-mono">
          <span className="text-white/40 uppercase flex items-center gap-1">
            <Zap size={10} className="text-[#39ff14]" />
            Speed
          </span>
          <span className="text-white/80 font-bold">{specs.speed}%</span>
        </div>
        <div className="w-full bg-black/60 h-1.5 rounded-full overflow-hidden border border-white/5">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${specs.speed}%`, backgroundColor: color }}
          />
        </div>

        <div className="flex justify-between items-center text-[10px] font-mono mt-0.5">
          <span className="text-white/40 uppercase flex items-center gap-1">
            <Shield size={10} className="text-[#38bdf8]" />
            Armor Defense
          </span>
          <span className="text-white/80 font-bold">{specs.defense}%</span>
        </div>
        <div className="w-full bg-black/60 h-1.5 rounded-full overflow-hidden border border-white/5">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${specs.defense}%`, backgroundColor: color }}
          />
        </div>

        <div className="flex justify-between items-center text-[10px] font-mono mt-0.5">
          <span className="text-white/40 uppercase flex items-center gap-1">
            <Crosshair size={10} className="text-[#ff00ff]" />
            Weapon Rating
          </span>
          <span className="text-white/80 font-bold">{specs.power}%</span>
        </div>
        <div className="w-full bg-black/60 h-1.5 rounded-full overflow-hidden border border-white/5">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${specs.power}%`, backgroundColor: color }}
          />
        </div>
      </div>

      <div className="bg-black/30 border border-white/5 rounded-sm p-2 font-mono text-[9px] text-white/40 leading-relaxed flex flex-col gap-1">
        <div className="flex justify-between">
          <span>NET WEIGHT:</span>
          <span className="text-white/70 font-bold">{specs.weight}</span>
        </div>
        <div className="flex justify-between">
          <span>EFF RANGE:</span>
          <span className="text-white/70 font-bold">{specs.range}</span>
        </div>
        <div className="flex justify-between border-t border-white/5 pt-1 mt-1">
          <span>REACTOR CORE:</span>
          <span className="text-white/70 font-bold uppercase">{engineCore}</span>
        </div>
        <div className="flex justify-between">
          <span>AUX MODULE:</span>
          <span className="text-white/70 font-bold uppercase">{auxUtility}</span>
        </div>
      </div>
    </div>
  );
};
