/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** A short celebration when a pupil passes an exercise. Bump `trigger` to
 *  play it. First pass: confetti from both sides plus a "Task complete!"
 *  banner with the stars earned; re-runs of a passed task: a small burst.
 *  Pupils with "reduce motion" switched on get the banner only. */
export function PyBasicsCelebration({ trigger, stars, firstTime }: { trigger: number; stars: number; firstTime: boolean }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!trigger) return;
    if (!reducedMotion()) {
      const colors = ['#ffd43b', '#4b8bbe', '#3ddc97', '#ff6b9a', '#a78bfa'];
      if (firstTime) {
        confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.75 }, colors, zIndex: 13000 });
        confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.75 }, colors, zIndex: 13000 });
        setTimeout(() => confetti({ particleCount: 40, spread: 100, startVelocity: 25, origin: { y: 0.4 }, shapes: ['star'], colors: ['#ffd43b', '#ffb800'], zIndex: 13000 }), 250);
      } else {
        confetti({ particleCount: 30, spread: 55, startVelocity: 25, origin: { y: 0.6 }, colors, zIndex: 13000 });
      }
    }
    if (!firstTime) return;
    setShow(true);
    const t = setTimeout(() => setShow(false), 2200);
    return () => clearTimeout(t);
  }, [trigger, firstTime]);

  if (!show) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[12999] flex items-center justify-center">
      <style>{`@keyframes pyb-pop{0%{transform:scale(.4);opacity:0}45%{transform:scale(1.12);opacity:1}65%{transform:scale(.96)}100%{transform:scale(1);opacity:1}}
@keyframes pyb-star{0%{transform:translateY(8px) rotate(-20deg);opacity:0}100%{transform:none;opacity:1}}
@keyframes pyb-fade{0%,80%{opacity:1}100%{opacity:0}}`}</style>
      <div style={{ animation: 'pyb-pop .5s ease-out both, pyb-fade 2.2s ease-in both' }} className="px-8 py-5 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-2xl text-center">
        <div className="text-2xl sm:text-3xl font-black drop-shadow">🎉 Task complete!</div>
        {stars > 0 && (
          <div className="mt-1.5 flex items-center justify-center gap-1 text-xl font-black">
            {Array.from({ length: Math.min(stars, 7) }).map((_, i) => (
              <span key={i} style={{ animation: `pyb-star .35s ${0.25 + i * 0.12}s ease-out both` }}>⭐</span>
            ))}
            <span className="ml-1.5 text-base">+{stars}</span>
          </div>
        )}
      </div>
    </div>
  );
}
