// Player — lógica pura (update determinístico) + sprite wrapper

import {
  WALK_SPEED,
  RUN_SPEED,
  JUMP_VEL,
  PLAYER_W,
  PLAYER_H,
  PLAYER_OFFSET_Y,
  INVINCIBILITY_TIME,
  RUN_FRAME_TIME,
  BLINK_MIN_A,
  BLINK_MAX_A,
  BLINK_INTERVAL,
  SFX,
} from "../core/Constants";
import { input } from "../core/Input";
import { moveAndSlide, Body } from "../core/Physics";
import { Rect } from "../core/AABB";
import { Signal } from "../core/Signal";
import { Sprite } from "../render/Sprite";
import { audioManager } from "../state/AudioManager";

export class Player {
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  readonly w = PLAYER_W;
  readonly h = PLAYER_H;
  onFloor = false;

  facingRight = true;
  hearts = 5;
  maxHearts = 5;
  invincible = false;
  alive = true;

  readonly heartsChanged = new Signal<[number]>();
  readonly died = new Signal<[]>();

  sprite: Sprite;

  private _invincibleTimer = 0;
  private _blinkTimer = 0;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.sprite = new Sprite("assets/sprites/zeca_idle.png");
    this.sprite.setPosition(x, y + PLAYER_OFFSET_Y);
    this.sprite.setSize(PLAYER_W, PLAYER_H);
  }

  /** Lógica pura de update (determinística, sem depender de THREE/PIXI) */
  update(dt: number, statics: Rect[], triggers: Rect[]): void {
    if (!this.alive) return;

    // Input
    const moveRight = input.isActionPressed("move_right");
    const moveLeft = input.isActionPressed("move_left");
    const run = input.isActionPressed("run");
    const jump = input.isActionJustPressed("jump");

    // Movimento horizontal
    if (moveRight) {
      this.vx = run ? RUN_SPEED : WALK_SPEED;
      this.facingRight = true;
    } else if (moveLeft) {
      this.vx = run ? -RUN_SPEED : -WALK_SPEED;
      this.facingRight = false;
    } else {
      this.vx = 0;
    }

    // Pulo
    if (jump && this.onFloor) {
      this.vy = JUMP_VEL;
      this.onFloor = false;
      audioManager.playSfx(SFX.JUMP);
    }

    // Física
    const body: Body = {
      x: this.x,
      y: this.y,
      w: this.w,
      h: this.h,
      vx: this.vx,
      vy: this.vy,
      onFloor: this.onFloor,
    };
    const result = moveAndSlide(body, statics, dt);
    this.x = result.x;
    this.y = result.y;
    this.vx = result.vx;
    this.vy = result.vy;
    this.onFloor = result.onFloor;

    // Invincibilidade
    if (this.invincible) {
      this._invincibleTimer -= dt;
      if (this._invincibleTimer <= 0) {
        this.invincible = false;
        this.sprite.setOpacity(1);
      }
    }

    // Animação sprite
    this._updateSprite(dt);
  }

  private _updateSprite(dt: number): void {
    if (!this.alive) return;

    // Flip
    this.sprite.setFlip(!this.facingRight);

    // Blink durante invincibilidade
    if (this.invincible) {
      this._blinkTimer += dt;
      if (this._blinkTimer >= BLINK_INTERVAL) {
        this._blinkTimer = 0;
        const a = this.sprite.pixi.alpha;
        this.sprite.setOpacity(a >= BLINK_MAX_A ? BLINK_MIN_A : BLINK_MAX_A);
      }
    }

    // Animação de corrida
    if (Math.abs(this.vx) > 0 && this.onFloor) {
      this.sprite.setAnimation(
        ["assets/sprites/zeca_run_0.png", "assets/sprites/zeca_run_1.png"],
        RUN_FRAME_TIME,
      );
    } else {
      this.sprite.setTexture(
        !this.onFloor
          ? this.vy < 0
            ? "assets/sprites/zeca_jump.png"
            : "assets/sprites/zeca_fall.png"
          : "assets/sprites/zeca_idle.png",
      );
    }

    this.sprite.setPosition(this.x, this.y + PLAYER_OFFSET_Y);
  }

  takeDamage(): void {
    if (this.invincible || !this.alive) return;
    this.hearts = Math.max(0, this.hearts - 1);
    this.heartsChanged.emit(this.hearts);
    audioManager.playSfx(SFX.DAMAGE);

    if (this.hearts <= 0) {
      this.die();
      return;
    }

    this.invincible = true;
    this._invincibleTimer = INVINCIBILITY_TIME;
    this._blinkTimer = 0;
  }

  heal(amount: number): void {
    if (!this.alive) return;
    this.hearts = Math.min(this.maxHearts, this.hearts + amount);
    this.heartsChanged.emit(this.hearts);
  }

  die(): void {
    this.alive = false;
    this.vx = 0;
    this.vy = 0;
    this.sprite.setOpacity(0);
    this.died.emit();
    audioManager.playSfx(SFX.DEATH);
  }

  respawn(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.hearts = this.maxHearts;
    this.alive = true;
    this.invincible = false;
    this.onFloor = false;
    this.sprite.setOpacity(1);
    this.sprite.setTexture("assets/sprites/zeca_idle.png");
    this.sprite.setPosition(x, y + PLAYER_OFFSET_Y);
    this.heartsChanged.emit(this.hearts);
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
