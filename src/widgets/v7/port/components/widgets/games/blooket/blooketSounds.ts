/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Short CC0 sound effects (Kenney.nl — see public/sounds/blooket/LICENSE.txt)
// played on real user-triggered moments only (answering, buying), so
// nothing ever fights a browser's autoplay-without-interaction block.
const SOUND_FILES = {
  correct: '/v7/sounds/blooket/correct.ogg',
  incorrect: '/v7/sounds/blooket/incorrect.ogg',
  purchase: '/v7/sounds/blooket/purchase.ogg',
  click: '/v7/sounds/blooket/click.ogg',
  'mode-cafe': '/v7/sounds/blooket/mode-cafe.ogg',
  'mode-factory': '/v7/sounds/blooket/mode-factory.ogg',
  'mode-space': '/v7/sounds/blooket/mode-space.ogg',
  'mode-ocean': '/v7/sounds/blooket/mode-ocean.ogg',
} as const;

export type BlooketSoundName = keyof typeof SOUND_FILES;
export type BlooketGameModeId = 'cafe' | 'factory' | 'space' | 'ocean';

const cache: Partial<Record<BlooketSoundName, HTMLAudioElement>> = {};

export function playBlooketSound(name: BlooketSoundName, volume = 0.9) {
  try {
    let audio = cache[name];
    if (!audio) {
      audio = new Audio(SOUND_FILES[name]);
      cache[name] = audio;
    }
    audio.currentTime = 0;
    audio.volume = volume;
    void audio.play().catch(() => { /* blocked/no audio device — never let a sound effect break gameplay */ });
  } catch { /* ditto */ }
}

// Each game genre gets its own short musical flourish when a student
// enters its mini-game — "different music for different gamemodes".
export function playBlooketModeSound(gameMode: BlooketGameModeId) {
  playBlooketSound(`mode-${gameMode}` as BlooketSoundName, 0.9);
}
