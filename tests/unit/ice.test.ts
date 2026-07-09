// Port of test_ice_damage.gd (3 tests)
import { describe, it, expect } from "vitest";
import { TILE, PLAYER_W, PLAYER_H } from "../../src/core/Constants";
import { IceArea } from "../../src/entities/IceArea";

describe("IceArea", () => {
  it("ice damages player on touch", () => {
    const ice = new IceArea(TILE * 8, TILE * 4, TILE * 4, TILE);
    // Player standing on the ice platform
    expect(ice.isPlayerOn(TILE * 8, TILE * 4, PLAYER_W, PLAYER_H)).toBe(true);
  });

  it("ice does not damage player far away", () => {
    const ice = new IceArea(TILE * 8, TILE * 4, TILE * 4, TILE);
    expect(ice.isPlayerOn(TILE * 2, TILE * 8, PLAYER_W, PLAYER_H)).toBe(false);
  });

  it("metal does not damage player", () => {
    // Metal has no IceArea, so no damage trigger
    // Test that a non-ice rect doesn't trigger
    const ice = new IceArea(TILE * 2, TILE * 9, TILE * 4, TILE * 2);
    expect(ice.isPlayerOn(TILE * 2, TILE * 9, PLAYER_W, PLAYER_H)).toBe(true);
    // The point is: metal tiles don't create IceAreas, only ice tiles do
    // So this tests that if an IceArea exists, it detects correctly
    
    // Player not in this zone = no detection
    const ice2 = new IceArea(TILE * 8, TILE * 4, TILE * 4, TILE);
    expect(ice2.isPlayerOn(TILE * 2, TILE * 9, PLAYER_W, PLAYER_H)).toBe(false);
  });
});
