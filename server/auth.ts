import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { getAdminAuth, getDb } from './firebaseAdmin';

export interface SignedInUser {
  uid: string;
  email: string;
  isAdmin: boolean;
  /** Admins, and accounts with the "teacher" role (users/{uid}.roles): may run live server apps as the teacher. */
  isTeacher: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: SignedInUser;
    }
  }
}

function adminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Admin if the Firestore doc users/{uid} has roles containing "admin" (same
 * idea as Compshaw), or the account's verified email is in ADMIN_EMAILS
 * (used to set up the first admin). Teacher if roles contains "teacher" (or admin).
 */
async function resolveRoles(token: DecodedIdToken): Promise<{ isAdmin: boolean; isTeacher: boolean }> {
  const email = (token.email || '').toLowerCase();
  if (email && token.email_verified && adminEmails().has(email)) return { isAdmin: true, isTeacher: true };
  const db = getDb();
  if (!db) return { isAdmin: false, isTeacher: false };
  const snap = await db.collection('users').doc(token.uid).get();
  const roles = snap.exists ? snap.get('roles') : null;
  const isAdmin = Array.isArray(roles) && roles.includes('admin');
  return { isAdmin, isTeacher: isAdmin || (Array.isArray(roles) && roles.includes('teacher')) };
}

/** Reads the Bearer token if there is one; never rejects the request. */
export async function readUser(req: Request): Promise<SignedInUser | null> {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const auth = getAdminAuth();
  if (!token || !auth) return null;
  try {
    const decoded = await auth.verifyIdToken(token);
    return { uid: decoded.uid, email: decoded.email || '', ...(await resolveRoles(decoded)) };
  } catch {
    return null;
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!getAdminAuth()) {
    return res.status(503).json({ error: 'Sign-in checking is not set up on the server.' });
  }
  const user = await readUser(req);
  if (!user) return res.status(401).json({ error: 'Please sign in again.' });
  if (!user.isAdmin) return res.status(403).json({ error: 'Only admins can change pages.' });
  req.user = user;
  next();
}
