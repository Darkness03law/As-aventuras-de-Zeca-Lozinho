// Fase Fábrica Congelada — plataformas geradas com path de pulo garantido

import { Container } from "pixi.js";
import { PhaseScene } from "./PhaseScene";
import { Bonfire } from "../entities/Bonfire";
import { IceArea } from "../entities/IceArea";
import { SteamMachine, SteamMode } from "../entities/SteamMachine";
import { Sprite } from "../render/Sprite";
import { Phase } from "../state/GameState";
import { TILE, PLAYER_H } from "../core/Constants";
import { generateFabricaLevel } from "../data/levelGen";
import type { PlatformRect } from "../data/phases";

function addPlatformSprite(container: Container, p: PlatformRect): void {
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

export class FabricaCongelada extends PhaseScene {
  constructor() {
    super();
    this.bgPath = "assets/sprites/bg_factory.png";
    this.phaseEnum = Phase.FABRICA_CONGELADA;
    this.spawnX = TILE * 2;
    this.spawnY = TILE * 9 - PLAYER_H;
  }

  buildLevel(): void {
    const level = generateFabricaLevel();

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

    for (const sp of level.steam) {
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
