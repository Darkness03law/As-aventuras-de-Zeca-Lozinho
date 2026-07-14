// Fase Montes Gelados — plataformas geradas com path de pulo garantido

import { PhaseScene } from "./PhaseScene";
import { Bonfire } from "../entities/Bonfire";
import { IceArea } from "../entities/IceArea";
import { Sprite } from "../render/Sprite";
import { Phase } from "../state/GameState";
import { TILE, PLAYER_H } from "../core/Constants";
import { generateMontesLevel } from "../data/levelGen";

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
        let texPath = "assets/sprites/tile_metal.png";
        if (p.type === "ice") texPath = "assets/sprites/tile_ice.png";
        else if (p.type === "snow") texPath = "assets/sprites/tile_snow_slope.png";

        const s = new Sprite(texPath);
        s.setPosition(p.x + p.w / 2, p.y + p.h / 2);
        s.setSize(p.w, p.h);
        this.container.addChild(s.pixi);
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
