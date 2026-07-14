import { describe, it, expect } from "vitest";
import { TILE, PHASE_W, BONFIRE_H } from "../../src/core/Constants";
import {
  mulberry32,
  canJumpBetween,
  maxJumpGapPx,
  allPlatformsReachable,
  hasSafePathToGoal,
  hasIceChallengePath,
  generateMontesLevel,
  generateFabricaLevel,
  PLAT_H,
  GEN_MIN_GAP_TILES,
  MIN_VERT_TILES,
} from "../../src/data/levelGen";
import type { PlatformRect } from "../../src/data/phases";

describe("maxJumpGapPx / canJumpBetween", () => {
  it("allows same-height jump within walk reach", () => {
    const gap = maxJumpGapPx(0, true);
    expect(gap).toBeGreaterThan(TILE * 1);
    expect(gap).toBeLessThan(TILE * 4);
  });

  it("rejects climb taller than max jump", () => {
    expect(maxJumpGapPx(TILE * 4)).toBe(0);
  });

  it("canJumpBetween true for adjacent platforms 1 tile up (walk)", () => {
    const a: PlatformRect = { x: 0, y: TILE * 8, w: TILE * 3, h: TILE, type: "metal" };
    const b: PlatformRect = { x: TILE * 4, y: TILE * 7, w: TILE * 2, h: TILE, type: "metal" };
    // gap edge-to-edge = 1 tile — within walk reach for +1 height
    expect(canJumpBetween(a, b, true)).toBe(true);
  });

  it("canJumpBetween false for huge horizontal gap", () => {
    const a: PlatformRect = { x: 0, y: TILE * 8, w: TILE * 2, h: TILE, type: "metal" };
    const b: PlatformRect = { x: TILE * 20, y: TILE * 8, w: TILE * 2, h: TILE, type: "metal" };
    expect(canJumpBetween(a, b, true)).toBe(false);
  });

  it("canJumpBetween false for 4-tile climb", () => {
    const a: PlatformRect = { x: 0, y: TILE * 8, w: TILE * 3, h: TILE, type: "metal" };
    const b: PlatformRect = { x: TILE * 2, y: TILE * 4, w: TILE * 2, h: TILE, type: "metal" };
    expect(canJumpBetween(a, b, true)).toBe(false);
  });
});

describe("allPlatformsReachable", () => {
  it("does not treat downward-only jumps as climbable", () => {
    // floor and a high platform far above with no intermediate steps
    const start = { x: 0, y: TILE * 9, w: TILE * 4, h: TILE, type: "metal" as const };
    const high = { x: TILE * 2, y: TILE * 2, w: TILE * 3, h: TILE, type: "metal" as const };
    // canJumpBetween(high, start) may be true (fall), but start cannot reach high
    expect(allPlatformsReachable([start, high], start)).toBe(false);
  });
});

