import { createContext, useContext } from 'react';

/** The page draft's Save, for widgets with their own Save button (like V7's HTML editor). */
export interface PageSave {
  save: () => void;
  saving: boolean;
  dirty: boolean;
  error: string;
}

export const PageSaveContext = createContext<PageSave | null>(null);

export function usePageSave(): PageSave | null {
  return useContext(PageSaveContext);
}
