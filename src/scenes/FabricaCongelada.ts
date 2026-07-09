// Fase Fábrica Congelada

import { PhaseScene } from "./PhaseScene";
import { Bonfire } from "../entities/Bonfire";
import { IceArea } from "../entities/IceArea";
import { SteamMachine, SteamMode } from "../entities/SteamMachine";
import { Sprite } from "../render/Sprite";
import { Phase } from "../state/GameState";
import { TILE } from "../core/Constants";
import {
  FABRICA_PLATFORMS,
  FABRICA_BONFIRES,
  FABRICA_STEAM,
} from "../data/phases";

export class FabricaCongelada extends PhaseScene {
  constructor() {
    super();
    this.bgPath = "assets/sprites/bg_factory.png";
    this.phaseEnum = Phase.FABRICA_CONGELADA;
    this.spawnX = TILE * 2;
    this.spawnY = TILE * 8;
  }

  buildLevel(): void {
    // Build platforms
    for (const p of FABRICA_PLATFORMS) {
      let texPath = "assets/sprites/tile_metal.png";
      if (p.type === "ice") texPath = "assets/sprites/tile_ice.png";
      else if (p.type === "wall") texPath = "assets/sprites/tile_metal.png";

      const s = new Sprite(texPath);
      s.setPosition(p.x + p.w / 2, p.y + p.h / 2);
      s.setSize(p.w, p.h);
      this.container.addChild(s.pixi);

      if (p.type === "ice") {
        this.iceAreas.push(new IceArea(p.x, p.y, p.w, p.h));
      }

      this.statics.push(p);
    }

    // Place bonfires
    for (const bp of FABRICA_BONFIRES) {
      const b = new Bonfire(bp.x, bp.y);
      b.lit.on(() => this.onBonfireLit());
      this.bonfires.push(b);
      this.container.addChild(b.sprite.pixi);
    }

    // Place steam machines
    for (const sp of FABRICA_STEAM) {
      const sm = new SteamMachine(
        sp.x,
        sp.y,
        sp.hot ? SteamMode.HOT : SteamMode.COLD,
      );
      this.steamMachines.push(sm);
      this.container.addChild(sm.sprite.pixi);
    }
  }
}
