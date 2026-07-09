// Tela de seleção de fases — bg_phase_select.png já tem o desenho dos cards
// Os sprites de card são transparentes (apenas área de clique)

import { Container } from "pixi.js";
import { Scene } from "./Scene";
import { Sprite } from "../render/Sprite";
import { input } from "../core/Input";
import { audioManager } from "../state/AudioManager";
import { gameState, Phase } from "../state/GameState";

// VBox original Godot: offset_left=80, offset_top=55, 2 cards 160×40
const CARD_X = 160; // center X do VBox (80 + 160/2)
const CARD1_Y = 75; // center Y do card1 = offset_top(55) + half_h(20)
const CARD2_Y = 125; // card2 = card1_y + 40 + spacing(10)
const CARD_W = 160;
const CARD_H = 40;

const CARD_POSITIONS: { y: number; phase: Phase }[] = [
  { y: CARD1_Y, phase: Phase.MONTES_GELADOS },
  { y: CARD2_Y, phase: Phase.FABRICA_CONGELADA },
];

export class PhaseSelect implements Scene {
  readonly container = new Container();
  private _bg: Sprite;
  private _cards: { zone: Sprite; phase: Phase }[] = [];
  private _selected = 0;
  private _ready = false;

  constructor() {
    this._bg = new Sprite("assets/sprites/bg_phase_select.png");
    this._bg.setPosition(160, 90);
    this._bg.setSize(320, 180);
    this.container.addChild(this._bg.pixi);

    // Áreas de clique invisíveis (o fundo já tem a arte dos cards)
    for (const { y, phase } of CARD_POSITIONS) {
      const zone = new Sprite();
      zone.setPosition(CARD_X, y);
      zone.setSize(CARD_W, CARD_H);
      zone.setOpacity(0.01); // quase invisível, mas clicável (pointer-events via PixiJS)
      this._cards.push({ zone, phase });
      this.container.addChild(zone.pixi);
    }
  }

  enter(): void {
    this._ready = true;
    this._selected = 0;
  }

  update(_dt: number): void {
    if (!this._ready) return;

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