describe("generateMontesLevel", () => {
  it("is deterministic with same seed", () => {
    const a = generateMontesLevel(mulberry32(42));
    const b = generateMontesLevel(mulberry32(42));
    expect(a.platforms).toEqual(b.platforms);
    expect(a.bonfires).toEqual(b.bonfires);
  });

  it("differs across seeds", () => {
    const a = generateMontesLevel(mulberry32(1));
    const b = generateMontesLevel(mulberry32(99));
    // At least one floating platform position differs
    const ax = a.platforms.filter((p) => p.y < TILE * 9).map((p) => p.x + p.y);
    const bx = b.platforms.filter((p) => p.y < TILE * 9).map((p) => p.x + p.y);
    expect(ax).not.toEqual(bx);
  });

  it("has floor, walls, snow, 2 bonfires", () => {
    const level = generateMontesLevel(mulberry32(7));
    expect(level.bonfires).toHaveLength(2);
    expect(level.platforms.some((p) => p.type === "snow")).toBe(true);
    expect(level.platforms.some((p) => p.type === "wall")).toBe(true);
    expect(level.platforms.some((p) => p.y >= TILE * 9)).toBe(true);
  });

  it("floor platforms span full phase width, not 15360px", () => {
    const level = generateMontesLevel(mulberry32(7));
    const floor = level.platforms.filter((p) => p.y >= TILE * 9);
    const maxW = Math.max(...floor.map((p) => p.w));
    expect(maxW).toBeLessThanOrEqual(PHASE_W);
    expect(maxW).toBeGreaterThanOrEqual(PHASE_W - TILE * 4);
  });

  it("no platform extends past right bound except intentional left wall", () => {
    const level = generateMontesLevel(mulberry32(7));
    for (const p of level.platforms) {
      if (p.x >= 0) {
        expect(p.x + p.w).toBeLessThanOrEqual(PHASE_W + TILE);
      }
    }
  });

  it("first bonfire sits on floor top", () => {
    const level = generateMontesLevel(mulberry32(7));
    expect(level.bonfires[0]!.y).toBe(TILE * 9 - BONFIRE_H);
  });

  it("second bonfire sits on snow top and is fully visible", () => {
    const level = generateMontesLevel(mulberry32(7));
    expect(level.bonfires[1]!.y).toBe(2 * TILE - BONFIRE_H);
    expect(level.bonfires[1]!.y).toBeGreaterThanOrEqual(0);
  });

  it("first bonfire is before first floating platform", () => {
    for (let seed = 0; seed < 20; seed++) {
      const level = generateMontesLevel(mulberry32(seed * 3 + 1));
      const first = level.bonfires[0]!;
      const floating = level.platforms.filter(
        (p) =>
          p.y < TILE * 9 &&
          p.y >= 0 &&
          p.type !== "wall" &&
          p.type !== "snow" &&
          p.h <= TILE,
      );
      expect(floating.length).toBeGreaterThan(0);
      const firstPlatX = Math.min(...floating.map((p) => p.x));
      // Fogueira no chão, à esquerda da 1ª pad flutuante
      expect(first.x).toBeLessThan(firstPlatX);
      // E depois do spawn
      expect(first.x).toBeGreaterThan(TILE * 2);
    }
  });

  it("all floating platforms reachable from start for many seeds", () => {
    const start: PlatformRect = {
      x: 0,
      y: TILE * 9,
      w: TILE * 4,
      h: TILE,
      type: "metal",
    };
    for (let seed = 0; seed < 30; seed++) {
      const level = generateMontesLevel(mulberry32(seed * 17 + 3));
      expect(allPlatformsReachable(level.platforms, start)).toBe(true);
    }
  });

  it("has at least one metal stepping platform above floor", () => {
    const level = generateMontesLevel(mulberry32(123));
    const steps = level.platforms.filter(
      (p) => p.type === "metal" && p.y < TILE * 9 && p.y >= 0 && p.h === PLAT_H,
    );
    expect(steps.length).toBeGreaterThan(3);
  });

  it("uses thin platforms (PLAT_H) for floating pads", () => {
    const level = generateMontesLevel(mulberry32(11));
    const floating = level.platforms.filter(
      (p) => p.y < TILE * 9 && p.y >= 0 && p.type !== "snow" && p.type !== "wall",
    );
    expect(floating.length).toBeGreaterThan(0);
    expect(floating.every((p) => p.h === PLAT_H)).toBe(true);
  });

  it("starts with safe metal platforms (no ice near spawn)", () => {
    for (let seed = 0; seed < 20; seed++) {
      const level = generateMontesLevel(mulberry32(seed * 9 + 1));
      const nearStart = level.platforms.filter(
        (p) =>
          p.x < TILE * 14 &&
          p.y < TILE * 9 &&
          p.y >= 0 &&
          (p.type === "metal" || p.type === "ice"),
      );
      expect(nearStart.length).toBeGreaterThan(0);
      expect(nearStart.every((p) => p.type === "metal")).toBe(true);
    }
  });

  it("always has safe metal path to goal (ice never sole path)", () => {
    const start: PlatformRect = {
      x: 0,
      y: TILE * 9,
      w: TILE * 4,
      h: TILE,
      type: "metal",
    };
    const goal: PlatformRect = {
      x: 48 * TILE,
      y: 2 * TILE,
      w: 8 * TILE,
      h: TILE,
      type: "snow",
    };
    for (let seed = 0; seed < 30; seed++) {
      const level = generateMontesLevel(mulberry32(seed * 17 + 3));
      expect(hasSafePathToGoal(level.platforms, start, goal)).toBe(true);
    }
  });

  it("always has ice as a challenge path", () => {
    const start: PlatformRect = {
      x: 0,
      y: TILE * 9,
      w: TILE * 4,
      h: TILE,
      type: "metal",
    };
    for (let seed = 0; seed < 30; seed++) {
      const level = generateMontesLevel(mulberry32(seed * 17 + 3));
      expect(level.platforms.some((p) => p.type === "ice")).toBe(true);
      expect(hasIceChallengePath(level.platforms, start)).toBe(true);
    }
  });

  it("all floating platforms within walk jump graph from floor", () => {
    const start: PlatformRect = {
      x: 0,
      y: TILE * 9,
      w: TILE * 14,
      h: TILE,
      type: "metal",
    };
    for (let seed = 0; seed < 40; seed++) {
      const level = generateMontesLevel(mulberry32(seed * 19 + 7));
      expect(allPlatformsReachable(level.platforms, start)).toBe(true);

      // First floating metal reachable from floor with walk jump
      const metal = level.platforms
        .filter(
          (p) =>
            p.type === "metal" && p.y < TILE * 9 && p.y >= 0 && p.h <= TILE,
        )
        .sort((a, b) => a.x - b.x);
      if (metal.length > 0) {
        const first = metal[0]!;
        const nearFloor: PlatformRect = {
          x: Math.max(0, first.x - TILE * 2),
          y: TILE * 9,
          w: TILE * 4,
          h: TILE,
          type: "metal",
        };
        expect(canJumpBetween(nearFloor, first, true)).toBe(true);
      }
    }
  });
});

