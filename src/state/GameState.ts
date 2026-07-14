// Singleton de progressão — substitui autoload game_state.gd
// Persiste em localStorage para sobreviver a refreshes manuais do browser.

const STORAGE_KEY = "zecalozinho_save";

export enum Phase {
  MONTES_GELADOS = "montes_gelados",
  FABRICA_CONGELADA = "fabrica_congelada",
}

export const PHASE_ORDER: Phase[] = [
  Phase.MONTES_GELADOS,
  Phase.FABRICA_CONGELADA,
];

interface SaveData {
  highestUnlocked: number;
  completedPhases: string[];
}

class GameState {
  private _currentPhase: Phase = Phase.MONTES_GELADOS;
  private _highestUnlocked = 0;
  private _completedPhases = new Set<Phase>();

  constructor() {
    this._load();
  }

  // ===== Persistência =====

  private _save(): void {
    try {
      const data: SaveData = {
        highestUnlocked: this._highestUnlocked,
        completedPhases: Array.from(this._completedPhases),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // localStorage pode não estar disponível (private mode, etc)
    }
  }

  private _load(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data: SaveData = JSON.parse(raw);
      this._highestUnlocked = data.highestUnlocked ?? 0;
      this._completedPhases = new Set(
        (data.completedPhases ?? []).filter((p): p is Phase =>
          PHASE_ORDER.includes(p as Phase),
        ),
      );
    } catch {
      // arquivo corrompido, ignora
    }
  }

  // ===== API =====

  get currentPhase(): Phase {
    return this._currentPhase;
  }

  setCurrentPhase(p: Phase): void {
    this._currentPhase = p;
  }

  isUnlocked(p: Phase): boolean {
    return PHASE_ORDER.indexOf(p) <= this._highestUnlocked;
  }

  completePhase(p: Phase): void {
    this._completedPhases.add(p);
    const idx = PHASE_ORDER.indexOf(p);
    if (idx >= this._highestUnlocked && idx < PHASE_ORDER.length - 1) {
      this._highestUnlocked = idx + 1;
    }
    this._save();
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

  canGoCredits(): boolean {
    return (
      this._currentPhase === Phase.FABRICA_CONGELADA &&
      this._completedPhases.has(Phase.FABRICA_CONGELADA)
    );
  }

  nextPhase(): Phase | null {
    const idx = PHASE_ORDER.indexOf(this._currentPhase);
    return idx < PHASE_ORDER.length - 1 ? PHASE_ORDER[idx + 1] : null;
  }

  reset(): void {
    this._currentPhase = Phase.MONTES_GELADOS;
    this._highestUnlocked = 0;
    this._completedPhases.clear();
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
  }
}

export const gameState = new GameState();
