// Tests for AudioManager with mocked Howler
import { describe, it, expect, vi, beforeEach } from "vitest";

const howlInstances: Array<{
  play: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  volume: ReturnType<typeof vi.fn>;
}> = [];

vi.mock("howler", () => ({
  Howl: vi.fn(() => {
    const instance = {
      play: vi.fn(() => 1),
      stop: vi.fn(),
      volume: vi.fn(),
    };
    howlInstances.push(instance);
    return instance;
  }),
  Howler: {
    ctx: {
      state: "suspended",
      resume: vi.fn(),
    },
  },
}));

import { Howl, Howler } from "howler";
import { audioManager } from "../../src/state/AudioManager";

describe("AudioManager", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    howlInstances.length = 0;
    (audioManager as any)._initialized = false;
    (audioManager as any)._sfx.clear();
    (audioManager as any)._musicHowl = null;
    (audioManager as any)._musicId = null;
  });

  it("initializes SFX Howls", () => {
    audioManager.init();
    expect(Howl).toHaveBeenCalledTimes(6);
    expect((audioManager as any)._sfx.size).toBe(6);
  });

  it("init is idempotent", () => {
    audioManager.init();
    audioManager.init();
    expect(Howl).toHaveBeenCalledTimes(6);
  });

  it("plays initialized SFX", () => {
    audioManager.init();
    audioManager.playSfx("sfx_jump");
    const jump = (audioManager as any)._sfx.get("sfx_jump");
    expect(jump.play).toHaveBeenCalled();
  });

  it("does nothing for unknown SFX", () => {
    expect(() => audioManager.playSfx("unknown")).not.toThrow();
  });

  it("starts and stops music", () => {
    audioManager.startMusic();
    expect(Howl).toHaveBeenCalledWith(
      expect.objectContaining({
        src: ["assets/audio/music_phase.wav"],
        loop: true,
      }),
    );
    expect(howlInstances[howlInstances.length - 1].play).toHaveBeenCalled();

    audioManager.stopMusic();
    expect(howlInstances[howlInstances.length - 1].stop).toHaveBeenCalled();
  });

  it("toggles music volume", () => {
    audioManager.startMusic();
    const music = howlInstances[howlInstances.length - 1];
    audioManager.toggleMusic();
    expect(music.volume).toHaveBeenCalledWith(0);
    audioManager.toggleMusic();
    expect(music.volume).toHaveBeenCalledWith(1);
  });

  it("toggles SFX volume for all sounds", () => {
    audioManager.init();
    audioManager.toggleSfx();
    (audioManager as any)._sfx.forEach((h: typeof howlInstances[0]) => {
      expect(h.volume).toHaveBeenCalledWith(0);
    });
    audioManager.toggleSfx();
    (audioManager as any)._sfx.forEach((h: typeof howlInstances[0]) => {
      expect(h.volume).toHaveBeenCalledWith(1);
    });
  });

  it("resumes AudioContext when suspended", () => {
    audioManager.resume();
    expect(Howler.ctx.resume).toHaveBeenCalled();
  });
});
