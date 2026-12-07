import React from 'react';
import {
  AlertCircle,
  School,
  CloudLightning,
  Settings,
  Key,
  Loader2,
  Mail,
  Lock,
  User,
} from 'lucide-react';
import { StudentProfileData } from './useStudentProfileData';

export function AuthGate({ data }: { data: StudentProfileData }) {
  const {
    authTab, setAuthTab,
    handleStudentLoginSubmit, loginError, classCode, setClassCode, nickname, setNickname, loginLoading,
    handleTeacherAuthSubmit, teacherError, isRegistering, setIsRegistering, teacherName, setTeacherName,
    teacherEmail, setTeacherEmail, teacherPassword, setTeacherPassword, teacherLoading, setTeacherError,
    onResetEverything,
  } = data;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-12 lg:col-span-8 space-y-4">

        <div className="flex bg-[#0c0c0e] p-1 border border-white/10 rounded-sm">
          <button
            type="button"
            onClick={() => setAuthTab('student')}
            className={`flex-1 text-center py-2.5 text-xs font-black uppercase tracking-wider transition duration-150 cursor-pointer ${
              authTab === 'student' ? 'bg-[#39ff14] text-black' : 'text-white/60 hover:text-white'
            }`}
          >
            Cadet Login
          </button>
          <button
            type="button"
            onClick={() => setAuthTab('teacher')}
            className={`flex-1 text-center py-2.5 text-xs font-black uppercase tracking-wider transition duration-150 cursor-pointer ${
              authTab === 'teacher' ? 'bg-[#39ff14] text-black' : 'text-white/60 hover:text-white'
            }`}
          >
            Teacher Portal
          </button>
        </div>

        {authTab === 'student' ? (
          <form onSubmit={handleStudentLoginSubmit} className="bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-5">
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-[#39ff14] pb-2 border-b border-white/10 flex items-center gap-2">
                <School size={16} />
                CADET WORKSTATION SIGN-IN
              </h3>
              <p className="text-xs text-white/60 leading-relaxed mt-2 font-mono">
                Type your classroom code and chosen nickname to retrieve your robot models and medals.
              </p>
            </div>

            {loginError && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-sm text-xs font-mono flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest font-mono">
                  Classroom Code
                </label>
                <input
                  type="text"
                  required
                  value={classCode}
                  onChange={(e) => setClassCode(e.target.value)}
                  maxLength={10}
                  placeholder="e.g. ALPHA7 or SANDBOX"
                  className="w-full bg-[#111114] border border-white/10 rounded-sm p-3 text-xs text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-[#39ff14] font-mono tracking-widest uppercase"
                />
                <span className="text-[9px] text-white/30 font-mono block mt-1 uppercase">
                  Default codes: ALPHA7, BETA7, ROBO8, LOGIC, SANDBOX
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest font-mono">
                  Your Nickname
                </label>
                <input
                  type="text"
                  required
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={20}
                  placeholder="e.g. PixelCoder"
                  className="w-full bg-[#111114] border border-white/10 rounded-sm p-3 text-xs text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-[#39ff14] font-mono tracking-wide"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-[#39ff14] hover:bg-white text-black font-black py-3.5 px-6 rounded-sm text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition duration-150 cursor-pointer shadow-[0_0_15px_rgba(57,255,20,0.15)]"
            >
              {loginLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  LOADING CLASS PROFILE...
                </>
              ) : (
                <>
                  <Key size={14} />
                  ENTER WORKSTATION
                </>
              )}
            </button>

            <div className="p-4 bg-[#111114] border border-white/5 rounded-sm space-y-2 font-mono text-[11px] text-white/50 leading-relaxed uppercase">
              <span className="font-extrabold text-[#39ff14] block">How to return / log back in:</span>
              <p>
                Once registered, your progress is saved securely in the cloud under your nickname. To resume your workstation from any machine, simply enter the <strong className="text-white font-bold">exact same Classroom Code</strong> and the <strong className="text-white font-bold">exact same Nickname</strong> you used when registering. You will immediately sync back to your robot models and scoreboard medals!
              </p>
            </div>
          </form>
        ) : (
          <form onSubmit={handleTeacherAuthSubmit} className="bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-5">
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-[#39ff14] pb-2 border-b border-white/10 flex items-center gap-2">
                <School size={16} />
                {isRegistering ? 'TEACHER ACCOUNT REGISTRATION' : 'TEACHER CONSOLE ACCESS'}
              </h3>
              <p className="text-xs text-white/60 leading-relaxed mt-2 font-mono">
                {isRegistering
                  ? 'Create an official educator profile to design dynamic classrooms, distribute join codes, and monitor teams.'
                  : 'Sign in with your registered school email to create teams, classes, and view student progress.'
                }
              </p>
            </div>

            {teacherError && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-sm text-xs font-mono flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{teacherError}</span>
              </div>
            )}

            {isRegistering && (
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest font-mono">
                  Instructor Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required={isRegistering}
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="e.g. Dr. Ada Lovelace"
                    className="w-full bg-[#111114] border border-white/10 rounded-sm p-3 pl-10 text-xs text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-[#39ff14] font-mono"
                  />
                  <User size={14} className="absolute left-3.5 top-3.5 text-white/30" />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest font-mono">
                  School Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={teacherEmail}
                    onChange={(e) => setTeacherEmail(e.target.value)}
                    placeholder="teacher@school.edu"
                    className="w-full bg-[#111114] border border-white/10 rounded-sm p-3 pl-10 text-xs text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-[#39ff14] font-mono"
                  />
                  <Mail size={14} className="absolute left-3.5 top-3.5 text-white/30" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest font-mono">
                  Secret Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={teacherPassword}
                    onChange={(e) => setTeacherPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#111114] border border-white/10 rounded-sm p-3 pl-10 text-xs text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-[#39ff14] font-mono"
                  />
                  <Lock size={14} className="absolute left-3.5 top-3.5 text-white/30" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={teacherLoading}
              className="w-full bg-[#39ff14] hover:bg-white text-black font-black py-3.5 px-6 rounded-sm text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition duration-150 cursor-pointer shadow-[0_0_15px_rgba(57,255,20,0.15)]"
            >
              {teacherLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  AUTHENTICATING TEACHER CONSOLE...
                </>
              ) : (
                <>
                  <Key size={14} />
                  {isRegistering ? 'CREATE TEACHER ACCOUNT' : 'ENTER TEACHER CONSOLE'}
                </>
              )}
            </button>

            <div className="text-center pt-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setTeacherError(null);
                }}
                className="text-[#39ff14]/80 hover:text-[#39ff14] underline cursor-pointer"
              >
                {isRegistering
                  ? 'Already have an Instructor account? Sign In here'
                  : 'Need a new Instructor workstation? Register here'
                }
              </button>
            </div>
          </form>
        )}

      </div>

      <div className="md:col-span-12 lg:col-span-4 bg-[#0c0c0e] border border-white/10 rounded-sm p-6 space-y-5">
        <h4 className="text-xs font-black uppercase tracking-widest text-white border-b border-white/10 pb-2 flex items-center gap-2">
          <CloudLightning size={14} className="text-[#39ff14]" />
          CLOUD SAVING BENCHMARKS
        </h4>

        <ul className="space-y-4 font-mono text-xs text-white/70">
          <li className="flex items-start gap-2.5">
            <span className="text-[#39ff14] font-black">✔</span>
            <div>
              <strong className="text-white block uppercase text-[11px]">Dynamic Teams & Classrooms</strong>
              Only verified Teacher accounts can establish dynamic learning sectors, preventing students from messing up school structures.
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="text-[#39ff14] font-black">✔</span>
            <div>
              <strong className="text-white block uppercase text-[11px]">Automated Nickname Join</strong>
              Students join classes anonymously with a secure custom join code, avoiding complex credentials.
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="text-[#39ff14] font-black">✔</span>
            <div>
              <strong className="text-white block uppercase text-[11px]">Academic Progress Sync</strong>
              All robot presets, lab challenge completions, and points sync instantly to school leaderboards.
            </div>
          </li>
        </ul>

        <div className="bg-[#111114] border border-red-500/20 rounded-sm p-5 space-y-3.5 shadow-[0_0_15px_rgba(239,68,68,0.02)] mt-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-red-500 border-b border-white/10 pb-2 flex items-center gap-2">
            <Settings size={14} className="text-red-500 animate-spin-slow" />
            SYSTEM PURGE OVERRIDE
          </h4>
          <p className="text-[10px] font-mono text-white/50 leading-relaxed uppercase">
            Perform a factory override to wipe all custom code configurations, reset lab medals, and clear cached storage.
          </p>
          <button
            type="button"
            onClick={onResetEverything}
            className="w-full bg-red-600/10 hover:bg-red-600 border border-red-500/20 text-red-400 hover:text-white font-black py-2.5 px-3 rounded-sm text-[10px] font-mono uppercase tracking-wider transition duration-150 cursor-pointer flex items-center justify-center gap-2"
          >
            Clear & Reset Everything
          </button>
        </div>
      </div>
    </div>
  );
}
