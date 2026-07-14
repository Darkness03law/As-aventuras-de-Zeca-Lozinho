// Player — lógica pura (update determinístico) + sprite wrapper

import {
  WALK_SPEED,
  RUN_SPEED,
  JUMP_VEL,
  PLAYER_W,
  PLAYER_H,
  PLAYER_SPRITE_W,
  PLAYER_SPRITE_H,
  INVINCIBILITY_TIME,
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
  private _jumpHeld = false;
  private _idleTimer = 0;

  // Animation state
  private _currentAnim = "";

  // Death animation
  private _deathTimer = 0;
  private _deathFrame = 0;
  private _deathSprites = Array.from({ length: 14 }, (_, i) =>
    `assets/sprites/zeca_death_${i}.png`,
  );
  private _deathStartX = 0;
  private _deathStartY = 0;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.sprite = new Sprite("assets/sprites/zeca_idle.png");
    // Sprite anchor is center — align so collision feet match sprite feet
    this.sprite.setPosition(
      x + PLAYER_W / 2,
      y + PLAYER_H - PLAYER_SPRITE_H / 2,
    );
    this.sprite.setSize(PLAYER_SPRITE_W, PLAYER_SPRITE_H);
  }

  /** Lógica pura de update (determinística, sem depender de THREE/PIXI) */
  update(dt: number, statics: Rect[], triggers: Rect[]): void {
    if (!this.alive) {
      this._updateDeathAnimation(dt);
      return;
    }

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
      this._jumpHeld = true;
      audioManager.playSfx(SFX.JUMP);
    }

    // Pulo variável: soltar o botão corta o pulo
    if (this._jumpHeld && input.isActionJustReleased("jump")) {
      this._jumpHeld = false;
      if (this.vy < 0) {
        this.vy = 0;
      }
    }

    // Reseta _jumpHeld quando toca no chão
    if (this.onFloor) {
      this._jumpHeld = false;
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
    this.sprite.updateAnimation(dt);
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

    const absVx = Math.abs(this.vx);
    let targetAnim = "";

    if (!this.onFloor) {
      // Airborne
      targetAnim = this.vy < 0 ? "jump" : "fall";
      if (this._currentAnim !== targetAnim) {
        this._currentAnim = targetAnim;
        this.sprite.setTexture(
          this.vy < 0
            ? "assets/sprites/zeca_jump.png"
            : "assets/sprites/zeca_fall.png",
        );
      }
      this._idleTimer = 0;
    } else if (absVx > 0) {
      // Moving on ground — walk vs run
      const isRunning = input.isActionPressed("run");
      targetAnim = isRunning ? "run" : "walk";

      if (this._currentAnim !== targetAnim) {
        this._currentAnim = targetAnim;
        if (isRunning) {
          this.sprite.setAnimation(
            [
              "assets/sprites/zeca_run_0.png",
              "assets/sprites/zeca_run_1.png",
              "assets/sprites/zeca_run_2.png",
              "assets/sprites/zeca_run_3.png",
            ],
            0.09,
          );
        } else {
          this.sprite.setAnimation(
            [
              "assets/sprites/zeca_walk_0.png",
              "assets/sprites/zeca_walk_1.png",
              "assets/sprites/zeca_walk_2.png",
              "assets/sprites/zeca_walk_3.png",
            ],
            0.11,
          );
        }
      }
      this._idleTimer = 0;
    } else {
      // Idle — flame flicker
      targetAnim = "idle";
      if (this._currentAnim !== targetAnim) {
        this._currentAnim = targetAnim;
        this.sprite.setAnimation(
          [
            "assets/sprites/zeca_idle_0.png",
            "assets/sprites/zeca_idle_1.png",
            "assets/sprites/zeca_idle_2.png",
            "assets/sprites/zeca_idle_3.png",
            "assets/sprites/zeca_idle_4.png",
            "assets/sprites/zeca_idle_5.png",
            "assets/sprites/zeca_idle_6.png",
            "assets/sprites/zeca_idle_7.png",
          ],
          0.14,
        );
      }
      this._idleTimer += dt * 2;
    }

    // Lean when running
    let offsetX = 0;
    if (this.onFloor && absVx > 0 && input.isActionPressed("run")) {
      offsetX = this.facingRight ? 1 : -1;
    }

    this.sprite.setPosition(
      this.x + PLAYER_W / 2 + offsetX,
      this.y + PLAYER_H - PLAYER_SPRITE_H / 2,
    );
  }

  private _updateDeathAnimation(dt: number): void {
    this._deathTimer += dt;

    // Cycle through all available death sprites (~1.5-2.0s total)
    const frameTime = 0.12;
    const lastFrame = this._deathSprites.length - 1;
    const newFrame = Math.min(lastFrame, Math.floor(this._deathTimer / frameTime));
    if (newFrame !== this._deathFrame) {
      this._deathFrame = newFrame;
      this.sprite.setTexture(this._deathSprites[this._deathFrame]);
    }

    // Spiral motion for first 0.4s
    if (this._deathTimer < 0.4) {
      const t = this._deathTimer;
      const spiralRadius = 8;
      this.x = this._deathStartX + Math.sin(t * 12) * spiralRadius;
      this.y = this._deathStartY + Math.cos(t * 12) * spiralRadius * 0.5 - t * 30;
    }
    // Fall down after 0.4s
    else if (this._deathTimer < 0.6) {
      const fallT = (this._deathTimer - 0.4) / 0.2; // 0 to 1
      this.y = this._deathStartY - 12 + fallT * 20; // fall back to start
      this.x = this._deathStartX;
    }
    // After 0.6s: stay at ground level
    else {
      this.y = this._deathStartY;
      this.x = this._deathStartX;
    }

    this.sprite.setPosition(
      this.x + PLAYER_W / 2,
      this.y + PLAYER_H - PLAYER_SPRITE_H / 2,
    );
    this.sprite.setOpacity(1); // keep visible during animation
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
    this._deathTimer = 0;
    this._deathFrame = 0;
    this._deathStartX = this.x;
    this._deathStartY = this.y;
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
    this._jumpHeld = false;
    this._deathTimer = 0;
    this._deathFrame = 0;
    this._idleTimer = 0;
    this._currentAnim = "";
    this.sprite.setOpacity(1);
    this.sprite.setTexture("assets/sprites/zeca_idle.png");
    this.sprite.setPosition(
      x + PLAYER_W / 2,
      y + PLAYER_H - PLAYER_SPRITE_H / 2,
    );
    this.heartsChanged.emit(this.hearts);
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
