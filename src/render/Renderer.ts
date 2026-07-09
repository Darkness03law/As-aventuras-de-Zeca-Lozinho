// Wrapper PixiJS 8 — render 320×180 + upscale nearest

import { Application, Container, Graphics, Texture } from "pixi.js";
import { VIRT_W, VIRT_H } from "../core/Constants";

let app: Application;
let bg: Graphics;

export async function initRenderer(container: HTMLElement): Promise<void> {
  app = new Application();
  await app.init({
    width: VIRT_W,
    height: VIRT_H,
    backgroundColor: 0x000000,
    antialias: false,
    resolution: 1,
    autoDensity: false,
    roundPixels: true,
  });

  container.appendChild(app.canvas);
  resize();
  window.addEventListener("resize", resize);

  bg = new Graphics();
  bg.beginFill(0x000000);
  bg.drawRect(0, 0, VIRT_W, VIRT_H);
  bg.endFill();
  app.stage.addChildAt(bg, 0);
}

function resize(): void {
  const scale = Math.max(1, Math.floor(
    Math.min(window.innerWidth / VIRT_W, window.innerHeight / VIRT_H),
  ));
  app.canvas.style.width = `${VIRT_W * scale}px`;
  app.canvas.style.height = `${VIRT_H * scale}px`;
}

export function getStage(): Container {
  return app.stage;
}

export function getTicker() {
  return app.ticker;
}

export function loadTexture(path: string): Texture {
  const tex = Texture.from(path);
  // Nearest-neighbor filtering (pixel art)
  if (tex.source) {
    tex.source.scaleMode = "nearest";
  }
  return tex;
}
