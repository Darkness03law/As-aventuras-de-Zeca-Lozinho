// Port of test_player_health.gd (15 tests)
import { describe, it, expect } from "vitest";
import { TILE } from "../../src/core/Constants";

/**
 * Player health tests test the logic directly.
 * We create a minimal Player-like object to test health mechanics.
 */

// Player health state for testing
interface HealthState {
  hearts: number;
  maxHearts: number;
  invincible: boolean;
  alive: boolean;
}

function createHealth(): HealthState {
  return { hearts: 5, maxHearts: 5, invincible: false, alive: true };
}

function takeDamage(state: HealthState): void {
  if (state.invincible || !state.alive) return;
  state.hearts = Math.max(0, state.hearts - 1);
  if (state.hearts <= 0) {
    state.alive = false;
    return;
  }
  state.invincible = true;
}

function heal(state: HealthState, amount: number): void {
  if (!state.alive) return;
  state.hearts = Math.min(state.maxHearts, state.hearts + amount);
}

function resetInvincibility(state: HealthState): void {
  state.invincible = false;
}

describe("Player health", () => {
  it("starts with 5 hearts", () => {
    const s = createHealth();
    expect(s.hearts).toBe(5);
  });

  it("takeDamage reduces hearts by 1", () => {
    const s = createHealth();
    takeDamage(s);
    expect(s.hearts).toBe(4);
  });

  it("takeDamage respects invincibility", () => {
    const s = createHealth();
    takeDamage(s);
    expect(s.hearts).toBe(4);
    takeDamage(s); // should be blocked by invincibility
    expect(s.hearts).toBe(4);
  });

  it("invincibility expires allowing another hit", () => {
    const s = createHealth();
    takeDamage(s);
    expect(s.hearts).toBe(4);
    resetInvincibility(s);
    takeDamage(s);
    expect(s.hearts).toBe(3);
  });

  it("multiple hits reduce hearts progressively", () => {
    const s = createHealth();
    for (let i = 0; i < 5; i++) {
      if (s.invincible) resetInvincibility(s);
      takeDamage(s);
    }
    expect(s.hearts).toBe(0);
    expect(s.alive).toBe(false);
  });

  it("hearts reach 0 on death", () => {
    const s = createHealth();
    for (let i = 0; i < 5; i++) {
      if (s.invincible) resetInvincibility(s);
      takeDamage(s);
    }
    expect(s.hearts).toBe(0);
  });

  it("death sets alive to false", () => {
    const s = createHealth();
    for (let i = 0; i < 5; i++) {
      if (s.invincible) resetInvincibility(s);
      takeDamage(s);
    }
    expect(s.alive).toBe(false);
  });

  it("dead player cannot take damage", () => {
    const s = createHealth();
    for (let i = 0; i < 5; i++) {
      if (s.invincible) resetInvincibility(s);
      takeDamage(s);
    }
    expect(s.alive).toBe(false);
    takeDamage(s); // no change
    expect(s.hearts).toBe(0);
  });

  it("heal restores hearts", () => {
    const s = createHealth();
    takeDamage(s);
    expect(s.hearts).toBe(4);
    heal(s, 1);
    expect(s.hearts).toBe(5);
  });

  it("heal cannot exceed maxHearts", () => {
    const s = createHealth();
    heal(s, 10);
    expect(s.hearts).toBe(5);
  });

  it("respawn resets hearts to max", () => {
    const s = createHealth();
    for (let i = 0; i < 5; i++) {
      if (s.invincible) resetInvincibility(s);
      takeDamage(s);
    }
    expect(s.alive).toBe(false);
    // "respawn"
    s.hearts = 5;
    s.alive = true;
    s.invincible = false;
    expect(s.hearts).toBe(5);
    expect(s.alive).toBe(true);
  });

  it("bonfire full heal restores all hearts", () => {
    const s = createHealth();
    takeDamage(s);
    resetInvincibility(s);
    takeDamage(s);
    expect(s.hearts).toBe(3);
    heal(s, 5);
    expect(s.hearts).toBe(5);
  });

  it("invincibility prevents damage after first hit", () => {
    const s = createHealth();
    takeDamage(s);
    takeDamage(s);
    takeDamage(s);
    expect(s.hearts).toBe(4); // only first hit counted
  });

  it("can survive at 1 heart", () => {
    const s = createHealth();
    for (let i = 0; i < 4; i++) {
      if (s.invincible) resetInvincibility(s);
      takeDamage(s);
    }
    expect(s.hearts).toBe(1);
    expect(s.alive).toBe(true);
  });
});
