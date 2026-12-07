import { useState, useEffect, FormEvent } from 'react';
import { User } from 'firebase/auth';
import { auth, db } from '../../../../../lib/firebase';
import { signOut } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';
import { RobotConfig } from '../types';
import { RobotGameProfile } from './robotGameProfileTypes';
import { useStudentAuthActions } from './useStudentAuthActions';
import { useTeacherAuthActions } from './useTeacherAuthActions';
import { useClassroomManagement } from './useClassroomManagement';

export interface StudentProfileDataProps {
  user: User | null;
  profile: RobotGameProfile | null;
  loadingAuth: boolean;
  authError: string | null;
  roster: RobotConfig[];
  completedChallenges: string[];
  onSaveProfile: (name: string, className: string, extraFields?: Record<string, any>) => Promise<{ success: boolean; error?: string }>;
  onResetEverything: () => void;
}

export function useStudentProfileData({
  user,
  profile,
  loadingAuth,
  authError,
  roster,
  completedChallenges,
  onSaveProfile,
  onResetEverything
}: StudentProfileDataProps) {
  const [displayName, setDisplayName] = useState('');
  const [localSaving, setLocalSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [authTab, setAuthTab] = useState<'student' | 'teacher'>('student');

  const [presentationClass, setPresentationClass] = useState<{ className: string; code: string } | null>(null);

  const [profiles, setProfiles] = useState<RobotGameProfile[]>([]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPresentationClass(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
    }
  }, [profile]);

  useEffect(() => {
    if (user && profile?.role === 'teacher') {
      const unsubscribe = onSnapshot(collection(db, 'profiles'), (snap) => {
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
        console.error("Failed to fetch students profiles:", err);
      });
      return () => unsubscribe();
    }
  }, [user, profile]);

  const studentAuth = useStudentAuthActions({ roster, completedChallenges });
  const teacherAuth = useTeacherAuthActions({ user });
  const classroom = useClassroomManagement({
    user, profile, profiles,
    onSaveProfile,
  });

  const handleLogout = async () => {
    const isTeacher = profile?.role === 'teacher';
    const message = isTeacher
      ? 'Are you sure you want to log out of the Teacher Portal?'
      : 'Are you sure you want to sign out? Your robots and lab medals are saved securely in the cloud!';

    const confirmed = await window.showConfirm("SIGN OUT VERIFICATION", message);
    if (confirmed) {
      await signOut(auth);
    }
  };

  const handleSubmitProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setLocalSaving(true);
    setSaveSuccess(false);

    const result = await onSaveProfile(displayName, profile.className);
    setLocalSaving(false);
    if (result.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      await window.showAlert("PROFILE SAVE ERROR", `Failed to save nickname changes: ${result.error}`, "error");
    }
  };

  return {
    user,
    profile,
    loadingAuth,
    authError,
    roster,
    completedChallenges,
    onResetEverything,

    ...studentAuth,
    ...teacherAuth,

    displayName, setDisplayName,
    localSaving,
    saveSuccess,

    authTab, setAuthTab,

    ...classroom,

    presentationClass, setPresentationClass,

    profiles,

    handleLogout,
    handleSubmitProfile,
  };
}

export type StudentProfileData = ReturnType<typeof useStudentProfileData>;
