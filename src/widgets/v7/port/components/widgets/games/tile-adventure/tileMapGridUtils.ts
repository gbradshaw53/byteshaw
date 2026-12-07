/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MapTile } from "./types";

export function createGrid(w: number, h: number, defaultType: MapTile = { type: "floor", isWalkable: true }): MapTile[][] {
  const grid: MapTile[][] = [];
  for (let y = 0; y < h; y++) {
    const row: MapTile[] = [];
    for (let x = 0; x < w; x++) {
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        row.push({ type: "wall", isWalkable: false });
      } else {
        row.push({ ...defaultType });
      }
    }
    grid.push(row);
  }
  return grid;
}
