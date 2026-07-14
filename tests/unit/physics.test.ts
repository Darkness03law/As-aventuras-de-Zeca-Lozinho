// Physics + Player movement tests (port of test_player_movement.gd)
import { describe, it, expect, beforeEach } from "vitest";
import {
  TILE,
  PLAYER_W,
  PLAYER_H,
  WALK_SPEED,
  RUN_SPEED,
  JUMP_VEL,
  MAX_FALL_SPEED,
} from "../../src/core/Constants";
import { input } from "../../src/core/Input";
import { moveAndSlide, Body } from "../../src/core/Physics";
import { Rect } from "../../src/core/AABB";

const GROUND: Rect = { x: 0, y: TILE * 9, w: TILE * 4, h: TILE * 2 };
const STATICS: Rect[] = [GROUND];
const DT = 1 / 60;

function makeBody(x: number, y: number): Body {
  return { x, y, w: PLAYER_W, h: PLAYER_H, vx: 0, vy: 0, onFloor: false };
}

// Helper que espelha o Player.update: lê input, aplica física
function step(body: Body, statics: Rect[], dt: number): Body {
  const vx = input.isActionPressed("move_right")
    ? WALK_SPEED
    : input.isActionPressed("move_left")
      ? -WALK_SPEED
      : 0;
  const vy0 = body.vy;
  const onFloor0 = body.onFloor;

  let { x, y, vx: _vx, vy, onFloor } = moveAndSlide(
    { ...body, vx, vy: body.vy, onFloor: body.onFloor },
    statics,
    dt,
  );

  // Se está no chão e apertou pulo
  if (input.isActionJustPressed("jump") && onFloor0) {
    vy = JUMP_VEL;
    // Re-aplica movimento Y com o pulo no mesmo frame (opcional, simplificado)
  }

  input.endFrame();
  return { x, y, w: PLAYER_W, h: PLAYER_H, vx, vy, onFloor };
}

beforeEach(() => {
  input.reset();
});

describe("Physics moveAndSlide", () => {
  it("applies gravity when airborne", () => {
    const r = moveAndSlide(makeBody(0, 0), [], DT);
    expect(r.vy).toBeGreaterThan(0);
    expect(r.onFloor).toBe(false);
  });

  it("lands on platform", () => {
    const b = makeBody(TILE, TILE * 8);
    const r = moveAndSlide(b, STATICS, DT);

    // Multiple frames to land
    let state = { ...b };
    for (let i = 0; i < 60; i++) {
      const r2 = moveAndSlide({ ...state, vx: 0, vy: state.vy, onFloor: state.onFloor }, STATICS, DT);
      state = { ...state, x: r2.x, y: r2.y, vx: 0, vy: r2.vy, onFloor: r2.onFloor };
    }
    expect(state.onFloor).toBe(true);
    expect(state.y).toBeLessThanOrEqual(TILE * 9);
  });

  it("moves right with positive vx", () => {
    const startX = TILE * 2;
    const b = makeBody(startX, TILE * 8);
    const r = moveAndSlide({ ...b, vx: WALK_SPEED }, STATICS, DT);
    expect(r.x).toBeGreaterThan(startX);
  });

  it("collision stops horizontal movement", () => {
    // Wall at x=0
    const WALL: Rect = { x: 0, y: 0, w: TILE, h: TILE * 11 };
    const b = makeBody(TILE + 2, TILE * 8);
    const r = moveAndSlide({ ...b, vx: -WALK_SPEED }, [WALL, GROUND], DT);
    expect(r.x).toBeGreaterThanOrEqual(0); // pushed back by wall
  });
});

