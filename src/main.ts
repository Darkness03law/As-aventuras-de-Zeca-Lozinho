// Bootstrap — init renderer, preload assets, game loop

import { Assets } from "pixi.js";
import { initRenderer, getTicker } from "./render/Renderer";
import { game } from "./core/Game";
import { audioManager } from "./state/AudioManager";

// Lista exata dos sprites (evita flicker no primeiro carregamento)
const SPRITES: string[] = [
  "arrow_right",
  "bg_factory",
  "bg_menu",
  "bg_mountain",
  "bg_phase_select",
  "bonfire_lit_0",
  "bonfire_lit_1",
  "bonfire_unlit",
  "card_fabrica",
  "card_montes",
  "heart_empty",
  "heart_full",
  "ice_cursor",
  "icon",
  "play_button",
  "steam_machine_cold",
  "steam_machine_hot",
  "tile_ceiling_flat",
  "tile_ceiling_triangle",
  "tile_ice",
  "tile_metal",
  "tile_mountain_floor",
  "tile_snow_slope",
  "tile_wall",
  "zeca_death_0",
  "zeca_death_1",
  "zeca_death_2",
  "zeca_death_3",
  "zeca_death_4",
  "zeca_death_5",
  "zeca_death_6",
  "zeca_death_7",
  "zeca_death_8",
  "zeca_death_9",
  "zeca_death_10",
  "zeca_death_11",
  "zeca_death_12",
  "zeca_death_13",
  "zeca_fall",
  "zeca_idle",
  "zeca_idle_0",
  "zeca_idle_1",
  "zeca_idle_2",
  "zeca_idle_3",
  "zeca_idle_4",
  "zeca_idle_5",
  "zeca_idle_6",
  "zeca_idle_7",
  "zeca_jump",
  "zeca_jump_0",
  "zeca_jump_1",
  "zeca_jump_2",
  "zeca_jump_3",
  "zeca_run_0",
  "zeca_run_1",
  "zeca_run_2",
  "zeca_run_3",
  "zeca_walk_0",
  "zeca_walk_1",
  "zeca_walk_2",
  "zeca_walk_3",
].map((n) => `assets/sprites/${n}.png`);

async function main() {
  const container = document.getElementById("game-container")!;

  // Init PixiJS
  await initRenderer(container);

  // Pré-carrega texturas (evita flicker)
  await Assets.load(SPRITES);

  // Init audio (Howler.js pré-carrega os 7 arquivos WAV)
  audioManager.init();

  // AudioContext: resume no primeiro gesto (autoplay policy)
  const resumeAudio = () => {
    audioManager.resume();
    document.removeEventListener("click", resumeAudio);
    document.removeEventListener("keydown", resumeAudio);
  };
  document.addEventListener("click", resumeAudio);
  document.addEventListener("keydown", resumeAudio);

  // Game loop via PixiJS ticker
  const ticker = getTicker();
  ticker.maxFPS = 60;

  // Iniciar jogo
  await game.start();

  // Loop principal
  ticker.add(() => {
    const dt = ticker.deltaMS / 1000;
    const cappedDt = Math.min(dt, 1 / 30);
    game.update(cappedDt);
  });
}

main().catch(console.error);
