// moveAndSlide custom — AABB-based, parity com Godot CharacterBody2D
// NÃO usa Rapier/planck — jogo só tem 1 dinâmico + retângulos estáticos

import { GRAVITY } from "./Constants";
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
 * Move um body cinemático contra statics (resolução em X, depois Y).
 * Retorna novas posições e velocidades.
 */
export function moveAndSlide(
  body: Body,
  statics: Rect[],
  dt: number,
): MoveResult {
  let { x, y, vx, vy, w, h } = body;
  let onFloor = false;

  // Gravidade
  vy += GRAVITY * dt;

  // Move X
  x += vx * dt;
  const playerX: Rect = { x, y, w, h };
  for (const s of statics) {
    if (overlap(playerX, s)) {
      const { dx } = overlapAmount(playerX, s);
      x += dx;
      vx = 0;
      playerX.x = x; // atualiza p/ próximo static
    }
  }

  // Move Y
  y += vy * dt;
  const playerY: Rect = { x, y, w, h };
  for (const s of statics) {
    if (overlap(playerY, s)) {
      const { dy } = overlapAmount(playerY, s);
      y += dy;
      if (dy < 0) {
        // Empurrado para cima → bateu chão
        onFloor = true;
      }
      if (dy > 0) {
        // Empurrado para baixo → bateu teto
        vy = 0;
      }
      playerY.y = y;
    }
  }

  return { x, y, vx, vy, onFloor };
}
