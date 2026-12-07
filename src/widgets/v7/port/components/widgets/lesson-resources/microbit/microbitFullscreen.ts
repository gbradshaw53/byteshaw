/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createContext, useContext, useEffect, useState } from 'react';

/** Whether the micro:bit workshop is in full screen, so each tab can use the extra room. */
export const MicroBitFullscreenContext = createContext(false);
export const useMicroBitFullscreen = () => useContext(MicroBitFullscreenContext);

/**
 * How much to enlarge the board in full screen: as big as the window
 * height allows (the board is ~360px tall at normal size), capped so it
 * never gets silly on a big monitor. 1 when not in full screen.
 */
export function useBoardScale(isFullscreen: boolean): number {
  const calc = () => (typeof window === 'undefined' ? 1 : Math.max(1, Math.min(1.75, (window.innerHeight - 300) / 380)));
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    if (!isFullscreen) return;
    const onResize = () => setScale(calc());
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isFullscreen]);
  return isFullscreen ? scale : 1;
}
