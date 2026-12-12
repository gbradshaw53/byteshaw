import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { AdminProvider } from './admin/AdminContext';
// Fonts are bundled and served by ByteShaw itself (no requests to Google Fonts), for UK data protection.
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-400-italic.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-900.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import './index.css';
import { initAppearance } from './theme/siteAppearanceStore';
import { initSchool } from './theme/schoolStore';

// The site's colours, font and logo chosen by admins (Site appearance).
initAppearance();
// The school for this sub-domain (its logo, colours, calendar…), if any.
initSchool();

// A new version was deployed while this page was open: the code a widget loads on demand has gone.
// Reload once to get the new version (at most once a minute, so a real fault can't loop).
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('byteshaw:reloaded-at') || 0);
  if (Date.now() - last < 60_000) return;
  event.preventDefault();
  sessionStorage.setItem('byteshaw:reloaded-at', String(Date.now()));
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AdminProvider>
        <App />
      </AdminProvider>
    </BrowserRouter>
  </StrictMode>,
);
