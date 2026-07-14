// Port of test_game_state.gd (12 tests)
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { gameState, Phase, PHASE_ORDER } from "../../src/state/GameState";

beforeEach(() => {
  gameState.reset();
});

afterEach(() => {
  vi.unstubAllGlobals();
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

  it("loads saved progress from localStorage", async () => {
    const store: Record<string, string> = {
      zecalozinho_save: JSON.stringify({
        highestUnlocked: 1,
        completedPhases: ["montes_gelados"],
      }),
    };
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store[k] ?? null,
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
    vi.resetModules();
    const { gameState: fresh } = await import("../../src/state/GameState");
    expect(fresh.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(true);
    expect(fresh.isPhaseCompleted(Phase.MONTES_GELADOS)).toBe(true);
  });

  it("handles empty localStorage gracefully", async () => {
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
    vi.resetModules();
    const { gameState: fresh } = await import("../../src/state/GameState");
    expect(fresh.isUnlocked(Phase.MONTES_GELADOS)).toBe(true);
    expect(fresh.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(false);
  });

  it("filters invalid phase strings when loading", async () => {
    const store: Record<string, string> = {
      zecalozinho_save: JSON.stringify({
        highestUnlocked: 0,
        completedPhases: ["montes_gelados", "invalid_phase"],
      }),
    };
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store[k] ?? null,
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
    vi.resetModules();
    const { gameState: fresh } = await import("../../src/state/GameState");
    expect(fresh.isPhaseCompleted(Phase.MONTES_GELADOS)).toBe(true);
    expect(fresh.isPhaseCompleted("invalid_phase" as any)).toBe(false);
  });

  it("ignores corrupted localStorage data", async () => {
    vi.stubGlobal("localStorage", {
      getItem: () => "not valid json",
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
    vi.resetModules();
    const { gameState: fresh } = await import("../../src/state/GameState");
    expect(fresh.isUnlocked(Phase.MONTES_GELADOS)).toBe(true);
    expect(fresh.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(false);
  });

  it("loads save data with missing highestUnlocked", async () => {
    const store: Record<string, string> = {
      zecalozinho_save: JSON.stringify({
        completedPhases: ["montes_gelados"],
      }),
    };
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store[k] ?? null,
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
    vi.resetModules();
    const { gameState: fresh } = await import("../../src/state/GameState");
    expect(fresh.isPhaseCompleted(Phase.MONTES_GELADOS)).toBe(true);
    expect(fresh.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(false);
  });

  it("loads save data with missing completedPhases", async () => {
    const store: Record<string, string> = {
      zecalozinho_save: JSON.stringify({
        highestUnlocked: 1,
      }),
    };
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store[k] ?? null,
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
    vi.resetModules();
    const { gameState: fresh } = await import("../../src/state/GameState");
    expect(fresh.isUnlocked(Phase.FABRICA_CONGELADA)).toBe(true);
    expect(fresh.isPhaseCompleted(Phase.MONTES_GELADOS)).toBe(false);
  });

  it("canGoCredits returns true when fabrica is current and completed", () => {
    gameState.setCurrentPhase(Phase.FABRICA_CONGELADA);
    expect(gameState.canGoCredits()).toBe(false);
    gameState.completePhase(Phase.FABRICA_CONGELADA);
    expect(gameState.canGoCredits()).toBe(true);
  });
});
