// Gerador procedural de plataformas com path garantido por pulo.
// Dois caminhos até o objetivo:
//   - metal/snow: caminho seguro (sem dano)
//   - ice: caminho de desafio (dano)
// Gelo nunca é o único caminho; metal sempre chega no goal.

import {
  TILE,
  PHASE_W,
  PHASE_H,
  BONFIRE_H,
  JUMP_VEL,
  GRAVITY,
  WALK_SPEED,
  RUN_SPEED,
  MAX_JUMP_HEIGHT_PX,
  MAX_JUMP_HEIGHT_TILES,
  MAX_JUMP_DIST_WALK_PX,
  PLAYER_W,
} from "../core/Constants";
import type { PlatformRect, BonfirePos, SteamPos, TileType } from "./phases";

export type Rng = () => number; // [0, 1)

const PHASE_W_TILES = Math.floor(PHASE_W / TILE); // 60

export interface MontesLevel {
  platforms: PlatformRect[];
  bonfires: BonfirePos[];
}

export interface FabricaLevel {
  platforms: PlatformRect[];
  bonfires: BonfirePos[];
  steam: SteamPos[];
}

/** Seeded LCG — determinístico p/ testes */
export function mulberry32(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick<T>(rng: Rng, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)]!;
}

// —— Jump reachability (tile units, y-down) ——
// Max jump height ≈ 3 tiles; generation uses MAX_JUMP_HEIGHT_TILES (2) max climb + walk-speed gaps
// so casual play (sem run) ainda alcança.
// Player needs PLAYER_H (20px) to fit between platforms.
// Space = MIN_VERT_TILES*TILE - PLAT_H. Need space >= PLAYER_H.
// 2*16 - 8 = 24px >= 20px ✓
export const MIN_VERT_TILES = 2;
export const MAX_JUMP_UP_TILES = MAX_JUMP_HEIGHT_TILES;
/** Thin platforms — more fit vertically */
export const PLAT_H = TILE / 2; // 8px
/** Min horizontal gap in tiles between consecutive platforms (0 = adjacent). */
export const GEN_MIN_GAP_TILES = 0;
/** Cap horizontal gap — 0 = all platforms adjacent or overlapping. */
const GEN_MAX_GAP_TILES = 0;

/**
 * Max horizontal gap (px, edge-to-edge) for a jump with vertical delta dyPx
 * (positive dyPx = target higher / smaller y).
 * @param useWalk se true, usa WALK_SPEED (geração segura); senão RUN.
 */
export function maxJumpGapPx(dyPx: number, useWalk = false): number {
  if (dyPx > MAX_JUMP_HEIGHT_PX) return 0;
  const target = -dyPx;
  const a = 0.5 * GRAVITY;
  const b = JUMP_VEL;
  const c = -target;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return 0;
  const t = (-b + Math.sqrt(disc)) / (2 * a);
  const speed = useWalk ? WALK_SPEED : RUN_SPEED;
  return speed * t;
}

/** Can player jump from top of `from` to top of `to`? */
export function canJumpBetween(
  from: PlatformRect,
  to: PlatformRect,
  useWalk = false,
): boolean {
  const dyPx = from.y - to.y;
  if (dyPx > MAX_JUMP_UP_TILES * TILE) return false;

  const fromR = from.x + from.w;
  const toL = to.x;
  const toR = to.x + to.w;
  const fromL = from.x;
  // Effective distance = edge gap + player width (center-to-center at edges)
  let effectiveDist = PLAYER_W;
  if (toL >= fromR) effectiveDist = (toL - fromR) + PLAYER_W;
  else if (fromL >= toR) effectiveDist = (fromL - toR) + PLAYER_W;

  return effectiveDist <= maxJumpGapPx(dyPx, useWalk);
}

function nodeRect(n: ChainNode): PlatformRect {
  return {
    x: n.x * TILE,
    y: n.y * TILE,
    w: n.w * TILE,
    h: PLAT_H,
    type: n.type,
  };
}

/** Floor standable strip used as jump origin near spawn. */
function floorStandRect(xTile: number, wTiles = 4): PlatformRect {
  return {
    x: xTile * TILE,
    y: TILE * 9,
    w: wTiles * TILE,
    h: TILE,
    type: "metal",
  };
}

