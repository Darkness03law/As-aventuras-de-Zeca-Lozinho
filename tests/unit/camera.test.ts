import { describe, it, expect, vi } from "vitest";
import {
  VIRT_W,
  VIRT_H,
  PHASE_W,
  PHASE_H,
  TILE,
} from "../../src/core/Constants";

vi.mock("pixi.js", () => ({
  Container: class MockContainer {
    x = 0;
    y = 0;
  },
}));

import { Camera } from "../../src/render/Camera";

describe("Camera", () => {
  function makeContainer() {
    return { x: 0, y: 0 } as unknown as import("pixi.js").Container;
  }

  it("clamps x to phase bounds", () => {
    const cam = new Camera(makeContainer());
    cam.follow(0);
    expect(cam.x).toBe(VIRT_W / 2);
    cam.follow(10000);
    expect(cam.x).toBe(PHASE_W - VIRT_W / 2);
  });

  it("follows high and low y differently", () => {
    const cam = new Camera(makeContainer());
    cam.follow(160, 50);
    const highY = cam.y;
    cam.follow(160, 150);
    const lowY = cam.y;
    expect(highY).not.toBe(lowY);
    expect(highY).toBeLessThan(lowY);
  });

  it("clamps y to sensible range", () => {
    const cam = new Camera(makeContainer());
    cam.follow(160, -1000);
    expect(cam.y).toBeGreaterThanOrEqual(VIRT_H / 2 - TILE * 2);
    cam.follow(160, 1000);
    expect(cam.y).toBeLessThanOrEqual(PHASE_H - TILE);
    expect(Number.isFinite(cam.y)).toBe(true);
  });
});
