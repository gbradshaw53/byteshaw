/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DungeonLevel } from "./types";
import { generateLevel1 } from "./tileMapLevel1";
import { generateLevel2 } from "./tileMapLevel2";
import { generateLevel3 } from "./tileMapLevel3";
import { generateLevel4 } from "./tileMapLevel4";
import { generateLevel5 } from "./tileMapLevel5";

export const DUNGEON_LEVELS: DungeonLevel[] = [
  generateLevel1(),
  generateLevel2(),
  generateLevel3(),
  generateLevel4(),
  generateLevel5()
];