function standableTop(p: PlatformRect): PlatformRect {
  if (p.type === "snow" || p.h > TILE) {
    return { x: p.x, y: p.y, w: p.w, h: TILE, type: p.type };
  }
  return p;
}

function isSafeType(t: TileType): boolean {
  return t === "metal" || t === "snow";
}

/** BFS over platforms matching filter, from start. Returns visited indices into `nodes`. */
function bfsReachable(
  nodes: PlatformRect[],
  start: PlatformRect,
  allow: (p: PlatformRect) => boolean,
): Set<number> {
  const tops = nodes.map(standableTop);
  const startTop: PlatformRect = {
    x: start.x,
    y: start.y,
    w: start.w,
    h: TILE,
    type: start.type,
  };

  const visited = new Set<number>();
  const queue: number[] = [];

  for (let i = 0; i < tops.length; i++) {
    if (!allow(nodes[i]!)) continue;
    const t = tops[i]!;
    if (
      canJumpBetween(startTop, t, true) ||
      (t.y === startTop.y &&
        !(t.x + t.w <= startTop.x || startTop.x + startTop.w <= t.x))
    ) {
      visited.add(i);
      queue.push(i);
    }
  }

  while (queue.length) {
    const i = queue.shift()!;
    const a = tops[i]!;
    for (let j = 0; j < tops.length; j++) {
      if (visited.has(j) || !allow(nodes[j]!)) continue;
      // Walk-speed reach: geração e validação usam o mesmo critério
      if (canJumpBetween(a, tops[j]!, true)) {
        visited.add(j);
        queue.push(j);
      }
    }
  }
  return visited;
}

/** Every floating platform reachable (any type). */
export function allPlatformsReachable(
  platforms: PlatformRect[],
  start: PlatformRect,
): boolean {
  const nodes = platforms.filter(
    (p) => p.type !== "wall" && p.y >= 0 && p.h <= TILE * 3,
  );
  const visited = bfsReachable(nodes, start, () => true);
  const floorY = TILE * 9;
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i]!.y < floorY && !visited.has(i)) return false;
  }
  return true;
}

/**
 * Goal reachable using only safe platforms (metal/snow/floor) — never forced onto ice.
 */
export function hasSafePathToGoal(
  platforms: PlatformRect[],
  start: PlatformRect,
  goal: PlatformRect,
): boolean {
  const nodes = platforms.filter(
    (p) => p.type !== "wall" && p.y >= 0 && isSafeType(p.type),
  );
  // Include goal as node if not already
  const all = [...nodes];
  const goalTop = standableTop(goal);
  if (!all.some((p) => p.x === goal.x && p.y === goal.y && p.w === goal.w)) {
    all.push(goalTop);
  }
  const visited = bfsReachable(all, start, (p) => isSafeType(p.type));
  // Goal reachable if we can jump to it from any visited safe node, or goal itself visited
  for (const i of visited) {
    const n = all[i]!;
    if (n.x === goalTop.x && n.y === goalTop.y) return true;
    if (canJumpBetween(standableTop(n), goalTop)) return true;
  }
  // Also check start → goal direct
  return canJumpBetween(
    { x: start.x, y: start.y, w: start.w, h: TILE, type: start.type },
    goalTop,
  );
}

/**
 * Ice is a real path: at least one ice platform, and ice connects into the graph
 * (reachable from start when ice is allowed).
 */
export function hasIceChallengePath(
  platforms: PlatformRect[],
  start: PlatformRect,
): boolean {
  const ice = platforms.filter((p) => p.type === "ice");
  if (ice.length === 0) return false;
  const nodes = platforms.filter(
    (p) => p.type !== "wall" && p.y >= 0 && p.h <= TILE * 3,
  );
  const visited = bfsReachable(nodes, start, () => true);
  // At least one ice node visited
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i]!.type === "ice" && visited.has(i)) return true;
  }
  return false;
}

function bounds(): PlatformRect[] {
  return [
    { x: -TILE, y: 0, w: TILE, h: PHASE_H, type: "wall" }, // left
    { x: PHASE_W, y: 0, w: TILE, h: PHASE_H, type: "wall" }, // right
    // No ceiling — gravity brings player back down, and high platforms need headroom
  ];
}

