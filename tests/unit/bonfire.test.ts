// Bonfire state machine tests (port of test_bonfire.gd)
// Testa lógica pura, sem dependência de PixiJS
import { describe, it, expect } from "vitest";
import { TILE } from "../../src/core/Constants";

// State machine model para testes
enum BonfireState {
  UNLIT,
  LIGHTING,
  LIT,
}

interface BonfireTest {
  state: BonfireState;
  timer: number;
  signalCount: number;
}

function createBonfire(): BonfireTest {
  return { state: BonfireState.UNLIT, timer: 0, signalCount: 0 };
}

function light(b: BonfireTest): void {
  if (b.state !== BonfireState.UNLIT) return;
  b.state = BonfireState.LIGHTING;
  b.timer = 0.3; // BONFIRE_LIGHTING_TIME
}

function update(b: BonfireTest, dt: number): void {
  if (b.state === BonfireState.LIGHTING) {
    b.timer -= dt;
    if (b.timer <= 0) {
      b.state = BonfireState.LIT;
      b.signalCount++;
    }
  }
}

function isPlayerInRange(bx: number, by: number, px: number, py: number): boolean {
  return (
    px + 10 > bx &&
    px < bx + 32 &&
    py + 16 > by &&
    py < by + 32
  );
}

describe("Bonfire state machine", () => {
  it("starts as UNLIT", () => {
    const b = createBonfire();
    expect(b.state).toBe(BonfireState.UNLIT);
  });

  it("light() transitions to LIGHTING", () => {
    const b = createBonfire();
    light(b);
    expect(b.state).toBe(BonfireState.LIGHTING);
  });

  it("update transitions LIGHTING→LIT after timer", () => {
    const b = createBonfire();
    light(b);
    update(b, 0.31);
    expect(b.state).toBe(BonfireState.LIT);
  });

  it("LIT state fires signal once", () => {
    const b = createBonfire();
    light(b);
    update(b, 0.31);
    expect(b.signalCount).toBe(1);
  });

  it("cannot re-light already LIT bonfire", () => {
    const b = createBonfire();
    light(b);
    update(b, 0.31);
    light(b); // second call
    expect(b.signalCount).toBe(1); // still 1
  });

  it("cannot re-light during LIGHTING", () => {
    const b = createBonfire();
    light(b);
    light(b); // second call while still LIGHTING
    update(b, 0.31);
    expect(b.signalCount).toBe(1); // only one transition
  });

  it("isPlayerInRange detects player near bonfire", () => {
    expect(isPlayerInRange(TILE * 2, TILE * 8, TILE * 2, TILE * 8)).toBe(true);
    expect(isPlayerInRange(TILE * 2, TILE * 8, TILE * 10, TILE * 8)).toBe(false);
  });
});
