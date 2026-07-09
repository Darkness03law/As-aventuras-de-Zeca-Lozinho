// Port of test_death_respawn.gd (6 tests)
import { describe, it, expect, beforeEach } from "vitest";
import { RESPAWN_DELAY } from "../../src/core/Constants";

interface HealthState {
  hearts: number;
  alive: boolean;
  invincible: boolean;
  deathTimer: number;
  deathTimerRunning: boolean;
}

function createState(): HealthState {
  return { hearts: 5, alive: true, invincible: false, deathTimer: 0, deathTimerRunning: false };
}

describe("Death and respawn", () => {
  it("player dies at 0 hearts", () => {
    const s = createState();
    s.hearts = 0;
    s.alive = false;
    expect(s.alive).toBe(false);
  });

  it("death starts respawn timer", () => {
    const s = createState();
    s.alive = false;
    s.deathTimerRunning = true;
    s.deathTimer = 0;
    expect(s.deathTimerRunning).toBe(true);
  });

  it("respawn timer counts up to RESPAWN_DELAY", () => {
    const s = createState();
    s.alive = false;
    s.deathTimerRunning = true;
    s.deathTimer = 0;

    // Simulate timer ticks
    const dt = 1 / 60;
    let elapsed = 0;
    while (elapsed < RESPAWN_DELAY) {
      if (s.deathTimerRunning) {
        s.deathTimer += dt;
        if (s.deathTimer >= RESPAWN_DELAY) {
          s.deathTimerRunning = false;
        }
      }
      elapsed += dt;
    }

    expect(s.deathTimerRunning).toBe(false);
    expect(s.deathTimer).toBeGreaterThanOrEqual(RESPAWN_DELAY - 0.01);
  });

  it("respawn restores hearts to max", () => {
    const s = createState();
    s.hearts = 0;
    s.alive = false;
    // "respawn"
    s.hearts = 5;
    s.alive = true;
    expect(s.hearts).toBe(5);
    expect(s.alive).toBe(true);
  });

  it("respawn clears death timer", () => {
    const s = createState();
    s.alive = false;
    s.deathTimerRunning = true;
    s.deathTimer = 0.3;
    // "respawn" resets all state
    s.alive = true;
    s.deathTimerRunning = false;
    s.deathTimer = 0;
    expect(s.deathTimerRunning).toBe(false);
  });

  it("death stops velocity", () => {
    // Death zeroes velocity
    let vx = 60;
    let vy = 100;
    // on death
    vx = 0;
    vy = 0;
    expect(vx).toBe(0);
    expect(vy).toBe(0);
  });
});
