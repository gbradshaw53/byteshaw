import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { NAV_LINKS } from '../../data/siteContent';
import { useAdmin } from '../../admin/AdminContext';
import AdminToggle from '../admin/AdminToggle';
import { useSchool } from '../../theme/schoolStore';

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const { user, adminMode, isAdmin } = useAdmin();
  const school = useSchool();
  // The teachers' area belongs to a school's sub-domain; on the main site "Teachers" is the home page's section.
  const hrefFor = (href: string) => (href === '/teachers' && !school && !isAdmin ? '/#teachers' : href);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-page/90 backdrop-blur-md">
      <div className="wrap relative flex items-center justify-between gap-4 py-3.5">
        <Logo />
        <button
          type="button"
          className="flex items-center gap-2 rounded-[10px] border border-line bg-surface px-3.5 font-bold nav:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        >
          Menu {open ? <X size={18} /> : <Menu size={18} />}
        </button>
        <nav
          id="site-nav"
          aria-label="Main"
          className={`${open ? 'flex' : 'hidden'} absolute top-[72px] right-5 left-5 flex-col items-stretch gap-1.5 rounded-2xl border border-line bg-card p-3 shadow-2xl nav:static nav:flex nav:flex-row nav:items-center nav:border-0 nav:bg-transparent nav:p-0 nav:shadow-none`}
        >
          {NAV_LINKS.map((l) => (
            <Link key={l.href} to={hrefFor(l.href)} onClick={close} className="rounded-full px-3 py-2.5 text-[15px] font-semibold hover:bg-surface">
              {l.label}
            </Link>
          ))}
          {adminMode && (
            <Link to="/admin/dashboard" onClick={close} className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-amber px-3.5 text-sm font-bold hover:bg-amber/15">
              <LayoutDashboard size={16} /> Dashboard
            </Link>
          )}
          <AdminToggle onToggled={close} />
          <Link to="/login" onClick={close} className="btn btn-outline min-h-11">
            {user ? 'Account' : 'Log in'}
          </Link>
          {!user && (
            <Link to="/#stages" onClick={close} className="btn btn-teal min-h-11">
              Start learning
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