function montesFloor(): PlatformRect[] {
  return [
    { x: 0, y: TILE * 9, w: TILE * 4, h: TILE * 2, type: "metal" },
    { x: TILE * 4, y: TILE * 9, w: PHASE_W - TILE * 4, h: TILE, type: "metal" },
    { x: 0, y: TILE * 10, w: PHASE_W, h: TILE * 2, type: "metal" },
  ];
}

function fabricaFloor(): PlatformRect[] {
  return [{ x: 0, y: TILE * 9, w: PHASE_W, h: TILE * 2, type: "metal" }];
}

interface ChainNode {
  x: number; // tile
  y: number; // tile (top)
  w: number; // tiles
  type: TileType;
}

/** Cada hop consecutivo da chain metal é alcançável andando+pulando. */
export function metalChainFullyReachable(nodes: ChainNode[]): boolean {
  for (let i = 1; i < nodes.length; i++) {
    if (!canJumpBetween(nodeRect(nodes[i - 1]!), nodeRect(nodes[i]!), true)) {
      return false;
    }
  }
  return true;
}

/**
 * Metal-only chain — cada hop validado com canJumpBetween (walk).
 * Gaps ≤ GEN_MAX_GAP_TILES; subida ≤ 2 tiles.
 */
function placeMetalChain(
  rng: Rng,
  opts: {
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    minY: number;
    maxY: number;
  },
): ChainNode[] {
  const nodes: ChainNode[] = [];

  // Primeira pad: MIN_VERT_TILES acima do chão, bem perto (alcançável andando+pulo)
  {
    const w = randInt(rng, 3, 4);
    const nx = opts.startX;
    const ny = Math.max(opts.minY, opts.startY - MIN_VERT_TILES);
    const candidate: ChainNode = { x: nx, y: ny, w, type: "metal" };
    const fromFloor = floorStandRect(Math.max(0, nx - 2), 6);
    if (!canJumpBetween(fromFloor, nodeRect(candidate), true)) {
      // Fallback ultra-seguro: pad acima do chão, gap mínimo
      candidate.x = opts.startX;
      candidate.y = Math.max(opts.minY, opts.startY - MIN_VERT_TILES);
      candidate.w = 3;
    }
    nodes.push(candidate);
  }

  let guard = 0;
  while (guard++ < 50) {
    const last = nodes[nodes.length - 1]!;
    if (last.x + last.w >= opts.endX - 2) break;

    const remainingY = last.y - opts.endY;
    // Subidas de MIN_VERT_TILES; mesma altura para correr; descidas de MIN_VERT_TILES
    let dyOptions: number[];
    if (remainingY >= MIN_VERT_TILES) dyOptions = [-MIN_VERT_TILES, -MIN_VERT_TILES, -MIN_VERT_TILES, 0];
    else if (remainingY > 0) dyOptions = [0, 0, -MIN_VERT_TILES];
    else if (remainingY < 0) dyOptions = [0, MIN_VERT_TILES, MIN_VERT_TILES];
    else dyOptions = [0, 0, MIN_VERT_TILES];

    let placed = false;
    // Tenta alguns candidatos até achar um hop válido
    for (let attempt = 0; attempt < 12 && !placed; attempt++) {
      let dy = pick(rng, dyOptions);
      let ny = last.y + dy;
      ny = Math.max(opts.minY, Math.min(opts.maxY, ny));
      dy = ny - last.y;
      if (dy < -MAX_JUMP_UP_TILES) continue;

      const maxGapPx = maxJumpGapPx(-dy * TILE, true) - PLAYER_W;
      // Skip this dy if physics can't cover even the minimum gap
      if (maxGapPx < GEN_MIN_GAP_TILES * TILE) continue;
      const maxGap = Math.min(GEN_MAX_GAP_TILES, Math.floor(maxGapPx / TILE));
      const gap = randInt(rng, GEN_MIN_GAP_TILES, maxGap);
      const w = randInt(rng, 2, 3);
      const nx = last.x + last.w + gap;
      if (nx + w > PHASE_W_TILES - 2) break;

      const candidate: ChainNode = { x: nx, y: ny, w, type: "metal" };
      if (canJumpBetween(nodeRect(last), nodeRect(candidate), true)) {
        nodes.push(candidate);
        placed = true;
      }
    }

    if (!placed) {
      // Força hop mínimo seguro: gap mínimo, sobe 2 se precisa
      const needUp = last.y > opts.endY;
      let ny = needUp
        ? Math.max(opts.minY, last.y - MIN_VERT_TILES)
        : last.y;
      let candidate: ChainNode = {
        x: last.x + last.w + GEN_MIN_GAP_TILES,
        y: ny,
        w: 2,
        type: "metal",
      };
      if (candidate.x + candidate.w > PHASE_W_TILES - 2) break;
      if (!canJumpBetween(nodeRect(last), nodeRect(candidate), true)) {
        // Tenta horizontal puro
        candidate.y = last.y;
        if (!canJumpBetween(nodeRect(last), nodeRect(candidate), true)) break;
      }
      nodes.push(candidate);
    }
  }

  // Bridge até end: hops curtos validados
  guard = 0;
  while (guard++ < 40) {
    const last = nodes[nodes.length - 1]!;
    const goal: PlatformRect = {
      x: opts.endX * TILE,
      y: opts.endY * TILE,
      w: TILE * 3,
      h: PLAT_H,
      type: "metal",
    };
    if (canJumpBetween(nodeRect(last), goal, true)) break;

    const deltaY = opts.endY - last.y;
    let dy = 0;
    if (deltaY < 0) dy = -MIN_VERT_TILES;
    else if (deltaY > 0) dy = MIN_VERT_TILES;

    let ny = Math.max(opts.minY, Math.min(opts.maxY, last.y + dy));
    const candidate: ChainNode = {
      x: last.x + last.w + GEN_MIN_GAP_TILES,
      y: ny,
      w: 2,
      type: "metal",
    };
    if (candidate.x + candidate.w > opts.endX) {
      // Alinha verticalmente com o goal usando overlap x (evita gap 0)
      candidate.x = last.x + 1;
      candidate.y = Math.max(opts.minY, Math.min(opts.maxY, opts.endY));
    }
    if (!canJumpBetween(nodeRect(last), nodeRect(candidate), true)) {
      // Sobe no lugar (overlap x) — 2 tiles up
      candidate.x = last.x + 1;
      candidate.y = Math.max(opts.minY, last.y - MIN_VERT_TILES);
      if (!canJumpBetween(nodeRect(last), nodeRect(candidate), true)) break;
    }
    nodes.push(candidate);
  }

  return nodes;
}

