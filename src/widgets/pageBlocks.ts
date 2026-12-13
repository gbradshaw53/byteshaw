import { createContext, useContext } from 'react';
import type { CurriculumBlock } from '../content/types';

/** The widgets on the page being shown, for widgets that link to others on the same page (V7's allBlocks). */
export const PageBlocksContext = createContext<CurriculumBlock[]>([]);

export const usePageBlocks = () => useContext(PageBlocksContext);

/** The id of the page being shown (for widgets admins save straight from the page). */
export const PageIdContext = createContext<string>('');

export const usePageId = () => useContext(PageIdContext);
