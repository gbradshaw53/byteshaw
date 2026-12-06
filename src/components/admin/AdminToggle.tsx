import { Shield } from 'lucide-react';
import { useAdmin } from '../../admin/AdminContext';

/** The Admin mode switch — only shown to accounts the server says are admins. */
export default function AdminToggle({ onToggled }: { onToggled?: () => void }) {
  const { isAdmin, adminMode, setAdminMode } = useAdmin();
  if (!isAdmin) return null;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={adminMode}
      onClick={() => {
        setAdminMode(!adminMode);
        onToggled?.();
      }}
      className={`flex min-h-11 items-center justify-center gap-2 rounded-full border px-3.5 text-sm font-bold ${
        adminMode ? 'border-amber bg-amber text-[#1a1400]' : 'border-line bg-card hover:bg-surface'
      }`}
    >
      <Shield size={16} />
      Admin
      <span className={`relative h-5 w-9 rounded-full ${adminMode ? 'bg-[#1a1400]/25' : 'bg-surface2'}`} aria-hidden="true">
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${adminMode ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}
