import { useEffect } from 'react';

const HOME_TITLE = 'ByteShaw — free KS3, GCSE & A Level Computer Science';

/**
 * Sets the browser tab's title while a page is shown, in the same form the
 * server sends for search engines (server/seo.ts). No title: the home title.
 */
export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} | ByteShaw` : HOME_TITLE;
  }, [title]);
}
