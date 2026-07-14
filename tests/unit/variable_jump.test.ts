// Testes de pulo variável — tap = baixo, hold = alto

import { describe, it, expect, beforeEach } from "vitest";
import { Player } from "../../src/entities/Player";
import { input } from "../../src/core/Input";
import { Rect } from "../../src/core/AABB";
import { TILE } from "../../src/core/Constants";

describe("Variable jump height", () => {
  let player: Player;
  const floor: Rect[] = [
    { x: 0, y: TILE * 10, w: TILE * 20, h: TILE },
  ];

  beforeEach(() => {
    input.reset();
    player = new Player(TILE * 2, TILE * 9);
    // Simula若干 frames no chão para garantir onFloor
    for (let i = 0; i < 10; i++) {
      player.update(1 / 60, floor, []);
      input.endFrame();
    }
    input.reset();
  });

  it("should start rising when jump is pressed", () => {
    const yBefore = player.y;
    input.forceKey("Space", true);
    player.update(1 / 60, floor, []);
    // After jump, player should have moved up
    expect(player.y).toBeLessThan(yBefore);
  });

  it("should cut jump short when released early (tap = short jump)", () => {
    // Press jump
    input.forceKey("Space", true);
    player.update(1 / 60, floor, []);
    input.endFrame();

    // Go up for 2 frames
    player.update(1 / 60, floor, []);
    input.endFrame();
    player.update(1 / 60, floor, []);
    input.endFrame();

    const yAtRelease = player.y;

    // Release jump
    input.forceKey("Space", false);
    player.update(1 / 60, floor, []);
    input.endFrame();

    // Wait a few frames for gravity to take effect
    for (let i = 0; i < 5; i++) {
      player.update(1 / 60, floor, []);
      input.endFrame();
    }

    // Player should be lower (higher y) than at release
    expect(player.y).toBeGreaterThan(yAtRelease);
  });

  it("should reach higher point when jump is held longer", () => {
    // Test 1: Tap jump (release immediately)
    input.forceKey("Space", true);
    player.update(1 / 60, floor, []);
    input.endFrame();

    // Release immediately
    input.forceKey("Space", false);
    player.update(1 / 60, floor, []);
    input.endFrame();

    // Track peak height for tap
    let yTapPeak = player.y;
    for (let i = 0; i < 5; i++) {
      player.update(1 / 60, floor, []);
      input.endFrame();
      if (player.y < yTapPeak) yTapPeak = player.y;
    }

    // Wait for player to land
    for (let i = 0; i < 60; i++) {
      player.update(1 / 60, floor, []);
      input.endFrame();
    }

    // Reset player
    player.respawn(TILE * 2, TILE * 9);
    for (let i = 0; i < 10; i++) {
      player.update(1 / 60, floor, []);
      input.endFrame();
    }
    input.reset();

    // Test 2: Hold jump for several frames
    input.forceKey("Space", true);
    let yHoldPeak = player.y;
    for (let i = 0; i < 10; i++) {
      player.update(1 / 60, floor, []);
      input.endFrame();
      if (player.y < yHoldPeak) yHoldPeak = player.y;
    }

    // The held jump should have reached a higher point (smaller y)
    expect(yHoldPeak).toBeLessThan(yTapPeak);
  });
});
