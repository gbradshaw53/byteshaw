import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { PyBasicsStudentView } from './PyBasicsStudentView';
import ProgressBackupBar from '../progress/ProgressBackupBar';

const THEME_KEY = 'pyBasicsTheme';

/**
 * CompshawV7's "Python Basics" (Year 8: four weeks of Python with a mascot,
 * stars and badges), pupils' view only. There are no accounts on ByteShaw, so
 * progress stays in this browser (see pyBasicsApi.ts).
 */
export default function PyBasicsApp({ instanceId }: { instanceId: string }) {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return (localStorage.getItem(THEME_KEY) as 'dark' | 'light') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private browsing */
    }
  };
  return (
    <div className={theme}>
      <div className="rounded-2xl bg-white p-4 text-slate-900 sm:p-5 dark:bg-slate-950 dark:text-white">
        <ProgressBackupBar />
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={toggle}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />} {theme === 'dark' ? 'Light' : 'Dark'} mode
          </button>
        </div>
        <PyBasicsStudentView instanceId={instanceId} studentName="You" isStaff={false} themeMode={theme} />
      </div>
    </div>
  );
}
