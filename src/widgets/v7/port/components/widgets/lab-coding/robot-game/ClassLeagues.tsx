import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { db } from '../../../../lib/firebase';
import { collection, doc, setDoc, updateDoc, onSnapshot, getDoc } from 'firebase/firestore';
import { RobotConfig } from './types';
import { RobotGameProfile, ClassroomCode, SquadTeam } from './student-profile/robotGameProfileTypes';
import { Trophy, Users, Shield, Award, Plus, Sparkles, Check, ChevronRight } from 'lucide-react';
import { getErrorMessage } from '../../../../utils/errors';

interface ClassLeaguesProps {
  user: User | null;
  profile: RobotGameProfile | null;
  roster: RobotConfig[];
}

export function ClassLeagues({ user, profile, roster }: ClassLeaguesProps) {
  const [profiles, setProfiles] = useState<RobotGameProfile[]>([]);
  const [classroomCodes, setClassroomCodes] = useState<ClassroomCode[]>([]);
  const [selectedClassCode, setSelectedClassCode] = useState<string>('ALL');
  
  const [newTeamName, setNewTeamName] = useState('');
  const [selectedRobotId, setSelectedRobotId] = useState(roster[0]?.id || '');
  const [creatingTeam, setCreatingTeam] = useState(false);

  const hideDefaultSectors = profile?.hideDefaultSectors || false;

  const DEFAULT_SECTORS = [
    { code: 'ALPHA7', className: 'Downe House School' },
    { code: 'BETA7', className: 'Year 7 STEM Beta' },
    { code: 'LAB8', className: 'Year 8 Robotics Lab' },
    { code: 'ROBO8', className: 'Year 8 Robotics Lab' },
    { code: 'LOGIC', className: 'Advanced Logic Club' },
    { code: 'SANDBOX', className: 'Free Coding Sandbox' }
  ];

  useEffect(() => {
    if (roster.length > 0 && !roster.some(r => r.id === selectedRobotId)) {
      setSelectedRobotId(roster[0].id);
    }
  }, [roster, selectedRobotId]);

  useEffect(() => {
    const unsubProfiles = onSnapshot(collection(db, 'profiles'), (snap) => {
      const seen = new Map<string, RobotGameProfile>();
      const extra: RobotGameProfile[] = [];

      snap.forEach((d) => {
        const data = d.data() as RobotGameProfile;
        if (data.role === 'teacher') return;
        
        if (data.classCode) {
          const key = `${data.classCode.toLowerCase()}_${(data.displayName || '').toLowerCase().trim()}`;
          const existing = seen.get(key);
          if (!existing || (data.updatedAt || '') > (existing.updatedAt || '') || (data.totalScore || 0) > (existing.totalScore || 0)) {
            seen.set(key, data);
          }
        } else {
          extra.push(data);
        }
      });
      
      const deDuplicated = Array.from(seen.values()).concat(extra);
      setProfiles(deDuplicated);
    }, (err) => {
      console.error("Failed to fetch class profiles:", err);
    });

    const unsubCodes = onSnapshot(collection(db, 'classroom_codes'), (snap) => {
      const list: ClassroomCode[] = [];
      snap.forEach((d) => {
        list.push(d.data() as ClassroomCode);
      });
      setClassroomCodes(list);
    }, (err) => {
      console.error("Failed to fetch classroom codes:", err);
    });

    return () => {
      unsubProfiles();
      unsubCodes();
    };
  }, []);

  const allClassroomsMap = new Map<string, string>();
  if (!hideDefaultSectors) {
    DEFAULT_SECTORS.forEach(s => allClassroomsMap.set(s.code, s.className));
  }
  classroomCodes.forEach(c => allClassroomsMap.set(c.code, c.className));
  // A real class's students now land here automatically with classCode set
  // to their real main-app classId (see mainAppIdentity.ts) — there's no
  // "create a classroom" step for a teacher to take, so that class has no
  // classroom_codes doc until someone forms a Battle Squad in it. Without
  // this, the Filter Sector dropdown simply wouldn't list it at all until
  // then, even though its students already appear on the leaderboard.
  profiles.forEach(p => {
    if (p.classCode && !allClassroomsMap.has(p.classCode)) {
      allClassroomsMap.set(p.classCode, p.className || p.classCode);
    }
  });

  const allClassrooms = Array.from(allClassroomsMap.entries()).map(([code, className]) => ({ code, className }));

  const filteredProfiles = profiles.filter(p => {
    if (hideDefaultSectors && ['ALPHA7', 'BETA7', 'LAB8', 'ROBO8', 'LOGIC', 'SANDBOX'].includes((p.classCode || '').toUpperCase())) {
      return false;
    }
    if (selectedClassCode === 'ALL') return true;
    return (p.classCode || '').toUpperCase() === selectedClassCode.toUpperCase();
  });

  filteredProfiles.sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));

  const currentClassroomCode = profile?.classCode || 'SANDBOX';
  const matchingClassroomDoc = classroomCodes.find(c => c.code.toUpperCase() === currentClassroomCode.toUpperCase());
  const teams = matchingClassroomDoc?.teams || [];

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await window.showAlert('CADET AUTH REQUIRED', 'You must be signed in with a Cadet Nickname & Classroom Code to create a team.', 'error');
      return;
    }
    const name = newTeamName.trim();
    if (!name) return;

    setCreatingTeam(true);
    try {
      const classCode = profile?.classCode || 'SANDBOX';
      const codeRef = doc(db, 'classroom_codes', classCode);
      const snap = await getDoc(codeRef);

      let existingTeams = [];
      let resolvedClassName = profile?.className || 'Sandbox Classroom';

      if (snap.exists()) {
        const data = snap.data();
        existingTeams = data.teams || [];
        resolvedClassName = data.className || resolvedClassName;
      } else {
        await setDoc(codeRef, {
          code: classCode,
          className: resolvedClassName,
          createdAt: new Date().toISOString()
        }, { merge: true });
      }

      const newTeam = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        creatorUid: user.uid,
        creatorName: profile?.displayName || 'Cadet',
        robotId: selectedRobotId,
        memberUids: [user.uid],
        wins: 0,
        createdAt: new Date().toISOString()
      };

      await updateDoc(codeRef, {
        teams: [...existingTeams, newTeam]
      });

      setNewTeamName('');
      await window.showAlert('SQUAD CREATED SUCCESSFULLY', `Squad "${name}" created successfully in classroom ${classCode}!`, 'success');
    } catch (err) {
      console.error("Failed to create squad:", err);
      await window.showAlert('SQUAD CREATION FAILURE', `Failed to create squad: ${getErrorMessage(err)}`, 'error');
    } finally {
      setCreatingTeam(false);
    }
  };

  const handleJoinTeam = async (teamId: string) => {
    if (!user) {
      await window.showAlert('CADET AUTH REQUIRED', 'You must be signed in with a Cadet Nickname to join a squad.', 'error');
      return;
    }
    try {
      const classCode = profile?.classCode || 'SANDBOX';
      const codeRef = doc(db, 'classroom_codes', classCode);
      const snap = await getDoc(codeRef);

      if (!snap.exists()) return;
      const data = snap.data();
      const existingTeams = data.teams || [];

      const updatedTeams = existingTeams.map((t: SquadTeam) => {
        if (t.id === teamId) {
          const members = t.memberUids || [];
          if (!members.includes(user.uid)) {
            return { ...t, memberUids: [...members, user.uid] };
          }
        }
        return t;
      });

      await updateDoc(codeRef, {
        teams: updatedTeams
      });

      await window.showAlert('SQUAD JOIN SUCCESS', 'Joined squad successfully!', 'success');
    } catch (err) {
      console.error("Failed to join team:", err);
      await window.showAlert('SQUAD JOIN FAILURE', `Failed to join squad: ${getErrorMessage(err)}`, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 bg-[#0c0c0e] border border-white/10 rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#39ff14]/5 blur-3xl pointer-events-none rounded-full" />
        
        <div>
          <span className="text-[10px] font-mono text-[#39ff14] font-black uppercase tracking-widest block">
            CLOUD LEADERBOARD & CLASS TOURNAMENTS
          </span>
          <h2 className="text-xl font-black italic tracking-tighter text-white uppercase mt-1">
            CLASSROOM LEAGUES & BATTLE SQUADS
          </h2>
          <p className="text-[11px] font-mono text-white/50 uppercase tracking-tight mt-0.5">
            Compare cadet scores across school classrooms, join collaborative robot squads, and climb the leaderboard!
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-mono text-white/40 uppercase">Filter Sector:</span>
          <select
            id="league-sector-filter"
            value={selectedClassCode}
            onChange={(e) => setSelectedClassCode(e.target.value)}
            className="bg-[#111114] border border-white/10 text-xs font-mono text-[#39ff14] px-3 py-2 rounded-sm focus:outline-none uppercase font-bold cursor-pointer"
          >
            <option value="ALL">🌐 All Sectors (Global)</option>
            {allClassrooms.map(c => (
              <option key={c.code} value={c.code}>
                {c.className} [{c.code}]
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#39ff14] flex items-center gap-2">
                <Trophy size={16} />
                LEADERBOARD // TOP CADETS
              </h3>
              <span className="text-[10px] font-mono text-white/40 uppercase">
                {filteredProfiles.length} CADETS RANKED
              </span>
            </div>

            <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
              {filteredProfiles.length === 0 ? (
                <div className="p-8 text-center text-white/40 font-mono text-xs border border-white/5 rounded-sm uppercase">
                  No cadet profiles found in this sector yet. Join using your classroom code to appear on the leaderboard!
                </div>
              ) : (
                filteredProfiles.map((p, idx) => {
                  const isCurrentCadet = user && p.uid === user.uid;

                  return (
                    <div
                      key={p.uid || idx}
                      className={`p-3.5 rounded-sm border flex items-center justify-between font-mono text-xs transition ${
                        isCurrentCadet
                          ? 'bg-[#39ff14]/10 border-[#39ff14]/40 shadow-[0_0_15px_rgba(57,255,20,0.1)]'
                          : 'bg-[#111114] border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-sm flex items-center justify-center font-black text-[11px] ${
                          idx === 0 ? 'bg-amber-400 text-black shadow-[0_0_10px_rgba(251,191,36,0.4)]' :
                          idx === 1 ? 'bg-slate-300 text-black' :
                          idx === 2 ? 'bg-amber-700 text-white' :
                          'bg-white/5 text-white/50 border border-white/10'
                        }`}>
                          {idx + 1}
                        </span>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-white uppercase tracking-tight">
                              {p.displayName || 'Anonymous Cadet'}
                            </span>
                            {isCurrentCadet && (
                              <span className="text-[8px] bg-[#39ff14]/20 text-[#39ff14] px-1.5 py-0.5 rounded-sm font-black">
                                YOU
                              </span>
                            )}
                          </div>
                          <span className="text-[9px] text-white/40 uppercase">
                            SECTOR: {p.className || p.classCode || 'Sandbox'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-[9px] text-white/40 block uppercase">SCORE</span>
                          <span className="font-black text-[#39ff14] text-sm">
                            {p.totalScore || 0} PTS
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-5">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#39ff14] pb-2 border-b border-white/10 flex items-center gap-2">
              <Users size={16} />
              BATTLE SQUADS // TEAM TOURNAMENTS
            </h3>

            <p className="text-xs text-white/60 font-mono leading-relaxed">
              Form or join a combat squad with classmates in your sector (<span className="text-[#39ff14] uppercase">{profile?.classCode || 'SANDBOX'}</span>) to pool robot battle victories!
            </p>

            <form onSubmit={handleCreateTeam} className="space-y-3 pt-2 border-t border-white/10">
              <span className="text-[10px] font-mono font-black text-white/40 uppercase tracking-widest block">
                ESTABLISH NEW SQUAD
              </span>

              <div className="space-y-2">
                <input
                  type="text"
                  required
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  maxLength={20}
                  placeholder="e.g. Cyber Ninjas"
                  className="w-full bg-[#111114] border border-white/10 rounded-sm p-2.5 text-xs text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-[#39ff14] font-mono"
                />

                <div className="flex gap-2">
                  <select
                    id="squad-robot-select"
                    value={selectedRobotId}
                    onChange={(e) => setSelectedRobotId(e.target.value)}
                    className="flex-1 bg-[#111114] border border-white/10 text-xs font-mono text-white/90 p-2.5 rounded-sm focus:outline-none uppercase font-bold"
                  >
                    {roster.map(r => (
                      <option key={r.id} value={r.id}>
                        🤖 {r.name} ({r.chassis})
                      </option>
                    ))}
                  </select>

                  <button
                    type="submit"
                    disabled={creatingTeam || !user}
                    className="bg-[#39ff14] hover:bg-white text-black font-black px-4 py-2 rounded-sm text-xs uppercase tracking-wider transition duration-150 cursor-pointer shadow-[0_0_10px_rgba(57,255,20,0.15)] disabled:opacity-30"
                  >
                    Create Squad
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-3 pt-4 border-t border-white/10">
              <span className="text-[10px] font-mono font-black text-white/40 uppercase tracking-widest block">
                ACTIVE SQUADS IN YOUR SECTOR ({profile?.classCode || 'SANDBOX'})
              </span>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {teams.length === 0 ? (
                  <div className="p-4 text-center text-white/30 border border-white/5 rounded-sm uppercase font-mono text-xs">
                    No active squads in this classroom yet. Create the first one above!
                  </div>
                ) : (
                  teams.map((team) => {
                    const isMember = user && (team.memberUids || []).includes(user.uid);

                    return (
                      <div key={team.id} className="p-3 bg-[#111114] border border-white/10 rounded-sm space-y-2 font-mono">
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-white text-xs uppercase tracking-tight">
                            🛡 {team.name}
                          </span>
                          <span className="text-[9px] text-[#39ff14] bg-[#39ff14]/10 px-2 py-0.5 rounded-sm font-bold">
                            {(team.memberUids || []).length} MEMBERS
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-white/40">
                          <span>FOUNDER: {team.creatorName}</span>
                          {isMember ? (
                            <span className="text-[#39ff14] font-black uppercase flex items-center gap-1">
                              <Check size={11} /> MEMBER
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleJoinTeam(team.id)}
                              className="bg-white/10 hover:bg-[#39ff14] hover:text-black text-white px-2.5 py-1 rounded-sm text-[9px] font-black uppercase transition cursor-pointer"
                            >
                              Join Squad
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
