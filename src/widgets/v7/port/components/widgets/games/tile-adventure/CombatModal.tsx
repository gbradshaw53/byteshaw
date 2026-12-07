/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { MonsterEntity, CharacterProfile, AdventureItem } from "./types";
import { Swords, Shield, Zap, Heart, Sparkles, X, Activity, Flame } from "lucide-react";

interface CombatModalProps {
  isOpen: boolean;
  onClose: () => void;
  monster: MonsterEntity;
  character: CharacterProfile;
  onVictory: (monster: MonsterEntity) => void;
  onPlayerHpChange?: (hp: number) => void;
}

export const CombatModal: React.FC<CombatModalProps> = ({
  isOpen,
  onClose,
  monster,
  character,
  onVictory
}) => {
  const [monsterHp, setMonsterHp] = useState(monster.hp);
  const [playerHp, setPlayerHp] = useState(character.hp);
  const [playerMp, setPlayerMp] = useState(character.mp);
  const [combatLogs, setCombatLogs] = useState<string[]>([
    `⚔️ Encountered ${monster.name}! Weakness: ${monster.weakness}.`
  ]);
  const [isTurnProcessing, setIsTurnProcessing] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [isDefeated, setIsDefeated] = useState(false);

  if (!isOpen) return null;

  const weaponBonus = character.equipped.weapon?.statsBonus?.attack || 0;
  const logicBonus = character.stats.logic || 10;
  const baseAttackDmg = 12 + weaponBonus + Math.floor(logicBonus / 2);

  const appendLog = (msg: string) => {
    setCombatLogs((prev) => [msg, ...prev.slice(0, 8)]);
  };

  const executeMonsterTurn = (currentMonsterHp: number, currentPlayerHp: number) => {
    if (currentMonsterHp <= 0) return;

    setIsTurnProcessing(true);
    setTimeout(() => {
      // Pick random monster attack
      const randomAttack = monster.attacks[Math.floor(Math.random() * monster.attacks.length)] || {
        name: "Bug Strike",
        damage: monster.attack,
        description: "Strikes with raw computational glitch."
      };

      const playerDef = character.stats.defense + (character.equipped.armor?.statsBonus?.defense || 0);
      const incomingDmg = Math.max(4, randomAttack.damage - Math.floor(playerDef / 3));

      const nextPlayerHp = Math.max(0, currentPlayerHp - incomingDmg);
      setPlayerHp(nextPlayerHp);
      appendLog(`💥 ${monster.name} used [${randomAttack.name}] for ${incomingDmg} damage!`);

      if (nextPlayerHp <= 0) {
        setIsDefeated(true);
        appendLog(`💀 You were overwhelmed by ${monster.name}!`);
      }

      setIsTurnProcessing(false);
    }, 600);
  };

  const handlePlayerAttack = () => {
    if (isTurnProcessing || isVictory || isDefeated) return;

    const dmg = baseAttackDmg + Math.floor(Math.random() * 6);
    const nextMonsterHp = Math.max(0, monsterHp - dmg);
    setMonsterHp(nextMonsterHp);
    appendLog(`🗡️ ${character.name} executed Logic Attack for ${dmg} damage!`);

    if (nextMonsterHp <= 0) {
      setIsVictory(true);
      appendLog(`🏆 ${monster.name} was successfully de-compiled and purged!`);
    } else {
      executeMonsterTurn(nextMonsterHp, playerHp);
    }
  };

  const handleCastSpell = () => {
    if (isTurnProcessing || isVictory || isDefeated) return;
    if (playerMp < 20) {
      appendLog(`⚠️ Not enough MP! Need 20 MP to cast Pioneer Spell.`);
      return;
    }

    const nextMp = playerMp - 20;
    setPlayerMp(nextMp);

    const spellDmg = Math.floor(baseAttackDmg * 1.8) + character.stats.hacking + 8;
    const nextMonsterHp = Math.max(0, monsterHp - spellDmg);
    setMonsterHp(nextMonsterHp);
    appendLog(`✨ ${character.name} cast [${character.pioneerMentor}'s Special Algorithm] dealing ${spellDmg} CRITICAL damage!`);

    if (nextMonsterHp <= 0) {
      setIsVictory(true);
      appendLog(`🏆 ${monster.name} was wiped from memory buffers!`);
    } else {
      executeMonsterTurn(nextMonsterHp, playerHp);
    }
  };

  const handleHealPotion = () => {
    if (isTurnProcessing || isVictory || isDefeated) return;
    const potion = character.inventory.find((i) => i.type === "potion" && i.healAmount);
    if (!potion) {
      appendLog(`⚠️ No health potions in inventory!`);
      return;
    }

    const heal = potion.healAmount || 45;
    const nextPlayerHp = Math.min(character.maxHp, playerHp + heal);
    setPlayerHp(nextPlayerHp);
    appendLog(`🧪 Consumed ${potion.name} to restore ${heal} HP!`);

    executeMonsterTurn(monsterHp, nextPlayerHp);
  };

  const handleClaimVictory = () => {
    onVictory(monster);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100005] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-red-500/60 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-950 via-slate-900 to-slate-900 p-4 border-b border-red-500/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-500/20 border border-red-400 flex items-center justify-center text-xl">
              <Swords className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-red-400 flex items-center gap-2">
                Combat Encounter: {monster.name}
                <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-200 border border-red-400/30 font-mono">
                  Lv.{monster.level}
                </span>
              </h3>
              <p className="text-xs text-slate-400">{monster.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Combat Arenas */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          {/* Fighters Display */}
          <div className="grid grid-cols-2 gap-4">
            {/* Player Card */}
            <div className="bg-slate-950 p-4 rounded-xl border border-indigo-900/60 flex flex-col items-center text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-pink-600 flex items-center justify-center text-3xl shadow-lg">
                {character.avatar}
              </div>
              <div>
                <div className="text-sm font-bold text-white">{character.name}</div>
                <div className="text-[10px] text-indigo-300">{character.className}</div>
              </div>

              {/* HP Bar */}
              <div className="w-full space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300 font-mono">
                  <span>HP</span>
                  <span className="text-rose-400 font-bold">{playerHp}/{character.maxHp}</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-300"
                    style={{ width: `${Math.max(0, (playerHp / character.maxHp) * 100)}%` }}
                  />
                </div>
              </div>

              {/* MP Bar */}
              <div className="w-full space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300 font-mono">
                  <span>MP</span>
                  <span className="text-amber-400 font-bold">{playerMp}/{character.maxMp}</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${Math.max(0, (playerMp / character.maxMp) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Monster Card */}
            <div className="bg-slate-950 p-4 rounded-xl border border-red-950 flex flex-col items-center text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-red-950/80 border border-red-500/60 flex items-center justify-center text-3xl shadow-lg animate-pulse">
                {monster.avatar}
              </div>
              <div>
                <div className="text-sm font-bold text-red-300">{monster.name}</div>
                <div className="text-[10px] text-red-400">{monster.csTopic}</div>
              </div>

              {/* Monster HP Bar */}
              <div className="w-full space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300 font-mono">
                  <span>Boss HP</span>
                  <span className="text-red-400 font-bold">{monsterHp}/{monster.maxHp}</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-600 transition-all duration-300"
                    style={{ width: `${Math.max(0, (monsterHp / monster.maxHp) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="text-[10px] text-slate-400 italic">
                Weakness: <strong className="text-amber-300">{monster.weakness}</strong>
              </div>
            </div>
          </div>

          {/* Combat Log */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 h-28 overflow-y-auto font-mono text-xs space-y-1">
            {combatLogs.map((log, index) => (
              <div key={index} className="text-slate-300 leading-tight">
                {log}
              </div>
            ))}
          </div>

          {/* Action Toolbar */}
          <div className="grid grid-cols-3 gap-2">
            <button
              disabled={isTurnProcessing || isVictory || isDefeated}
              onClick={handlePlayerAttack}
              className="py-2.5 px-3 bg-red-600 hover:bg-red-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-600/20 flex flex-col items-center justify-center gap-1"
            >
              <Swords className="w-4 h-4" />
              <span>Logic Attack</span>
            </button>

            <button
              disabled={isTurnProcessing || isVictory || isDefeated || playerMp < 20}
              onClick={handleCastSpell}
              className="py-2.5 px-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20 flex flex-col items-center justify-center gap-1"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Pioneer Spell (20 MP)</span>
            </button>

            <button
              disabled={isTurnProcessing || isVictory || isDefeated}
              onClick={handleHealPotion}
              className="py-2.5 px-3 bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-700/20 flex flex-col items-center justify-center gap-1"
            >
              <Heart className="w-4 h-4 text-rose-300" />
              <span>Use Potion</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            {isVictory && <span className="text-emerald-400 font-bold">🎉 Bug Cleared! Claim XP & Loot!</span>}
            {isDefeated && <span className="text-rose-400 font-bold">⚠️ Subroutine Crashed! Retreat to safe tile.</span>}
          </div>
          <div>
            {isVictory ? (
              <button
                onClick={handleClaimVictory}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30"
              >
                Claim Rewards & Continue
              </button>
            ) : isDefeated ? (
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold"
              >
                Retreat & Heal
              </button>
            ) : (
              <button
                onClick={onClose}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
              >
                Flee
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
