// Shared constants for The Last Light of Gull Rock: canvas size, layout and palette.
// One job only: numbers every other module agrees on.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// Scene area is the top of the canvas; dialogue and inventory live below it.
export const SCENE_H = 556;
export const FLOOR_Y = 468;
export const DIALOGUE_Y = 556;
export const DIALOGUE_H = 84;
export const INVENTORY_Y = 640;
export const INVENTORY_H = 80;

// Mara walks at this speed across the floor.
export const WALK_SPEED = 300;

// Palette: a stormy night in a lighthouse cottage — warm lamp light against cold sea.
export const PALETTE = {
  page: '#0c0f14',
  wallStone: '#4a4238',
  wallStoneDark: '#38312a',
  wallStoneLight: '#5d5347',
  floorWood: '#5a3d24',
  floorWoodDark: '#452e1a',
  floorWoodLight: '#6e4a2c',
  fireGlow: '#ff9a3c',
  fireCore: '#ffd27a',
  seaNight: '#16283e',
  seaWave: '#2a4a6b',
  skyStorm: '#1b2637',
  brass: '#c9a227',
  brassDark: '#8a6d1c',
  brassLight: '#f0d060',
  lensGlass: '#bfe3ff',
  dialogueBg: 'rgba(12, 14, 20, 0.92)',
  dialogueBorder: '#8a6d1c',
  dialogueText: '#f2e8d5',
  speakerText: '#f0d060',
  inventoryBg: '#141821',
  inventoryBorder: '#3a4152',
  itemLabel: '#d8d2c4',
  hotspotGlow: 'rgba(240, 208, 96, 0.85)',
  tooltipBg: 'rgba(10, 12, 18, 0.92)',
  tooltipText: '#ffe9a8',
  objectiveText: '#cbbd93',
  titleGold: '#f0d060',
  titleCream: '#f2e8d5',
};

// A tiny deterministic random source so the painted texture is identical on every load.
export function makeSeededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
