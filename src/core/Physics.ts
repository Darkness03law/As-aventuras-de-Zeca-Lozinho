// moveAndSlide custom — AABB-based, parity com Godot CharacterBody2D
// Resolução por velocidade evita stuck ao passar sob plataformas.

import { GRAVITY, MAX_FALL_SPEED } from "./Constants";
import { Rect, overlap } from "./AABB";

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
 * Colisão horizontal só com paredes laterais do volume sólido.
 * Não trata como parede:
 *  - player em cima (pés no topo)
 *  - player por baixo (cabeça no fundo) — pode passar embaixo
 *  - player atravessando o plano do topo (aterrissando / caindo no edge)
 */
function isHorizontalWall(player: Rect, s: Rect): boolean {
  const feet = player.y + player.h;
  const head = player.y;
  const sTop = s.y;
  const sBot = s.y + s.h;

  // Em cima
  if (feet <= sTop + 1) return false;
  // Por baixo — caminho livre sob a plataforma
  if (head >= sBot - 1) return false;
  // Atravessando o topo (cabeça ainda acima do topo) — é chão, não parede
  if (head < sTop) return false;

  return true;
}

export function moveAndSlide(
  body: Body,
  statics: Rect[],
  dt: number,
): MoveResult {
  let { x, y, vx, vy, w, h } = body;
  let onFloor = false;

  if (!body.onFloor) {
    vy += GRAVITY * dt;
    vy = Math.min(vy, MAX_FALL_SPEED);
  } else if (vy > 0) {
    vy = 0;
  }

  let remainingDt = dt;
  const maxStep = 16;
  while (remainingDt > 0) {
    const stepDt = Math.min(remainingDt, maxStep / Math.max(Math.abs(vy), 1));
    remainingDt -= stepDt;

    // —— Y primeiro (chão / teto) ——
    const prevY = y;
    const prevBottom = prevY + h;
    const prevTop = prevY;
    y += vy * stepDt;

    for (const s of statics) {
      const playerY: Rect = { x, y, w, h };
      if (!overlap(playerY, s)) continue;

      const sTop = s.y;
      const sBot = s.y + s.h;

      // Aterrissagem: vinha de cima (pés estavam em/acima do topo)
      if (vy >= 0 && prevBottom <= sTop + 1) {
        y = sTop - h;
        vy = 0;
        onFloor = true;
        continue;
      }

      // No ceiling collision — platforms are one-way (land on top only).
      // Player can jump through platforms from below.

      // Overlap residual
      if (vy > 0) {
        // Se o centro está acima do topo, pousa; senão empurra pra baixo do static
        if (prevY + h / 2 <= sTop || y < sTop) {
          y = sTop - h;
          vy = 0;
          onFloor = true;
        } else {
          y = sBot;
          vy = 0;
        }
      } else if (vy < 0) {
        // Passing through from below — no collision
        continue;
      } else {
        const up = y + h - sTop;
        const down = sBot - y;
        if (up <= down && up > 0) {
          y = sTop - h;
          onFloor = true;
        } else if (down > 0) {
          y = sBot;
        }
      }
    }

    // Snap de chão
    if (!onFloor && vy >= 0) {
      for (const s of statics) {
        const feet = y + h;
        if (feet >= s.y && feet <= s.y + 3 && x + w > s.x && x < s.x + s.w) {
          y = s.y - h;
          vy = 0;
          onFloor = true;
          break;
        }
      }
    }

    // —— X depois (paredes) ——
    if (vx !== 0) {
      x += vx * stepDt;
      const playerX: Rect = { x, y, w, h };
      for (const s of statics) {
        if (!overlap(playerX, s)) continue;
        if (!isHorizontalWall(playerX, s)) continue;

        if (vx > 0) x = s.x - w;
        else x = s.x + s.w;
        vx = 0;
        playerX.x = x;
      }
    }
  }

  return { x, y, vx, vy, onFloor };
}
