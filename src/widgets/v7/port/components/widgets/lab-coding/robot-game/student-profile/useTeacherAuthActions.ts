import { useState, FormEvent } from 'react';
import { auth, db } from '../../../../../lib/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  User
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { getErrorMessage, getErrorCode } from '../../../../../utils/errors';

interface Props {
  user: User | null;
}

/**
 * Teacher email/password sign-in & registration — split out of
 * useStudentProfileData.ts. Registration still sends Firebase's verification
 * email as a courtesy, but nothing in Robot Game gates on emailVerified —
 * school staff accounts routinely never click that link (they're created
 * directly, or signed in through the main app's own session), so requiring
 * it here only blocked real teachers from setting up classrooms.
 */
export function useTeacherAuthActions({ user: _user }: Props) {
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [teacherLoading, setTeacherLoading] = useState(false);
  const [teacherError, setTeacherError] = useState<string | null>(null);

  const handleTeacherAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const email = teacherEmail.trim();
    const password = teacherPassword;
    const name = teacherName.trim();

    if (!email || !password) {
      setTeacherError('Email and Password are required.');
      return;
    }

    if (isRegistering && !name) {
      setTeacherError('Instructor Name is required for registration.');
      return;
    }

    setTeacherLoading(true);
    setTeacherError(null);

    try {
      if (isRegistering) {
        const credentials = await createUserWithEmailAndPassword(auth, email, password);
        const uid = credentials.user.uid;

        try {
          await sendEmailVerification(credentials.user);
        } catch (verifErr) {
          console.error("Failed to send verification email:", verifErr);
        }

        const profileRef = doc(db, 'profiles', uid);
        const teacherProfile = {
          uid,
          role: 'teacher',
          displayName: name,
          email: email,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await setDoc(profileRef, teacherProfile);

        setTeacherError('Registration successful! You can now set up your classrooms below.');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      console.error("Teacher Auth failed:", err);
      let errMsg = getErrorMessage(err);
      if (getErrorCode(err) === 'auth/user-not-found') {
        errMsg = 'Teacher account not found. Try switching to the Register mode below!';
      } else if (getErrorCode(err) === 'auth/wrong-password') {
        errMsg = 'Incorrect password. Please verify and try again.';
      } else if (getErrorCode(err) === 'auth/email-already-in-use') {
        errMsg = 'This email address is already registered as a Teacher.';
      } else if (getErrorCode(err) === 'auth/weak-password') {
        errMsg = 'Password is too weak. Please use at least 6 characters.';
      }
      setTeacherError(errMsg);
    } finally {
      setTeacherLoading(false);
    }
  };

  return {
    teacherEmail, setTeacherEmail,
    teacherPassword, setTeacherPassword,
    teacherName, setTeacherName,
    isRegistering, setIsRegistering,
    teacherLoading,
    teacherError, setTeacherError,

    handleTeacherAuthSubmit,
  };
}
