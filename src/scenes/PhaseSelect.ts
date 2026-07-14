// Tela de seleção de fases — bg_phase_select.png já tem o desenho dos cards
// Os sprites de card são transparentes (apenas área de clique)

import { Container, Graphics } from "pixi.js";
import { Scene } from "./Scene";
import { Sprite } from "../render/Sprite";
import { input } from "../core/Input";
import { audioManager } from "../state/AudioManager";
import { gameState, Phase } from "../state/GameState";
import { SFX } from "../core/Constants";

// Posições detectadas no bg_phase_select.png
// Texto concentrado na parte superior de cada card
const CARD_X = 166; // centro X dos cards
const CARD1_Y = 68; // centro do texto "MONTES GELADOS" (y≈62-65)
const CARD2_Y = 115; // centro do texto "FABRICA CONGELADA" (y≈106-114)
const CARD_W = 119; // largura do card (borda x=107-225)
const CARD_H = 30; // altura para cobrir o texto + margem

const CARD_POSITIONS: { y: number; phase: Phase }[] = [
  { y: CARD1_Y, phase: Phase.MONTES_GELADOS },
  { y: CARD2_Y, phase: Phase.FABRICA_CONGELADA },
];

export class PhaseSelect implements Scene {
  readonly container = new Container();
  private _bg: Sprite;
  private _cards: { zone: Sprite; phase: Phase }[] = [];
  private _highlight: Graphics;
  private _selected = 0;
  private _ready = false;

  constructor() {
    this._bg = new Sprite("assets/sprites/bg_phase_select.png");
    this._bg.setPosition(160, 90);
    this._bg.setSize(320, 180);
    this.container.addChild(this._bg.pixi);

    // Áreas de clique invisíveis (o fundo já tem a arte dos cards)
    for (let i = 0; i < CARD_POSITIONS.length; i++) {
      const { y, phase } = CARD_POSITIONS[i];
      const zone = new Sprite();
      zone.setPosition(CARD_X, y);
      zone.setSize(CARD_W, CARD_H);
      zone.setOpacity(0.01); // quase invisível, mas clicável (pointer-events via PixiJS)

      // Mouse support
      const pixi = zone.pixi;
      pixi.eventMode = "static";
      pixi.cursor = "pointer";
      pixi.on("pointerdown", () => {
        if (gameState.isUnlocked(phase)) {
          audioManager.playSfx(SFX.SELECT);
          this._ready = false;
          this._onSelect(phase);
        }
      });

      this._cards.push({ zone, phase });
      this.container.addChild(pixi);
    }

    // Highlight visual
    this._highlight = new Graphics();
    this.container.addChild(this._highlight);

    this._updateVisualFeedback();
  }

  enter(): void {
    this._ready = true;
    this._selected = 0;
    this._updateVisualFeedback();
  }

  update(_dt: number): void {
    if (!this._ready) return;

    const prev = this._selected;
    if (input.isActionJustPressed("move_down") || input.isActionJustPressed("move_right")) {
      this._selected = Math.min(this._selected + 1, this._cards.length - 1);
    }
    if (input.isActionJustPressed("move_up") || input.isActionJustPressed("move_left")) {
      this._selected = Math.max(this._selected - 1, 0);
    }
    if (this._selected !== prev) {
      this._updateVisualFeedback();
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

  private _updateVisualFeedback(): void {
    const g = this._highlight;
    g.clear();

    // Highlight — yellow border + subtle fill over the selected card
    const pos = CARD_POSITIONS[this._selected];
    const x = CARD_X - CARD_W / 2;
    const y = pos.y - CARD_H / 2;
    g.setStrokeStyle({ width: 2, color: 0xf5c842 });
    g.setFillStyle({ color: 0xf5c842, alpha: 0.1 });
    g.rect(x, y, CARD_W, CARD_H);
    g.fill();
    g.stroke();

    // Dim locked phases
    for (const card of this._cards) {
      if (gameState.isUnlocked(card.phase)) {
        card.zone.setOpacity(0.01);
      } else {
        card.zone.setOpacity(0.4);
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
