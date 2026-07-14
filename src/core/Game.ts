// Game orchestrator — swap de cena com fade
// Responsável por toda navegação entre cenas (menu → select → fase → ...)

import { Scene } from "../scenes/Scene";
import { MainMenu } from "../scenes/MainMenu";
import { PhaseSelect } from "../scenes/PhaseSelect";
import { MontesGelados } from "../scenes/MontesGelados";
import { FabricaCongelada } from "../scenes/FabricaCongelada";
import { getStage } from "../render/Renderer";
import { gameState, Phase } from "../state/GameState";
import { audioManager } from "../state/AudioManager";
import { input } from "./Input";
import { fadeOut, fadeIn } from "../ui/Fader";
import { Credits } from "../ui/Credits";

class Game {
  private _currentScene: Scene | null = null;

  async start(): Promise<void> {
    audioManager.resume();
    this.goToMainMenu();
  }

  // ===== API pública para navegação =====

  goToMainMenu(): void {
    this._switchScene(() => {
      const menu = new MainMenu();
      menu.onPlay(() => this.goToPhaseSelect());
      return menu;
    });
  }

  goToPhaseSelect(): void {
    this._switchScene(() => {
      const ps = new PhaseSelect();
      ps.onSelect((phase: Phase) => this.goToPhase(phase));
      return ps;
    });
  }

  goToPhase(phase: Phase): void {
    gameState.setCurrentPhase(phase);
    this._switchScene(() => _createPhaseScene(phase));
  }

  goToCredits(): void {
    const credits = new Credits(() => {
      credits.destroy();
      this.goToMainMenu();
    });
  }

  /** Reinicia a fase atual (usado no respawn) */
  reloadPhase(): void {
    const p = gameState.currentPhase;
    gameState.setCurrentPhase(p);
    this._switchScene(() => _createPhaseScene(p));
  }

  // ===== Interno =====

  private async _switchScene(factory: () => Scene): Promise<void> {
    if (this._currentScene) {
      await fadeOut();
      this._currentScene.exit();
      this._currentScene = null;
    }

    const scene = factory();
    this._currentScene = scene;
    getStage().addChild(scene.container);
    scene.enter();
    await fadeIn();
  }

  update(dt: number): void {
    if (this._currentScene) this._currentScene.update(dt);
    input.endFrame();
  }
}

function _createPhaseScene(phase: Phase): Scene {
  switch (phase) {
    case Phase.MONTES_GELADOS:
      return new MontesGelados();
    case Phase.FABRICA_CONGELADA:
      return new FabricaCongelada();
    default:
      return new MainMenu();
  }
}

export const game = new Game();
