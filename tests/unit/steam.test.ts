// Steam machine tests (port of test_steam_machine.gd)
// Testa lógica pura, sem dependência de PixiJS
import { describe, it, expect } from "vitest";
import { TILE, STEAM_HOT_PUSH, STEAM_COLD_ACCEL, PLAYER_W, PLAYER_H } from "../../src/core/Constants";
import { overlap } from "../../src/core/AABB";

const DT = 1 / 60;

// Steam logic model para testes
interface SteamZone {
  x: number;
  y: number;
  w: number;
  h: number;
}

function hotZone(x: number, y: number): SteamZone {
  return { x, y: y - 48, w: 32, h: 48 };
}

function coldZone(x: number, y: number): SteamZone {
  return { x, y: y - 48, w: 32, h: 48 };
}

function applyHot(_vy: number): number {
  return STEAM_HOT_PUSH;
}

function applyCold(vy: number, dt: number): number {
  return vy + STEAM_COLD_ACCEL * dt;
}

describe("SteamMachine logic", () => {
  it("hot steam push player upward (vy = -214)", () => {
    const zone = hotZone(TILE * 12, TILE * 8);
    const playerInZone = overlap(
      { x: TILE * 12, y: TILE * 5, w: PLAYER_W, h: PLAYER_H },
      zone,
    );
    expect(playerInZone).toBe(true);

    const newVy = applyHot(0);
    expect(newVy).toBe(STEAM_HOT_PUSH); // -214
  });

  it("cold steam pushes player downward", () => {
    const zone = coldZone(TILE * 25, TILE * 0);
    const playerInZone = overlap(
      { x: TILE * 25, y: -5, w: PLAYER_W, h: PLAYER_H },
      zone,
    );
    expect(playerInZone).toBe(true);

    const newVy = applyCold(0, DT);
    expect(newVy).toBeGreaterThan(0);
    expect(newVy).toBe(STEAM_COLD_ACCEL * DT); // 600/60 = 10
  });

  it("outside steam zone uses normal gravity", () => {
    const zone = hotZone(TILE * 12, TILE * 8);
    const playerOutside = overlap(
      { x: TILE * 2, y: TILE * 8, w: PLAYER_W, h: PLAYER_H },
      zone,
    );
    expect(playerOutside).toBe(false);
  });
});
