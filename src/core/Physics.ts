// moveAndSlide custom — AABB-based, parity com Godot CharacterBody2D
// Sub-stepping: divide dt em passos ≤ TILE/vy máx p/ evitar tunnelling

import { GRAVITY, MAX_FALL_SPEED } from "./Constants";
import { Rect, overlap, overlapAmount } from "./AABB";

export interface Body {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  onFloor: boolean;
}

export interface MoveResult {
  x: number;
  y: number;
  vx: number;
  vy: number;
  onFloor: boolean;
}

/**
 * Move um body cinemático contra statics com sub-stepping anti-tunnelling.
 * Resolve X, depois Y; seta onFloor se houve contato inferior.
 */
export function moveAndSlide(
  body: Body,
  statics: Rect[],
  dt: number,
): MoveResult {
  let { x, y, vx, vy, w, h } = body;
  let onFloor = false;

  // Gravidade só quando não está no chão (paridade Godot)
  if (!body.onFloor) {
    vy += GRAVITY * dt;
    vy = Math.min(vy, MAX_FALL_SPEED);
  } else if (vy > 0) {
    vy = 0;  // zera velocidade vertical no chão
  }

  // —— Sub-stepping para Y (evita atravessar plataformas finas) ——
  // Divide dt em sub-passos onde |vy * subDt| ≤ TILE
  // dt = 1/60 a 1/30, vy máx = 480 → max disp = 480/30 = 16px
  // Com MAX_FALL_SPEED=480 e dt≤1/30, um sub-passo só é suficiente
  // Sub-passos extra p/ segurança em caso de lag (dt grande)
  let remainingDt = dt;
  const maxStep = 16; // TILE
  while (remainingDt > 0) {
    const stepDt = Math.min(remainingDt, maxStep / Math.max(Math.abs(vy), 1));
    remainingDt -= stepDt;

    // —— Move X ——
    x += vx * stepDt;
    const playerX: Rect = { x, y, w, h };
    for (const s of statics) {
      if (overlap(playerX, s)) {
        const { dx } = overlapAmount(playerX, s);
        x += dx;
        vx = 0;
        playerX.x = x;
      }
    }

    // —— Move Y ——
    y += vy * stepDt;
    const playerY: Rect = { x, y, w, h };
    for (const s of statics) {
      if (overlap(playerY, s)) {
        const { dy } = overlapAmount(playerY, s);
        y += dy;
        // Detecta contato com o chão (inclusive encosto exato)
        if (dy < 0 || (dy === 0 && y + h === s.y && vy >= 0)) {
          onFloor = true;
        }
        if (dy > 0) {
          vy = 0;
        }
        playerY.y = y;
      }
    }
  }

  return { x, y, vx, vy, onFloor };
}