/**
 * Ice challenge path: branches from metal with hop-validated ice pads.
 * Cada pad de gelo é alcançável por pulo (walk) a partir do anterior ou do metal.
 */
function placeIceChallengePath(
  rng: Rng,
  metal: ChainNode[],
  opts: { minY: number; maxY: number; minX: number; maxX: number },
): ChainNode[] {
  if (metal.length < 2) return [];

  const ice: ChainNode[] = [];
  const branches = randInt(rng, 2, 3);
  const used = new Set<number>();

  for (let b = 0; b < branches; b++) {
    const startIdx = randInt(rng, 0, Math.max(0, metal.length - 2));
    if (used.has(startIdx)) continue;
    used.add(startIdx);
    const anchor = metal[startIdx]!;
    if (anchor.x < opts.minX) continue;

    const side = rng() < 0.5 ? -1 : 1;
    let prev: ChainNode = anchor;
    const hops = randInt(rng, 2, 3);
    const branch: ChainNode[] = [];

    for (let h = 0; h < hops; h++) {
      let placed = false;
      for (let attempt = 0; attempt < 10 && !placed; attempt++) {
        const dy = pick(rng, [0, side * MIN_VERT_TILES, side * MIN_VERT_TILES]);
        let ny = prev.y + dy;
        ny = Math.max(opts.minY, Math.min(opts.maxY, ny));
        if (Math.abs(ny - prev.y) > MAX_JUMP_UP_TILES) continue;

        const maxGapPx = maxJumpGapPx((prev.y - ny) * TILE, true) - PLAYER_W;
        if (maxGapPx < GEN_MIN_GAP_TILES * TILE) continue;
        const maxGap = Math.min(
          GEN_MAX_GAP_TILES,
          Math.floor(maxGapPx / TILE),
        );
        const gap = randInt(rng, GEN_MIN_GAP_TILES, maxGap);
        const w = randInt(rng, 2, 3);
        const nx = prev.x + prev.w + gap;
        if (nx + w > opts.maxX) break;

        const candidate: ChainNode = { x: nx, y: ny, w, type: "ice" };
        if (canJumpBetween(nodeRect(prev), nodeRect(candidate), true)) {
          branch.push(candidate);
          prev = candidate;
          placed = true;
        }
      }
      if (!placed) break;
    }

    // Só aceita branch se o 1º gelo sai do metal e o último volta a algum metal
    if (branch.length === 0) continue;
    const first = branch[0]!;
    const last = branch[branch.length - 1]!;
    const fromMetal = metal.some((m) =>
      canJumpBetween(nodeRect(m), nodeRect(first), true),
    );
    const toMetal = metal.some(
      (m) =>
        m.x >= last.x && canJumpBetween(nodeRect(last), nodeRect(m), true),
    );
    if (fromMetal && (toMetal || branch.length >= 1)) {
      // Se não rejoin, tenta 1 hop de gelo de volta
      if (!toMetal) {
        const target = metal.find((m) => m.x > last.x) ?? metal[metal.length - 1]!;
        const rejoin: ChainNode = {
          x: Math.min(opts.maxX - 2, last.x + last.w + 1),
          y: target.y,
          w: 2,
          type: "ice",
        };
        if (
          canJumpBetween(nodeRect(last), nodeRect(rejoin), true) &&
          canJumpBetween(nodeRect(rejoin), nodeRect(target), true)
        ) {
          branch.push(rejoin);
        }
      }
      ice.push(...branch);
    }
  }

  // Garante pelo menos 1 gelo alcançável do metal
  if (ice.length === 0) {
    for (const m of metal) {
      if (m.x < opts.minX) continue;
      const candidate: ChainNode = {
        x: m.x + m.w + GEN_MIN_GAP_TILES,
        y: Math.max(opts.minY, m.y - MIN_VERT_TILES),
        w: 2,
        type: "ice",
      };
      if (
        candidate.x + candidate.w <= opts.maxX &&
        canJumpBetween(nodeRect(m), nodeRect(candidate), true)
      ) {
        ice.push(candidate);
        break;
      }
    }
  }

  return ice;
}

