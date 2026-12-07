import { useState, FormEvent } from 'react';
import { auth, db } from '../../../../../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs, deleteDoc, updateDoc } from 'firebase/firestore';
import { RobotConfig } from '../types';
import { RobotGameProfile, SquadTeam } from './robotGameProfileTypes';
import { getErrorMessage, getErrorCode } from '../../../../../utils/errors';

const DEFAULT_CODES: { [key: string]: string } = {
  'ALPHA7': 'Downe House School',
  'BETA7': 'Year 7 STEM Beta',
  'LAB8': 'Year 8 Robotics Lab',
  'ROBO8': 'Year 8 Robotics Lab',
  'LOGIC': 'Advanced Logic Club',
  'SANDBOX': 'Free Coding Sandbox'
};

interface Props {
  roster: RobotConfig[];
  completedChallenges: string[];
}

/**
 * The student classroom-code login flow (sign in or auto-register a
 * per-nickname Firebase Auth account, then resume or create their profile
 * document) — split out of useStudentProfileData.ts.
 */
export function useStudentAuthActions({ roster, completedChallenges }: Props) {
  const [classCode, setClassCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleStudentLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = classCode.trim().toUpperCase();
    const cleanNickname = nickname.trim();

    if (!cleanCode || !cleanNickname) {
      setLoginError('Both Classroom Code and Nickname are required.');
      return;
    }

    setLoginLoading(true);
    setLoginError(null);

    try {
      let resolvedClassName = '';

      const codeRef = doc(db, 'classroom_codes', cleanCode);
      const codeSnap = await getDoc(codeRef);

      if (codeSnap.exists()) {
        resolvedClassName = codeSnap.data().className || DEFAULT_CODES[cleanCode] || 'Custom Classroom';
      } else if (DEFAULT_CODES[cleanCode]) {
        resolvedClassName = DEFAULT_CODES[cleanCode];
        await setDoc(codeRef, {
          code: cleanCode,
          className: resolvedClassName,
          createdAt: new Date().toISOString(),
          isDefault: true
        }, { merge: true });
      } else {
        throw new Error('Classroom code not found. Please verify with your teacher or try a default code like ALPHA7 or SANDBOX.');
      }

      const cleanNicknameId = cleanNickname.toLowerCase().replace(/[^a-z0-9]/g, '');
      const studentEmail = `student_${cleanNicknameId}_${cleanCode.toLowerCase()}@robocode.internal`;
      const studentPassword = `student_${cleanNicknameId}_${cleanCode.toLowerCase()}`;

      let credentials;
      let uid;

      try {
        credentials = await signInWithEmailAndPassword(auth, studentEmail, studentPassword);
        uid = credentials.user.uid;
      } catch (authErr) {
        if (getErrorCode(authErr) === 'auth/user-not-found' || getErrorCode(authErr) === 'auth/invalid-credential' || String(authErr).includes('invalid-credential') || String(authErr).includes('user-not-found')) {
          try {
            credentials = await createUserWithEmailAndPassword(auth, studentEmail, studentPassword);
            uid = credentials.user.uid;
          } catch (createErr) {
            console.error("Failed to register student auth account:", createErr);
            throw createErr;
          }
        } else {
          throw authErr;
        }
      }

      const profilesCol = collection(db, 'profiles');
      const profilesSnap = await getDocs(profilesCol);
      let existingProfileData: RobotGameProfile | null = null;

      profilesSnap.forEach((profileDoc) => {
        const data = profileDoc.data() as RobotGameProfile;
        if (
          data.classCode === cleanCode &&
          data.displayName &&
          data.displayName.toLowerCase().trim() === cleanNickname.toLowerCase().trim()
        ) {
          if (profileDoc.id === uid) {
            existingProfileData = data;
          } else if (!existingProfileData) {
            existingProfileData = data;
          }
        }
      });

      const profileRef = doc(db, 'profiles', uid);
      if (existingProfileData) {
        const resumedProfile = {
          uid,
          role: 'student',
          displayName: existingProfileData.displayName || cleanNickname,
          classCode: cleanCode,
          className: resolvedClassName,
          robots: existingProfileData.robots || roster,
          completedChallenges: existingProfileData.completedChallenges || completedChallenges,
          totalScore: existingProfileData.totalScore || 0,
          matchesPlayed: existingProfileData.matchesPlayed || 0,
          createdAt: existingProfileData.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await setDoc(profileRef, resumedProfile);

        if (existingProfileData.uid && existingProfileData.uid !== uid) {
          try {
            await deleteDoc(doc(db, 'profiles', existingProfileData.uid));
            const codeSnap = await getDoc(doc(db, 'classroom_codes', cleanCode));
            if (codeSnap.exists()) {
              const classData = codeSnap.data();
              const teams: SquadTeam[] = classData.teams || [];
              let teamsUpdated = false;
              const updatedTeams = teams.map((team) => {
                const members = team.memberUids || [];
                if (members.includes(existingProfileData.uid)) {
                  teamsUpdated = true;
                  return {
                    ...team,
                    memberUids: members.map((mUid: string) => mUid === existingProfileData.uid ? uid : mUid)
                  };
                }
                return team;
              });

              if (teamsUpdated) {
                await updateDoc(doc(db, 'classroom_codes', cleanCode), {
                  teams: updatedTeams
                });
              }
            }
          } catch (deleteErr) {
            console.warn("Legacy profile cleanup omitted:", deleteErr);
          }
        }
      } else {
        const newProfile = {
          uid,
          role: 'student',
          displayName: cleanNickname,
          classCode: cleanCode,
          className: resolvedClassName,
          robots: roster,
          completedChallenges: completedChallenges,
          totalScore: 0,
          matchesPlayed: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await setDoc(profileRef, newProfile);
      }

    } catch (err) {
      console.error("Student login failed:", err);
      let errMsg = getErrorMessage(err) || 'Login failed. Please check your connection and try again.';
      setLoginError(errMsg);
    } finally {
      setLoginLoading(false);
    }
  };

  return {
    classCode, setClassCode,
    nickname, setNickname,
    loginLoading,
    loginError,
    handleStudentLoginSubmit,
  };
}