describe("generateFabricaLevel", () => {
  it("is deterministic with same seed", () => {
    const a = generateFabricaLevel(mulberry32(55));
    const b = generateFabricaLevel(mulberry32(55));
    expect(a.platforms).toEqual(b.platforms);
    expect(a.bonfires).toEqual(b.bonfires);
    expect(a.steam).toEqual(b.steam);
  });

  it("has 3 bonfires and steam machines", () => {
    const level = generateFabricaLevel(mulberry32(8));
    expect(level.bonfires).toHaveLength(3);
    expect(level.steam.length).toBeGreaterThanOrEqual(3);
    expect(level.steam.some((s) => s.hot)).toBe(true);
    expect(level.steam.some((s) => !s.hot)).toBe(true);
  });

  it("floor platforms span full phase width, not 15360px", () => {
    const level = generateFabricaLevel(mulberry32(8));
    const floor = level.platforms.filter((p) => p.y >= TILE * 9);
    const maxW = Math.max(...floor.map((p) => p.w));
    expect(maxW).toBeLessThanOrEqual(PHASE_W);
    expect(maxW).toBeGreaterThanOrEqual(PHASE_W - TILE);
  });

  it("no platform extends past right bound except intentional left wall", () => {
    const level = generateFabricaLevel(mulberry32(8));
    for (const p of level.platforms) {
      if (p.x >= 0) {
        expect(p.x + p.w).toBeLessThanOrEqual(PHASE_W + TILE);
      }
    }
  });

  it("first bonfire sits on floor top", () => {
    const level = generateFabricaLevel(mulberry32(8));
    expect(level.bonfires[0]!.y).toBe(TILE * 9 - BONFIRE_H);
  });

  it("all floating platforms reachable for many seeds", () => {
    const start: PlatformRect = {
      x: 0,
      y: TILE * 9,
      w: TILE * 8,
      h: TILE,
      type: "metal",
    };
    for (let seed = 0; seed < 30; seed++) {
      const level = generateFabricaLevel(mulberry32(seed * 13 + 5));
      expect(allPlatformsReachable(level.platforms, start)).toBe(true);
    }
  });

  it("has elevated goal platform near right side", () => {
    const level = generateFabricaLevel(mulberry32(200));
    const elevated = level.platforms.filter(
      (p) => p.x >= TILE * 48 && p.y <= TILE * 6 && p.type === "metal",
    );
    expect(elevated.length).toBeGreaterThan(0);
  });

  it("starts with safe metal platforms", () => {
    for (let seed = 0; seed < 20; seed++) {
      const level = generateFabricaLevel(mulberry32(seed * 11 + 2));
      const nearStart = level.platforms.filter(
        (p) =>
          p.x < TILE * 14 &&
          p.y < TILE * 9 &&
          p.y >= 0 &&
          (p.type === "metal" || p.type === "ice"),
      );
      expect(nearStart.length).toBeGreaterThan(0);
      expect(nearStart.every((p) => p.type === "metal")).toBe(true);
    }
  });

  it("always has safe metal path to goal", () => {
    const start: PlatformRect = {
      x: 0,
      y: TILE * 9,
      w: TILE * 8,
      h: TILE,
      type: "metal",
    };
    const goal: PlatformRect = {
      x: 50 * TILE,
      y: 5 * TILE,
      w: 3 * TILE,
      h: PLAT_H,
      type: "metal",
    };
    for (let seed = 0; seed < 30; seed++) {
      const level = generateFabricaLevel(mulberry32(seed * 13 + 5));
      expect(hasSafePathToGoal(level.platforms, start, goal)).toBe(true);
    }
  });

  it("always has ice as a challenge path", () => {
    const start: PlatformRect = {
      x: 0,
      y: TILE * 9,
      w: TILE * 8,
      h: TILE,
      type: "metal",
    };
    for (let seed = 0; seed < 30; seed++) {
      const level = generateFabricaLevel(mulberry32(seed * 13 + 5));
      expect(level.platforms.some((p) => p.type === "ice")).toBe(true);
      expect(hasIceChallengePath(level.platforms, start)).toBe(true);
    }
  });
});

