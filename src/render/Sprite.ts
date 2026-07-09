// Wrapper de sprite — espelha Sprite2D do Godot

import { Sprite as PixiSprite, Texture } from "pixi.js";
import { loadTexture } from "./Renderer";

export class Sprite {
  readonly pixi: PixiSprite;
  private _textures: Texture[] = [];
  private _frameIndex = 0;
  private _frameTimer = 0;
  private _frameInterval = 0;

  constructor(texturePath?: string) {
    const tex = texturePath ? loadTexture(texturePath) : Texture.EMPTY;
    this.pixi = new PixiSprite(tex);
    this.pixi.anchor.set(0.5, 0.5);
  }

  setTexture(path: string): void {
    this.pixi.texture = loadTexture(path);
  }

  /** Define frames de animação para troca automática */
  setAnimation(frames: string[], intervalSec: number): void {
    this._textures = frames.map(loadTexture);
    this._frameIndex = 0;
    this._frameInterval = intervalSec;
    this._frameTimer = 0;
    this.pixi.texture = this._textures[0];
  }

  updateAnimation(dt: number): void {
    if (this._textures.length < 2 || this._frameInterval <= 0) return;
    this._frameTimer += dt;
    if (this._frameTimer >= this._frameInterval) {
      this._frameTimer -= this._frameInterval;
      this._frameIndex = (this._frameIndex + 1) % this._textures.length;
      this.pixi.texture = this._textures[this._frameIndex];
    }
  }

  setFlip(v: boolean): void {
    this.pixi.scale.x = v ? -1 : 1;
  }

  setOpacity(a: number): void {
    this.pixi.alpha = a;
  }

  setPosition(x: number, y: number): void {
    this.pixi.position.set(x, y);
  }

  setSize(w: number, h: number): void {
    this.pixi.width = w;
    this.pixi.height = h;
  }

  destroy(): void {
    this.pixi.destroy();
  }
}
