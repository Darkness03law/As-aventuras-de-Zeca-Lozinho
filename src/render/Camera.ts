// Câmera 2D — Camera2D do Godot em PixiJS
// O container da fase é movido (offset) em vez da câmera

import { Container } from "pixi.js";
import { CAM_Y, VIRT_W, VIRT_H, PHASE_W, PHASE_H, TILE } from "../core/Constants";

export class Camera {
  private _container: Container;
  x = 0;
  y = 0;

  constructor(container: Container) {
    this._container = container;
  }

  /** Segue um alvo (player.x, player.y) com clamp */
  follow(targetX: number, targetY?: number): void {
    const halfW = VIRT_W / 2;
    const halfH = VIRT_H / 2;
    const clampedX = clamp(targetX, halfW, PHASE_W - halfW);
    this.x = Math.round(clampedX);
    const focusY = targetY ?? CAM_Y;
    const minY = halfH - TILE * 2;
    const maxY = PHASE_H - TILE;
    this.y = Math.round(clamp(focusY, minY, maxY));
    // container offset = screen_center - camera_position
    this._container.x = -this.x + halfW;
    this._container.y = -this.y + halfH;
  }

  /** Para cenas sem scroll (menu) */
  setOrigin(): void {
    this.x = 0;
    this.y = 0;
    this._container.x = 0;
    this._container.y = 0;
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
