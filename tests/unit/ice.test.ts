// Port of test_ice_damage.gd + standing-on-top semantics
import { describe, it, expect } from "vitest";
import { TILE, PLAYER_W, PLAYER_H } from "../../src/core/Constants";
import { IceArea } from "../../src/entities/IceArea";

describe("IceArea", () => {
  it("damages when standing on top of ice", () => {
    const ice = new IceArea(TILE * 8, TILE * 4, TILE * 4, TILE);
    // Player feet exactly on ice top: y = top - PLAYER_H
    const top = TILE * 4;
    const py = top - PLAYER_H;
    const px = TILE * 8 + 4;
    expect(ice.isPlayerOn(px, py, PLAYER_W, PLAYER_H)).toBe(true);
  });

  it("damages with small physics snap below top", () => {
    const ice = new IceArea(TILE * 8, TILE * 4, TILE * 4, 8);
    const top = TILE * 4;
    // Feet 2px into the platform (common after collision resolve)
    const py = top - PLAYER_H + 2;
    expect(ice.isPlayerOn(TILE * 9, py, PLAYER_W, PLAYER_H)).toBe(true);
  });

  it("does not damage when far away", () => {
    const ice = new IceArea(TILE * 8, TILE * 4, TILE * 4, TILE);
    expect(ice.isPlayerOn(TILE * 2, TILE * 8 - PLAYER_H, PLAYER_W, PLAYER_H)).toBe(
      false,
    );
  });

  it("does not damage when only brushing the side", () => {
    const ice = new IceArea(TILE * 8, TILE * 4, TILE * 4, 8);
    // Player beside ice, same height band but feet not on top
    const py = TILE * 4 - 10;
    const px = TILE * 8 - PLAYER_W; // just left of ice
    expect(ice.isPlayerOn(px, py, PLAYER_W, PLAYER_H)).toBe(false);
  });

  it("does not damage when under the ice platform", () => {
    const ice = new IceArea(TILE * 8, TILE * 4, TILE * 4, 8);
    // Head below ice bottom
    const iceBottom = TILE * 4 + 8;
    const py = iceBottom + 2;
    expect(ice.isPlayerOn(TILE * 9, py, PLAYER_W, PLAYER_H)).toBe(false);
  });

  it("does not damage when jumping above ice without landing", () => {
    const ice = new IceArea(TILE * 8, TILE * 4, TILE * 4, 8);
    // Feet well above the top
    const py = TILE * 4 - PLAYER_H - 20;
    expect(ice.isPlayerOn(TILE * 9, py, PLAYER_W, PLAYER_H)).toBe(false);
  });
});