function nodesToPlatforms(nodes: ChainNode[]): PlatformRect[] {
  return nodes.map((n) => ({
    x: n.x * TILE,
    y: n.y * TILE,
    w: n.w * TILE,
    h: PLAT_H,
    type: n.type,
  }));
}

/** Montes Gelados — metal seguro + ice desafio até a neve */
export function generateMontesLevel(rng: Rng = Math.random): MontesLevel {
  const platforms: PlatformRect[] = [...bounds(), ...montesFloor()];

  const snowX = 48;
  const snowY = 2;
  const snowW = 8;
  const snowH = 7;

  // Layout: spawn → chão livre → 1ª fogueira → só então plataformas
  // 1ª fogueira no chão, antes de qualquer pad flutuante
  const firstBonfireX = 6; // tiles (spawn em x=2)
  const chainStartX = 12; // primeira plataforma depois da fogueira

  const metal = placeMetalChain(rng, {
    startX: chainStartX,
    startY: 9,
    endX: snowX - 2,
    endY: snowY + 1,
    minY: 2,
    maxY: 7,
  });
  platforms.push(...nodesToPlatforms(metal));

  // Metal staircase into snow — degraus de 2 tiles quando possível, depois plano até snow
  const stairBaseY = Math.min(7, metal.length ? metal[metal.length - 1]!.y : 7);
  const stairLeft = snowX - 6;
  let sx = stairLeft;
  let sy = stairBaseY;
  while (sx < snowX) {
    platforms.push({
      x: sx * TILE,
      y: sy * TILE,
      w: TILE,
      h: PLAT_H,
      type: "metal",
    });
    if (sy <= snowY) {
      // Já atingiu a altura da snow, continua horizontalmente
      sx += 1;
    } else {
      // Ainda precisa subir
      sy -= MIN_VERT_TILES;
      sx += 1;
    }
  }

  platforms.push({
    x: snowX * TILE,
    y: snowY * TILE,
    w: snowW * TILE,
    h: snowH * TILE,
    type: "snow",
  });

  // Ice challenge path (parallel to metal) — só depois da 1ª fogueira
  const ice = placeIceChallengePath(rng, metal, {
    minY: 2,
    maxY: 7,  // Must be <= 7 to satisfy "floating pads at least MIN_VERT_TILES above floor"
    minX: chainStartX + 2,
    maxX: snowX - 2,
  });
  platforms.push(...nodesToPlatforms(ice));

  // If no ice placed, force a short ice challenge mid-map with metal still available
  if (ice.length === 0 && metal.length >= 2) {
    for (const m of metal) {
      const candidate: PlatformRect = {
        x: (m.x + m.w + GEN_MIN_GAP_TILES) * TILE,
        y: Math.max(2, Math.min(7, m.y - MIN_VERT_TILES)) * TILE,
        w: 2 * TILE,
        h: PLAT_H,
        type: "ice",
      };
      if (
        candidate.x + candidate.w <= (snowX - 2) * TILE &&
        canJumpBetween(nodeRect(m), candidate, true)
      ) {
        platforms.push(candidate);
        break;
      }
    }
  }

  const bonfires: BonfirePos[] = [
    { x: TILE * firstBonfireX, y: TILE * 9 - BONFIRE_H },
    { x: TILE * 51, y: snowY * TILE - BONFIRE_H },
  ];

  const startFloor: PlatformRect = {
    x: 0,
    y: TILE * 9,
    w: TILE * 4,
    h: TILE,
    type: "metal",
  };
  const goal: PlatformRect = {
    x: snowX * TILE,
    y: snowY * TILE,
    w: snowW * TILE,
    h: TILE,
    type: "snow",
  };

  if (
    !hasSafePathToGoal(platforms, startFloor, goal) ||
    !allPlatformsReachable(platforms, startFloor)
  ) {
    return generateMontesFallback();
  }

  return { platforms, bonfires };
}

