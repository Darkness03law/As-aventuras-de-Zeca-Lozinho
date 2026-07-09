// Tela de seleção de fases

import { Container } from "pixi.js";
import { Scene } from "./Scene";
import { Sprite } from "../render/Sprite";
import { input } from "../core/Input";
import { audioManager } from "../state/AudioManager";
import { gameState, Phase, PHASE_ORDER } from "../state/GameState";

export class PhaseSelect implements Scene {
  readonly container = new Container();
  private _bg: Sprite;
  private _cards: { sprite: Sprite; phase: Phase }[] = [];
  private _selected = 0;
  private _ready = false;

  constructor() {
    this._bg = new Sprite("assets/sprites/bg_phase_select.png");
    this._bg.setPosition(160, 90);
    this._bg.setSize(320, 180);
    this.container.addChild(this._bg.pixi);

    // Phase cards
    const cardData: { file: string; phase: Phase }[] = [
      { file: "card_montes.png", phase: Phase.MONTES_GELADOS },
      { file: "card_fabrica.png", phase: Phase.FABRICA_CONGELADA },
    ];

    cardData.forEach(({ file, phase }, i) => {
      const s = new Sprite(`assets/sprites/${file}`);
      s.setPosition(160, 60 + i * 50);
      s.setSize(160, 40);
      this._cards.push({ sprite: s, phase });
      this.container.addChild(s.pixi);
      if (!gameState.isUnlocked(phase)) {
        s.setOpacity(0.3);
      }
    });
  }

  enter(): void {
    this._ready = true;
    this._selected = 0;
  }

  update(_dt: number): void {
    if (!this._ready) return;

    // Navegação
    if (input.isActionJustPressed("move_down") || input.isActionJustPressed("move_right")) {
      this._selected = Math.min(this._selected + 1, this._cards.length - 1);
    }
    if (input.isActionJustPressed("move_up") || input.isActionJustPressed("move_left")) {
      this._selected = Math.max(this._selected - 1, 0);
    }

    if (input.isActionJustPressed("ui_accept")) {
      const card = this._cards[this._selected];
      if (gameState.isUnlocked(card.phase)) {
        audioManager.playSfx("sfx_menu_select");
        this._ready = false;
        this._onSelect(card.phase);
      }
    }
  }

  private _onSelect: (phase: Phase) => void = () => {};
  onSelect(cb: (phase: Phase) => void): void {
    this._onSelect = cb;
  }

  exit(): void {
    this._ready = false;
    this.container.removeFromParent();
  }
}
