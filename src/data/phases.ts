// Dados de fases — port do _build_level() Godot para arrays de rects

import { TILE, PHASE_W, PHASE_H } from "../core/Constants";

export type TileType = "metal" | "ice" | "snow" | "wall";

export interface PlatformRect {
  x: number;
  y: number;
  w: number;
  h: number;
  type: TileType;
}

export interface BonfirePos {
  x: number;
  y: number;
}

export interface SteamPos {
  x: number;
  y: number;
  hot: boolean;
}

// ===== MONTES GELADOS =====

export const MONTES_PLATFORMS: PlatformRect[] = [];

function addM(p: PlatformRect): void {
  MONTES_PLATFORMS.push(p);
}

// Safe start area (ground, full width)
addM({ x: TILE * 0, y: TILE * 9, w: TILE * 4, h: TILE * 2, type: "metal" });
addM({ x: TILE * 4, y: TILE * 9, w: TILE * (PHASE_W - 4), h: TILE, type: "metal" });
addM({ x: 0, y: TILE * 10, w: PHASE_W * TILE, h: TILE * 2, type: "metal" });

// Ice platforms (horizontal, damaging)
addM({ x: TILE * 8, y: TILE * 4, w: TILE * 4, h: TILE, type: "ice" });
addM({ x: TILE * 10, y: TILE * 6, w: TILE * 3, h: TILE, type: "ice" });
addM({ x: TILE * 18, y: TILE * 4, w: TILE * 5, h: TILE, type: "ice" });
addM({ x: TILE * 22, y: TILE * 6, w: TILE * 4, h: TILE, type: "ice" });
addM({ x: TILE * 32, y: TILE * 5, w: TILE * 4, h: TILE, type: "ice" });
addM({ x: TILE * 36, y: TILE * 7, w: TILE * 3, h: TILE, type: "ice" });
addM({ x: TILE * 42, y: TILE * 5, w: TILE * 5, h: TILE, type: "ice" });

// Metal staircase (right side)
const stairLeft = TILE * 40;
const stairBase = TILE * 7;
for (let i = 0; i < 6; i++) {
  addM({ x: stairLeft + i * TILE, y: stairBase - i * TILE, w: TILE, h: TILE, type: "metal" });
}

// Snow platform at top-right
addM({ x: TILE * 48, y: TILE * 1, w: TILE * 8, h: TILE * 7, type: "snow" });

// Walls
addM({ x: TILE * -1, y: 0, w: TILE, h: PHASE_H * TILE, type: "wall" });
addM({ x: TILE * PHASE_W, y: 0, w: TILE, h: PHASE_H * TILE, type: "wall" });

// Ceiling (invisible, prevents escape)
addM({ x: 0, y: -TILE, w: PHASE_W * TILE, h: TILE, type: "metal" });

export const MONTES_BONFIRES: BonfirePos[] = [
  { x: TILE * 2, y: TILE * 8 },   // near start
  { x: TILE * 51, y: TILE * 1 },  // on snow (y = TILE*1, bonfire is 32px high so sits on the snow)
];

// ===== FABRICA CONGELADA =====

export const FABRICA_PLATFORMS: PlatformRect[] = [];

function addF(p: PlatformRect): void {
  FABRICA_PLATFORMS.push(p);
}

// Floor
addF({ x: TILE * 0, y: TILE * 9, w: PHASE_W * TILE, h: TILE * 2, type: "metal" });

// Ceiling
addF({ x: TILE * 0, y: -TILE, w: PHASE_W * TILE, h: TILE, type: "metal" });

// Walls
addF({ x: -TILE, y: 0, w: TILE, h: PHASE_H * TILE, type: "wall" });
addF({ x: PHASE_W * TILE, y: 0, w: TILE, h: PHASE_H * TILE, type: "wall" });

// Metal triangle platform (right side, elevated)
addF({ x: TILE * 50, y: TILE * 5, w: TILE * 3, h: TILE, type: "metal" });

// Extra metal platforms
addF({ x: TILE * 20, y: TILE * 7, w: TILE * 2, h: TILE, type: "metal" });
addF({ x: TILE * 35, y: TILE * 6, w: TILE * 2, h: TILE, type: "metal" });

// Ice hazards
addF({ x: TILE * 10, y: TILE * 8, w: TILE * 2, h: TILE, type: "ice" });
addF({ x: TILE * 28, y: TILE * 6, w: TILE * 2, h: TILE, type: "ice" });
addF({ x: TILE * 45, y: TILE * 4, w: TILE * 2, h: TILE, type: "ice" });

export const FABRICA_BONFIRES: BonfirePos[] = [
  { x: TILE * 2, y: TILE * 8 },    // left side, on floor
  { x: TILE * 16, y: TILE * 8 },   // mid-left, on floor
  { x: TILE * 51, y: TILE * 4 },   // right, on elevated platform
];

export const FABRICA_STEAM: SteamPos[] = [
  { x: TILE * 12, y: TILE * 8, hot: true },   // floor, mid
  { x: TILE * 40, y: TILE * 5, hot: true },   // elevated
  { x: TILE * 30, y: TILE * 8, hot: true },   // floor, mid
  { x: TILE * 25, y: TILE * 0, hot: false },  // near ceiling
  { x: TILE * 48, y: TILE * 0, hot: false },  // near ceiling, right
];