describe("platform spacing", () => {
  function isFloating(p: PlatformRect): boolean {
    return (
      p.y < TILE * 9 &&
      p.y >= 0 &&
      p.h === PLAT_H &&
      p.type !== "wall"
    );
  }

  it("all floating pads stay at least 2 tiles above floor", () => {
    const maxFloatingY = TILE * (9 - MIN_VERT_TILES);
    for (let seed = 0; seed < 40; seed++) {
      const montes = generateMontesLevel(mulberry32(seed * 7 + 1));
      const fabrica = generateFabricaLevel(mulberry32(seed * 11 + 3));
      for (const p of montes.platforms.filter(isFloating)) {
        expect(p.y).toBeLessThanOrEqual(maxFloatingY);
      }
      for (const p of fabrica.platforms.filter(isFloating)) {
        expect(p.y).toBeLessThanOrEqual(maxFloatingY);
      }
    }
  });

  it("consecutive non-overlapping metal pads have at least min gap", () => {
    for (let seed = 0; seed < 40; seed++) {
      const montes = generateMontesLevel(mulberry32(seed * 7 + 1));
      const fabrica = generateFabricaLevel(mulberry32(seed * 11 + 3));
      for (const level of [montes, fabrica]) {
        // Skip 1-tile-wide staircase steps into snow; test the generated chain only
        const metal = level.platforms
          .filter((p) => p.type === "metal" && isFloating(p) && p.w >= TILE * 2)
          .sort((a, b) => a.x - b.x);
        for (let i = 0; i < metal.length - 1; i++) {
          const a = metal[i]!;
          const b = metal[i + 1]!;
          if (b.x >= a.x + a.w) {
            const gap = b.x - (a.x + a.w);
            expect(gap).toBeGreaterThanOrEqual(TILE * GEN_MIN_GAP_TILES);
          }
        }
      }
    }
  });

  it("no 1-tile vertical micro-steps between nearby floating pads", () => {
    for (let seed = 0; seed < 40; seed++) {
      const montes = generateMontesLevel(mulberry32(seed * 7 + 1));
      const fabrica = generateFabricaLevel(mulberry32(seed * 11 + 3));
      for (const level of [montes, fabrica]) {
        const floats = level.platforms.filter(isFloating).sort((a, b) => a.x - b.x);
        for (let i = 0; i < floats.length; i++) {
          for (let j = i + 1; j < floats.length; j++) {
            const a = floats[i]!;
            const b = floats[j]!;
            const gap = b.x - (a.x + a.w);
            if (gap >= 0 && gap < TILE * 3) {
              expect(Math.abs(a.y - b.y)).not.toBe(TILE);
            }
          }
        }
      }
    }
  });
});
