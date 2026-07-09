// Fase Montes Gelados

import { PhaseScene } from "./PhaseScene";
import { Bonfire } from "../entities/Bonfire";
import { IceArea } from "../entities/IceArea";
import { Sprite } from "../render/Sprite";
import { Phase } from "../state/GameState";
import { TILE } from "../core/Constants";
import {
  MONTES_PLATFORMS,
  MONTES_BONFIRES,
} from "../data/phases";

export class MontesGelados extends PhaseScene {
  constructor() {
    super();
    this.bgPath = "assets/sprites/bg_mountain.png";
    this.phaseEnum = Phase.MONTES_GELADOS;
    this.spawnX = TILE * 2;
    this.spawnY = TILE * 8;
  }

  buildLevel(): void {
    // Build platforms
    for (const p of MONTES_PLATFORMS) {
      // Create visual sprite
      let texPath = "assets/sprites/tile_metal.png";
      if (p.type === "ice") texPath = "assets/sprites/tile_ice.png";
      else if (p.type === "snow") texPath = "assets/sprites/tile_snow_slope.png";

      const s = new Sprite(texPath);
      s.setPosition(p.x + p.w / 2, p.y + p.h / 2);
      s.setSize(p.w, p.h);
      this.container.addChild(s.pixi);

      // Ice → também criar área de dano
      if (p.type === "ice") {
        this.iceAreas.push(new IceArea(p.x, p.y, p.w, p.h));
      }

      // Statics (collision)
      this.statics.push(p);
    }

    // Place bonfires
    for (const bp of MONTES_BONFIRES) {
      const b = new Bonfire(bp.x, bp.y);
      b.lit.on(() => this.onBonfireLit());
      this.bonfires.push(b);
      this.container.addChild(b.sprite.pixi);
    }
  }
}
