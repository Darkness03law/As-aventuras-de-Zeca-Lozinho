// Singleton de progressão — substitui autoload game_state.gd

export enum Phase {
  MONTES_GELADOS = "montes_gelados",
  FABRICA_CONGELADA = "fabrica_congelada",
}

export const PHASE_ORDER: Phase[] = [Phase.MONTES_GELADOS, Phase.FABRICA_CONGELADA];

class GameState {
  private _currentPhase: Phase = Phase.MONTES_GELADOS;
  private _highestUnlocked = 0; // índice em PHASE_ORDER
  private _completedPhases = new Set<Phase>();

  get currentPhase(): Phase {
    return this._currentPhase;
  }

  setCurrentPhase(p: Phase): void {
    this._currentPhase = p;
  }

  isUnlocked(p: Phase): boolean {
    const idx = PHASE_ORDER.indexOf(p);
    return idx <= this._highestUnlocked;
  }

  completePhase(p: Phase): void {
    this._completedPhases.add(p);
    const idx = PHASE_ORDER.indexOf(p);
    if (idx >= this._highestUnlocked && idx < PHASE_ORDER.length - 1) {
      this._highestUnlocked = idx + 1;
    }
  }

  isPhaseCompleted(p: Phase): boolean {
    return this._completedPhases.has(p);
  }

  canGoNext(): boolean {
    const idx = PHASE_ORDER.indexOf(this._currentPhase);
    return (
      this._completedPhases.has(this._currentPhase) &&
      idx < PHASE_ORDER.length - 1
    );
  }

  nextPhase(): Phase | null {
    const idx = PHASE_ORDER.indexOf(this._currentPhase);
    if (idx < PHASE_ORDER.length - 1) return PHASE_ORDER[idx + 1];
    return null;
  }

  reset(): void {
    this._currentPhase = Phase.MONTES_GELADOS;
    this._highestUnlocked = 0;
    this._completedPhases.clear();
  }
}

export const gameState = new GameState();
