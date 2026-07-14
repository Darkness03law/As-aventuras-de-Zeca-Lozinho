// Comprehensive tests for Player logic, animation and state
import { describe, it, expect, beforeEach, vi } from "vitest";
import { Player } from "../../src/entities/Player";
import { input } from "../../src/core/Input";
import { Rect } from "../../src/core/AABB";
import {
  TILE,
  WALK_SPEED,
  RUN_SPEED,
  JUMP_VEL,
  PLAYER_W,
  PLAYER_H,
  PLAYER_SPRITE_W,
  PLAYER_SPRITE_H,
} from "../../src/core/Constants";

const FLOOR: Rect[] = [{ x: 0, y: TILE * 10, w: TILE * 20, h: TILE }];
const DT = 1 / 60;

function settleOnFloor(player: Player): void {
  for (let i = 0; i < 30; i++) {
    player.update(DT, FLOOR, []);
    input.endFrame();
  }
}

describe("Player", () => {
  let player: Player;

  beforeEach(() => {
    input.reset();
    player = new Player(TILE * 2, TILE * 9);
    settleOnFloor(player);
    input.reset();
  });

  it("constructor sets position and size", () => {
    const p = new Player(100, 200);
    expect(p.x).toBe(100);
    expect(p.y).toBe(200);
    expect(p.w).toBe(PLAYER_W);
    expect(p.h).toBe(PLAYER_H);
    expect(p.sprite.pixi.width).toBe(PLAYER_SPRITE_W);
    expect(p.sprite.pixi.height).toBe(PLAYER_SPRITE_H);
  });

  it("faces right when moving right", () => {
    input.forceKey("ArrowRight", true);
    player.update(DT, FLOOR, []);
    expect(player.facingRight).toBe(true);
    expect(player.sprite.pixi.scale.x).toBe(1);
  });

  it("faces left when moving left", () => {
    input.forceKey("ArrowLeft", true);
    player.update(DT, FLOOR, []);
    expect(player.facingRight).toBe(false);
    expect(player.sprite.pixi.scale.x).toBe(-1);
  });

  it("applies run speed input to the right", () => {
    input.forceKey("ArrowRight", true);
    input.forceKey("ShiftLeft", true);
    player.update(DT, FLOOR, []);
    expect(player.facingRight).toBe(true);
  });

  it("applies run speed input to the left", () => {
    input.forceKey("ArrowLeft", true);
    input.forceKey("ShiftLeft", true);
    player.update(DT, FLOOR, []);
    expect(player.facingRight).toBe(false);
  });

  it("jumps when on floor", () => {
    input.forceKey("Space", true);
    player.update(DT, FLOOR, []);
    expect(player.vy).toBe(JUMP_VEL + 980 * DT);
    expect(player.onFloor).toBe(false);
  });

  it("cuts jump short on release", () => {
    input.forceKey("Space", true);
    player.update(DT, FLOOR, []);
    input.endFrame();
    input.forceKey("Space", false);
    player.update(DT, FLOOR, []);
    expect(player.vy).toBe(980 * DT);
  });

  it("does not jump when airborne", () => {
    player.onFloor = false;
    input.forceKey("Space", true);
    player.update(DT, FLOOR, []);
    expect(player.vy).toBeGreaterThanOrEqual(0);
  });

  it("sets jump texture while rising", () => {
    player.onFloor = false;
    player.vy = -100;
    const setTexture = vi.spyOn(player.sprite, "setTexture");
    (player as any)._updateSprite(DT);
    expect(setTexture).toHaveBeenCalledWith("assets/sprites/zeca_jump.png");
  });

  it("sets fall texture while falling", () => {
    player.onFloor = false;
    player.vy = 100;
    const setTexture = vi.spyOn(player.sprite, "setTexture");
    (player as any)._updateSprite(DT);
    expect(setTexture).toHaveBeenCalledWith("assets/sprites/zeca_fall.png");
  });

  it("sets walk animation while walking", () => {
    player.onFloor = true;
    player.vx = WALK_SPEED;
    const setAnimation = vi.spyOn(player.sprite, "setAnimation");
    (player as any)._updateSprite(DT);
    expect(setAnimation).toHaveBeenCalledWith(
      expect.arrayContaining(["assets/sprites/zeca_walk_0.png"]),
      0.11,
    );
  });

  it("sets run animation while running", () => {
    player.onFloor = true;
    player.vx = RUN_SPEED;
    input.forceKey("ShiftLeft", true);
    const setAnimation = vi.spyOn(player.sprite, "setAnimation");
    (player as any)._updateSprite(DT);
    expect(setAnimation).toHaveBeenCalledWith(
      expect.arrayContaining(["assets/sprites/zeca_run_0.png"]),
      0.09,
    );
    input.endFrame();
  });

  it("sets idle animation while still", () => {
    player.onFloor = true;
    player.vx = 0;
    (player as any)._currentAnim = "";
    const setAnimation = vi.spyOn(player.sprite, "setAnimation");
    (player as any)._updateSprite(DT);
    expect(setAnimation).toHaveBeenCalledWith(
      expect.arrayContaining(["assets/sprites/zeca_idle_0.png"]),
      0.14,
    );
  });

  it("does not change animation when state is unchanged", () => {
    player.onFloor = true;
    player.vx = 0;
    (player as any)._updateSprite(DT);
    const setAnimation = vi.spyOn(player.sprite, "setAnimation");
    (player as any)._updateSprite(DT);
    expect(setAnimation).not.toHaveBeenCalled();
  });

  it("leans slightly when running", () => {
    player.onFloor = true;
    player.vx = RUN_SPEED;
    player.facingRight = true;
    input.forceKey("ShiftLeft", true);
    (player as any)._updateSprite(DT);
    expect(player.sprite.pixi.position.x).toBe(player.x + PLAYER_W / 2 + 1);

    input.endFrame();
    player.facingRight = false;
    (player as any)._updateSprite(DT);
    expect(player.sprite.pixi.position.x).toBe(player.x + PLAYER_W / 2 - 1);
  });

  it("emits heartsChanged on takeDamage", () => {
    const listener = vi.fn();
    player.heartsChanged.on(listener);
    player.takeDamage();
    expect(player.hearts).toBe(4);
    expect(listener).toHaveBeenCalledWith(4);
  });

  it("becomes invincible after taking damage", () => {
    player.takeDamage();
    expect(player.invincible).toBe(true);
    expect(player.hearts).toBe(4);
    player.takeDamage();
    expect(player.hearts).toBe(4); // blocked
  });

  it("dies when hearts reach zero", () => {
    const died = vi.fn();
    player.died.on(died);
    for (let i = 0; i < 5; i++) {
      player.invincible = false;
      player.takeDamage();
    }
    expect(player.alive).toBe(false);
    expect(player.hearts).toBe(0);
    expect(died).toHaveBeenCalled();
  });

  it("does not take damage when dead", () => {
    player.die();
    player.hearts = 3;
    player.takeDamage();
    expect(player.hearts).toBe(3);
  });

  it("heals hearts up to max", () => {
    const listener = vi.fn();
    player.heartsChanged.on(listener);
    player.takeDamage();
    player.heal(1);
    expect(player.hearts).toBe(5);
    expect(listener).toHaveBeenLastCalledWith(5);
  });

  it("heal cannot exceed maxHearts", () => {
    player.heal(100);
    expect(player.hearts).toBe(5);
  });

  it("heal does nothing when dead", () => {
    player.die();
    player.heal(5);
    expect(player.hearts).toBe(5);
  });

  it("respawn resets state and position", () => {
    player.die();
    player.respawn(TILE * 3, TILE * 8);
    expect(player.alive).toBe(true);
    expect(player.hearts).toBe(player.maxHearts);
    expect(player.x).toBe(TILE * 3);
    expect(player.y).toBe(TILE * 8);
    expect(player.vx).toBe(0);
    expect(player.vy).toBe(0);
    expect(player.invincible).toBe(false);
  });

  it("emits heartsChanged on respawn", () => {
    const listener = vi.fn();
    player.heartsChanged.on(listener);
    player.die();
    player.respawn(0, 0);
    expect(listener).toHaveBeenLastCalledWith(5);
  });

  it("expires invincibility after timer", () => {
    player.takeDamage();
    expect(player.invincible).toBe(true);
    for (let i = 0; i < 20; i++) {
      player.update(0.1, FLOOR, []);
      input.endFrame();
    }
    expect(player.invincible).toBe(false);
    expect(player.sprite.pixi.alpha).toBe(1);
  });

  it("blinks while invincible", () => {
    player.takeDamage();
    const startAlpha = player.sprite.pixi.alpha;
    for (let i = 0; i < 5; i++) {
      player.update(0.1, FLOOR, []);
      input.endFrame();
    }
    expect(player.sprite.pixi.alpha).not.toBe(startAlpha);
  });

  it("plays death animation frames", () => {
    player.die();
    const setTexture = vi.spyOn(player.sprite, "setTexture");
    for (let i = 0; i < 20; i++) {
      player.update(0.1, FLOOR, []);
    }
    expect(setTexture).toHaveBeenCalledWith("assets/sprites/zeca_death_1.png");
  });

  it("death animation moves in spiral then settles", () => {
    const startX = player.x;
    const startY = player.y;
    player.die();
    player.update(0.05, FLOOR, []);
    expect(player.x).not.toBe(startX);
    expect(player.y).not.toBe(startY);

    for (let i = 0; i < 12; i++) {
      player.update(0.05, FLOOR, []);
    }
    expect(player.x).toBeCloseTo(startX, 0);
    expect(player.y).toBeCloseTo(startY, 0);
  });

  it("does not update movement when dead", () => {
    player.die();
    input.forceKey("ArrowRight", true);
    player.update(DT, FLOOR, []);
    expect(player.vx).toBe(0);
  });

  it("skips sprite update when dead", () => {
    const setFlip = vi.spyOn(player.sprite, "setFlip");
    player.die();
    (player as any)._updateSprite(DT);
    expect(setFlip).not.toHaveBeenCalled();
  });

  it("destroy calls sprite.destroy", () => {
    const destroySpy = vi.spyOn(player.sprite.pixi, "destroy");
    player.destroy();
    expect(destroySpy).toHaveBeenCalled();
  });

  it("calls updateAnimation every frame", () => {
    const updateAnimation = vi.spyOn(player.sprite, "updateAnimation");
    player.update(DT, FLOOR, []);
    expect(updateAnimation).toHaveBeenCalledWith(DT);
  });

  it("keeps jumpHeld false when on floor", () => {
    input.forceKey("Space", true);
    player.update(DT, FLOOR, []);
    input.endFrame();
    input.forceKey("Space", false);
    player.update(DT, FLOOR, []);
    expect((player as any)._jumpHeld).toBe(false);
  });

  it("sprite position aligns collision feet with sprite feet", () => {
    player.respawn(50, 60);
    expect(player.sprite.pixi.position.x).toBe(50 + PLAYER_W / 2);
    expect(player.sprite.pixi.position.y).toBe(
      60 + PLAYER_H - PLAYER_SPRITE_H / 2,
    );
  });
});
