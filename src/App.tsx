import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import SiteLayout from './components/layout/SiteLayout';
import HomePage from './pages/HomePage';
import StagePage from './pages/StagePage';
import LessonPage from './pages/LessonPage';
import NotFoundPage from './pages/NotFoundPage';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const AppearancePage = lazy(() => import('./pages/AppearancePage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const TeachersPage = lazy(() => import('./pages/TeachersPage'));

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="learn/:stage" element={<StagePage />} />
        <Route path="learn/:stage/:slug" element={<LessonPage />} />
        <Route
          path="login"
          element={
            <Suspense fallback={<div className="section wrap text-muted">Loading…</div>}>
              <LoginPage />
            </Suspense>
          }
        />
        <Route
          path="admin/appearance"
          element={
            <Suspense fallback={<div className="section wrap text-muted">Loading…</div>}>
              <AppearancePage />
            </Suspense>
          }
        />
        <Route
          path="teachers"
          element={
            <Suspense fallback={<div className="section wrap text-muted">Loading…</div>}>
              <TeachersPage />
            </Suspense>
          }
        />
        <Route
          path="admin/dashboard"
          element={
            <Suspense fallback={<div className="section wrap text-muted">Loading…</div>}>
              <DashboardPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
