// Port of test_game_state.gd (12 tests)
import { describe, it, expect, beforeEach } from "vitest";
import { gameState, Phase, PHASE_ORDER } from "../../src/state/GameState";

beforeEach(() => {
  gameState.reset();
});

describe("GameState", () => {
  it("starts with fase 1 unlocked", () => {
    expect(gameState.isUnlocked(Phase.MONTES_GELADOS)).toBe(true);
  });

  it("fase 2 starts locked", () => {
    expect(gameState.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(false);
  });

  it("completing fase 1 unlocks fase 2", () => {
    gameState.completePhase(Phase.MONTES_GELADOS);
    expect(gameState.isUnlocked(Phase.MONTES_GELADOS)).toBe(true);
    expect(gameState.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(true);
  });

  it("can_go_next is false when fase 1 not completed", () => {
    gameState.setCurrentPhase(Phase.MONTES_GELADOS);
    expect(gameState.canGoNext()).toBe(false);
  });

  it("can_go_next is true after completing fase 1", () => {
    gameState.completePhase(Phase.MONTES_GELADOS);
    gameState.setCurrentPhase(Phase.MONTES_GELADOS);
    expect(gameState.canGoNext()).toBe(true);
  });

  it("can_go_next is false when no next phase exists", () => {
    gameState.completePhase(Phase.FABRICA_CONGELADA);
    gameState.setCurrentPhase(Phase.FABRICA_CONGELADA);
    expect(gameState.canGoNext()).toBe(false);
  });

  it("next_phase returns null for last phase", () => {
    gameState.setCurrentPhase(Phase.FABRICA_CONGELADA);
    expect(gameState.nextPhase()).toBeNull();
  });

  it("next_phase returns fase 2 from fase 1", () => {
    gameState.setCurrentPhase(Phase.MONTES_GELADOS);
    expect(gameState.nextPhase()).toBe(Phase.FABRICA_CONGELADA);
  });

  it("complete phase only advances one level", () => {
    gameState.completePhase(Phase.MONTES_GELADOS);
    expect(gameState.isPhaseCompleted(Phase.MONTES_GELADOS)).toBe(true);
    expect(gameState.isPhaseCompleted(Phase.FABRICA_CONGELADA)).toBe(false);
  });

  it("reset clears all progress", () => {
    gameState.completePhase(Phase.MONTES_GELADOS);
    gameState.reset();
    expect(gameState.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(false);
    expect(gameState.isPhaseCompleted(Phase.MONTES_GELADOS)).toBe(false);
  });

  it("setCurrentPhase changes current phase", () => {
    gameState.setCurrentPhase(Phase.FABRICA_CONGELADA);
    expect(gameState.currentPhase).toBe(Phase.FABRICA_CONGELADA);
  });

  it("completing all phases keeps last as unlocked", () => {
    gameState.completePhase(Phase.MONTES_GELADOS);
    gameState.completePhase(Phase.FABRICA_CONGELADA);
    expect(gameState.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(true);
  });
});
