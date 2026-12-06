import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '../lib/firebase';
import { useAuthUser } from '../hooks/useAuthUser';
import { useAdmin } from '../admin/AdminContext';

const input = 'w-full rounded-xl border border-line bg-page px-3.5 py-3 text-[15px]';

function friendlyError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return 'That email and password don’t match an account.';
  }
  if (code.includes('too-many-requests')) return 'Too many attempts — wait a minute and try again.';
  if (code.includes('popup-closed')) return 'The sign-in window was closed before finishing.';
  return 'Sign-in didn’t work. Please try again.';
}

export default function LoginPage() {
  const { user, ready } = useAuthUser();
  const { isAdmin } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const auth = getFirebaseAuth();

  const attempt = async (fn: () => Promise<unknown>) => {
    setError('');
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (auth) attempt(() => signInWithEmailAndPassword(auth, email.trim(), password));
  };

  return (
    <section className="section bg-gradient-to-b from-surface to-page">
      <div className="wrap max-w-[460px]">
        <div className="rounded-[20px] border border-line bg-card p-7">
          <span className="kicker">Student &amp; teacher login</span>
          <h1 className="mt-2 mb-4 text-3xl tracking-tight">Welcome back</h1>

          {!isFirebaseConfigured || !auth ? (
            <p className="text-muted" role="status">
              Sign-in isn’t set up on this copy of ByteShaw yet. Add the <code className="font-mono">VITE_FIREBASE_*</code>{' '}
              values to <code className="font-mono">.env</code> and restart the server.
            </p>
          ) : !ready ? (
            <p className="text-muted">Checking sign-in…</p>
          ) : user ? (
            <div>
              <p>
                Signed in as <b>{user.displayName || user.email}</b>.
              </p>
              {isAdmin && (
                <p className="rounded-xl bg-amber-soft p-3 text-sm">
                  You’re an <b>admin</b>. Switch on <b>Admin</b> in the top bar, then open a KS3, GCSE or A Level page to add
                  pages and widgets.
                </p>
              )}
              <button type="button" className="btn btn-outline w-full" onClick={() => attempt(() => signOut(auth))} disabled={busy}>
                Sign out
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={onSubmit} className="grid gap-3">
                <label className="grid gap-1 text-sm font-semibold">
                  Email
                  <input className={input} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Password
                  <input className={input} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>
                <button type="submit" className="btn btn-teal mt-1 w-full" disabled={busy}>
                  {busy ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
              <div className="my-4 text-center text-sm text-muted">or</div>
              <button
                type="button"
                className="btn btn-outline w-full"
                disabled={busy}
                onClick={() => attempt(() => signInWithPopup(auth, new GoogleAuthProvider()))}
              >
                Continue with Google
              </button>
            </>
          )}

          {error && (
            <p className="mt-4 mb-0 font-semibold text-coral" role="alert">
              {error}
            </p>
          )}
        </div>
        <p className="mt-4 text-center text-sm text-muted">
          <Link to="/" className="underline">← Back to ByteShaw</Link>
        </p>
      </div>
    </section>
  );
}
