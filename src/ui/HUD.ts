// HUD de corações (DOM) — mini-Zeca flame faces

import { Signal } from "../core/Signal";

const MAX_HEARTS = 5;

export class HUD {
  readonly container = document.createElement("div");
  private _hearts: HTMLImageElement[] = [];

  constructor() {
    this.container.style.cssText =
      "position:fixed;top:8px;left:8px;display:flex;gap:4px;pointer-events:none;z-index:100";
    for (let i = 0; i < MAX_HEARTS; i++) {
      const img = document.createElement("img");
      img.className = "heart";
      img.src = "assets/sprites/heart_full.png";
      img.style.width = "16px";
      img.style.height = "16px";
      img.style.imageRendering = "pixelated";
      this._hearts.push(img);
      this.container.appendChild(img);
    }
    document.getElementById("ui-overlay")!.appendChild(this.container);
  }

  update(count: number): void {
    for (let i = 0; i < MAX_HEARTS; i++) {
      this._hearts[i].src =
        i < count
          ? "assets/sprites/heart_full.png"
          : "assets/sprites/heart_empty.png";
    }
  }

  destroy(): void {
    this.container.remove();
  }
}
