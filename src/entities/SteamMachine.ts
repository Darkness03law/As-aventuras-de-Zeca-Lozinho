// Máquina de vapor — HOT empurra pra cima, COLD empurra pra baixo

import { STEAM_HOT_PUSH, STEAM_COLD_ACCEL, GRAVITY } from "../core/Constants";
import { Rect } from "../core/AABB";
import { Sprite } from "../render/Sprite";

export enum SteamMode {
  HOT,
  COLD,
}

export class SteamMachine {
  x: number;
  y: number;
  readonly w = 32;
  readonly h = 32;
  mode: SteamMode;

  private _zone: Rect;

  sprite: Sprite;

  constructor(x: number, y: number, mode: SteamMode) {
    this.x = x;
    this.y = y;
    this.mode = mode;
    // Zona de vapor: ocupa a área acima da máquina
    this._zone = { x: this.x, y: this.y - 48, w: this.w, h: 48 };
    this.sprite = new Sprite(
      mode === SteamMode.HOT
        ? "assets/sprites/steam_machine_hot.png"
        : "assets/sprites/steam_machine_cold.png",
    );
    this.sprite.setPosition(x + this.w / 2, y + this.h / 2);
    this.sprite.setSize(this.w, this.h);
  }

  get zone(): Rect {
    return this._zone;
  }

  /** Aplica força do vapor no player. Retorna novo vy */
  applyForce(vy: number, dt: number): number {
    if (this.mode === SteamMode.HOT) {
      // HOT: push instantâneo para cima (aplica uma vez)
      // O PhaseManager garante que o push é aplicado enquanto overlap
      return STEAM_HOT_PUSH;
    } else {
      // COLD: aceleração contínua para baixo
      return vy + STEAM_COLD_ACCEL * dt;
    }
  }

  updateSprite(): void {
    // Já definido no construtor — sem animação por enquanto
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
