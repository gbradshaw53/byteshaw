import React from 'react';
import { User } from 'firebase/auth';
import { RobotConfig } from './types';
import { LogOut, AlertCircle, Loader2 } from 'lucide-react';
import { useStudentProfileData } from './student-profile/useStudentProfileData';
import { RobotGameProfile } from './student-profile/robotGameProfileTypes';
import { AuthGate } from './student-profile/AuthGate';
import { TeacherDashboard } from './student-profile/TeacherDashboard';
import { StudentDashboard } from './student-profile/StudentDashboard';
import { PresentationOverlay } from './student-profile/PresentationOverlay';

interface StudentProfileProps {
  user: User | null;
  profile: RobotGameProfile | null;
  loadingAuth: boolean;
  authError: string | null;
  roster: RobotConfig[];
  completedChallenges: string[];
  onSaveProfile: (name: string, className: string, extraFields?: Record<string, any>) => Promise<{ success: boolean; error?: string }>;
  onResetEverything: () => void;
}

export function StudentProfile(props: StudentProfileProps) {
  const data = useStudentProfileData(props);
  const { user, profile, loadingAuth, authError, handleLogout } = data;

  return (
    <div className="space-y-6">
      <div className="p-6 bg-[#0c0c0e] border border-white/10 rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#39ff14]/5 blur-3xl pointer-events-none rounded-full" />

        <div>
          <span className="text-[10px] font-mono text-[#39ff14] font-black uppercase tracking-widest block font-bold">
            {profile?.role === 'teacher' ? 'CLOUD TEACHER PORTAL ACTIVE' : 'CLOUD CLASSROOM DATABASE ACTIVE // WORKSTATION AUTH'}
          </span>
          <h2 className="text-xl font-black italic tracking-tighter text-white uppercase mt-1">
            {user
              ? profile?.role === 'teacher'
                ? 'TEACHER MANAGEMENT CONSOLE // ' + (profile?.displayName || 'Educator').toUpperCase()
                : 'CADET WORKSPACE ACTIVE // ' + (profile?.className || 'SANDBOX').toUpperCase()
              : 'ACADEMIC PORTAL GATEWAY'
            }
          </h2>
          <p className="text-[11px] font-mono text-white/50 uppercase tracking-tight mt-0.5">
            {user
              ? profile?.role === 'teacher'
                ? `AUTHORIZED INSTRUCTOR : ${profile?.displayName || 'Active Teacher'} [${profile?.email}]`
                : `IDENTIFIED AS : ${profile?.displayName || 'Active Cadet'} [CODE: ${profile?.classCode || 'N/A'}]`
              : 'ENTER CLASSROOM CODE AND NICKNAME TO RETRIEVE DEPOT, OR LOG IN AS A TEACHER'
            }
          </p>
        </div>

        {user && (
          <button
            id="profile-signout-btn"
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600/10 hover:bg-red-500 hover:text-white text-red-400 border border-red-500/20 px-4 py-2.5 rounded-sm text-[10px] font-mono font-black uppercase tracking-wider transition duration-150 cursor-pointer"
          >
            <LogOut size={13} />
            {profile?.role === 'teacher' ? 'DISCONNECT INSTRUCTOR' : 'DISCONNECT CADET'}
          </button>
        )}
      </div>

      {authError && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-sm text-xs font-mono flex items-center gap-2.5">
          <AlertCircle size={16} className="shrink-0" />
          <p>{authError}</p>
        </div>
      )}

      {loadingAuth ? (
        <div className="h-64 flex flex-col justify-center items-center gap-3">
          <Loader2 className="text-[#39ff14] animate-spin" size={32} />
          <span className="text-xs font-mono text-white/40 uppercase tracking-widest">Accessing class registers...</span>
        </div>
      ) : !user ? (
        <AuthGate data={data} />
      ) : profile?.role === 'teacher' ? (
        <TeacherDashboard data={data} />
      ) : (
        <StudentDashboard data={data} />
      )}

      <PresentationOverlay data={data} />
    </div>
  );
}
