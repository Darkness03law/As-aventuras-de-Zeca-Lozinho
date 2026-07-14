// Classe base para fases — build, camera, parallax, triggers, death/completion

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
import { PauseScreen } from "../ui/PauseScreen";
import { overlap } from "../core/AABB";
import { input } from "../core/Input";
import { audioManager } from "../state/AudioManager";
import { gameState, Phase } from "../state/GameState";
import { game } from "../core/Game";
import {
  TILE,
  BONFIRE_HEAL_AMOUNT,
  RESPAWN_DELAY,
  PLAYER_W,
  PLAYER_H,
  SFX,
  CAM_Y,
} from "../core/Constants";
import { PlatformRect } from "../data/phases";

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
  protected spawnY = TILE * 9 - PLAYER_H;

  private _deathTimer = 0;
  private _deathTimerRunning = false;
  private _completed = false;
  private _ready = false;
  private _paused = false;
  private _pauseScreen: PauseScreen | null = null;

  constructor() {
    this.camera = new Camera(this.container);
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

    this.buildLevel();

    // Spawn player
    this.player = new Player(this.spawnX, this.spawnY);
    this.container.addChild(this.player.sprite.pixi);
    this.player.heartsChanged.on((h) => this.hud?.update(h));
    this.player.died.on(() => this._onPlayerDeath());

    // HUD
    this.hud = new HUD();
    this.hud.update(this.player.hearts);

    // Camera
    this.camera.follow(this.player.x, this.player.y + PLAYER_H / 2);

    // Music
    audioManager.startMusic();
  }

  update(dt: number): void {
    // ---- Pause toggle (before ready guard so it works during death/complete) ----
    if (input.isActionJustPressed("ui_cancel")) {
      this._togglePause();
    }
    if (this._paused) return;
    if (!this._ready) return;

    // ---- Level complete input ----
    if (this._completed) {
      const next = gameState.nextPhase();
      if (input.isActionJustPressed("ui_accept") && next) {
        game.goToPhase(next);
      }
      if (input.isActionJustPressed("restart")) {
        game.reloadPhase();
      }
      return;
    }

    // ---- Death timer (frame-tied, sem setTimeout) ----
    if (this._deathTimerRunning) {
      this._deathTimer += dt;
      if (this._deathTimer >= RESPAWN_DELAY) {
        this._deathTimerRunning = false;
        game.reloadPhase();
        return;
      }
    }

    // ---- Player update ----
    this.player.update(dt, this.statics, []);

    // ---- Triggers: ice ----
    for (const ice of this.iceAreas) {
      if (ice.isPlayerOn(this.player.x, this.player.y, PLAYER_W, PLAYER_H)) {
        this.player.takeDamage();
      }
    }

    // ---- Triggers: bonfire ----
    for (const b of this.bonfires) {
      if (b.isPlayerInRange(this.player.x, this.player.y)) {
        b.light(this.player.hearts);
      }
      b.update(dt);
    }

    // ---- Triggers: steam machine ----
    for (const sm of this.steamMachines) {
      if (
        overlap(
          { x: this.player.x, y: this.player.y, w: PLAYER_W, h: PLAYER_H },
          sm.zone,
        )
      ) {
        this.player.vy = sm.applyForce(this.player.vy, dt);
      }
    }

    // ---- Camera ----
    this.camera.follow(this.player.x, this.player.y + PLAYER_H / 2);

    // ---- Parallax background ----
    if (this.bgSprite) {
      this.bgSprite.setPosition(
        this.camera.x * 0.3 + 336,
        90 + (this.camera.y - CAM_Y) * 0.2,
      );
    }

    // ---- Fall death ----
    if (this.player.y > 250) {
      this.player.die();
    }
  }

  // ===== Eventos =====

  private _onPlayerDeath(): void {
    audioManager.stopMusic();
    this._deathTimer = 0;
    this._deathTimerRunning = true;
  }

  private _togglePause(): void {
    if (this.levelComplete) return; // don't pause during level complete
    if (this._deathTimerRunning) return; // don't pause during death
    this._paused = !this._paused;
    if (this._paused) {
      this._pauseScreen = new PauseScreen(
        () => { this._pauseScreen = null; game.reloadPhase(); },
        () => { this._pauseScreen = null; game.goToMainMenu(); },
        () => { this._pauseScreen = null; this._paused = false; },
      );
    } else if (this._pauseScreen) {
      this._pauseScreen.destroy();
      this._pauseScreen = null;
    }
  }

  /** Chamado por cada Bonfire.lit signal */
  protected onBonfireLit(): void {
    const litCount = this.bonfires.filter(
      (b) => b.state === BonfireState.LIT,
    ).length;
    if (litCount >= this.bonfires.length) {
      this._onPhaseComplete();
      return;
    }
    this.player.heal(BONFIRE_HEAL_AMOUNT);
    audioManager.playSfx(SFX.BONFIRE);
  }

  private _onPhaseComplete(): void {
    this._completed = true;
    this._ready = false;
    audioManager.stopMusic();
    audioManager.playSfx(SFX.LEVEL_COMPLETE);
    gameState.completePhase(this.phaseEnum);
    this.levelComplete = new LevelComplete(
      gameState.canGoNext(),
      () => {
        if (gameState.canGoCredits()) {
          game.goToCredits();
        } else {
          const next = gameState.nextPhase();
          if (next) game.goToPhase(next);
        }
      },
      () => game.goToMainMenu(),
    );
    this.player.vx = 0;
    this.player.vy = 0;
  }

  exit(): void {
    this._ready = false;
    this._completed = false;
    this._deathTimerRunning = false;
    this._paused = false;
    this._pauseScreen?.destroy();
    this._pauseScreen = null;
    audioManager.stopMusic();
    this.player.destroy();
    for (const b of this.bonfires) b.destroy();
    for (const sm of this.steamMachines) sm.destroy();
    this.hud?.destroy();
    this.levelComplete?.destroy();
    this.bgSprite?.destroy();
    this.container.removeChildren();
    this.container.removeFromParent();
  }
}
