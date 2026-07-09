// Câmera 2D — Camera2D do Godot em PixiJS
// O container da fase é movido (offset negativo) em vez da câmera

import { Container } from "pixi.js";
import { CAM_Y, VIRT_W, PHASE_W } from "../core/Constants";

export class Camera {
  private _container: Container;
  x = 0;
  y = 0;

  constructor(container: Container) {
    this._container = container;
  }

  /** Segue um alvo (player.x) com clamp */
  follow(targetX: number): void {
    const halfW = VIRT_W / 2;
    const clampedX = clamp(targetX, halfW, PHASE_W - halfW);
    this.x = Math.round(clampedX); // pixel snap (equiv a roundf())
    this.y = CAM_Y;
    this._container.x = -this.x + halfW;
    this._container.y = -this.y + CAM_Y;
  }

  /** Para fases sem scroll (menu) */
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
