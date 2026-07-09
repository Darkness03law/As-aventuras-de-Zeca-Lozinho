// Port of test_phase_completion.gd (8 tests)
import { describe, it, expect, beforeEach } from "vitest";
import { gameState, Phase } from "../../src/state/GameState";

beforeEach(() => {
  gameState.reset();
});

describe("Phase completion", () => {
  it("montes_gelados is incomplete initially", () => {
    expect(gameState.isPhaseCompleted(Phase.MONTES_GELADOS)).toBe(false);
  });

  it("fabrica_congelada is incomplete initially", () => {
    expect(gameState.isPhaseCompleted(Phase.FABRICA_CONGELADA)).toBe(false);
  });

  it("completing montes advances unlock to fabrica", () => {
    gameState.completePhase(Phase.MONTES_GELADOS);
    expect(gameState.isPhaseCompleted(Phase.MONTES_GELADOS)).toBe(true);
    expect(gameState.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(true);
  });

  it("completing both phases marks both complete", () => {
    gameState.completePhase(Phase.MONTES_GELADOS);
    gameState.completePhase(Phase.FABRICA_CONGELADA);
    expect(gameState.isPhaseCompleted(Phase.MONTES_GELADOS)).toBe(true);
    expect(gameState.isPhaseCompleted(Phase.FABRICA_CONGELADA)).toBe(true);
  });

  it("can_go_next after completing montes_gelados", () => {
    gameState.setCurrentPhase(Phase.MONTES_GELADOS);
    gameState.completePhase(Phase.MONTES_GELADOS);
    expect(gameState.canGoNext()).toBe(true);
  });

  it("cannot go next when game is complete", () => {
    gameState.setCurrentPhase(Phase.FABRICA_CONGELADA);
    gameState.completePhase(Phase.FABRICA_CONGELADA);
    expect(gameState.canGoNext()).toBe(false);
  });

  it("next_phase returns fabrica after montes complete", () => {
    gameState.setCurrentPhase(Phase.MONTES_GELADOS);
    gameState.completePhase(Phase.MONTES_GELADOS);
    expect(gameState.nextPhase()).toBe(Phase.FABRICA_CONGELADA);
  });

  it("next_phase is null when no next phase", () => {
    gameState.setCurrentPhase(Phase.FABRICA_CONGELADA);
    expect(gameState.nextPhase()).toBeNull();
  });
});
