import { useState, useEffect, FormEvent } from 'react';
import { User } from 'firebase/auth';
import { db } from '../../../../../lib/firebase';
import { doc, setDoc, collection, onSnapshot, deleteDoc, updateDoc } from 'firebase/firestore';
import { RobotGameProfile, ClassroomCode } from './robotGameProfileTypes';
import { getErrorMessage } from '../../../../../utils/errors';

interface Props {
  user: User | null;
  profile: RobotGameProfile | null;
  profiles: RobotGameProfile[];
  onSaveProfile: (name: string, className: string, extraFields?: Record<string, any>) => Promise<{ success: boolean; error?: string }>;
}

/**
 * Teacher classroom-code CRUD (create/rename/dissolve classrooms, remove
 * students, dissolve squads, toggle default demo leagues) — split out of
 * useStudentProfileData.ts.
 */
export function useClassroomManagement({ user, profile, profiles, onSaveProfile }: Props) {
  const [newClassroomName, setNewClassroomName] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [generationLoading, setGenerationLoading] = useState(false);
  const [activeCodes, setActiveCodes] = useState<ClassroomCode[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [editingClassroomCode, setEditingClassroomCode] = useState<string | null>(null);
  const [editingClassroomName, setEditingClassroomName] = useState<string>('');

  useEffect(() => {
    const q = collection(db, 'classroom_codes');
    const unsubscribe = onSnapshot(q, (snap) => {
      const list: ClassroomCode[] = [];
      snap.forEach((doc) => {
        list.push(doc.data() as ClassroomCode);
      });
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setActiveCodes(list);
    }, (err) => {
      console.error("Failed to fetch classroom codes:", err);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateClassroom = async (e: FormEvent) => {
    e.preventDefault();
    const className = newClassroomName.trim();
    if (!className) return;

    setGenerationLoading(true);
    try {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let code = '';
      for (let i = 0; i < 5; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }

      const codeRef = doc(db, 'classroom_codes', code);
      await setDoc(codeRef, {
        code,
        className: className,
        createdBy: user?.uid || 'unknown',
        createdAt: new Date().toISOString()
      });

      setGeneratedCode(code);
      setNewClassroomName('');
    } catch (err) {
      await window.showAlert("CLASSROOM CREATION FAILURE", `Failed to create classroom: ${getErrorMessage(err)}`, "error");
    } finally {
      setGenerationLoading(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleRemoveStudent = async (studentUid: string, studentName: string, classCode: string, className: string) => {
    const confirmed = await window.showConfirm(
      "DISCONNECT CADET",
      `Are you sure you want to remove ${studentName} from "${className}"? Their score and medals will be preserved, but they will be unlinked from the class.`
    );
    if (!confirmed) {
      return;
    }
    try {
      const studentRef = doc(db, 'profiles', studentUid);
      await updateDoc(studentRef, {
        className: '',
        classCode: ''
      });

      const classDoc = activeCodes.find(d => d.code === classCode);
      if (classDoc && classDoc.teams) {
        let teamsUpdated = false;
        const updatedTeams = classDoc.teams.map((t) => {
          const members = t.memberUids || [];
          if (members.includes(studentUid)) {
            teamsUpdated = true;
            return { ...t, memberUids: members.filter((uid: string) => uid !== studentUid) };
          }
          return t;
        });

        if (teamsUpdated) {
          const classRef = doc(db, 'classroom_codes', classCode);
          await updateDoc(classRef, {
            teams: updatedTeams
          });
        }
      }
    } catch (err) {
      console.error("Failed to remove student from class:", err);
      await window.showAlert("DISCONNECTION ERROR", `Failed to remove student: ${getErrorMessage(err)}`, "error");
    }
  };

  const handleDeleteSquad = async (classCode: string, teamId: string, teamName: string) => {
    const confirmed = await window.showConfirm("DISSOLVE SQUAD", `Are you sure you want to dissolve the squad "${teamName}"?`);
    if (!confirmed) return;
    try {
      const classDoc = activeCodes.find(d => d.code === classCode);
      if (!classDoc) return;

      const existingTeams = classDoc.teams || [];
      const updatedTeams = existingTeams.filter((t) => t.id !== teamId);

      const docRef = doc(db, 'classroom_codes', classCode);
      await updateDoc(docRef, {
        teams: updatedTeams
      });
    } catch (err) {
      console.error("Failed to delete squad:", err);
      await window.showAlert("DISSOLUTION ERROR", `Failed to delete squad: ${getErrorMessage(err)}`, "error");
    }
  };

  const handleDeleteClassroom = async (classCode: string, className: string) => {
    if (['ALPHA7', 'BETA7', 'LAB8', 'ROBO8', 'LOGIC', 'SANDBOX'].includes(classCode.toUpperCase())) {
      await window.showAlert(
        "PROTECTED SECTOR",
        "Built-in demo sectors cannot be dissolved, but you can hide them from the scoreboard using the 'HIDE DEFAULT DEMO LEAGUES' setting above, or rename them to match your custom classes!",
        "info"
      );
      return;
    }

    const confirmed = await window.showConfirm(
      "DISSOLVE CLASSROOM",
      `⚠️ WARNING: Are you sure you want to completely dissolve the classroom "${className}" (${classCode})?\n\nThis will permanently delete this code, delete all its registered squads/teams, and unlink all connected students!`
    );
    if (!confirmed) {
      return;
    }
    try {
      await deleteDoc(doc(db, 'classroom_codes', classCode));

      const registeredStudents = profiles.filter(p => p.classCode === classCode);
      for (const student of registeredStudents) {
        const studentRef = doc(db, 'profiles', student.uid);
        await updateDoc(studentRef, {
          className: '',
          classCode: ''
        });
      }
    } catch (err) {
      console.error("Failed to delete classroom:", err);
      await window.showAlert("DISSOLUTION ERROR", `Failed to delete classroom: ${getErrorMessage(err)}`, "error");
    }
  };

  const handleRenameClassroom = async (classCode: string) => {
    const trimmed = editingClassroomName.trim();
    if (!trimmed) {
      setEditingClassroomCode(null);
      return;
    }
    try {
      const docRef = doc(db, 'classroom_codes', classCode);
      await updateDoc(docRef, {
        className: trimmed
      });

      const registeredStudents = profiles.filter(p => p.classCode === classCode);
      for (const student of registeredStudents) {
        const studentRef = doc(db, 'profiles', student.uid);
        await updateDoc(studentRef, {
          className: trimmed
        });
      }

      setEditingClassroomCode(null);
      setEditingClassroomName('');
      await window.showAlert("SECTOR RENAMED SUCCESS", "The learning sector has been successfully renamed.", "success");
    } catch (err) {
      console.error("Failed to rename sector:", err);
      await window.showAlert("RENAME FAILURE", `Failed to rename classroom: ${getErrorMessage(err)}`, "error");
    }
  };

  const handleToggleHideDefaultSectors = async () => {
    if (!user || !profile) return;
    try {
      const profileRef = doc(db, 'profiles', user.uid);
      const newValue = !profile.hideDefaultSectors;

      await updateDoc(profileRef, {
        hideDefaultSectors: newValue
      });

      const teacherClassrooms = activeCodes.filter(item => item.createdBy === user.uid);
      for (const item of teacherClassrooms) {
        const classRef = doc(db, 'classroom_codes', item.code);
        await updateDoc(classRef, {
          hideDefaultSectors: newValue
        });
      }

      await onSaveProfile(profile.displayName || '', profile.className || '', { hideDefaultSectors: newValue });

      await window.showAlert("SETTINGS UPDATED", `Default demo leagues are now ${newValue ? 'HIDDEN' : 'VISIBLE'} in the league tab.`, "success");
    } catch (err) {
      console.error("Failed to toggle default leagues setting:", err);
      await window.showAlert("SETTINGS ERROR", `Failed to save setting: ${getErrorMessage(err)}`, "error");
    }
  };

  const teacherClassrooms = activeCodes.filter(item => item.createdBy === user?.uid);

  return {
    newClassroomName, setNewClassroomName,
    generatedCode,
    generationLoading,
    copiedCode,

    editingClassroomCode, setEditingClassroomCode,
    editingClassroomName, setEditingClassroomName,

    teacherClassrooms,

    handleCreateClassroom,
    handleCopyCode,
    handleRemoveStudent,
    handleDeleteSquad,
    handleDeleteClassroom,
    handleRenameClassroom,
    handleToggleHideDefaultSectors,
  };
}

