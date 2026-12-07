import React from 'react';
import {
  Loader2,
  Plus,
  Clipboard,
  Check,
  Sliders,
  Users,
  Pencil,
  Tv,
} from 'lucide-react';
import { StudentProfileData } from './useStudentProfileData';

export function TeacherDashboard({ data }: { data: StudentProfileData }) {
  const {
    handleCreateClassroom, newClassroomName, setNewClassroomName, generationLoading,
    generatedCode, handleCopyCode, copiedCode,
    profile, handleToggleHideDefaultSectors,
    teacherClassrooms, profiles,
    editingClassroomCode, setEditingClassroomCode, editingClassroomName, setEditingClassroomName,
    handleRenameClassroom, setPresentationClass, handleDeleteClassroom,
    handleRemoveStudent, handleDeleteSquad,
  } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-6">
        <form onSubmit={handleCreateClassroom} className="bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-5">
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-[#39ff14] pb-2 border-b border-white/10 flex items-center gap-2">
              <Plus size={16} />
              CREATE CLASSROOM SECTOR (TEAM)
            </h3>
            <p className="text-xs text-white/60 leading-relaxed mt-2 font-mono">
              Designate a new classroom name. The cloud reactor will generate a distinct 5-digit registration code for your pupils.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest font-mono">
              Classroom / Team Name
            </label>
            <input
              type="text"
              required
              value={newClassroomName}
              onChange={(e) => setNewClassroomName(e.target.value)}
              placeholder="e.g. Year 9 Advanced Robotics Lab"
              className="w-full bg-[#111114] border border-white/10 rounded-sm p-3 text-xs text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-[#39ff14] font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={generationLoading}
            className="w-full font-black py-3 px-6 rounded-sm text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition duration-150 bg-[#39ff14] hover:bg-white text-black cursor-pointer shadow-[0_0_15px_rgba(57,255,20,0.15)]"
          >
            {generationLoading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              'ESTABLISH CLASSROOM & CODE'
            )}
          </button>

          {generatedCode && (
            <div className="p-5 bg-[#39ff14]/5 border border-[#39ff14]/30 rounded-sm flex flex-col items-center justify-center text-center space-y-2 animate-fade-in">
              <span className="text-[10px] font-mono text-[#39ff14]/80 uppercase tracking-widest font-bold">
                NEW CLASSROOM GENERATED CLEARED
              </span>
              <div className="flex items-center gap-3">
                <span className="text-4xl font-black text-[#39ff14] tracking-widest font-mono select-all uppercase">
                  {generatedCode}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(generatedCode)}
                  className="p-2 bg-white/10 hover:bg-white/25 rounded-sm transition cursor-pointer text-white"
                  title="Copy to clipboard"
                >
                  {copiedCode === generatedCode ? <Check size={14} className="text-[#39ff14]" /> : <Clipboard size={14} />}
                </button>
              </div>
              <span className="text-[10px] font-mono text-white/40 uppercase">
                Distribute this registration code to students for instant login!
              </span>
            </div>
          )}
        </form>

        <div className="bg-[#111114] border border-white/5 rounded-sm p-5 font-mono text-[11px] text-white/40 leading-relaxed uppercase space-y-2">
          <div className="font-black text-white/65">TEACHER DIRECTIVE NOTE</div>
          <p>Your students can head to the "Cadet Login" tab, enter this registration code, and choose a nickname. They will immediately sync into your classroom and appear on the Class Leagues scoreboard.</p>
        </div>

        <div className="bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-widest text-[#39ff14] border-b border-white/10 pb-2 flex items-center gap-2">
            <Sliders size={14} />
            LEAGUE ACCESS CONTROL SETTINGS
          </h4>
          <p className="text-xs text-white/60 leading-relaxed font-mono uppercase">
            Toggle visibility of the default built-in demo year-group sectors (e.g. Downe House School, Year 7 STEM Beta, Year 8 Robotics Lab) for you and your students.
          </p>
          <div className="flex items-center justify-between bg-[#111114] p-3 rounded-sm border border-white/5">
            <div className="space-y-0.5">
              <span className="text-[10px] text-white font-mono uppercase block font-bold">HIDE DEFAULT DEMO LEAGUES</span>
              <span className="text-[9px] text-white/40 font-mono uppercase block">Only show your custom created learning sectors</span>
            </div>
            <button
              type="button"
              onClick={handleToggleHideDefaultSectors}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                profile?.hideDefaultSectors ? 'bg-[#39ff14]' : 'bg-white/10'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-black shadow ring-0 transition duration-200 ease-in-out ${
                  profile?.hideDefaultSectors ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-6">
        <div className="bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-widest text-[#39ff14] border-b border-white/10 pb-2 flex items-center justify-between">
            <span>YOUR MANAGED LEARNING SECTORS</span>
            <span className="text-[10px] font-mono text-white/40">{teacherClassrooms.length} SECTORS</span>
          </h4>

          <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
            {teacherClassrooms.length === 0 ? (
              <div className="p-8 text-center text-white/30 border border-white/5 rounded-sm uppercase font-mono text-xs leading-relaxed">
                No classroom teams established yet. Type a classroom name on the left to set up your first student roster.
              </div>
            ) : (
              <div className="space-y-2">
                {teacherClassrooms.map((item) => {
                  const registeredStudents = profiles.filter(p => p.classCode === item.code);
                  return (
                    <div key={item.code} className="p-3.5 rounded-sm border border-white/5 bg-[#111114] space-y-3">
                      <div className="flex justify-between items-start gap-4">
                        {editingClassroomCode === item.code ? (
                          <div className="flex-1 max-w-[180px]">
                            <span className="text-[10px] font-mono text-white/40 uppercase block font-bold">CLASSROOM NAME</span>
                            <div className="flex items-center gap-1 mt-1">
                              <input
                                type="text"
                                value={editingClassroomName}
                                onChange={(e) => setEditingClassroomName(e.target.value)}
                                className="bg-black/60 border border-white/20 rounded-sm px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#39ff14] font-mono w-full"
                                placeholder="Rename classroom"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => handleRenameClassroom(item.code)}
                                className="px-2 py-1 bg-[#39ff14] hover:bg-white text-black rounded-sm transition cursor-pointer text-[9px] font-black uppercase"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingClassroomCode(null)}
                                className="px-2 py-1 bg-white/5 hover:bg-white/15 text-white/80 rounded-sm transition cursor-pointer text-[9px] font-bold uppercase"
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <span className="text-[10px] font-mono text-white/40 uppercase block font-bold">CLASSROOM NAME</span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="font-black text-white text-xs uppercase tracking-tight block">{item.className}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingClassroomCode(item.code);
                                  setEditingClassroomName(item.className);
                                }}
                                className="text-white/30 hover:text-[#39ff14] transition cursor-pointer p-0.5"
                                title="Rename sector"
                              >
                                <Pencil size={11} />
                              </button>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[14px] font-black text-[#39ff14] tracking-wider font-mono select-all bg-black px-2 py-1 border border-white/10 rounded-sm uppercase">
                            {item.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(item.code)}
                            className="p-1.5 bg-white/5 hover:bg-white/15 rounded-sm border border-white/5 transition text-white/60 hover:text-white cursor-pointer"
                            title="Copy classroom code"
                          >
                            {copiedCode === item.code ? <Check size={12} className="text-[#39ff14]" /> : <Clipboard size={12} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPresentationClass({ className: item.className, code: item.code })}
                            className="p-1.5 bg-white/5 hover:bg-white/15 rounded-sm border border-white/5 transition text-white/60 hover:text-[#39ff14] cursor-pointer flex items-center justify-center"
                            title="Show Big Screen Presentation Mode"
                          >
                            <Tv size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteClassroom(item.code, item.className)}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white rounded-sm border border-red-500/20 transition text-red-400 cursor-pointer"
                            title="Dissolve classroom code & unlink pupils"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[10px] font-mono text-white/50 border-t border-white/5 pt-2 mt-1">
                        <span className="uppercase flex items-center gap-1">
                          <Users size={11} className="text-[#39ff14]" />
                          {registeredStudents.length} Registered Pupils
                        </span>
                        <span className="text-white/30 uppercase">
                          Created {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {registeredStudents.length > 0 && (
                        <div className="text-[9px] font-mono bg-black/40 p-2 rounded-sm border border-white/5 text-white/60 space-y-1">
                          <span className="text-white/40 block font-black uppercase">Pupil Registries:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {registeredStudents.map(p => (
                              <span key={p.uid} className="bg-white/5 border border-white/5 px-1.5 py-0.5 rounded-sm text-white/80 flex items-center gap-1 shrink-0">
                                <span>{p.displayName}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveStudent(p.uid, p.displayName, item.code, item.className)}
                                  className="text-red-400 hover:text-red-300 text-[10px] focus:outline-none cursor-pointer"
                                  title="Remove student from class"
                                >
                                  ✕
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {item.teams && item.teams.length > 0 && (
                        <div className="text-[9px] font-mono bg-black/40 p-2 rounded-sm border border-white/5 text-white/60 space-y-1.5">
                          <span className="text-white/45 block font-black uppercase">Registered Squads / Teams:</span>
                          <div className="grid grid-cols-1 gap-1">
                            {item.teams.map((team) => (
                              <div key={team.id} className="flex justify-between items-center bg-white/5 px-2 py-1 border border-white/5 rounded-sm">
                                <span className="text-white font-extrabold uppercase">
                                  🛡 {team.name} ({team.memberUids?.length || 0} Members)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSquad(item.code, team.id, team.name)}
                                  className="text-red-400 hover:text-red-300 text-[8px] tracking-wide font-black uppercase focus:outline-none cursor-pointer"
                                  title="Dissolve squad/team"
                                >
                                  DISSOLVE
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      </div>
    </div>
  );
}
