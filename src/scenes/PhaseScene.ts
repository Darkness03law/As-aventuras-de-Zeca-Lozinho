// Classe base para fases — build, camera, parallax, triggers

import { Container } from "pixi.js";
import { Scene } from "./Scene";
import { Camera } from "../render/Camera";
import { Sprite } from "../render/Sprite";
import { Player } from "../entities/Player";
import { Bonfire, BonfireState } from "../entities/Bonfire";
import { SteamMachine, SteamMode } from "../entities/SteamMachine";
import { IceArea } from "../entities/IceArea";
import { HUD } from "../ui/HUD";
import { LevelComplete } from "../ui/LevelComplete";
import { Timer } from "../core/Timer";
import { overlap } from "../core/AABB";
import { input } from "../core/Input";
import { audioManager } from "../state/AudioManager";
import { gameState, Phase } from "../state/GameState";
import { TILE, BONFIRE_HEAL_AMOUNT, RESPAWN_DELAY, PLAYER_W, PLAYER_H, SFX } from "../core/Constants";
import { PlatformRect, SteamPos } from "../data/phases";

export abstract class PhaseScene implements Scene {
  readonly container = new Container();
  protected camera: Camera;
  protected player!: Player;
  protected bonfires: Bonfire[] = [];
  protected steamMachines: SteamMachine[] = [];
  protected iceAreas: IceArea[] = [];
  protected statics: PlatformRect[] = [];
  protected hud!: HUD;
  protected levelComplete: LevelComplete | null = null;
  protected bgSprite: Sprite | null = null;
  protected bgPath = "";
  protected phaseEnum!: Phase;
  protected spawnX = TILE * 2;
  protected spawnY = TILE * 8;

  private _respawnTimer = new Timer();
  private _completed = false;
  private _ready = false;

  constructor() {
    this.camera = new Camera(this.container);
    this._respawnTimer.timeout.on(() => this._doRespawn());
  }

  abstract buildLevel(): void;

  enter(): void {
    this._completed = false;
    this._ready = true;

    // Background parallax
    if (this.bgPath) {
      this.bgSprite = new Sprite(this.bgPath);
      this.bgSprite.setPosition(0, 0);
      this.bgSprite.setSize(960, 180);
      this.bgSprite.pixi.zIndex = -10;
      this.container.addChild(this.bgSprite.pixi);
    }

    // Build level
    this.buildLevel();

    // Spawn player
    this.player = new Player(this.spawnX, this.spawnY);
    this.container.addChild(this.player.sprite.pixi);
    this.player.heartsChanged.on((h) => this.hud.update(h));
    this.player.died.on(() => this._onPlayerDeath());

    // HUD
    this.hud = new HUD();
    this.hud.update(this.player.hearts);

    // Camera
    this.camera.follow(this.player.x);

    // Music
    audioManager.startMusic();
  }

  update(dt: number): void {
    if (!this._ready) return;

    // Level complete — aguarda input
    if (this._completed) {
      if (input.isActionJustPressed("ui_accept")) {
        const next = gameState.nextPhase();
        if (next) {
          gameState.setCurrentPhase(next);
          window.location.reload();
        }
      }
      if (input.isActionJustPressed("restart")) {
        gameState.setCurrentPhase(this.phaseEnum);
        window.location.reload();
      }
      return;
    }

    // Player update (física + input)
    this.player.update(dt, this.statics, []);

    // Triggers — ice damage
    for (const ice of this.iceAreas) {
      if (ice.isPlayerOn(this.player.x, this.player.y, PLAYER_W, PLAYER_H)) {
        this.player.takeDamage();
      }
    }

    // Triggers — bonfire
    for (const b of this.bonfires) {
      if (b.isPlayerInRange(this.player.x, this.player.y)) {
        b.light(this.player.hearts);
      }
      b.update(dt);
    }

    // Triggers — steam machine
    for (const sm of this.steamMachines) {
      if (overlap(
        { x: this.player.x, y: this.player.y, w: PLAYER_W, h: PLAYER_H },
        sm.zone,
      )) {
        this.player.vy = sm.applyForce(this.player.vy, dt);
      }
    }

    // Camera
    this.camera.follow(this.player.x);

    // Parallax background
    if (this.bgSprite) {
      this.bgSprite.setPosition(
        this.camera.x * 0.3 + 336,
        90,
      );
    }

    // Respawn timer
    if (this._respawnTimer.isRunning) {
      // Timer ticks internally via setTimeout
    }

    // Fall death
    if (this.player.y > 250) {
      this.player.die();
    }
  }

  private _onPlayerDeath(): void {
    audioManager.stopMusic();
    this._respawnTimer.start(RESPAWN_DELAY);
  }

  private _doRespawn(): void {
    gameState.setCurrentPhase(this.phaseEnum);
    window.location.reload(); // simplest — re-inicializa
  }

  protected onBonfireLit(): void {
    const total = this.bonfires.length;
    const litCount = this.bonfires.filter((b) => b.state === BonfireState.LIT).length;
    if (litCount >= total) {
      this._onPhaseComplete();
      return;
    }
    // Heal a cada fogueira acesa (igual Godot)
    this.player.heal(BONFIRE_HEAL_AMOUNT);
  }

  private _onPhaseComplete(): void {
    this._completed = true;
    this._ready = false;
    audioManager.stopMusic();
    audioManager.playSfx(SFX.LEVEL_COMPLETE);
    gameState.completePhase(this.phaseEnum);
    this.levelComplete = new LevelComplete(gameState.canGoNext());
    this.player.vx = 0;
    this.player.vy = 0;
  }

  exit(): void {
    this._ready = false;
    this._completed = false;
    this._respawnTimer.stop();
    this.player.destroy();
    for (const b of this.bonfires) b.destroy();
    for (const sm of this.steamMachines) sm.destroy();
    this.hud.destroy();
    this.levelComplete?.destroy();
    this.bgSprite?.destroy();
    this.container.removeChildren();
    this.container.removeFromParent();
  }
}
