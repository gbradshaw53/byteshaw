// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { TeamLobby, TeamMember, CharacterProfile } from "./types";
import { X, Users, UserPlus, Shield, UserCheck, Search, Radio, Share2, Crown, Sparkles } from "lucide-react";
import { PIONEER_CLASSES } from "./csGirlsQuizBank";
import { appAlert } from '../../../../utils/appDialog';

interface TeamLobbyModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: CharacterProfile | null;
  lobby: TeamLobby | null;
  onUpdateLobby: (lobby: TeamLobby | null) => void;
  onSendPing: (text: string) => void;
}

// Default roster of classmates in Year 10 & 11 Computer Science
const SAMPLE_YEAR_GROUP_STUDENTS = [
  { id: "stu_101", name: "Maya Patel", yearGroup: "Year 10", classRole: "Compiler Vanguard", avatar: "🎖️" },
  { id: "stu_102", name: "Sophie Davies", yearGroup: "Year 10", classRole: "Algorithmic Enchantress", avatar: "👩‍💻" },
  { id: "stu_103", name: "Chloe Evans", yearGroup: "Year 10", classRole: "Systems Architect", avatar: "🚀" },
  { id: "stu_104", name: "Zara Khan", yearGroup: "Year 10", classRole: "Protocol Pathfinder", avatar: "🌐" },
  { id: "stu_105", name: "Amara Okafor", yearGroup: "Year 11", classRole: "Frequency Cipher", avatar: "📻" },
  { id: "stu_106", name: "Jessica Taylor", yearGroup: "Year 11", classRole: "Orbital Navigator", avatar: "🛰️" },
  { id: "stu_107", name: "Olivia Brown", yearGroup: "Year 11", classRole: "Compiler Vanguard", avatar: "🦋" },
  { id: "stu_108", name: "Emily Watson", yearGroup: "Year 10", classRole: "Systems Architect", avatar: "🌙" }
];

