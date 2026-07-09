// Menu principal

import { Container } from "pixi.js";
import { Scene } from "./Scene";
import { Sprite } from "../render/Sprite";
import { input } from "../core/Input";
import { audioManager } from "../state/AudioManager";

export class MainMenu implements Scene {
  readonly container = new Container();
  private _bg: Sprite;
  private _playBtn: Sprite;
  private _ready = false;

  constructor() {
    this._bg = new Sprite("assets/sprites/bg_menu.png");
    this._bg.setPosition(160, 90);
    this._bg.setSize(320, 180);
    this.container.addChild(this._bg.pixi);

    this._playBtn = new Sprite("assets/sprites/play_button.png");
    this._playBtn.setPosition(160, 140);
    this._playBtn.setSize(64, 32);
    this.container.addChild(this._playBtn.pixi);
  }

  enter(): void {
    this._ready = true;
  }

  update(_dt: number): void {
    if (!this._ready) return;
    if (input.isActionJustPressed("ui_accept")) {
      audioManager.playSfx("sfx_menu_select");
      this._ready = false;
      // Signal to Game to change scene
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