function generateMontesFallback(): MontesLevel {
  const platforms: PlatformRect[] = [...bounds(), ...montesFloor()];
  // Metal path — começa depois da 1ª fogueira (x=6)
  let x = 12;
  let y = 8;
  while (x < 42) {
    platforms.push({
      x: x * TILE,
      y: y * TILE,
      w: 3 * TILE,
      h: PLAT_H,
      type: "metal",
    });
    // Ice challenge path two tiles higher, same x-progress
    if (x >= 14 && x < 38) {
      platforms.push({
        x: (x + 1) * TILE,
        y: Math.max(2, y - MIN_VERT_TILES) * TILE,
        w: 2 * TILE,
        h: PLAT_H,
        type: "ice",
      });
    }
    x += 4;
    y = Math.max(2, y - MIN_VERT_TILES);
  }
  let sx = 42;
  let sy = 7;
  while (sx < 48) {
    platforms.push({
      x: sx * TILE,
      y: sy * TILE,
      w: TILE,
      h: PLAT_H,
      type: "metal",
    });
    if (sy <= 2) {
      sx += 1;
    } else {
      sy -= MIN_VERT_TILES;
      sx += 1;
    }
  }
  platforms.push({
    x: 48 * TILE,
    y: 2 * TILE,
    w: 8 * TILE,
    h: 7 * TILE,
    type: "snow",
  });
  return {
    platforms,
    bonfires: [
      { x: TILE * 6, y: TILE * 9 - BONFIRE_H },
      { x: TILE * 51, y: 2 * TILE - BONFIRE_H },
    ],
  };
}

