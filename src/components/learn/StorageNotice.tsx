import { useAdmin } from '../../admin/AdminContext';

/** Shown when pages can't be loaded (e.g. Firestore isn't set up yet). */
export default function StorageNotice({ error, onRetry }: { error: string; onRetry?: () => void }) {
  const { isAdmin } = useAdmin();
  const notSetUp = error.startsWith('Page storage isn');
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <h2 className="mt-0 mb-2 text-xl">{notSetUp ? 'Lessons are coming soon' : 'Couldn’t load this'}</h2>
      <p className="m-0 text-muted">
        {notSetUp && !isAdmin ? 'This part of ByteShaw isn’t open yet — please check back later.' : error}
      </p>
      {notSetUp && (
        <p className="mb-0 text-sm text-muted">Site owner: follow docs/FIREBASE_SETUP.md to connect ByteShaw’s Firestore database.</p>
      )}
      {!notSetUp && onRetry && (
        <button type="button" className="btn btn-outline mt-4 min-h-10 py-2" onClick={onRetry}>Try again</button>
      )}
    </div>
  );
}