describe("Full movement simulation (input + physics)", () => {
  it("walk right: moves right", () => {
    input.forceKey("ArrowRight", true);
    // Start standing on floor (y = floorTop - PLAYER_H)
    let state = makeBody(TILE * 2, TILE * 9 - PLAYER_H);
    state.onFloor = true;

    for (let i = 0; i < 30; i++) {
      state = step(state, STATICS, DT);
    }

    expect(state.x).toBeGreaterThan(TILE * 2);
    input.forceKey("ArrowRight", false);
  });

  it("walk left: moves left", () => {
    input.forceKey("ArrowLeft", true);
    // Wide floor so player stays supported while walking left
    const wideFloor: Rect = { x: 0, y: TILE * 9, w: TILE * 20, h: TILE * 2 };
    let state = makeBody(TILE * 6, TILE * 9 - PLAYER_H);
    state.onFloor = true;

    for (let i = 0; i < 30; i++) {
      state = step(state, [wideFloor], DT);
    }

    expect(state.x).toBeLessThan(TILE * 6);
    input.forceKey("ArrowLeft", false);
  });

  it("jump: reaches negative vy", () => {
    let state = makeBody(TILE * 2, TILE * 8);

    // Fall onto platform first
    for (let i = 0; i < 60; i++) {
      state = step(state, STATICS, DT);
    }

    // Jump — forceKey adiciona held + justPressed
    // Usamos 'Space' que mapeia para jump
    input.forceKey("Space", true);
    state = step(state, STATICS, DT);
    expect(state.vy).toBeLessThan(0);
    input.forceKey("Space", false);
  });

  it("MAX_FALL_SPEED caps terminal velocity", () => {
    let b = makeBody(0, 0);
    for (let i = 0; i < 100; i++) {
      const r = moveAndSlide(b, [], DT);
      b = { ...b, x: r.x, y: r.y, vx: 0, vy: r.vy, onFloor: r.onFloor };
    }
    expect(b.vy).toBeLessThanOrEqual(MAX_FALL_SPEED + 1);
  });

  it("passes through ceiling from below (one-way platforms)", () => {
    // Ceiling at y=50, h=20 (bottom=70). Player starts just below bottom moving up.
    // With one-way platforms, player passes through from below — no ceiling collision.
    const ceiling: Rect = { x: -10, y: 50, w: 50, h: 20 };
    const b = makeBody(0, 70); // head at 70 = ceiling bottom
    const r = moveAndSlide({ ...b, vx: 0, vy: -300, onFloor: false }, [ceiling], DT);
    expect(r.vy).toBeLessThan(0); // still moving up
    expect(r.y).toBeLessThan(70); // passed through
  });

  it("walks under a high platform without getting stuck", () => {
    // Floor at y=144, thin platform overhead at y=80 (room to walk under)
    const floor: Rect = { x: 0, y: 144, w: 400, h: 32 };
    const overhead: Rect = { x: 40, y: 80, w: 80, h: 8 };
    // Player standing on floor: y = 144 - PLAYER_H = 124
    let state = makeBody(10, 124);
    state.onFloor = true;

    // Walk right under and past the overhead platform (need ~120px at 60px/s ≈ 2s)
    for (let i = 0; i < 150; i++) {
      const r = moveAndSlide(
        { ...state, vx: WALK_SPEED, onFloor: state.onFloor },
        [floor, overhead],
        DT,
      );
      state = { ...state, x: r.x, y: r.y, vx: r.vx, vy: r.vy, onFloor: r.onFloor };
    }
    // Passed under without teleporting onto overhead or freezing
    expect(state.x).toBeGreaterThan(40 + 80);
    expect(state.y).toBeCloseTo(124, 0);
    expect(state.onFloor).toBe(true);
  });

  it("does not pop through platform when jumping into underside", () => {
    const floor: Rect = { x: 0, y: 144, w: 400, h: 32 };
    const overhead: Rect = { x: 40, y: 90, w: 80, h: 8 };
    // Standing on floor under platform
    let state = makeBody(50, 124);
    // Jump into underside
    state = {
      ...moveAndSlide(
        { ...state, vx: 0, vy: JUMP_VEL, onFloor: false },
        [floor, overhead],
        DT,
      ),
      w: PLAYER_W,
      h: PLAYER_H,
    };
    // Simulate until peak / hit
    for (let i = 0; i < 40; i++) {
      const r = moveAndSlide(
        { ...state, vx: 0, onFloor: false },
        [floor, overhead],
        DT,
      );
      state = { ...state, x: r.x, y: r.y, vx: 0, vy: r.vy, onFloor: r.onFloor };
    }
    // Must not be standing on top of overhead (y would be 90-40=50)
    expect(state.y).toBeGreaterThan(50 + 5);
  });
});
