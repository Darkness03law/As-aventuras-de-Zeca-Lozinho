// Singleton de áudio — Howler.js

import { Howl, Howler } from "howler";

const SFX_FILES: Record<string, string> = {
  sfx_jump: "assets/audio/sfx_jump.wav",
  sfx_damage: "assets/audio/sfx_damage.wav",
  sfx_bonfire: "assets/audio/sfx_bonfire.wav",
  sfx_death: "assets/audio/sfx_death.wav",
  sfx_menu_select: "assets/audio/sfx_menu_select.wav",
  sfx_level_complete: "assets/audio/sfx_level_complete.wav",
};

class AudioManager {
  private _sfxVol = 1.0;
  private _musicVol = 1.0;
  private _musicHowl: Howl | null = null;
  private _musicId: number | null = null;
  private _sfx: Map<string, Howl> = new Map();
  private _initialized = false;

  init(): void {
    if (this._initialized) return;
    this._initialized = true;

    for (const [name, path] of Object.entries(SFX_FILES)) {
      const howl = new Howl({ src: [path], volume: this._sfxVol, preload: true });
      this._sfx.set(name, howl);
    }
  }

  resume(): void {
    if (Howler.ctx?.state === "suspended") {
      Howler.ctx.resume();
    }
  }

  playSfx(name: string): void {
    const s = this._sfx.get(name);
    if (s) s.play();
    // fallback silencioso se Howler não foi inicializado (ex: testes)
  }

  startMusic(): void {
    this.stopMusic();
    this._musicHowl = new Howl({
      src: ["assets/audio/music_phase.wav"],
      volume: this._musicVol,
      loop: true,
    });
    this._musicId = this._musicHowl.play();
  }

  stopMusic(): void {
    if (this._musicHowl && this._musicId !== null) {
      this._musicHowl.stop(this._musicId);
    }
    this._musicHowl = null;
    this._musicId = null;
  }

  toggleMusic(): void {
    this._musicVol = this._musicVol > 0 ? 0 : 1;
    if (this._musicHowl) this._musicHowl.volume(this._musicVol);
  }

  toggleSfx(): void {
    this._sfxVol = this._sfxVol > 0 ? 0 : 1;
    this._sfx.forEach((h) => h.volume(this._sfxVol));
  }
}

export const audioManager = new AudioManager();
