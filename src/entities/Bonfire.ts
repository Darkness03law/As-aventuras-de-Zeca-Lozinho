// Fogueira — state machine UNLIT→LIGHTING→LIT
// Começa apagada; acende ao player passar perto; fica animada quando LIT.

import {
  BONFIRE_W,
  BONFIRE_H,
  BONFIRE_LIGHTING_TIME,
  BONFIRE_ANIM_TIME,
  PLAYER_W,
  PLAYER_H,
  SFX,
} from "../core/Constants";
import { Signal } from "../core/Signal";
import { Sprite } from "../render/Sprite";
import { audioManager } from "../state/AudioManager";

export enum BonfireState {
  UNLIT,
  LIGHTING,
  LIT,
}

export class Bonfire {
  x: number;
  y: number;
  readonly w = BONFIRE_W;
  readonly h = BONFIRE_H;
  state = BonfireState.UNLIT;

  readonly lit = new Signal<[]>();

  sprite: Sprite;
  private _timer = 0;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    // Sempre começa apagada
    this.sprite = new Sprite("assets/sprites/bonfire_unlit.png");
    this.sprite.setPosition(x + BONFIRE_W / 2, y + BONFIRE_H / 2);
    this.sprite.setSize(BONFIRE_W, BONFIRE_H);
  }

  update(dt: number): void {
    switch (this.state) {
      case BonfireState.LIGHTING:
        this._timer -= dt;
        // Já mostra chama durante ignição
        this.sprite.updateAnimation(dt);
        if (this._timer <= 0) {
          this.state = BonfireState.LIT;
          // Garante loop de animação acesa
          this.sprite.setAnimation(
            [
              "assets/sprites/bonfire_lit_0.png",
              "assets/sprites/bonfire_lit_1.png",
            ],
            BONFIRE_ANIM_TIME,
          );
          this.lit.emit();
        }
        break;

      case BonfireState.LIT:
        this.sprite.updateAnimation(dt);
        break;
    }
  }

  /** Acende se ainda UNLIT. Chamado quando player passa perto. */
  light(_playerHearts: number): void {
    if (this.state !== BonfireState.UNLIT) return;
    this.state = BonfireState.LIGHTING;
    this._timer = BONFIRE_LIGHTING_TIME;
    // Começa animação de chama imediatamente
    this.sprite.setAnimation(
      [
        "assets/sprites/bonfire_lit_0.png",
        "assets/sprites/bonfire_lit_1.png",
      ],
      BONFIRE_ANIM_TIME,
    );
    audioManager.playSfx(SFX.BONFIRE);
  }

  /**
   * Player “passou pela fogueira” — overlap com margem generosa.
   * px/py = canto superior esquerdo do AABB do player.
   */
  isPlayerInRange(px: number, py: number): boolean {
    const marginX = 12;
    const marginY = 8;
    return (
      px + PLAYER_W + marginX > this.x &&
      px < this.x + this.w + marginX &&
      py + PLAYER_H + marginY > this.y &&
      py < this.y + this.h + marginY
    );
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
