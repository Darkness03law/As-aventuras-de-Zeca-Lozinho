// Tipos de dados de fase — layouts gerados em levelGen.ts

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