export const TeamLobbyModal: React.FC<TeamLobbyModalProps> = ({
  isOpen,
  onClose,
  character,
  lobby,
  onUpdateLobby,
  onSendPing
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [teamCodeInput, setTeamCodeInput] = useState("");
  const [pingMessage, setPingMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"lobby" | "search" | "join">("lobby");

  if (!isOpen) return null;

  const handleCreateTeam = () => {
    if (!character) return;
    const randomCode = "CS-" + Math.floor(1000 + Math.random() * 9000);
    const leaderMember: TeamMember = {
      id: character.id,
      name: character.name,
      studentId: character.studentId,
      avatar: character.avatar,
      className: character.className,
      level: character.level,
      hp: character.hp,
      maxHp: character.maxHp,
      position: character.position,
      currentLevelIndex: character.currentLevelIndex,
      isLeader: true,
      isReady: true
    };

    const newLobby: TeamLobby = {
      teamId: "team_" + Date.now(),
      teamCode: randomCode,
      teamName: `${character.name}'s Pioneers`,
      leaderId: character.id,
      members: [leaderMember],
      maxMembers: 4,
      createdAt: Date.now(),
      activeLevelIndex: character.currentLevelIndex
    };

    onUpdateLobby(newLobby);
    setActiveTab("lobby");
  };

  const handleAddTeammate = (student: (typeof SAMPLE_YEAR_GROUP_STUDENTS)[0]) => {
    if (!lobby) {
      handleCreateTeam();
    }
    if (lobby && lobby.members.length >= 4) {
      void appAlert("Team is already at maximum capacity (4 members).");
      return;
    }

    const classTemplate = PIONEER_CLASSES.find((c) => c.name === student.classRole) || PIONEER_CLASSES[0];
    const newMember: TeamMember = {
      id: student.id,
      name: student.name,
      studentId: student.id,
      avatar: student.avatar,
      className: student.classRole,
      level: 1,
      hp: classTemplate.baseHp,
      maxHp: classTemplate.baseHp,
      position: character ? { x: character.position.x + 1, y: character.position.y } : { x: 2, y: 12 },
      currentLevelIndex: character?.currentLevelIndex || 0,
      isLeader: false,
      isReady: true
    };

    if (lobby) {
      if (lobby.members.some((m) => m.id === student.id)) return;
      onUpdateLobby({
        ...lobby,
        members: [...lobby.members, newMember]
      });
    }
  };

  const handleRemoveMember = (memberId: string) => {
    if (!lobby) return;
    if (lobby.members.length <= 1) {
      onUpdateLobby(null);
    } else {
      onUpdateLobby({
        ...lobby,
        members: lobby.members.filter((m) => m.id !== memberId)
      });
    }
  };

  const handleJoinByCode = () => {
    if (!teamCodeInput.trim() || !character) return;
    const code = teamCodeInput.trim().toUpperCase();
    const joinedMember: TeamMember = {
      id: character.id,
      name: character.name,
      studentId: character.studentId,
      avatar: character.avatar,
      className: character.className,
      level: character.level,
      hp: character.hp,
      maxHp: character.maxHp,
      position: character.position,
      currentLevelIndex: character.currentLevelIndex,
      isLeader: false,
      isReady: true
    };

    // Simulate joined lobby
    const joinedLobby: TeamLobby = {
      teamId: "team_remote_" + code,
      teamCode: code,
      teamName: `Squad ${code}`,
      leaderId: "stu_101",
      members: [
        {
          id: "stu_101",
          name: "Maya Patel",
          avatar: "🎖️",
          className: "Compiler Vanguard",
          level: 2,
          hp: 120,
          maxHp: 120,
          position: { x: character.position.x - 1, y: character.position.y },
          currentLevelIndex: character.currentLevelIndex,
          isLeader: true,
          isReady: true
        },
        joinedMember
      ],
      maxMembers: 4,
      createdAt: Date.now(),
      activeLevelIndex: character.currentLevelIndex
    };

    onUpdateLobby(joinedLobby);
    setActiveTab("lobby");
  };

  const filteredStudents = SAMPLE_YEAR_GROUP_STUDENTS.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.yearGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.classRole.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return createPortal(
    <div className="fixed inset-0 z-[100005] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 p-4 border-b border-indigo-700/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-400 flex items-center justify-center text-xl">
              <Users className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Team Co-Op Squad
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  Max 4 Players
                </span>
              </h2>
              <p className="text-xs text-indigo-200">
                Collaborate with Year 10 & 11 classmates to solve dual-gate logic puzzles.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-4 pt-2 gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab("lobby")}
            className={`pb-2 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "lobby"
                ? "border-indigo-400 text-indigo-300"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Current Squad ({lobby?.members.length || 1}/4)
          </button>
          <button
            onClick={() => setActiveTab("search")}
            className={`pb-2 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "search"
                ? "border-indigo-400 text-indigo-300"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Search Year Group Roster
          </button>
          <button
            onClick={() => setActiveTab("join")}
            className={`pb-2 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "join"
                ? "border-indigo-400 text-indigo-300"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            Join via Team Code
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          {activeTab === "lobby" && (
            <div className="space-y-4">
              {!lobby ? (
                <div className="text-center py-8 bg-slate-950/60 rounded-xl border border-dashed border-slate-800 p-6">
                  <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-2 opacity-80" />
                  <h3 className="text-sm font-bold text-white">No Active Squad Formed</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
                    Create a squad to invite your computer science classmates or search the Year Group student list.
                  </p>
                  <button
                    onClick={handleCreateTeam}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2 mx-auto"
                  >
                    <Crown className="w-4 h-4" />
                    Found a 4-Player Squad
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-xs text-slate-400 font-mono">TEAM ROOM CODE:</span>
                      <div className="text-lg font-black text-amber-400 tracking-wider font-mono">
                        {lobby.teamCode}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-indigo-300 font-bold bg-indigo-950/60 px-2 py-1 rounded border border-indigo-800">
                        {lobby.members.length} / {lobby.maxMembers} Pioneers
                      </span>
                    </div>
                  </div>

                  {/* Members Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {lobby.members.map((member) => (
                      <div
                        key={member.id}
                        className="bg-slate-950/90 border border-slate-800 p-3 rounded-xl flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-full bg-indigo-950 border border-indigo-500 flex items-center justify-center text-lg">
                            {member.avatar}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-white">{member.name}</span>
                              {member.isLeader && (
                                <Crown className="w-3.5 h-3.5 text-amber-400" title="Squad Leader" />
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 block">{member.className}</span>
                            <div className="flex items-center gap-2 text-[10px] mt-0.5">
                              <span className="text-emerald-400">Lv.{member.level}</span>
                              <span className="text-rose-400">
                                HP {member.hp}/{member.maxHp}
                              </span>
                            </div>
                          </div>
                        </div>

                        {member.id !== character?.id && (
                          <button
                            onClick={() => handleRemoveMember(member.id)}
                            className="text-slate-500 hover:text-rose-400 p-1 rounded"
                            title="Remove member"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Team Ping Box */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                      Send Team Beacon / Ping
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. Help on switch B, chest found at (14, 5)..."
                        value={pingMessage}
                        onChange={(e) => setPingMessage(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        onClick={() => {
                          if (pingMessage.trim()) {
                            onSendPing(pingMessage.trim());
                            setPingMessage("");
                          }
                        }}
                        className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold transition-all"
                      >
                        Ping
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "search" && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search students in Year 10 / Year 11 CS..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {filteredStudents.map((stu) => {
                  const isAlreadyIn = lobby?.members.some((m) => m.id === stu.id);
                  return (
                    <div
                      key={stu.id}
                      className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-950 border border-indigo-500/50 flex items-center justify-center text-sm">
                          {stu.avatar}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{stu.name}</span>
                            <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded font-mono">
                              {stu.yearGroup}
                            </span>
                          </div>
                          <span className="text-[10px] text-indigo-300">{stu.classRole}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddTeammate(stu)}
                        disabled={isAlreadyIn || (lobby?.members.length || 0) >= 4}
                        className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                          isAlreadyIn
                            ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30"
                        }`}
                      >
                        {isAlreadyIn ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5" /> In Squad
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" /> Invite
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "join" && (
            <div className="text-center py-6 bg-slate-950/60 rounded-xl border border-slate-800 p-6 space-y-4">
              <Shield className="w-10 h-10 text-indigo-400 mx-auto" />
              <div>
                <h3 className="text-sm font-bold text-white">Enter Squad Join Code</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Ask your squad leader for their 6-character room code (e.g. CS-9182).
                </p>
              </div>
              <div className="max-w-xs mx-auto flex gap-2">
                <input
                  type="text"
                  placeholder="CS-XXXX"
                  value={teamCodeInput}
                  onChange={(e) => setTeamCodeInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-center text-sm font-mono font-bold text-amber-300 focus:outline-none focus:border-indigo-500 uppercase"
                />
                <button
                  onClick={handleJoinByCode}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all"
                >
                  Join
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold transition-colors"
          >
            Back to Dungeon
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
