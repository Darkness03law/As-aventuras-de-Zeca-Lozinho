// Tests for AABB (new — port of collision concepts from movement test)
import { describe, it, expect } from "vitest";
import { overlap, overlapAmount } from "../../src/core/AABB";

describe("AABB overlap", () => {
  it("overlapping rects return true", () => {
    expect(overlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })).toBe(true);
  });

  it("non-overlapping rects return false", () => {
    expect(overlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 20, y: 20, w: 10, h: 10 })).toBe(false);
  });

  it("touching edges count as overlap (needed for floor collision)", () => {
    expect(overlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(true);
  });

  it("contained rect overlaps", () => {
    expect(overlap({ x: 0, y: 0, w: 20, h: 20 }, { x: 5, y: 5, w: 5, h: 5 })).toBe(true);
  });
});

describe("AABB overlapAmount", () => {
  it("resolves overlap to the left", () => {
    const r = overlapAmount({ x: 5, y: 0, w: 10, h: 10 }, { x: 0, y: 0, w: 10, h: 10 });
    expect(r.dx).toBe(-5);
    expect(r.dy).toBe(0);
  });

  it("resolves overlap to the right", () => {
    const r = overlapAmount({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 0, w: 10, h: 10 });
    expect(r.dx).toBe(5);
    expect(r.dy).toBe(0);
  });

  it("resolves overlap upward (floor collision)", () => {
    // Player (top) overlapping platform (bottom)
    // Player: y=5, h=10 (bottom at 15)
    // Platform: y=10, h=10 (top at 10)
    const r = overlapAmount({ x: 0, y: 5, w: 10, h: 10 }, { x: 0, y: 10, w: 10, h: 10 });
    // overlap top: 15-10=5, bottom: 20-5=15
    // so dy should be -5 (pushed up because player landed on platform)
    expect(r.dx).toBe(0);
    expect(r.dy).toBe(-5);
  });
});
