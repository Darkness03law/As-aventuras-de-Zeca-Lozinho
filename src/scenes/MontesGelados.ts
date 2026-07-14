// Fase Montes Gelados — plataformas geradas com path de pulo garantido

import { Container } from "pixi.js";
import { PhaseScene } from "./PhaseScene";
import { Bonfire } from "../entities/Bonfire";
import { IceArea } from "../entities/IceArea";
import { Sprite } from "../render/Sprite";
import { Phase } from "../state/GameState";
import { TILE, PLAYER_H } from "../core/Constants";
import { generateMontesLevel } from "../data/levelGen";
import type { PlatformRect } from "../data/phases";

function addPlatformSprite(container: Container, p: PlatformRect): void {
  if (p.type === "snow") {
    for (let ty = 0; ty < p.h; ty += TILE) {
      for (let tx = 0; tx < p.w; tx += TILE) {
        const tw = Math.min(TILE, p.w - tx);
        const th = Math.min(TILE, p.h - ty);
        const texPath =
          ty === 0
            ? "assets/sprites/tile_snow_slope.png"
            : "assets/sprites/tile_metal.png";
        const s = new Sprite(texPath);
        s.setPosition(p.x + tx + tw / 2, p.y + ty + th / 2);
        s.setSize(tw, th);
        container.addChild(s.pixi);
      }
    }
    return;
  }

  const texPath =
    p.type === "ice"
      ? "assets/sprites/tile_ice.png"
      : "assets/sprites/tile_metal.png";
  for (let ty = 0; ty < p.h; ty += TILE) {
    for (let tx = 0; tx < p.w; tx += TILE) {
      const tw = Math.min(TILE, p.w - tx);
      const th = Math.min(TILE, p.h - ty);
      const s = new Sprite(texPath);
      s.setPosition(p.x + tx + tw / 2, p.y + ty + th / 2);
      s.setSize(tw, th);
      container.addChild(s.pixi);
    }
  }
}

export class MontesGelados extends PhaseScene {
  constructor() {
    super();
    this.bgPath = "assets/sprites/bg_mountain.png";
    this.phaseEnum = Phase.MONTES_GELADOS;
    this.spawnX = TILE * 2;
    this.spawnY = TILE * 9 - PLAYER_H;
  }

  buildLevel(): void {
    const level = generateMontesLevel();

    for (const p of level.platforms) {
      if (p.type !== "wall") {
        addPlatformSprite(this.container, p);
      }

      if (p.type === "ice") {
        this.iceAreas.push(new IceArea(p.x, p.y, p.w, p.h));
      }

      this.statics.push(p);
    }

    for (const bp of level.bonfires) {
      const b = new Bonfire(bp.x, bp.y);
      b.lit.on(() => this.onBonfireLit());
      this.bonfires.push(b);
      this.container.addChild(b.sprite.pixi);
    }
  }
}
