// Split out of RobotGameBlock.tsx (copied from CompshawV7) to keep files under 500 lines.
import React, { useState, useEffect } from 'react';
import { RobotConfig, TutorialChallenge } from './types';
import { BOT_PRESETS, TUTORIALS } from './presets';
import { WelcomeScreen } from './WelcomeScreen';
import { AudioController } from './AudioController';
import { CodeEditor } from './CodeEditor';
import { LabChallenges } from './LabChallenges';
import { Arena } from './Arena';
import { ClassLeagues } from './ClassLeagues';
import { StudentProfile } from './StudentProfile';
import { ThemedDialog } from './ThemedDialog';
import { auth, db } from '../../../../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { Cpu, BookOpen, Crosshair, Trophy, Users, User, Play, Sparkles } from 'lucide-react';
import { getErrorMessage } from '../../../../utils/errors';
import { isMainAppTeacher, getMainAppStudentIdentity } from './mainAppIdentity';
import { safeLocalStorageSet, safeLocalStorageGet } from '../../../../utils/safeStorage';
import { portalScopedKey } from '../../../../utils/portalFamily';


export function useRobotGameBlock({ blockId, onStudentScoreChange, isFullscreen, isStandalone }) {
  const [showWelcome, setShowWelcome] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'editor' | 'lab' | 'arena' | 'leagues' | 'profile'>('editor');
  
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [roster, setRoster] = useState<RobotConfig[]>(BOT_PRESETS);
  const [selectedRobotId, setSelectedRobotId] = useState<string>(BOT_PRESETS[0].id);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<TutorialChallenge | null>(null);

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'alert' | 'confirm';
    severity?: 'info' | 'error' | 'success';
    resolve?: (confirmed: boolean) => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'alert',
    severity: 'info',
  });

  useEffect(() => {
    window.showAlert = (title: string, message: string, severity: 'info' | 'error' | 'success' = 'info') => {
      return new Promise<void>((resolve) => {
        setDialogState({
          isOpen: true,
          title,
          message,
          type: 'alert',
          severity,
          resolve: () => resolve(),
        });
      });
    };

    window.showConfirm = (title: string, message: string) => {
      return new Promise<boolean>((resolve) => {
        setDialogState({
          isOpen: true,
          title,
          message,
          type: 'confirm',
          severity: 'info',
          resolve: (confirmed) => resolve(confirmed),
        });
      });
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setLoadingAuth(true);
      setAuthError(null);

      if (firebaseUser) {
        try {
          const profileRef = doc(db, 'profiles', firebaseUser.uid);
          const profileSnap = await getDoc(profileRef);

          if (profileSnap.exists()) {
            const data = profileSnap.data();
            // A teacher who's already logged into the main app is signed
            // into this same shared Firebase Auth session — if an earlier
            // visit (before this check existed, or before they were made a
            // teacher) left their profile defaulted to role: 'student',
            // correct it now rather than leaving them stuck as a cadet.
            // Only ever upgrades student -> teacher, never the reverse, so
            // a transient lookup failure can't strip a real teacher's role.
            if (data.role !== 'teacher' && await isMainAppTeacher()) {
              data.role = 'teacher';
              updateDoc(profileRef, { role: 'teacher', updatedAt: new Date().toISOString() }).catch(() => {});
            } else if (data.role !== 'teacher' && (!data.classCode || data.classCode === 'SANDBOX')) {
              // Same idea, for a student: a profile created before this
              // bridge existed (or before they'd logged into the main app
              // on this device) is stuck in the generic Sandbox sector —
              // only backfills while it's still the untouched default, so
              // a class/name a student or teacher has since set manually
              // is never silently overwritten.
              const mainAppStudent = await getMainAppStudentIdentity(firebaseUser.uid);
              if (mainAppStudent) {
                data.classCode = mainAppStudent.classId;
                data.className = mainAppStudent.className;
                if (!data.displayName || data.displayName === 'Cadet') data.displayName = mainAppStudent.displayName;
                updateDoc(profileRef, { classCode: data.classCode, className: data.className, displayName: data.displayName, updatedAt: new Date().toISOString() }).catch(() => {});
              }
            }
            setProfile(data);
            if (data.robots && Array.isArray(data.robots) && data.robots.length > 0) {
              setRoster(data.robots);
              setSelectedRobotId(data.robots[0].id);
            }
            if (data.completedChallenges && Array.isArray(data.completedChallenges)) {
              setCompletedChallenges(data.completedChallenges);
            }
          } else {
            // Same idea for a brand-new profile: a teacher signed in via
            // the main app's own login should land straight in the Teacher
            // Dashboard, never the separate "Classroom Login" cadet flow.
            const mainAppTeacher = await isMainAppTeacher();
            const mainAppStudent = !mainAppTeacher ? await getMainAppStudentIdentity(firebaseUser.uid) : null;
            const newProfile = {
              uid: firebaseUser.uid,
              role: mainAppTeacher ? 'teacher' : 'student',
              displayName: mainAppStudent?.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Cadet'),
              classCode: mainAppStudent?.classId || 'SANDBOX',
              className: mainAppStudent?.className || 'Free Coding Sandbox',
              robots: BOT_PRESETS,
              completedChallenges: [],
              totalScore: 0,
              matchesPlayed: 0,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            await setDoc(profileRef, newProfile);
            setProfile(newProfile);
          }
        } catch (err) {
          console.error("Failed to load profile:", err);
          setAuthError(getErrorMessage(err));
        }
      } else {
        setProfile(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const profileRef = doc(db, 'profiles', user.uid);
    const unsubscribe = onSnapshot(profileRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setProfile(data);
        if (data.robots && Array.isArray(data.robots)) {
          setRoster(data.robots);
        }
        if (data.completedChallenges && Array.isArray(data.completedChallenges)) {
          setCompletedChallenges(data.completedChallenges);
        }
      }
    }, (err) => {
      console.error("Profile sync error:", err);
    });
    return () => unsubscribe();
  }, [user]);

  const saveToCloud = async (newRoster: RobotConfig[], newChallenges: string[], scoreDelta = 0) => {
    setRoster(newRoster);
    setCompletedChallenges(newChallenges);

    if (user) {
      try {
        const profileRef = doc(db, 'profiles', user.uid);
        const currentScore = profile?.totalScore || 0;
        const newTotalScore = currentScore + scoreDelta;

        await updateDoc(profileRef, {
          robots: newRoster,
          completedChallenges: newChallenges,
          totalScore: newTotalScore,
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        console.error("Failed to save to cloud:", err);
      }
    }
  };

  const handleUpdateRobot = (updated: RobotConfig) => {
    const updatedRoster = roster.map(r => r.id === updated.id ? updated : r);
    saveToCloud(updatedRoster, completedChallenges);
  };

  const handleCompleteChallenge = (challengeId: string) => {
    if (!completedChallenges.includes(challengeId)) {
      const updated = [...completedChallenges, challengeId];
      saveToCloud(roster, updated, 50);
      window.showAlert('CHALLENGE CLEARED! 🏅', `Successfully cleared challenge! +50 points added to your score.`, 'success');
      
      if (onStudentScoreChange && blockId) {
        const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
        const userKey = loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
        const storageKey = portalScopedKey(`cs_completed_blocks_${userKey}`);
        const savedBlocks = safeLocalStorageGet(storageKey);
        const parsedBlocks = savedBlocks ? JSON.parse(savedBlocks) : {};
        
        const uniqueKey = `${blockId}_robot_${challengeId}`;
        if (!parsedBlocks[uniqueKey]) {
          parsedBlocks[uniqueKey] = true;
          safeLocalStorageSet(storageKey, JSON.stringify(parsedBlocks));
          onStudentScoreChange(15);
        }
      }
    }
  };

  const handleAddScore = (points: number) => {
    if (user) {
      saveToCloud(roster, completedChallenges, points);
    }
  };

  const handleSaveProfile = async (displayName: string, className: string, extraFields?: Record<string, any>) => {
    if (!user) return { success: false, error: 'Not signed in' };
    try {
      const profileRef = doc(db, 'profiles', user.uid);
      const updates = {
        displayName,
        className,
        updatedAt: new Date().toISOString(),
        ...(extraFields || {})
      };
      await updateDoc(profileRef, updates);
      return { success: true };
    } catch (err) {
      return { success: false, error: getErrorMessage(err) };
    }
  };

  const handleResetEverything = async () => {
    const confirmed = await window.showConfirm(
      'FACTORY RESET WARNING',
      'Are you sure you want to reset all robot programs, clear lab challenges, and restart workstation?'
    );
    if (!confirmed) return;

    setRoster(BOT_PRESETS);
    setSelectedRobotId(BOT_PRESETS[0].id);
    setCompletedChallenges([]);
    setActiveChallenge(null);

    if (user) {
      try {
        const profileRef = doc(db, 'profiles', user.uid);
        await updateDoc(profileRef, {
          robots: BOT_PRESETS,
          completedChallenges: [],
          totalScore: 0,
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        console.warn('Could not reset cloud profile:', err);
      }
    }

    await window.showAlert('RESET COMPLETE', 'Workstation restored to original factory presets.', 'success');
  };

  const selectedRobot = roster.find(r => r.id === selectedRobotId) || roster[0];

  // WelcomeScreen (and the game itself, below) intentionally takes over the
  // WHOLE browser viewport via createPortal — appropriate for a genuine
  // full-page "workstation", but that portal sits on top of literally
  // everything else on the page, including this very widget's own edit
  // toolbar. Mounting it inline on a normal curriculum page — or, worse,
  // the moment a teacher clicked Edit — used to bury the Close/Edit button
  // (and everything else) under it with no way back short of a page
  // refresh. Only actually mount the game when it's somewhere that
  // takeover is expected and reversible: real Full Screen mode, or the
  // dedicated standalone tab this widget already always opens into via
  // the "Open in Separate Window" control. Anywhere else, show a launch
  // card instead — clicking it opens the same standalone tab.
  return { blockId, onStudentScoreChange, isFullscreen, isStandalone, showWelcome, setShowWelcome, activeTab, setActiveTab, user, setUser, profile, setProfile, loadingAuth, setLoadingAuth, authError, setAuthError, roster, setRoster, selectedRobotId, setSelectedRobotId, completedChallenges, setCompletedChallenges, activeChallenge, setActiveChallenge, dialogState, setDialogState, saveToCloud, handleUpdateRobot, handleCompleteChallenge, handleAddScore, handleSaveProfile, handleResetEverything, selectedRobot };
}

export type RobotGameBlockState = ReturnType<typeof useRobotGameBlock>;
