// Fogueira — state machine UNLIT→LIGHTING→LIT, heuristic heal

import { BONFIRE_W, BONFIRE_H, BONFIRE_LIGHTING_TIME, BONFIRE_ANIM_TIME, BONFIRE_HEAL_AMOUNT, SFX } from "../core/Constants";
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
    this.sprite = new Sprite("assets/sprites/bonfire_unlit.png");
    this.sprite.setPosition(x + BONFIRE_W / 2, y + BONFIRE_H / 2);
    this.sprite.setSize(BONFIRE_W, BONFIRE_H);
  }

  update(dt: number): void {
    switch (this.state) {
      case BonfireState.LIGHTING:
        this._timer -= dt;
        if (this._timer <= 0) {
          this.state = BonfireState.LIT;
          this.sprite.setAnimation(
            ["assets/sprites/bonfire_lit_0.png", "assets/sprites/bonfire_lit_1.png"],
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

  light(playerHearts: number): void {
    if (this.state !== BonfireState.UNLIT) return;
    this.state = BonfireState.LIGHTING;
    this._timer = BONFIRE_LIGHTING_TIME;
    this.sprite.setTexture("assets/sprites/bonfire_lit_0.png");
    audioManager.playSfx(SFX.BONFIRE);

    // Heal: se o player perdeu pelo menos 1 coração, cura até o máximo
    if (playerHearts < 5) {
      // heal amount calculado externamente pelo PhaseManager
    }
  }

  isPlayerInRange(px: number, py: number): boolean {
    return (
      px + 10 > this.x &&
      px < this.x + this.w &&
      py + 16 > this.y &&
      py < this.y + this.h
    );
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
