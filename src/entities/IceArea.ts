// Área de gelo — trigger de dano (sibling ao static body, mesmo que Godot)

import { Rect } from "../core/AABB";

export class IceArea {
  readonly zone: Rect;

  constructor(x: number, y: number, w: number, h: number) {
    this.zone = { x, y, w, h };
  }

  isPlayerOn(px: number, py: number, pw: number, ph: number): boolean {
    return (
      px + pw > this.zone.x &&
      px < this.zone.x + this.zone.w &&
      py + ph > this.zone.y &&
      py < this.zone.y + this.zone.h
    );
  }
}