/** Fábrica Congelada — metal seguro + ice desafio + steam */
export function generateFabricaLevel(rng: Rng = Math.random): FabricaLevel {
  const platforms: PlatformRect[] = [...bounds(), ...fabricaFloor()];

  const endX = 50;
  const endY = 5;

  // spawn → fogueira no chão → plataformas
  const firstBonfireX = 6;
  const chainStartX = 12;

  const metal = placeMetalChain(rng, {
    startX: chainStartX,
    startY: 9,
    endX,
    endY,
    minY: 3,
    maxY: 7,
  });
  // Estende o último nó da chain para cobrir a área do goal, evitando plataforma adjacente gap 0
  if (metal.length > 0) {
    const last = metal[metal.length - 1]!;
    const goalRightTiles = endX + 3;
    if (last.x + last.w < goalRightTiles) {
      last.w = goalRightTiles - last.x;
    }
  }
  platforms.push(...nodesToPlatforms(metal));

  // Ice challenge path — só depois da 1ª fogueira
  const ice = placeIceChallengePath(rng, metal, {
    minY: 3,
    maxY: 7,
    minX: chainStartX + 2,
    maxX: endX - 2,
  });
  platforms.push(...nodesToPlatforms(ice));

  if (ice.length === 0 && metal.length >= 2) {
    for (const m of metal) {
      const candidate: PlatformRect = {
        x: (m.x + m.w + GEN_MIN_GAP_TILES) * TILE,
        y: Math.max(3, Math.min(7, m.y - MIN_VERT_TILES)) * TILE,
        w: 2 * TILE,
        h: PLAT_H,
        type: "ice",
      };
      if (
        candidate.x + candidate.w <= (endX - 2) * TILE &&
        canJumpBetween(nodeRect(m), candidate, true)
      ) {
        platforms.push(candidate);
        break;
      }
    }
  }

  // 1ª fogueira no chão antes das plataformas; 2ª no meio; 3ª no goal
  const bonfires: BonfirePos[] = [
    { x: TILE * firstBonfireX, y: TILE * 9 - BONFIRE_H },
    { x: TILE * 22, y: TILE * 9 - BONFIRE_H },
    { x: TILE * 51, y: endY * TILE - BONFIRE_H },
  ];

  const steam: SteamPos[] = [
    { x: TILE * randInt(rng, 12, 16), y: TILE * 8, hot: true },
    { x: TILE * randInt(rng, 28, 32), y: TILE * 8, hot: true },
    { x: TILE * randInt(rng, 38, 42), y: TILE * randInt(rng, 5, 6), hot: true },
    { x: TILE * randInt(rng, 22, 28), y: TILE * 0, hot: false },
    { x: TILE * randInt(rng, 46, 50), y: TILE * 0, hot: false },
  ];

  const startFloor: PlatformRect = {
    x: 0,
    y: TILE * 9,
    w: TILE * 8,
    h: TILE,
    type: "metal",
  };
  const goal: PlatformRect = {
    x: endX * TILE,
    y: endY * TILE,
    w: 3 * TILE,
    h: PLAT_H,
    type: "metal",
  };

  if (
    !hasSafePathToGoal(platforms, startFloor, goal) ||
    !allPlatformsReachable(platforms, startFloor)
  ) {
    return generateFabricaFallback();
  }

  return { platforms, bonfires, steam };
}

function generateFabricaFallback(): FabricaLevel {
  const platforms: PlatformRect[] = [...bounds(), ...fabricaFloor()];
  // Metal path (always complete) — depois da 1ª fogueira em x=6
  const metalSteps = [
    { x: 12, y: 8, w: 3 },
    { x: 18, y: 6, w: 2 },
    { x: 24, y: 4, w: 2 },
    { x: 30, y: 4, w: 2 },
    { x: 36, y: 4, w: 2 },
    { x: 42, y: 5, w: 2 },
    { x: 46, y: 5, w: 2 },
    { x: 50, y: 5, w: 3 },
  ];
  for (const s of metalSteps) {
    platforms.push({
      x: s.x * TILE,
      y: s.y * TILE,
      w: s.w * TILE,
      h: PLAT_H,
      type: "metal",
    });
  }
  // Ice challenge path (parallel, higher)
  const iceSteps = [
    { x: 14, y: 5, w: 2 },
    { x: 20, y: 4, w: 2 },
    { x: 28, y: 3, w: 2 },
    { x: 36, y: 3, w: 2 },
    { x: 42, y: 3, w: 2 },
  ];
  for (const s of iceSteps) {
    platforms.push({
      x: s.x * TILE,
      y: s.y * TILE,
      w: s.w * TILE,
      h: PLAT_H,
      type: "ice",
    });
  }
  return {
    platforms,
    bonfires: [
      { x: TILE * 6, y: TILE * 9 - BONFIRE_H },
      { x: TILE * 22, y: TILE * 9 - BONFIRE_H },
      { x: TILE * 51, y: 5 * TILE - BONFIRE_H },
    ],
    steam: [
      { x: TILE * 14, y: TILE * 8, hot: true },
      { x: TILE * 30, y: TILE * 8, hot: true },
      { x: TILE * 40, y: TILE * 5, hot: true },
      { x: TILE * 25, y: TILE * 0, hot: false },
      { x: TILE * 48, y: TILE * 0, hot: false },
    ],
  };
}
