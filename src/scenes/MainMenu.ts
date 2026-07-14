// Menu principal — bg_menu.png já tem a arte do botão
// O play_button.png é transparente (clique invisível sobre a arte do fundo)

import { Container } from "pixi.js";
import { Scene } from "./Scene";
import { Sprite } from "../render/Sprite";
import { input } from "../core/Input";
import { audioManager } from "../state/AudioManager";

// Posição do botão JOGAR no bg_menu.png (detectado: texto centrado em 165,89)
const BTN_X = 165;
const BTN_Y = 89;
const BTN_W = 125;
const BTN_H = 22;

export class MainMenu implements Scene {
  readonly container = new Container();
  private _bg: Sprite;
  private _playBtn: Sprite;
  private _ready = false;
  private _fired = false;

  constructor() {
    this._bg = new Sprite("assets/sprites/bg_menu.png");
    this._bg.setPosition(160, 90);
    this._bg.setSize(320, 180);
    this.container.addChild(this._bg.pixi);

    this._playBtn = new Sprite("assets/sprites/play_button.png");
    this._playBtn.setPosition(BTN_X, BTN_Y);
    this._playBtn.setSize(BTN_W, BTN_H);
    this._playBtn.pixi.eventMode = "static";
    this._playBtn.pixi.cursor = "pointer";
    this._playBtn.pixi.on("pointerdown", () => {
      if (this._fired) return;
      this._fired = true;
      audioManager.playSfx("sfx_menu_select");
      this._onPlay();
    });
    this.container.addChild(this._playBtn.pixi);
  }

  enter(): void {
    this._ready = true;
  }

  update(_dt: number): void {
    if (!this._ready) return;
    if (input.isActionJustPressed("ui_accept")) {
      if (this._fired) return;
      this._fired = true;
      audioManager.playSfx("sfx_menu_select");
      this._ready = false;
      this._onPlay();
    }
  }

  private _onPlay: () => void = () => {};
  onPlay(cb: () => void): void {
    this._onPlay = cb;
  }

  exit(): void {
    this._ready = false;
    this.container.removeFromParent();
  }
}
