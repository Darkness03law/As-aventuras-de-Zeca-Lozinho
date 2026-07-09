// Game orchestrator — swap de cena com fade

import { Scene } from "../scenes/Scene";
import { MainMenu } from "../scenes/MainMenu";
import { PhaseSelect } from "../scenes/PhaseSelect";
import { MontesGelados } from "../scenes/MontesGelados";
import { FabricaCongelada } from "../scenes/FabricaCongelada";
import { getStage } from "../render/Renderer";
import { gameState, Phase, PHASE_ORDER } from "../state/GameState";
import { audioManager } from "../state/AudioManager";
import { input } from "./Input";
import { fadeOut, fadeIn } from "../ui/Fader";

class Game {
  private _currentScene: Scene | null = null;

  async start(): Promise<void> {
    audioManager.resume();
    this._goToMainMenu();
  }

  private _goToMainMenu(): void {
    this._switchScene(() => {
      const menu = new MainMenu();
      menu.onPlay(() => {
        this._goToPhaseSelect();
      });
      return menu;
    });
  }

  private _goToPhaseSelect(): void {
    this._switchScene(() => {
      const ps = new PhaseSelect();
      ps.onSelect((phase: Phase) => {
        this._goToPhase(phase);
      });
      return ps;
    });
  }

  private _goToPhase(phase: Phase): void {
    this._switchScene(() => {
      gameState.setCurrentPhase(phase);
      switch (phase) {
        case Phase.MONTES_GELADOS:
          return new MontesGelados();
        case Phase.FABRICA_CONGELADA:
          return new FabricaCongelada();
        default:
          return new MainMenu();
      }
    });
  }

  private async _switchScene(factory: () => Scene): Promise<void> {
    // Exit current
    if (this._currentScene) {
      await fadeOut();
      this._currentScene.exit();
      this._currentScene = null;
    }

    // Enter new
    const scene = factory();
    this._currentScene = scene;
    getStage().addChild(scene.container);
    scene.enter();
    await fadeIn();
  }

  /** Called every frame */
  update(dt: number): void {
    if (this._currentScene) {
      this._currentScene.update(dt);
    }
    input.endFrame();
  }
}

export const game = new Game();
