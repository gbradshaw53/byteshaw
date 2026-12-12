import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import TopBar from './TopBar';
import NavBar from './NavBar';
import SiteFooter from './SiteFooter';
import { useAdmin } from '../../admin/AdminContext';
import { useOpenWidgetEvents } from '../../widgets/v7/widgetWhere';

function AdminBanner() {
  const { adminMode } = useAdmin();
  if (!adminMode) return null;
  return (
    <div className="bg-amber text-[13px] font-semibold text-[#1a1400]" role="status">
      <div className="wrap flex flex-wrap items-center gap-x-4 py-1.5">
        <span className="flex-1">Admin mode is on — open a KS3, GCSE or A Level page to add pages and widgets. Edits go live when you press Save.</span>
        <Link to="/admin/dashboard" className="font-extrabold underline">Dashboard</Link>
        <Link to="/admin/appearance" className="font-extrabold underline">Site appearance</Link>
      </div>
    </div>
  );
}

/** Scrolls to `#section` links (from any page) and to the top on page change. */
function useScrollToHash() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // Wait a frame so a page that just mounted has rendered its sections.
    const id = decodeURIComponent(hash.slice(1));
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key]);
}

export default function SiteLayout() {
  useScrollToHash();
  useOpenWidgetEvents();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-card focus:px-4 focus:py-2">
        Skip to content
      </a>
      <TopBar />
      <NavBar />
      <AdminBanner />
      <main id="main">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  );
}
